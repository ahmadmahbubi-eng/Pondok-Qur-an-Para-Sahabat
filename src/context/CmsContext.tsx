import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_CMS_DOCUMENT, INITIAL_GALLERY_CATEGORIES } from '../data/cmsDefaults';
import type {
  AuditLogEntry,
  CmsArticle,
  CmsDocumentPayload,
  CmsPublicBundle,
  CmsRevisionSummary,
  GalleryAlbum,
  GalleryCategory,
  GalleryPhoto,
  GalleryVideo,
  MediaAssetRecord,
  ThemeSettings,
} from '../types/cms';

export interface AdminBootstrapData {
  draft: CmsDocumentPayload;
  published: CmsDocumentPayload;
  categories: GalleryCategory[];
  albums: GalleryAlbum[];
  photos: GalleryPhoto[];
  videos: GalleryVideo[];
  mediaAssets: MediaAssetRecord[];
  articles: CmsArticle[];
  revisions: CmsRevisionSummary[];
  auditLogs: AuditLogEntry[];
  storageInfo: {
    databaseEngine: string;
    objectStorage: string;
    maxImageSizeMb: number;
    maxVideoSizeMb: number;
  };
}

export type SystemHealthState =
  | 'checking'
  | 'ready'
  | 'api_unavailable'
  | 'env_incomplete'
  | 'db_unreachable'
  | 'schema_missing';

interface CmsContextValue {
  cms: CmsDocumentPayload;
  galleryCategories: GalleryCategory[];
  galleryAlbums: GalleryAlbum[];
  photos: GalleryPhoto[];
  videos: GalleryVideo[];
  articles: CmsArticle[];
  loading: boolean;
  isAdmin: boolean;
  needsInitialSetup: boolean;
  authChecked: boolean;
  backendAvailable: boolean;
  supabaseConfigured: boolean;
  needsDatabaseMigration: boolean;
  systemStatus: SystemHealthState;
  statusMessage: string;
  missingEnvVars: string[];
  previewDraft: boolean;
  setPreviewDraft: (val: boolean) => void;
  inlineEditOpen: boolean;
  setInlineEditOpen: (val: boolean) => void;
  activeInlineSection: string | null;
  setActiveInlineSection: (sectionId: string | null) => void;
  liveThemeOverride: ThemeSettings | null;
  setLiveThemeOverride: (theme: ThemeSettings | null) => void;
  refreshPublic: (useDraft?: boolean) => Promise<void>;
  refreshAuthStatus: () => Promise<boolean>;
  adminFetch: <T = unknown>(url: string, init?: RequestInit) => Promise<T>;
  loginAdmin: (password: string) => Promise<{ ok: boolean; error?: string }>;
  setupInitialPassword: (
    password: string,
    confirmPassword: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

const CmsContext = createContext<CmsContextValue | null>(null);

function applyThemeCssVariables(theme: ThemeSettings) {
  const root = document.documentElement;
  root.style.setProperty('--pqps-deep-forest', theme.primaryColor);
  root.style.setProperty('--pqps-emerald', theme.secondaryColor);
  root.style.setProperty('--pqps-lime', theme.accentColor);
  root.style.setProperty('--pqps-soft-white', theme.backgroundColor);
  root.style.setProperty('--pqps-text-color', theme.textColor);
  root.style.setProperty('--pqps-heading-color', theme.headingColor);
  root.style.setProperty('--pqps-btn-bg', theme.buttonBgColor);
  root.style.setProperty('--pqps-btn-text', theme.buttonTextColor);
  root.style.setProperty('--pqps-header-bg', theme.headerBgColor);
  root.style.setProperty('--pqps-footer-bg', theme.footerBgColor);
  root.style.setProperty('--pqps-radius', `${theme.borderRadius}px`);
  root.style.setProperty('--pqps-ornament-opacity', String(theme.ornamentIntensity / 100));
  root.style.setProperty('--pqps-base-font-size', `${theme.baseFontSize}px`);
  root.style.setProperty('--pqps-heading-weight', String(theme.headingWeight));
  root.style.setProperty(
    '--pqps-heading-font',
    `"${theme.headingFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
  );
  root.style.setProperty(
    '--pqps-body-font',
    `"${theme.bodyFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
  );
  root.dataset.pattern = theme.backgroundPattern;
  root.dataset.spacing = theme.sectionSpacing;
  root.dataset.animations = theme.animationsEnabled ? 'on' : 'off';
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [bundle, setBundle] = useState<CmsPublicBundle>({
    cms: DEFAULT_CMS_DOCUMENT,
    galleryCategories: INITIAL_GALLERY_CATEGORIES,
    galleryAlbums: [],
    photos: [],
    videos: [],
    articles: [],
  });
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(true);
  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [needsDatabaseMigration, setNeedsDatabaseMigration] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemHealthState>('checking');
  const [statusMessage, setStatusMessage] = useState('');
  const [missingEnvVars, setMissingEnvVars] = useState<string[]>([]);
  // In-memory-only session token fallback (never stored in localStorage or sessionStorage)
  const [memoryToken, setMemoryToken] = useState<string | null>(null);
  const [previewDraft, setPreviewDraft] = useState(false);
  const [inlineEditOpen, setInlineEditOpen] = useState(false);
  const [activeInlineSection, setActiveInlineSection] = useState<string | null>(null);
  const [liveThemeOverride, setLiveThemeOverride] = useState<ThemeSettings | null>(null);

  const adminFetch = useCallback(
    async <T = unknown,>(url: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers || {});
      headers.set('X-Requested-With', 'XMLHttpRequest');
      if (memoryToken) {
        headers.set('Authorization', `Bearer ${memoryToken}`);
      }
      if (!(init.body instanceof FormData) && init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, {
        ...init,
        headers,
        credentials: 'include',
      });
      if (!isJsonResponse(res)) {
        setBackendAvailable(false);
        throw new Error('Backend API /api PQPS Smart CMS belum merespons.');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401) {
          setIsAdmin(false);
          setMemoryToken(null);
        }
        if ((data as { supabaseConfigured?: boolean }).supabaseConfigured === false) {
          setSupabaseConfigured(false);
        }
        throw new Error((data as { error?: string }).error || `Permintaan gagal (${res.status})`);
      }
      return data as T;
    },
    [memoryToken]
  );

