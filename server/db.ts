import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { DEFAULT_CMS_DOCUMENT, INITIAL_GALLERY_CATEGORIES } from '../src/data/cmsDefaults';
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
} from '../src/types/cms';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'pqps.db');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Run relational schema initialization
const schemaPath = path.resolve(process.cwd(), 'database', 'schema.sql');
if (fs.existsSync(schemaPath)) {
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
}

// Seed initial CMS document & 15 gallery categories idempotently
function seedInitialData() {
  const now = new Date().toISOString();

  const existingDoc = db
    .prepare('SELECT doc_key FROM cms_documents WHERE doc_key = ?')
    .get('main');

  if (!existingDoc) {
    const payload = JSON.stringify({ ...DEFAULT_CMS_DOCUMENT, updatedAt: now });
    db.prepare(
      'INSERT INTO cms_documents (doc_key, draft_json, published_json, updated_at) VALUES (?, ?, ?, ?)'
    ).run('main', payload, payload, now);

    db.prepare(
      'INSERT OR REPLACE INTO site_settings (id, draft_json, published_json, updated_at) VALUES (1, ?, ?, ?)'
    ).run(
      JSON.stringify(DEFAULT_CMS_DOCUMENT.site),
      JSON.stringify(DEFAULT_CMS_DOCUMENT.site),
      now
    );

    db.prepare(
      'INSERT OR REPLACE INTO theme_settings (id, preset, draft_json, published_json, updated_at) VALUES (1, ?, ?, ?, ?)'
    ).run(
      DEFAULT_CMS_DOCUMENT.theme.preset,
      JSON.stringify(DEFAULT_CMS_DOCUMENT.theme),
      JSON.stringify(DEFAULT_CMS_DOCUMENT.theme),
      now
    );

    db.prepare(
      'INSERT INTO content_revisions (label, status, snapshot_json, created_at) VALUES (?, ?, ?, ?)'
    ).run('Migrasi Awal PQPS V2.0', 'published', payload, now);
  }

  const catCountRow = db.prepare('SELECT COUNT(*) as cnt FROM categories').get() as { cnt: number };
  if (catCountRow.cnt === 0) {
    const insertCat = db.prepare(
      'INSERT OR IGNORE INTO categories (id, name, slug, sort_order) VALUES (?, ?, ?, ?)'
    );
    const tx = db.transaction((cats: GalleryCategory[]) => {
      for (const c of cats) {
        insertCat.run(c.id, c.name, c.slug, c.sortOrder);
      }
    });
    tx(INITIAL_GALLERY_CATEGORIES);
  }
}

seedInitialData();

function deepMergeWithDefaults(raw: Partial<CmsDocumentPayload>): CmsDocumentPayload {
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
    futureGeneration: { ...DEFAULT_CMS_DOCUMENT.futureGeneration, ...(raw.futureGeneration || {}) },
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
  };
}

export function getPublishedCms(): CmsDocumentPayload {
  const row = db
    .prepare('SELECT published_json FROM cms_documents WHERE doc_key = ?')
    .get('main') as { published_json: string } | undefined;
  if (!row) return DEFAULT_CMS_DOCUMENT;
  return deepMergeWithDefaults(JSON.parse(row.published_json));
}

export function getDraftCms(): CmsDocumentPayload {
  const row = db
    .prepare('SELECT draft_json FROM cms_documents WHERE doc_key = ?')
    .get('main') as { draft_json: string } | undefined;
  if (!row) return DEFAULT_CMS_DOCUMENT;
  return deepMergeWithDefaults(JSON.parse(row.draft_json));
}

export function saveDraftCms(payload: CmsDocumentPayload, label = 'Simpan Draft'): CmsDocumentPayload {
  const now = new Date().toISOString();
  const merged = deepMergeWithDefaults({ ...payload, updatedAt: now });
  const serialized = JSON.stringify(merged);

  db.prepare('UPDATE cms_documents SET draft_json = ?, updated_at = ? WHERE doc_key = ?').run(
    serialized,
    now,
    'main'
  );
  db.prepare('UPDATE site_settings SET draft_json = ?, updated_at = ? WHERE id = 1').run(
    JSON.stringify(merged.site),
    now
  );
  db.prepare(
    'UPDATE theme_settings SET preset = ?, draft_json = ?, updated_at = ? WHERE id = 1'
  ).run(merged.theme.preset, JSON.stringify(merged.theme), now);

  db.prepare(
    'INSERT INTO content_revisions (label, status, snapshot_json, created_at) VALUES (?, ?, ?, ?)'
  ).run(label, 'draft', serialized, now);

  return merged;
}

