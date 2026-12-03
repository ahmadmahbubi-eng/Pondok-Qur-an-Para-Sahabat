import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';
import { DEFAULT_CMS_DOCUMENT, INITIAL_GALLERY_CATEGORIES } from '../src/data/cmsDefaults.js';
import type {
  AuditLogEntry,
  CmsArticle,
  CmsDocumentPayload,
  CmsRevisionSummary,
  GalleryAlbum,
  GalleryCategory,
  GalleryPhoto,
  GalleryVideo,
  MediaAssetRecord,
} from '../src/types/cms.js';
import { hashPassword } from './security.js';

export const DEFAULT_SUPABASE_URL = 'https://txrmvasghuqomxydsska.supabase.co';
export const PUBLIC_MEDIA_BUCKET = 'pqps-public-media';
export const PRIVATE_MEDIA_BUCKET = 'pqps-private-media';

export type BackendHealthStatus =
  | 'ready'
  | 'env_incomplete'
  | 'db_unreachable'
  | 'schema_missing';

export interface SystemHealthReport {
  ok: boolean;
  status: BackendHealthStatus;
  message: string;
  service: string;
  supabaseProjectHost: string;
  missingEnvVars: string[];
  checks: {
    api: true;
    env: {
      supabaseUrl: boolean;
      supabaseServiceRoleKey: boolean;
      adminPassword: boolean;
      sessionSecret: boolean;
    };
    databaseConnected: boolean;
    schemaReady: boolean;
  };
  timestamp: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

export function getSupabaseUrl(): string {
  return (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).trim().replace(/\/+$/, '');
}

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  return Boolean(isValidHttpsUrl(url) && key.length >= 20);
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  if (!isValidHttpsUrl(url) || !serviceKey) {
    throw new Error(
      'SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi dengan benar pada environment variables server.'
    );
  }
  const sig = `${url}:${serviceKey.slice(0, 12)}`;
  if (!cachedClient || cachedKeySignature !== sig) {
    cachedClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedKeySignature = sig;
  }
  return cachedClient;
}

function isSchemaMissingError(error: { code?: string; message?: string; details?: string } | null): boolean {
  if (!error) return false;
  const code = String(error.code || '').toUpperCase();
  const msg = `${error.message || ''} ${error.details || ''}`.toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    code === 'PGRST204' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

/**
 * Live diagnostic check for GET /api/health and /api/admin/auth/status.
 * Strictly secret-free: never exposes keys, tokens, passwords, or raw stack traces.
 */
export async function checkSystemHealth(): Promise<SystemHealthReport> {
  const timestamp = new Date().toISOString();
  const resolvedUrl = getSupabaseUrl();
  const supabaseProjectHost = (() => {
    try {
      return new URL(resolvedUrl).host;
    } catch {
      return 'invalid-url';
    }
  })();

  const rawSupabaseUrl = process.env.SUPABASE_URL?.trim() || '';
  const hasSupabaseUrl = Boolean(rawSupabaseUrl && isValidHttpsUrl(rawSupabaseUrl));
  const hasServiceRoleKey = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY.trim().length >= 20
  );
  const hasAdminPassword = Boolean(
    process.env.PQPS_ADMIN_PASSWORD && process.env.PQPS_ADMIN_PASSWORD.trim().length >= 8
  );
  const hasSessionSecret = Boolean(
    process.env.PQPS_SESSION_SECRET && process.env.PQPS_SESSION_SECRET.trim().length >= 16
  );

  const isVercelProduction = process.env.VERCEL === '1';
  const missingEnvVars: string[] = [];

  if (!isValidHttpsUrl(resolvedUrl)) {
    missingEnvVars.push('SUPABASE_URL');
  }
  if (!hasServiceRoleKey) {
    missingEnvVars.push('SUPABASE_SERVICE_ROLE_KEY');
  }
  if (isVercelProduction && !hasSessionSecret) {
    missingEnvVars.push('PQPS_SESSION_SECRET');
  }

  const baseChecks = {
    api: true as const,
    env: {
      supabaseUrl: hasSupabaseUrl || isValidHttpsUrl(resolvedUrl),
      supabaseServiceRoleKey: hasServiceRoleKey,
      adminPassword: hasAdminPassword,
      sessionSecret: hasSessionSecret,
    },
  };

  if (missingEnvVars.length > 0) {
    return {
      ok: false,
      status: 'env_incomplete',
      message: `Environment variables belum lengkap: ${missingEnvVars.join(', ')}. Konfigurasikan variabel tersebut di Vercel Project Settings lalu redeploy.`,
      service: 'PQPS Digital Ecosystem V2.2 API',
      supabaseProjectHost,
      missingEnvVars,
      checks: {
        ...baseChecks,
        databaseConnected: false,
        schemaReady: false,
      },
      timestamp,
    };
  }

  try {
    const supabase = getSupabaseAdmin();
    const checks = await Promise.all([
      supabase.from('cms_documents').select('doc_key').limit(1),
      supabase.from('admin_credentials').select('id').limit(1),
      supabase.from('admin_sessions').select('id').limit(1),
      supabase.from('media_assets').select('id').limit(1),
    ]);

    const errors = checks.map((res) => res.error).filter(Boolean);
    if (errors.length === 0) {
      return {
        ok: true,
        status: 'ready',
        message: 'Sistem backend API dan database Supabase PQPS siap digunakan.',
        service: 'PQPS Digital Ecosystem V2.2 API',
        supabaseProjectHost,
        missingEnvVars: [],
        checks: {
          ...baseChecks,
          databaseConnected: true,
          schemaReady: true,
        },
        timestamp,
      };
    }

    const hasSchemaIssue = errors.some((err) => isSchemaMissingError(err));
    if (hasSchemaIssue) {
      return {
        ok: false,
        status: 'schema_missing',
        message:
          'Database Supabase terhubung, namun schema tabel PQPS belum tersedia. Jalankan file supabase/setup.sql di Supabase SQL Editor.',
        service: 'PQPS Digital Ecosystem V2.2 API',
        supabaseProjectHost,
        missingEnvVars: [],
        checks: {
          ...baseChecks,
          databaseConnected: true,
          schemaReady: false,
        },
        timestamp,
      };
    }

    return {
      ok: false,
      status: 'db_unreachable',
      message:
        'Database Supabase belum dapat terhubung. Periksa SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY pada environment variables server.',
      service: 'PQPS Digital Ecosystem V2.2 API',
      supabaseProjectHost,
      missingEnvVars: [],
      checks: {
        ...baseChecks,
        databaseConnected: false,
        schemaReady: false,
      },
      timestamp,
    };
  } catch {
    return {
      ok: false,
      status: 'db_unreachable',
      message:
        'Koneksi ke database Supabase gagal. Periksa konektivitas, SUPABASE_URL, dan SUPABASE_SERVICE_ROLE_KEY.',
      service: 'PQPS Digital Ecosystem V2.2 API',
      supabaseProjectHost,
      missingEnvVars: [],
      checks: {
        ...baseChecks,
        databaseConnected: false,
        schemaReady: false,
      },
      timestamp,
    };
  }
}