  const refreshPublic = useCallback(
    async (useDraft = previewDraft) => {
      try {
        const headers = new Headers();
        if (memoryToken) headers.set('Authorization', `Bearer ${memoryToken}`);
        const url = useDraft ? '/api/public/bootstrap?preview=draft' : '/api/public/bootstrap';
        const res = await fetch(url, { credentials: 'include', headers });
        if (res.ok && isJsonResponse(res)) {
          const data = (await res.json()) as CmsPublicBundle & {
            supabaseConfigured?: boolean;
            needsDatabaseMigration?: boolean;
          };
          if (data && data.cms) {
            setBundle(data);
          }
          if (typeof data.supabaseConfigured === 'boolean') {
            setSupabaseConfigured(data.supabaseConfigured);
          }
          if (typeof data.needsDatabaseMigration === 'boolean') {
            setNeedsDatabaseMigration(data.needsDatabaseMigration);
          }
        }
      } catch {
        // Fallback gracefully to bundled default PQPS data if backend is momentarily unavailable
      } finally {
        setLoading(false);
      }
    },
    [memoryToken, previewDraft]
  );

  const refreshAuthStatus = useCallback(async (): Promise<boolean> => {
    try {
      const headers = new Headers();
      if (memoryToken) headers.set('Authorization', `Bearer ${memoryToken}`);
      const res = await fetch('/api/admin/auth/status', {
        credentials: 'include',
        headers,
      });
      if (isJsonResponse(res)) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          needsInitialSetup?: boolean;
          supabaseConfigured?: boolean;
          needsDatabaseMigration?: boolean;
          systemStatus?: SystemHealthState;
          statusMessage?: string;
          missingEnvVars?: string[];
        };
        const resolvedStatus: SystemHealthState =
          data.systemStatus ||
          (data.supabaseConfigured === false
            ? 'env_incomplete'
            : data.needsDatabaseMigration
            ? 'schema_missing'
            : 'ready');

        setBackendAvailable(true);
        setSystemStatus(resolvedStatus);
        setStatusMessage(data.statusMessage || '');
        setMissingEnvVars(Array.isArray(data.missingEnvVars) ? data.missingEnvVars : []);
        setSupabaseConfigured(resolvedStatus !== 'env_incomplete');
        setNeedsDatabaseMigration(resolvedStatus === 'schema_missing');
        setIsAdmin(Boolean(data.authenticated));
        setNeedsInitialSetup(Boolean(data.needsInitialSetup));
        setAuthChecked(true);
        return Boolean(data.authenticated);
      }
      setBackendAvailable(false);
      setSystemStatus('api_unavailable');
      setStatusMessage(
        'Endpoint API /api tidak mengembalikan respons JSON. Pastikan Vercel Serverless Function api/index.ts terdeploy aktif.'
      );
      setMissingEnvVars([]);
    } catch {
      setBackendAvailable(false);
      setSystemStatus('api_unavailable');
      setStatusMessage(
        'Tidak dapat menjangkau endpoint API /api. Periksa koneksi jaringan atau status deployment backend Vercel.'
      );
      setMissingEnvVars([]);
    }
    setIsAdmin(false);
    setAuthChecked(true);
    return false;
  }, [memoryToken]);

  useEffect(() => {
    refreshAuthStatus();
  }, [refreshAuthStatus]);

  useEffect(() => {
    refreshPublic(previewDraft);
  }, [refreshPublic, previewDraft]);

  useEffect(() => {
    const activeTheme = liveThemeOverride || bundle.cms.theme;
    if (activeTheme) {
      applyThemeCssVariables(activeTheme);
    }
  }, [bundle.cms.theme, liveThemeOverride]);

  const loginAdmin = useCallback(
    async (password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/auth/login', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({ password }),
        });
        if (!isJsonResponse(res)) {
          setBackendAvailable(false);
          return {
            ok: false,
            error: 'Backend API /api PQPS Smart CMS tidak merespons.',
          };
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data.supabaseConfigured === false) setSupabaseConfigured(false);
          return { ok: false, error: data.error || 'Gagal login.' };
        }
        if (data.token) setMemoryToken(data.token);
        setBackendAvailable(true);
        setSupabaseConfigured(true);
        setIsAdmin(true);
        setNeedsInitialSetup(false);
        return { ok: true };
      } catch {
        setBackendAvailable(false);
        return { ok: false, error: 'Tidak dapat terhubung ke server autentikasi PQPS.' };
      }
    },
    []
  );

  const setupInitialPassword = useCallback(
    async (
      password: string,
      confirmPassword: string
    ): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await fetch('/api/admin/auth/setup', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({ password, confirmPassword }),
        });
        if (!isJsonResponse(res)) {
          setBackendAvailable(false);
          return {
            ok: false,
            error: 'Backend API /api PQPS Smart CMS tidak merespons.',
          };
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data.supabaseConfigured === false) setSupabaseConfigured(false);
          return { ok: false, error: data.error || 'Gagal mengatur kata sandi awal.' };
        }
        if (data.token) setMemoryToken(data.token);
        setBackendAvailable(true);
        setSupabaseConfigured(true);
        setIsAdmin(true);
        setNeedsInitialSetup(false);
        return { ok: true };
      } catch {
        setBackendAvailable(false);
        return { ok: false, error: 'Tidak dapat terhubung ke server PQPS.' };
      }
    },
    []
  );

  const logoutAdmin = useCallback(async () => {
    try {
      await adminFetch('/api/admin/auth/logout', { method: 'POST' });
    } catch {
      // continue cleanup
    } finally {
      setIsAdmin(false);
      setMemoryToken(null);
      setPreviewDraft(false);
      setInlineEditOpen(false);
      setActiveInlineSection(null);
      setLiveThemeOverride(null);
      refreshPublic(false);
    }
  }, [adminFetch, refreshPublic]);

  const value = useMemo<CmsContextValue>(
    () => ({
      cms: bundle.cms,
      galleryCategories: bundle.galleryCategories,
      galleryAlbums: bundle.galleryAlbums,
      photos: bundle.photos,
      videos: bundle.videos,
      articles: bundle.articles,
      loading,
      isAdmin,
      needsInitialSetup,
      authChecked,
      backendAvailable,
      supabaseConfigured,
      needsDatabaseMigration,
      systemStatus,
      statusMessage,
      missingEnvVars,
      previewDraft,
      setPreviewDraft,
      inlineEditOpen,
      setInlineEditOpen,
      activeInlineSection,
      setActiveInlineSection,
      liveThemeOverride,
      setLiveThemeOverride,
      refreshPublic,
      refreshAuthStatus,
      adminFetch,
      loginAdmin,
      setupInitialPassword,
      logoutAdmin,
    }),
    [
      bundle,
      loading,
      isAdmin,
      needsInitialSetup,
      authChecked,
      backendAvailable,
      supabaseConfigured,
      needsDatabaseMigration,
      systemStatus,
      statusMessage,
      missingEnvVars,
      previewDraft,
      inlineEditOpen,
      activeInlineSection,
      liveThemeOverride,
      refreshPublic,
      refreshAuthStatus,
      adminFetch,
      loginAdmin,
      setupInitialPassword,
      logoutAdmin,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}