export function publishDraftCms(label = 'Publikasi Perubahan'): CmsDocumentPayload {
  const now = new Date().toISOString();
  const draft = getDraftCms();
  const merged = { ...draft, updatedAt: now };
  const serialized = JSON.stringify(merged);

  db.prepare(
    'UPDATE cms_documents SET draft_json = ?, published_json = ?, updated_at = ? WHERE doc_key = ?'
  ).run(serialized, serialized, now, 'main');
  db.prepare(
    'UPDATE site_settings SET draft_json = ?, published_json = ?, updated_at = ? WHERE id = 1'
  ).run(JSON.stringify(merged.site), JSON.stringify(merged.site), now);
  db.prepare(
    'UPDATE theme_settings SET preset = ?, draft_json = ?, published_json = ?, updated_at = ? WHERE id = 1'
  ).run(merged.theme.preset, JSON.stringify(merged.theme), JSON.stringify(merged.theme), now);

  db.prepare(
    'INSERT INTO content_revisions (label, status, snapshot_json, created_at) VALUES (?, ?, ?, ?)'
  ).run(label, 'published', serialized, now);

  return merged;
}

export function listRevisions(limit = 25): CmsRevisionSummary[] {
  const rows = db
    .prepare(
      'SELECT id, label, status, created_at as createdAt FROM content_revisions ORDER BY id DESC LIMIT ?'
    )
    .all(limit) as CmsRevisionSummary[];
  return rows;
}

export function restoreRevisionToDraft(revisionId: number): CmsDocumentPayload | null {
  const row = db
    .prepare('SELECT label, snapshot_json FROM content_revisions WHERE id = ?')
    .get(revisionId) as { label: string; snapshot_json: string } | undefined;
  if (!row) return null;
  const parsed = deepMergeWithDefaults(JSON.parse(row.snapshot_json));
  return saveDraftCms(parsed, `Restore dari versi #${revisionId} (${row.label})`);
}