export function deepMergeWithDefaults(raw: Partial<CmsDocumentPayload>): CmsDocumentPayload {
  return {
    ...DEFAULT_CMS_DOCUMENT,
    ...raw,
    site: { ...DEFAULT_CMS_DOCUMENT.site, ...(raw.site || {}) },
    theme: { ...DEFAULT_CMS_DOCUMENT.theme, ...(raw.theme || {}) },
    hero: { ...DEFAULT_CMS_DOCUMENT.hero, ...(raw.hero || {}) },
    profile: { ...DEFAULT_CMS_DOCUMENT.profile, ...(raw.profile || {}) },
    leadership: { ...DEFAULT_CMS_DOCUMENT.leadership, ...(raw.leadership || {}) },
    kemusyrifan: { ...DEFAULT_CMS_DOCUMENT.kemusyrifan, ...(raw.kemusyrifan || {}) },
    parentCommunication: {
      ...DEFAULT_CMS_DOCUMENT.parentCommunication,
      ...(raw.parentCommunication || {}),
    },
    childFriendly: { ...DEFAULT_CMS_DOCUMENT.childFriendly, ...(raw.childFriendly || {}) },
    futureGeneration: {
      ...DEFAULT_CMS_DOCUMENT.futureGeneration,
      ...(raw.futureGeneration || {}),
    },
    admission: { ...DEFAULT_CMS_DOCUMENT.admission, ...(raw.admission || {}) },
    contacts: { ...DEFAULT_CMS_DOCUMENT.contacts, ...(raw.contacts || {}) },
    navigation: Array.isArray(raw.navigation) ? raw.navigation : DEFAULT_CMS_DOCUMENT.navigation,
    footerNavigation: Array.isArray(raw.footerNavigation)
      ? raw.footerNavigation
      : DEFAULT_CMS_DOCUMENT.footerNavigation,
    educationUnits: Array.isArray(raw.educationUnits)
      ? raw.educationUnits
      : DEFAULT_CMS_DOCUMENT.educationUnits,
    programs: Array.isArray(raw.programs) ? raw.programs : DEFAULT_CMS_DOCUMENT.programs,
    faqs: Array.isArray(raw.faqs) ? raw.faqs : DEFAULT_CMS_DOCUMENT.faqs,
    brochures: Array.isArray(raw.brochures) ? raw.brochures : DEFAULT_CMS_DOCUMENT.brochures,
    announcements: Array.isArray(raw.announcements)
      ? raw.announcements
      : DEFAULT_CMS_DOCUMENT.announcements,
    homeSectionOrder: Array.isArray(raw.homeSectionOrder)
      ? raw.homeSectionOrder
      : DEFAULT_CMS_DOCUMENT.homeSectionOrder,
    customPages: Array.isArray(raw.customPages) ? raw.customPages : [],
    homeCustomSections: Array.isArray(raw.homeCustomSections) ? raw.homeCustomSections : [],
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

// =============================================================================
// IDEMPOTENT INITIAL DOCUMENT SEEDING
// =============================================================================
let seededOnce = false;

export async function ensureInitialCmsSeeded(): Promise<void> {
  if (!isSupabaseConfigured() || seededOnce) return;
  const supabase = getSupabaseAdmin();

  const { data: existingDoc, error: docErr } = await supabase
    .from('cms_documents')
    .select('doc_key')
    .eq('doc_key', 'main')
    .maybeSingle();

  if (docErr) {
    throw new Error(`Gagal memeriksa tabel Supabase (pastikan supabase/setup.sql sudah dijalankan): ${docErr.message}`);
  }

  const now = new Date().toISOString();

  if (!existingDoc) {
    const initialDoc: CmsDocumentPayload = { ...DEFAULT_CMS_DOCUMENT, updatedAt: now };
    await supabase.from('cms_documents').upsert(
      {
        doc_key: 'main',
        draft_json: initialDoc,
        published_json: initialDoc,
        updated_at: now,
      },
      { onConflict: 'doc_key', ignoreDuplicates: true }
    );

    await supabase.from('site_settings').upsert(
      {
        id: 1,
        institution_name: initialDoc.site.institutionName,
        abbreviation: initialDoc.site.abbreviation,
        official_motto: initialDoc.site.officialMotto,
        academic_year: initialDoc.site.academicYear,
        logo_url: initialDoc.site.logoLightBgUrl,
        draft_json: initialDoc.site,
        published_json: initialDoc.site,
        status: 'published',
      },
      { onConflict: 'id' }
    );

    await supabase.from('theme_settings').upsert(
      {
        id: 1,
        preset: initialDoc.theme.preset,
        draft_json: initialDoc.theme,
        published_json: initialDoc.theme,
        status: 'published',
      },
      { onConflict: 'id' }
    );

    await supabase.from('content_revisions').insert({
      label: 'Migrasi Awal PQPS V2.1 (Supabase)',
      status: 'published',
      snapshot_json: initialDoc,
    });
  }

  const { count } = await supabase
    .from('categories')
    .select('id', { count: 'exact', head: true });

  if (!count || count === 0) {
    await supabase.from('categories').upsert(
      INITIAL_GALLERY_CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        sort_order: c.sortOrder,
        status: 'published',
      })),
      { onConflict: 'id', ignoreDuplicates: true }
    );
  }

  seededOnce = true;
}

// =============================================================================
// ADMIN CREDENTIALS & SESSIONS (PASSWORD-ONLY, NO ENV OVERWRITE AFTER CHANGE)
// =============================================================================

export interface StoredAdminCredential {
  password_hash: string;
  password_salt: string;
  algorithm: string;
}

export async function getAdminCredential(): Promise<StoredAdminCredential | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('admin_credentials')
    .select('password_hash, password_salt, algorithm')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal membaca kredensial admin: ${error.message}`);
  }
  return data as StoredAdminCredential | null;
}

/**
 * Bootstraps PQPS_ADMIN_PASSWORD into admin_credentials ONCE when the database
 * has no credential yet. Never overwrites an existing rotated password!
 */
export async function bootstrapAdminCredentialFromEnvIfEmpty(): Promise<StoredAdminCredential | null> {
  const existing = await getAdminCredential();
  if (existing) {
    return existing;
  }

  const envPass = process.env.PQPS_ADMIN_PASSWORD?.trim();
  if (!envPass || envPass.length < 8) {
    return null;
  }

  const { hash, salt } = hashPassword(envPass);
  const supabase = getSupabaseAdmin();
  await supabase.from('admin_credentials').upsert(
    {
      id: 1,
      password_hash: hash,
      password_salt: salt,
      algorithm: 'scrypt',
    },
    { onConflict: 'id', ignoreDuplicates: true }
  );

  return getAdminCredential();
}

export async function saveAdminCredential(hash: string, salt: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('admin_credentials').upsert(
    {
      id: 1,
      password_hash: hash,
      password_salt: salt,
      algorithm: 'scrypt',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );
  if (error) {
    throw new Error(`Gagal menyimpan kata sandi admin: ${error.message}`);
  }
}

export async function createAdminSession(params: {
  tokenHash: string;
  ipAddress: string;
  userAgent: string;
  expiresAt: string;
}): Promise<void> {
  const supabase = getSupabaseAdmin();
  // Clean expired sessions opportunistically
  await supabase.from('admin_sessions').delete().lte('expires_at', new Date().toISOString());

  const { error } = await supabase.from('admin_sessions').insert({
    token_hash: params.tokenHash,
    ip_address: params.ipAddress,
    user_agent: params.userAgent.slice(0, 300),
    expires_at: params.expiresAt,
  });
  if (error) {
    throw new Error(`Gagal membuat sesi admin: ${error.message}`);
  }
}

export async function validateAdminSessionInDb(tokenHash: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('admin_sessions')
    .select('id, expires_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (error || !data) return false;

  if (new Date(data.expires_at).getTime() <= Date.now()) {
    await supabase.from('admin_sessions').delete().eq('id', data.id);
    return false;
  }
  return true;
}

export async function deleteAdminSessionByHash(tokenHash: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  await supabase.from('admin_sessions').delete().eq('token_hash', tokenHash);
}

export async function revokeAllAdminSessions(): Promise<void> {
  const supabase = getSupabaseAdmin();
  await supabase.from('admin_sessions').delete().neq('token_hash', '');
}

export async function countRecentFailedLoginsInDb(ipAddress: string): Promise<number> {
  const supabase = getSupabaseAdmin();
  const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from('audit_logs')
    .select('id', { count: 'exact', head: true })
    .eq('action', 'AUTH_FAILED')
    .eq('ip_address', ipAddress)
    .gte('created_at', fifteenMinAgo);
  return count || 0;
}

// =============================================================================
// CMS DOCUMENT (DRAFT / PUBLISH / SYNC NORMALIZED TABLES / REVISIONS)
// =============================================================================

export async function getDraftCms(): Promise<CmsDocumentPayload> {
  await ensureInitialCmsSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('cms_documents')
    .select('draft_json')
    .eq('doc_key', 'main')
    .maybeSingle();

  if (!data?.draft_json) return DEFAULT_CMS_DOCUMENT;
  return deepMergeWithDefaults(data.draft_json as Partial<CmsDocumentPayload>);
}

export async function getPublishedCms(): Promise<CmsDocumentPayload> {
  await ensureInitialCmsSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('cms_documents')
    .select('published_json')
    .eq('doc_key', 'main')
    .maybeSingle();

  if (!data?.published_json) return DEFAULT_CMS_DOCUMENT;
  return deepMergeWithDefaults(data.published_json as Partial<CmsDocumentPayload>);
}

async function syncNormalizedTables(doc: CmsDocumentPayload, status: 'draft' | 'published'): Promise<void> {
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();

  await supabase.from('site_settings').upsert(
    {
      id: 1,
      institution_name: doc.site.institutionName,
      abbreviation: doc.site.abbreviation,
      official_motto: doc.site.officialMotto,
      academic_year: doc.site.academicYear,
      logo_url: doc.site.logoLightBgUrl,
      draft_json: doc.site,
      ...(status === 'published' ? { published_json: doc.site } : {}),
      status: 'published',
      updated_at: now,
    },
    { onConflict: 'id' }
  );

  await supabase.from('theme_settings').upsert(
    {
      id: 1,
      preset: doc.theme.preset,
      draft_json: doc.theme,
      ...(status === 'published' ? { published_json: doc.theme } : {}),
      status: 'published',
      updated_at: now,
    },
    { onConflict: 'id' }
  );

  if (status === 'published') {
    const initialDiscounted = Math.max(0, doc.admission.initialFeeNormal - doc.admission.earlyBirdDiscount);
    await supabase.from('admission_settings').upsert(
      {
        id: 1,
        academic_year: doc.admission.academicYear,
        status_label: doc.admission.statusLabel,
        is_open: true,
        registration_fee: doc.admission.registrationFee,
        initial_fee_normal: doc.admission.initialFeeNormal,
        early_discount_amount: doc.admission.earlyBirdDiscount,
        initial_fee_discounted: initialDiscounted,
        early_discount_label: doc.admission.earlyBirdRule,
        settlement_deadline: doc.admission.paymentDeadline,
        monthly_spp: doc.admission.monthlySpp,
        monthly_meals: doc.admission.monthlyMeal,
        monthly_total: doc.admission.monthlyTotal,
        laundry_label: doc.admission.laundryLabel,
        drinking_water_benefit: doc.admission.drinkingWaterBenefit,
        unit_scope_notice: doc.admission.unitScopeNote,
        status: 'published',
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    const wa1 = doc.contacts.whatsappAdmins[0]?.displayPhone || '0853-6407-1134';
    const wa2 = doc.contacts.whatsappAdmins[1]?.displayPhone || '0822-9916-5290';
    await supabase.from('contacts').upsert(
      {
        id: 1,
        full_address: doc.contacts.fullAddress,
        whatsapp_1: wa1,
        whatsapp_2: wa2,
        facebook_url: doc.contacts.facebookUrl,
        instagram_handle: doc.contacts.instagramHandle,
        youtube_channel: doc.contacts.youtubeHandle,
        maps_search_url: doc.contacts.mapsUrl,
        maps_embed_url: '',
        status: 'published',
        updated_at: now,
      },
      { onConflict: 'id' }
    );
  }
}

export async function saveDraftCms(
  payload: Partial<CmsDocumentPayload>,
  label = 'Simpan Draft'
): Promise<CmsDocumentPayload> {
  await ensureInitialCmsSeeded();
  const merged = deepMergeWithDefaults({ ...payload, updatedAt: new Date().toISOString() });
  const supabase = getSupabaseAdmin();
  const now = new Date().toISOString();

  const { error } = await supabase
    .from('cms_documents')
    .update({ draft_json: merged, updated_at: now })
    .eq('doc_key', 'main');

  if (error) {
    throw new Error(`Gagal menyimpan draft CMS: ${error.message}`);
  }

  await syncNormalizedTables(merged, 'draft');
  await supabase.from('content_revisions').insert({
    label,
    status: 'draft',
    snapshot_json: merged,
  });

  return merged;
}

export async function publishDraftCms(
  label = 'Publikasi Perubahan Website'
): Promise<CmsDocumentPayload> {
  const draft = await getDraftCms();
  const now = new Date().toISOString();
  const published: CmsDocumentPayload = { ...draft, updatedAt: now };
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from('cms_documents')
    .update({ draft_json: published, published_json: published, updated_at: now })
    .eq('doc_key', 'main');

  if (error) {
    throw new Error(`Gagal mempublikasikan CMS: ${error.message}`);
  }

  await syncNormalizedTables(published, 'published');
  await supabase.from('content_revisions').insert({
    label,
    status: 'published',
    snapshot_json: published,
  });

  return published;
}

export async function listRevisions(limit = 25): Promise<CmsRevisionSummary[]> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('content_revisions')
    .select('id, label, status, created_at')
    .order('id', { ascending: false })
    .limit(limit);

  return (data || []).map((r) => ({
    id: Number(r.id),
    label: String(r.label),
    status: (r.status === 'published' ? 'published' : 'draft') as 'draft' | 'published',
    createdAt: String(r.created_at),
  }));
}

export async function restoreRevisionToDraft(revisionId: number): Promise<CmsDocumentPayload | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('content_revisions')
    .select('label, snapshot_json')
    .eq('id', revisionId)
    .maybeSingle();

  if (!data?.snapshot_json) return null;
  return saveDraftCms(
    data.snapshot_json as Partial<CmsDocumentPayload>,
    `Restore Revisi #${revisionId}: ${data.label}`
  );
}