export function logAudit(action: string, target: string, detail: string, ipAddress: string): void {
  db.prepare(
    'INSERT INTO audit_logs (action, target, detail, ip_address, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(action, target, detail, ipAddress, new Date().toISOString());
}

export function listAuditLogs(limit = 40): AuditLogEntry[] {
  return db
    .prepare(
      'SELECT id, action, target, detail, ip_address as ipAddress, created_at as createdAt FROM audit_logs ORDER BY id DESC LIMIT ?'
    )
    .all(limit) as AuditLogEntry[];
}

// Gallery Categories
export function listCategories(): GalleryCategory[] {
  return db
    .prepare('SELECT id, name, slug, sort_order as sortOrder FROM categories ORDER BY sort_order ASC, name ASC')
    .all() as GalleryCategory[];
}

// Albums
export function listAlbums(onlyPublished = false): GalleryAlbum[] {
  const sql = onlyPublished
    ? "SELECT id, title, slug, description, cover_media_id as coverMediaId, cover_url as coverUrl, category_id as categoryId, event_date as eventDate, status, created_at as createdAt FROM albums WHERE status = 'published' ORDER BY event_date DESC, created_at DESC"
    : 'SELECT id, title, slug, description, cover_media_id as coverMediaId, cover_url as coverUrl, category_id as categoryId, event_date as eventDate, status, created_at as createdAt FROM albums ORDER BY created_at DESC';
  return db.prepare(sql).all() as GalleryAlbum[];
}

// Photos
export function listPhotos(onlyPublished = false): GalleryPhoto[] {
  const sql = onlyPublished
    ? "SELECT id, title, slug, description, image_url as imageUrl, thumbnail_url as thumbnailUrl, media_asset_id as mediaAssetId, event_date as eventDate, category_id as categoryId, album_id as albumId, alt_text as altText, featured, sort_order as sortOrder, parental_consent as parentalConsent, status, created_at as createdAt, updated_at as updatedAt FROM photos WHERE status = 'published' AND parental_consent = 1 ORDER BY featured DESC, sort_order ASC, created_at DESC"
    : 'SELECT id, title, slug, description, image_url as imageUrl, thumbnail_url as thumbnailUrl, media_asset_id as mediaAssetId, event_date as eventDate, category_id as categoryId, album_id as albumId, alt_text as altText, featured, sort_order as sortOrder, parental_consent as parentalConsent, status, created_at as createdAt, updated_at as updatedAt FROM photos ORDER BY sort_order ASC, created_at DESC';
  const rows = db.prepare(sql).all() as Array<
    Omit<GalleryPhoto, 'featured' | 'parentalConsent'> & {
      featured: number;
      parentalConsent: number;
    }
  >;
  return rows.map((r) => ({
    ...r,
    featured: Boolean(r.featured),
    parentalConsent: Boolean(r.parentalConsent),
  }));
}

// Videos
export function listVideos(onlyPublished = false): GalleryVideo[] {
  const sql = onlyPublished
    ? "SELECT id, title, slug, description, source_type as sourceType, video_url as videoUrl, embed_url as embedUrl, thumbnail_url as thumbnailUrl, media_asset_id as mediaAssetId, category_id as categoryId, event_date as eventDate, featured, parental_consent as parentalConsent, status, created_at as createdAt, updated_at as updatedAt FROM videos WHERE status = 'published' AND parental_consent = 1 ORDER BY featured DESC, created_at DESC"
    : 'SELECT id, title, slug, description, source_type as sourceType, video_url as videoUrl, embed_url as embedUrl, thumbnail_url as thumbnailUrl, media_asset_id as mediaAssetId, category_id as categoryId, event_date as eventDate, featured, parental_consent as parentalConsent, status, created_at as createdAt, updated_at as updatedAt FROM videos ORDER BY created_at DESC';
  const rows = db.prepare(sql).all() as Array<
    Omit<GalleryVideo, 'featured' | 'parentalConsent'> & {
      featured: number;
      parentalConsent: number;
    }
  >;
  return rows.map((r) => ({
    ...r,
    featured: Boolean(r.featured),
    parentalConsent: Boolean(r.parentalConsent),
  }));
}

// Media Assets
export function listMediaAssets(): MediaAssetRecord[] {
  return db
    .prepare(
      'SELECT id, filename, original_name as originalName, mime_type as mimeType, media_type as mediaType, size_bytes as sizeBytes, width, height, url, alt_text as altText, title, created_at as createdAt FROM media_assets ORDER BY created_at DESC'
    )
    .all() as MediaAssetRecord[];
}

export function findMediaReferences(url: string, mediaId: string): string[] {
  const refs: string[] = [];
  const cmsDraftStr = JSON.stringify(getDraftCms());
  if (cmsDraftStr.includes(url)) refs.push('Konten / Pengaturan Website');

  const photoRef = db
    .prepare('SELECT COUNT(*) as cnt FROM photos WHERE image_url = ? OR media_asset_id = ?')
    .get(url, mediaId) as { cnt: number };
  if (photoRef.cnt > 0) refs.push(`Galeri Foto (${photoRef.cnt})`);

  const videoRef = db
    .prepare(
      'SELECT COUNT(*) as cnt FROM videos WHERE video_url = ? OR thumbnail_url = ? OR media_asset_id = ?'
    )
    .get(url, url, mediaId) as { cnt: number };
  if (videoRef.cnt > 0) refs.push(`Galeri Video (${videoRef.cnt})`);

  const articleRef = db
    .prepare('SELECT COUNT(*) as cnt FROM articles WHERE cover_url = ?')
    .get(url) as { cnt: number };
  if (articleRef.cnt > 0) refs.push(`Berita & Artikel (${articleRef.cnt})`);

  return refs;
}

// Articles
export function listArticles(onlyPublished = false): CmsArticle[] {
  const sql = onlyPublished
    ? "SELECT id, title, slug, cover_url as coverUrl, excerpt, body, category, author, published_date as publishedDate, video_url as videoUrl, seo_title as seoTitle, meta_description as metaDescription, status, updated_at as updatedAt FROM articles WHERE status = 'published' ORDER BY published_date DESC, updated_at DESC"
    : 'SELECT id, title, slug, cover_url as coverUrl, excerpt, body, category, author, published_date as publishedDate, video_url as videoUrl, seo_title as seoTitle, meta_description as metaDescription, status, updated_at as updatedAt FROM articles ORDER BY updated_at DESC';
  return db.prepare(sql).all() as CmsArticle[];
}