// =============================================================================
// CATEGORIES, ALBUMS, GALLERY PHOTOS, GALLERY VIDEOS, ARTICLES
// =============================================================================

export async function listCategories(): Promise<GalleryCategory[]> {
  await ensureInitialCmsSeeded();
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('categories')
    .select('id, name, slug, sort_order')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });

  return (data || []).map((r) => ({
    id: String(r.id),
    name: String(r.name),
    slug: String(r.slug),
    sortOrder: Number(r.sort_order ?? 0),
  }));
}

export async function createCategory(id: string, name: string, slug: string): Promise<GalleryCategory[]> {
  const supabase = getSupabaseAdmin();
  const existing = await listCategories();
  const maxOrder = existing.reduce((acc, item) => Math.max(acc, item.sortOrder), 0);
  const { error } = await supabase.from('categories').insert({
    id,
    name,
    slug,
    sort_order: maxOrder + 1,
    status: 'published',
  });
  if (error) throw new Error(error.message);
  return listCategories();
}

export async function updateCategory(id: string, name: string, sortOrder: number): Promise<GalleryCategory[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('categories')
    .update({ name, sort_order: sortOrder })
    .eq('id', id);
  if (error) throw new Error(error.message);
  return listCategories();
}

export async function deleteCategory(id: string): Promise<GalleryCategory[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return listCategories();
}

export async function listAlbums(onlyPublished = false): Promise<GalleryAlbum[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('albums')
    .select('id, title, slug, description, cover_media_id, cover_url, category_id, event_date, status, created_at')
    .order('created_at', { ascending: false });

  if (onlyPublished) {
    query = query.eq('status', 'published');
  }
  const { data } = await query;

  return (data || []).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description || ''),
    coverMediaId: String(r.cover_media_id || ''),
    coverUrl: String(r.cover_url || ''),
    categoryId: String(r.category_id || ''),
    eventDate: String(r.event_date || ''),
    status: r.status === 'published' ? 'published' : 'draft',
    createdAt: String(r.created_at),
  }));
}

export async function createAlbum(input: {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverMediaId: string;
  coverUrl: string;
  categoryId: string;
  eventDate: string;
  status: 'draft' | 'published';
}): Promise<GalleryAlbum[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('albums').insert({
    id: input.id,
    title: input.title,
    slug: input.slug,
    description: input.description,
    cover_media_id: input.coverMediaId || null,
    cover_url: input.coverUrl,
    category_id: input.categoryId || null,
    event_date: input.eventDate,
    status: input.status,
  });
  if (error) throw new Error(error.message);
  return listAlbums(false);
}

export async function deleteAlbum(id: string): Promise<GalleryAlbum[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('albums').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return listAlbums(false);
}

export async function listPhotos(onlyPublished = false): Promise<GalleryPhoto[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('gallery_photos')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (onlyPublished) {
    query = query.eq('status', 'published');
  }
  const { data } = await query;

  return (data || []).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description || ''),
    imageUrl: String(r.image_url),
    thumbnailUrl: String(r.thumbnail_url || r.image_url),
    mediaAssetId: String(r.media_asset_id || ''),
    eventDate: String(r.event_date || ''),
    categoryId: String(r.category_id || ''),
    albumId: String(r.album_id || ''),
    altText: String(r.alt_text || ''),
    featured: Boolean(r.featured),
    sortOrder: Number(r.sort_order ?? 0),
    parentalConsent: Boolean(r.parental_consent),
    status: r.status === 'published' ? 'published' : 'draft',
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function createPhoto(input: Omit<GalleryPhoto, 'createdAt' | 'updatedAt'>): Promise<GalleryPhoto[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('gallery_photos').insert({
    id: input.id,
    title: input.title,
    slug: input.slug,
    description: input.description,
    image_url: input.imageUrl,
    thumbnail_url: input.thumbnailUrl,
    media_asset_id: input.mediaAssetId || null,
    event_date: input.eventDate,
    category_id: input.categoryId || null,
    album_id: input.albumId || null,
    alt_text: input.altText,
    featured: input.featured,
    sort_order: input.sortOrder,
    parental_consent: input.parentalConsent,
    status: input.status,
  });
  if (error) throw new Error(error.message);
  return listPhotos(false);
}

export async function updatePhoto(
  id: string,
  input: Omit<GalleryPhoto, 'id' | 'slug' | 'mediaAssetId' | 'createdAt' | 'updatedAt'>
): Promise<GalleryPhoto[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('gallery_photos')
    .update({
      title: input.title,
      description: input.description,
      image_url: input.imageUrl,
      thumbnail_url: input.thumbnailUrl,
      event_date: input.eventDate,
      category_id: input.categoryId || null,
      album_id: input.albumId || null,
      alt_text: input.altText,
      featured: input.featured,
      sort_order: input.sortOrder,
      parental_consent: input.parentalConsent,
      status: input.status,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
  return listPhotos(false);
}

export async function deletePhoto(id: string): Promise<GalleryPhoto[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('gallery_photos').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return listPhotos(false);
}

export async function listVideos(onlyPublished = false): Promise<GalleryVideo[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('gallery_videos')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (onlyPublished) {
    query = query.eq('status', 'published');
  }
  const { data } = await query;

  return (data || []).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    description: String(r.description || ''),
    sourceType: r.source_type as GalleryVideo['sourceType'],
    videoUrl: String(r.video_url),
    embedUrl: String(r.embed_url || ''),
    thumbnailUrl: String(r.thumbnail_url || ''),
    mediaAssetId: String(r.media_asset_id || ''),
    categoryId: String(r.category_id || ''),
    eventDate: String(r.event_date || ''),
    featured: Boolean(r.featured),
    parentalConsent: Boolean(r.parental_consent),
    status: r.status === 'published' ? 'published' : 'draft',
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));
}

export async function createVideo(input: Omit<GalleryVideo, 'createdAt' | 'updatedAt'>): Promise<GalleryVideo[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('gallery_videos').insert({
    id: input.id,
    title: input.title,
    slug: input.slug,
    description: input.description,
    source_type: input.sourceType,
    video_url: input.videoUrl,
    embed_url: input.embedUrl,
    thumbnail_url: input.thumbnailUrl,
    media_asset_id: input.mediaAssetId || null,
    category_id: input.categoryId || null,
    event_date: input.eventDate,
    featured: input.featured,
    parental_consent: input.parentalConsent,
    status: input.status,
  });
  if (error) throw new Error(error.message);
  return listVideos(false);
}

export async function updateVideo(
  id: string,
  input: Omit<GalleryVideo, 'id' | 'slug' | 'mediaAssetId' | 'createdAt' | 'updatedAt'>
): Promise<GalleryVideo[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('gallery_videos')
    .update({
      title: input.title,
      description: input.description,
      source_type: input.sourceType,
      video_url: input.videoUrl,
      embed_url: input.embedUrl,
      thumbnail_url: input.thumbnailUrl,
      category_id: input.categoryId || null,
      event_date: input.eventDate,
      featured: input.featured,
      parental_consent: input.parentalConsent,
      status: input.status,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
  return listVideos(false);
}

export async function deleteVideo(id: string): Promise<GalleryVideo[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('gallery_videos').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return listVideos(false);
}

export async function listArticles(onlyPublished = false): Promise<CmsArticle[]> {
  const supabase = getSupabaseAdmin();
  let query = supabase
    .from('articles')
    .select('*')
    .order('published_date', { ascending: false })
    .order('updated_at', { ascending: false });

  if (onlyPublished) {
    query = query.eq('status', 'published');
  }
  const { data } = await query;

  return (data || []).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    slug: String(r.slug),
    coverUrl: String(r.cover_url || ''),
    excerpt: String(r.excerpt || ''),
    body: String(r.body || ''),
    category: String(r.category || 'Berita Pondok'),
    author: String(r.author || 'Tim Redaksi PQPS'),
    publishedDate: String(r.published_date || ''),
    videoUrl: String(r.video_url || ''),
    seoTitle: String(r.seo_title || ''),
    metaDescription: String(r.meta_description || ''),
    status: r.status === 'published' ? 'published' : 'draft',
    updatedAt: String(r.updated_at),
  }));
}

export async function createArticle(input: Omit<CmsArticle, 'updatedAt'>): Promise<CmsArticle[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('articles').insert({
    id: input.id,
    title: input.title,
    slug: input.slug,
    cover_url: input.coverUrl,
    excerpt: input.excerpt,
    body: input.body,
    category: input.category,
    author: input.author,
    published_date: input.publishedDate,
    video_url: input.videoUrl,
    seo_title: input.seoTitle,
    meta_description: input.metaDescription,
    status: input.status,
  });
  if (error) throw new Error(error.message);
  return listArticles(false);
}

export async function updateArticle(
  id: string,
  input: Omit<CmsArticle, 'id' | 'slug' | 'updatedAt'>
): Promise<CmsArticle[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('articles')
    .update({
      title: input.title,
      cover_url: input.coverUrl,
      excerpt: input.excerpt,
      body: input.body,
      category: input.category,
      author: input.author,
      published_date: input.publishedDate,
      video_url: input.videoUrl,
      seo_title: input.seoTitle,
      meta_description: input.metaDescription,
      status: input.status,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
  return listArticles(false);
}

export async function deleteArticle(id: string): Promise<CmsArticle[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('articles').delete().eq('id', id);
  if (error) throw new Error(error.message);
  return listArticles(false);
}

// =============================================================================
// MEDIA ASSETS & SUPABASE STORAGE (PUBLIC & PRIVATE BUCKETS)
// =============================================================================

export async function listMediaAssets(): Promise<MediaAssetRecord[]> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false });

  return (data || []).map((r) => ({
    id: String(r.id),
    filename: String(r.filename),
    originalName: String(r.original_name),
    mimeType: String(r.mime_type),
    mediaType: (r.media_type === 'video' ? 'video' : 'image') as 'image' | 'video',
    sizeBytes: Number(r.size_bytes ?? 0),
    width: r.width != null ? Number(r.width) : undefined,
    height: r.height != null ? Number(r.height) : undefined,
    url: String(r.url),
    altText: String(r.alt_text || ''),
    title: String(r.title || ''),
    createdAt: String(r.created_at),
  }));
}

export async function uploadFileToSupabaseStorage(params: {
  bucket: typeof PUBLIC_MEDIA_BUCKET | typeof PRIVATE_MEDIA_BUCKET;
  storagePath: string;
  buffer: Buffer;
  contentType: string;
}): Promise<{ storagePath: string; publicUrl: string }> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(params.bucket)
    .upload(params.storagePath, params.buffer, {
      contentType: params.contentType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase Storage upload gagal: ${error.message}`);
  }

  if (params.bucket === PUBLIC_MEDIA_BUCKET) {
    const { data } = supabase.storage.from(params.bucket).getPublicUrl(params.storagePath);
    return { storagePath: params.storagePath, publicUrl: data.publicUrl };
  }

  // Private media is never exposed directly; served via authenticated signed URL route
  return {
    storagePath: params.storagePath,
    publicUrl: `/api/admin/media/private-url?path=${encodeURIComponent(params.storagePath)}`,
  };
}

export async function createSignedUploadUrl(params: {
  bucket: typeof PUBLIC_MEDIA_BUCKET | typeof PRIVATE_MEDIA_BUCKET;
  storagePath: string;
}): Promise<{ signedUrl: string; token: string; path: string; publicUrl: string }> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(params.bucket)
    .createSignedUploadUrl(params.storagePath);

  if (error || !data) {
    throw new Error(`Gagal membuat signed upload URL: ${error?.message || 'unknown'}`);
  }

  const publicUrl =
    params.bucket === PUBLIC_MEDIA_BUCKET
      ? supabase.storage.from(params.bucket).getPublicUrl(params.storagePath).data.publicUrl
      : `/api/admin/media/private-url?path=${encodeURIComponent(params.storagePath)}`;

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    path: data.path,
    publicUrl,
  };
}

export async function createPrivateSignedReadUrl(
  storagePath: string,
  expiresInSeconds = 300
): Promise<string> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(PRIVATE_MEDIA_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(`Gagal membuat signed URL media privat: ${error?.message || 'unknown'}`);
  }
  return data.signedUrl;
}

export async function insertMediaAssetRecord(params: {
  id?: string;
  bucket: typeof PUBLIC_MEDIA_BUCKET | typeof PRIVATE_MEDIA_BUCKET;
  visibility: 'public' | 'private';
  storagePath: string;
  filename: string;
  originalName: string;
  mimeType: string;
  mediaType: 'image' | 'video' | 'document';
  sizeBytes: number;
  width?: number | null;
  height?: number | null;
  url: string;
  altText: string;
  title: string;
}): Promise<MediaAssetRecord> {
  const supabase = getSupabaseAdmin();
  const id = params.id || crypto.randomUUID();
  const now = new Date().toISOString();

  const { error } = await supabase.from('media_assets').insert({
    id,
    bucket: params.bucket,
    visibility: params.visibility,
    storage_path: params.storagePath,
    filename: params.filename,
    original_name: params.originalName,
    mime_type: params.mimeType,
    media_type: params.mediaType,
    size_bytes: params.sizeBytes,
    width: params.width ?? null,
    height: params.height ?? null,
    url: params.url,
    alt_text: params.altText,
    title: params.title,
    status: 'published',
    created_at: now,
  });

  if (error) {
    throw new Error(`Gagal mencatat media asset: ${error.message}`);
  }

  return {
    id,
    filename: params.filename,
    originalName: params.originalName,
    mimeType: params.mimeType,
    mediaType: params.mediaType === 'video' ? 'video' : 'image',
    sizeBytes: params.sizeBytes,
    width: params.width ?? undefined,
    height: params.height ?? undefined,
    url: params.url,
    altText: params.altText,
    title: params.title,
    createdAt: now,
  };
}

export async function updateMediaAssetMeta(
  id: string,
  title: string,
  altText: string
): Promise<MediaAssetRecord[]> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('media_assets')
    .update({ title, alt_text: altText })
    .eq('id', id);
  if (error) throw new Error(error.message);
  return listMediaAssets();
}

export async function findMediaReferences(url: string, mediaAssetId: string): Promise<string[]> {
  const refs: string[] = [];
  const supabase = getSupabaseAdmin();

  const { data: doc } = await supabase
    .from('cms_documents')
    .select('draft_json, published_json')
    .eq('doc_key', 'main')
    .maybeSingle();

  if (doc) {
    const serialized = `${JSON.stringify(doc.draft_json || {})}${JSON.stringify(doc.published_json || {})}`;
    if (serialized.includes(url)) {
      refs.push('Pengaturan Website / Halaman / Brosur');
    }
  }

  const { count: photoCount } = await supabase
    .from('gallery_photos')
    .select('id', { count: 'exact', head: true })
    .or(`image_url.eq.${url},media_asset_id.eq.${mediaAssetId}`);
  if ((photoCount || 0) > 0) refs.push(`Galeri Foto (${photoCount} item)`);

  const { count: videoCount } = await supabase
    .from('gallery_videos')
    .select('id', { count: 'exact', head: true })
    .or(`video_url.eq.${url},thumbnail_url.eq.${url},media_asset_id.eq.${mediaAssetId}`);
  if ((videoCount || 0) > 0) refs.push(`Galeri Video (${videoCount} item)`);

  const { count: artCount } = await supabase
    .from('articles')
    .select('id', { count: 'exact', head: true })
    .eq('cover_url', url);
  if ((artCount || 0) > 0) refs.push(`Berita / Artikel (${artCount} item)`);

  return refs;
}

export async function deleteMediaAssetById(
  id: string,
  force: boolean
): Promise<
  | { deleted: true; filename: string; mediaAssets: MediaAssetRecord[] }
  | { deleted: false; notFound?: boolean; references?: string[] }
> {
  const supabase = getSupabaseAdmin();
  const { data: row } = await supabase
    .from('media_assets')
    .select('id, bucket, storage_path, filename, url')
    .eq('id', id)
    .maybeSingle();

  if (!row) {
    return { deleted: false, notFound: true };
  }

  const refs = await findMediaReferences(String(row.url), String(row.id));
  if (refs.length > 0 && !force) {
    return { deleted: false, references: refs };
  }

  if (row.storage_path) {
    const bucket =
      row.bucket === PRIVATE_MEDIA_BUCKET ? PRIVATE_MEDIA_BUCKET : PUBLIC_MEDIA_BUCKET;
    await supabase.storage.from(bucket).remove([String(row.storage_path)]);
  }

  await supabase.from('media_assets').delete().eq('id', id);
  const mediaAssets = await listMediaAssets();
  return { deleted: true, filename: String(row.filename), mediaAssets };
}

// =============================================================================
// AUDIT LOGS
// =============================================================================

export async function logAudit(
  action: string,
  entity: string,
  summary: string,
  ipAddress = ''
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdmin();
  await supabase.from('audit_logs').insert({
    action,
    entity,
    summary,
    ip_address: ipAddress,
  });
}

export async function listAuditLogs(limit = 40): Promise<AuditLogEntry[]> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('audit_logs')
    .select('id, action, entity, summary, ip_address, created_at')
    .order('id', { ascending: false })
    .limit(limit);

  return (data || []).map((r) => ({
    id: Number(r.id),
    action: String(r.action),
    target: String(r.entity || ''),
    detail: String(r.summary || ''),
    ipAddress: String(r.ip_address || ''),
    createdAt: String(r.created_at),
  }));
}
