import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import { DEFAULT_CMS_DOCUMENT, INITIAL_GALLERY_CATEGORIES, THEME_PRESETS } from '../src/data/cmsDefaults.js';
import {
  bootstrapAdminCredentialFromEnvIfEmpty,
  checkSystemHealth,
  countRecentFailedLoginsInDb,
  createAdminSession,
  createAlbum,
  createArticle,
  createCategory,
  createPhoto,
  createPrivateSignedReadUrl,
  createSignedUploadUrl,
  createVideo,
  deleteAdminSessionByHash,
  deleteAlbum,
  deleteArticle,
  deleteCategory,
  deleteMediaAssetById,
  deletePhoto,
  deleteVideo,
  getAdminCredential,
  getDraftCms,
  getPublishedCms,
  getSupabaseUrl,
  insertMediaAssetRecord,
  isSupabaseConfigured,
  listAlbums,
  listArticles,
  listAuditLogs,
  listCategories,
  listMediaAssets,
  listPhotos,
  listRevisions,
  listVideos,
  logAudit,
  PRIVATE_MEDIA_BUCKET,
  PUBLIC_MEDIA_BUCKET,
  publishDraftCms,
  restoreRevisionToDraft,
  revokeAllAdminSessions,
  saveAdminCredential,
  saveDraftCms,
  updateArticle,
  updateCategory,
  updateMediaAssetMeta,
  updatePhoto,
  updateVideo,
  uploadFileToSupabaseStorage,
  validateAdminSessionInDb,
} from './supabaseStore.js';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  detectSafeImageMime,
  evaluatePasswordStrength,
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  isSafeUrl,
  isValidMp4Buffer,
  isValidPdfBuffer,
  parseSafeVideoEmbed,
  recordFailedLogin,
  sanitizePlainOrRichText,
  slugify,
  verifyPassword,
  verifySignedSessionTokenFormat,
} from './security.js';

const SESSION_COOKIE_NAME = 'pqps_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4']);
const ALLOWED_DOC_MIMES = new Set(['application/pdf']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 20,
  },
});

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function setSessionCookie(res: Response, rawToken: string): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(
      rawToken
    )}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function extractRawToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  return null;
}

async function isValidAdminSession(req: Request): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const rawToken = extractRawToken(req);
  if (!rawToken) return false;
  if (!verifySignedSessionTokenFormat(rawToken)) return false;

  const tokenHash = hashSessionToken(rawToken);
  return validateAdminSessionInDb(tokenHash);
}

function verifyCsrfProtection(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return true;
  }
  if (
    typeof req.headers.authorization === 'string' &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    return true;
  }
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  return false;
}

function requireSupabase(_req: Request, res: Response, next: NextFunction): void {
  if (!isSupabaseConfigured()) {
    res.status(503).json({
      error:
        'Supabase belum dikonfigurasi pada server. Atur SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY serta jalankan supabase/setup.sql.',
      supabaseConfigured: false,
    });
    return;
  }
  next();
}

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(503).json({
      error:
        'Supabase belum dikonfigurasi pada server. Atur SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY terlebih dahulu.',
      supabaseConfigured: false,
    });
    return;
  }
  if (!verifyCsrfProtection(req)) {
    res.status(403).json({ error: 'Permintaan ditolak oleh perlindungan CSRF.' });
    return;
  }
  try {
    const valid = await isValidAdminSession(req);
    if (!valid) {
      res
        .status(401)
        .json({ error: 'Sesi admin tidak valid atau telah berakhir. Silakan login kembali.' });
      return;
    }
    next();
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Gagal memverifikasi sesi admin.',
    });
  }
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cookieParser());
  app.use(express.json({ limit: '4mb' }));

  // Basic security headers (without X-Frame-Options so iframe preview works cleanly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // =========================================================================
  // HEALTH CHECK & API ROOT
  // =========================================================================
  app.get('/api', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      service: 'PQPS Digital Ecosystem V2.2 API',
      healthEndpoint: '/api/health',
    });
  });

  app.get('/api/health', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const report = await checkSystemHealth();
    res.status(200).json(report);
  });

  // =========================================================================
  // PUBLIC READ-ONLY API (Strictly published content only)
  // =========================================================================
  app.get('/api/public/bootstrap', async (req, res) => {
    if (!isSupabaseConfigured()) {
      res.json({
        cms: DEFAULT_CMS_DOCUMENT,
        galleryCategories: INITIAL_GALLERY_CATEGORIES,
        galleryAlbums: [],
        photos: [],
        videos: [],
        articles: [],
        isDraftPreview: false,
        supabaseConfigured: false,
      });
      return;
    }

    try {
      const wantsDraftPreview =
        req.query.preview === 'draft' && (await isValidAdminSession(req));
      const [cms, galleryCategories, galleryAlbums, photos, videos, articles] = await Promise.all([
        wantsDraftPreview ? getDraftCms() : getPublishedCms(),
        listCategories(),
        listAlbums(!wantsDraftPreview),
        listPhotos(!wantsDraftPreview),
        listVideos(!wantsDraftPreview),
        listArticles(!wantsDraftPreview),
      ]);

      res.json({
        cms,
        galleryCategories,
        galleryAlbums,
        photos,
        videos,
        articles,
        isDraftPreview: wantsDraftPreview,
        supabaseConfigured: true,
      });
    } catch {
      // Fall back gracefully if SQL migration hasn't been executed yet
      res.json({
        cms: DEFAULT_CMS_DOCUMENT,
        galleryCategories: INITIAL_GALLERY_CATEGORIES,
        galleryAlbums: [],
        photos: [],
        videos: [],
        articles: [],
        isDraftPreview: false,
        supabaseConfigured: true,
        needsDatabaseMigration: true,
      });
    }
  });

  // =========================================================================
  // ADMIN AUTHENTICATION (Password-Only, Supabase Scrypt, No Env Overwrite)
  // =========================================================================
  app.get('/api/admin/auth/status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const health = await checkSystemHealth();

    if (health.status !== 'ready') {
      res.status(200).json({
        authenticated: false,
        needsInitialSetup: false,
        systemStatus: health.status,
        statusMessage: health.message,
        missingEnvVars: health.missingEnvVars,
        checks: health.checks,
        supabaseConfigured: health.status !== 'env_incomplete',
        needsDatabaseMigration: health.status === 'schema_missing',
      });
      return;
    }

    try {
      const authenticated = await isValidAdminSession(req);
      const cred = await bootstrapAdminCredentialFromEnvIfEmpty();
      res.status(200).json({
        authenticated,
        needsInitialSetup: !cred,
        systemStatus: 'ready',
        statusMessage: health.message,
        missingEnvVars: [],
        checks: health.checks,
        supabaseConfigured: true,
        needsDatabaseMigration: false,
      });
    } catch {
      res.status(200).json({
        authenticated: false,
        needsInitialSetup: false,
        systemStatus: 'db_unreachable',
        statusMessage:
          'Database Supabase belum dapat diakses saat memeriksa status autentikasi admin.',
        missingEnvVars: [],
        checks: health.checks,
        supabaseConfigured: true,
        needsDatabaseMigration: false,
      });
    }
  });

  // One-time secure first-run password setup (locked permanently once configured)
  app.post('/api/admin/auth/setup', requireSupabase, async (req, res) => {
    if (!verifyCsrfProtection(req)) {
      res.status(403).json({ error: 'Permintaan ditolak oleh perlindungan CSRF.' });
      return;
    }
    try {
      const existing = await bootstrapAdminCredentialFromEnvIfEmpty();
      if (existing) {
        res.status(403).json({ error: 'Kata sandi admin sudah terkonfigurasi.' });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const confirmPassword =
        typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

      const check = evaluatePasswordStrength(password);
      if (!check.valid) {
        res.status(400).json({ error: check.message });
        return;
      }
      if (password !== confirmPassword) {
        res.status(400).json({ error: 'Konfirmasi kata sandi tidak cocok.' });
        return;
      }

      const { hash, salt } = hashPassword(password);
      await saveAdminCredential(hash, salt);

      const rawToken = generateSessionToken();
      const tokenHash = hashSessionToken(rawToken);
      const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
      const ip = getClientIp(req);

      await createAdminSession({
        tokenHash,
        ipAddress: ip,
        userAgent: String(req.headers['user-agent'] || ''),
        expiresAt,
      });

      setSessionCookie(res, rawToken);
      await logAudit('AUTH_SETUP', 'admin', 'Konfigurasi kata sandi admin awal selesai', ip);
      res.json({ ok: true, token: rawToken, expiresAt });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal menyimpan kata sandi admin awal.',
      });
    }
  });

  app.post('/api/admin/auth/login', requireSupabase, async (req, res) => {
    if (!verifyCsrfProtection(req)) {
      res.status(403).json({ error: 'Permintaan ditolak oleh perlindungan CSRF.' });
      return;
    }

    const ip = getClientIp(req);
    const memLimit = checkLoginRateLimit(ip);
    if (!memLimit.allowed) {
      res.status(429).json({
        error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(
          memLimit.retryAfterSec / 60
        )} menit.`,
      });
      return;
    }

    try {
      const dbFailedCount = await countRecentFailedLoginsInDb(ip);
      if (dbFailedCount >= 5) {
        res.status(429).json({
          error: 'Terlalu banyak percobaan login gagal. Coba lagi dalam 15 menit.',
        });
        return;
      }

      const cred = await bootstrapAdminCredentialFromEnvIfEmpty();
      if (!cred) {
        res.status(400).json({
          error: 'Kata sandi admin belum dikonfigurasi. Lakukan pengaturan awal terlebih dahulu.',
          needsInitialSetup: true,
        });
        return;
      }

      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Kata sandi admin wajib diisi.' });
        return;
      }

      // Strictly verify against stored scrypt hash in Supabase so PQPS_ADMIN_PASSWORD never overwrites a rotated password
      if (!verifyPassword(password, cred.password_hash, cred.password_salt)) {
        recordFailedLogin(ip);
        await logAudit('AUTH_FAILED', 'admin', 'Percobaan login gagal', ip);
        res.status(401).json({ error: 'Kata sandi admin tidak sesuai.' });
        return;
      }

      clearFailedLogins(ip);
      const rawToken = generateSessionToken();
      const tokenHash = hashSessionToken(rawToken);
      const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

      await createAdminSession({
        tokenHash,
        ipAddress: ip,
        userAgent: String(req.headers['user-agent'] || ''),
        expiresAt,
      });

      setSessionCookie(res, rawToken);
      await logAudit('AUTH_LOGIN', 'admin', 'Admin berhasil masuk ke PQPS Smart CMS', ip);
      res.json({ ok: true, token: rawToken, expiresAt });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memproses login admin.',
      });
    }
  });

  app.post('/api/admin/auth/logout', async (req, res) => {
    try {
      const rawToken = extractRawToken(req);
      if (rawToken && isSupabaseConfigured() && verifySignedSessionTokenFormat(rawToken)) {
        await deleteAdminSessionByHash(hashSessionToken(rawToken));
        await logAudit('AUTH_LOGOUT', 'admin', 'Admin keluar dari dashboard', getClientIp(req));
      }
    } catch {
      // ignore cleanup errors on logout
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Change password -> replaces Supabase scrypt hash and revokes ALL active sessions
  app.post('/api/admin/auth/password', requireAdmin, async (req, res) => {
    try {
      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
      const confirmPassword =
        typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

      const cred = await getAdminCredential();
      if (!cred || !verifyPassword(currentPassword, cred.password_hash, cred.password_salt)) {
        res.status(400).json({ error: 'Kata sandi lama tidak sesuai.' });
        return;
      }

      const strength = evaluatePasswordStrength(newPassword);
      if (!strength.valid) {
        res.status(400).json({ error: strength.message });
        return;
      }
      if (newPassword !== confirmPassword) {
        res.status(400).json({ error: 'Konfirmasi kata sandi baru tidak cocok.' });
        return;
      }

      const { hash, salt } = hashPassword(newPassword);
      await saveAdminCredential(hash, salt);
      await revokeAllAdminSessions();
      clearSessionCookie(res);

      await logAudit(
        'AUTH_PASSWORD_CHANGED',
        'security',
        'Kata sandi admin diubah di Supabase dan seluruh sesi lama dicabut',
        getClientIp(req)
      );

      res.json({
        ok: true,
        message:
          'Kata sandi berhasil diperbarui secara permanen di Supabase. Seluruh sesi lama telah dicabut, silakan login kembali.',
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memperbarui kata sandi admin.',
      });
    }
  });

  // =========================================================================
  // ADMIN CMS DATA & REVISIONS
  // =========================================================================
  app.get('/api/admin/bootstrap', requireAdmin, async (_req, res) => {
    try {
      const [
        draft,
        published,
        categories,
        albums,
        photos,
        videos,
        mediaAssets,
        articles,
        revisions,
        auditLogs,
      ] = await Promise.all([
        getDraftCms(),
        getPublishedCms(),
        listCategories(),
        listAlbums(false),
        listPhotos(false),
        listVideos(false),
        listMediaAssets(),
        listArticles(false),
        listRevisions(25),
        listAuditLogs(40),
      ]);

      res.json({
        draft,
        published,
        categories,
        albums,
        photos,
        videos,
        mediaAssets,
        articles,
        revisions,
        auditLogs,
        storageInfo: {
          databaseEngine: `Supabase PostgreSQL (${getSupabaseUrl()})`,
          objectStorage: `Supabase Storage (${PUBLIC_MEDIA_BUCKET} & ${PRIVATE_MEDIA_BUCKET})`,
          maxImageSizeMb: 4,
          maxVideoSizeMb: 50,
        },
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal memuat data admin CMS.',
      });
    }
  });

  app.put('/api/admin/cms/draft', requireAdmin, async (req, res) => {
    try {
      const payload = req.body?.draft;
      const label =
        typeof req.body?.label === 'string' ? req.body.label.slice(0, 100) : 'Simpan Draft';
      if (!payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'Payload draft tidak valid.' });
        return;
      }

      if (payload.hero?.primaryCtaLink && !isSafeUrl(payload.hero.primaryCtaLink)) {
        res.status(400).json({ error: 'URL tombol utama Hero tidak valid.' });
        return;
      }
      if (payload.hero?.secondaryCtaLink && !isSafeUrl(payload.hero.secondaryCtaLink)) {
        res.status(400).json({ error: 'URL tombol kedua Hero tidak valid.' });
        return;
      }

      const saved = await saveDraftCms(payload, label);
      await logAudit('CMS_SAVE_DRAFT', 'cms', label, getClientIp(req));
      const revisions = await listRevisions(25);
      res.json({ ok: true, draft: saved, revisions });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan draft.' });
    }
  });

  app.post('/api/admin/cms/publish', requireAdmin, async (req, res) => {
    try {
      const label =
        typeof req.body?.label === 'string'
          ? req.body.label.slice(0, 100)
          : 'Publikasi Perubahan Website';
      if (req.body?.draft && typeof req.body.draft === 'object') {
        await saveDraftCms(req.body.draft, `${label} (Draft)`);
      }
      const published = await publishDraftCms(label);
      await logAudit('CMS_PUBLISH', 'cms', label, getClientIp(req));
      const revisions = await listRevisions(25);
      res.json({ ok: true, published, draft: published, revisions });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal mempublikasikan perubahan.',
      });
    }
  });

  app.post('/api/admin/cms/reset-theme', requireAdmin, async (req, res) => {
    try {
      const draft = await getDraftCms();
      draft.theme = { ...THEME_PRESETS['emerald-cinematic'] };
      const saved = await saveDraftCms(draft, 'Reset Tema ke Emerald Cinematic Edition');
      await logAudit('THEME_RESET', 'theme', 'Reset tema ke default Emerald Cinematic', getClientIp(req));
      res.json({ ok: true, draft: saved });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mereset tema.' });
    }
  });

  app.post('/api/admin/cms/revisions/:id/restore', requireAdmin, async (req, res) => {
    try {
      const revId = Number(req.params.id);
      if (!Number.isInteger(revId)) {
        res.status(400).json({ error: 'ID revisi tidak valid.' });
        return;
      }
      const restored = await restoreRevisionToDraft(revId);
      if (!restored) {
        res.status(404).json({ error: 'Revisi tidak ditemukan.' });
        return;
      }
      await logAudit(
        'CMS_RESTORE_REVISION',
        'revisions',
        `Restore versi #${revId} ke draft`,
        getClientIp(req)
      );
      const revisions = await listRevisions(25);
      res.json({ ok: true, draft: restored, revisions });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal merestore revisi.' });
    }
  });

  // =========================================================================
  // MEDIA UPLOAD & SUPABASE STORAGE (PUBLIC & PRIVATE BUCKETS + SIGNED UPLOADS)
  // =========================================================================
  app.post(
    '/api/admin/media/upload',
    requireAdmin,
    upload.array('files', 20),
    async (req, res) => {
      try {
        const files = (req.files as Express.Multer.File[]) || [];
        if (files.length === 0) {
          res.status(400).json({ error: 'Pilih minimal satu file gambar atau video.' });
          return;
        }

        const requestedVisibility = req.body?.visibility === 'private' ? 'private' : 'public';
        const bucket =
          requestedVisibility === 'private' ? PRIVATE_MEDIA_BUCKET : PUBLIC_MEDIA_BUCKET;

        const uploadedAssets = [];

        for (const file of files) {
          const isImage = ALLOWED_IMAGE_MIMES.has(file.mimetype);
          const isVideo = ALLOWED_VIDEO_MIMES.has(file.mimetype);
          const isDoc = ALLOWED_DOC_MIMES.has(file.mimetype) && requestedVisibility === 'private';

          if (!isImage && !isVideo && !isDoc) {
            res.status(400).json({
              error: `Format file "${file.originalname}" tidak didukung. Gunakan JPG, PNG, WebP, atau MP4.`,
            });
            return;
          }

          const id = crypto.randomUUID();
          const title = path.parse(file.originalname).name.replace(/[-_]+/g, ' ').trim();

          if (isImage) {
            const detectedMime = detectSafeImageMime(file.buffer);
            if (!detectedMime) {
              res.status(400).json({
                error: `File "${file.originalname}" bukan berkas gambar JPEG/PNG/WebP yang valid.`,
              });
              return;
            }
            const ext =
              detectedMime === 'image/webp'
                ? 'webp'
                : detectedMime === 'image/png'
                ? 'png'
                : 'jpg';
            const safeFilename = `img-${Date.now()}-${id.slice(0, 8)}.${ext}`;
            const storagePath = `images/${safeFilename}`;

            const stored = await uploadFileToSupabaseStorage({
              bucket,
              storagePath,
              buffer: file.buffer,
              contentType: detectedMime,
            });

            const asset = await insertMediaAssetRecord({
              id,
              bucket,
              visibility: requestedVisibility,
              storagePath: stored.storagePath,
              filename: safeFilename,
              originalName: file.originalname,
              mimeType: detectedMime,
              mediaType: 'image',
              sizeBytes: file.buffer.length,
              url: stored.publicUrl,
              altText: title,
              title,
            });

            uploadedAssets.push(asset);
          } else if (isVideo) {
            if (!isValidMp4Buffer(file.buffer)) {
              res.status(400).json({
                error: `File "${file.originalname}" bukan berkas MP4 yang valid.`,
              });
              return;
            }
            const safeFilename = `vid-${Date.now()}-${id.slice(0, 8)}.mp4`;
            const storagePath = `videos/${safeFilename}`;

            const stored = await uploadFileToSupabaseStorage({
              bucket,
              storagePath,
              buffer: file.buffer,
              contentType: 'video/mp4',
            });

            const asset = await insertMediaAssetRecord({
              id,
              bucket,
              visibility: requestedVisibility,
              storagePath: stored.storagePath,
              filename: safeFilename,
              originalName: file.originalname,
              mimeType: 'video/mp4',
              mediaType: 'video',
              sizeBytes: file.buffer.length,
              url: stored.publicUrl,
              altText: title,
              title,
            });

            uploadedAssets.push(asset);
          } else if (isDoc) {
            if (!isValidPdfBuffer(file.buffer)) {
              res.status(400).json({
                error: `File "${file.originalname}" bukan berkas PDF yang valid.`,
              });
              return;
            }
            const safeFilename = `doc-${Date.now()}-${id.slice(0, 8)}.pdf`;
            const storagePath = `documents/${safeFilename}`;

            const stored = await uploadFileToSupabaseStorage({
              bucket: PRIVATE_MEDIA_BUCKET,
              storagePath,
              buffer: file.buffer,
              contentType: 'application/pdf',
            });

            const asset = await insertMediaAssetRecord({
              id,
              bucket: PRIVATE_MEDIA_BUCKET,
              visibility: 'private',
              storagePath: stored.storagePath,
              filename: safeFilename,
              originalName: file.originalname,
              mimeType: 'application/pdf',
              mediaType: 'document',
              sizeBytes: file.buffer.length,
              url: stored.publicUrl,
              altText: title,
              title,
            });

            uploadedAssets.push(asset);
          }
        }

        await logAudit(
          'MEDIA_UPLOAD',
          'media',
          `Mengunggah ${uploadedAssets.length} berkas ke Supabase Storage (${bucket})`,
          getClientIp(req)
        );
        const mediaAssets = await listMediaAssets();
        res.json({ ok: true, assets: uploadedAssets, mediaAssets });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal memproses unggahan media.';
        res.status(400).json({ error: message });
      }
    }
  );

  // Signed upload URL for large MP4 videos (>3.5MB) directly to Supabase Storage (bypasses Vercel 4.5MB body cap)
  app.post('/api/admin/media/signed-upload', requireAdmin, async (req, res) => {
    try {
      const originalName = String(req.body?.originalName || 'media.mp4');
      const mimeType = String(req.body?.mimeType || '');
      const visibility = req.body?.visibility === 'private' ? 'private' : 'public';
      const bucket = visibility === 'private' ? PRIVATE_MEDIA_BUCKET : PUBLIC_MEDIA_BUCKET;

      if (
        !ALLOWED_IMAGE_MIMES.has(mimeType) &&
        !ALLOWED_VIDEO_MIMES.has(mimeType) &&
        !(visibility === 'private' && ALLOWED_DOC_MIMES.has(mimeType))
      ) {
        res.status(400).json({ error: 'Format file tidak didukung untuk unggahan langsung.' });
        return;
      }

      const id = crypto.randomUUID();
      const isVideo = ALLOWED_VIDEO_MIMES.has(mimeType);
      const isDoc = ALLOWED_DOC_MIMES.has(mimeType);
      const ext = isVideo
        ? 'mp4'
        : isDoc
        ? 'pdf'
        : mimeType === 'image/webp'
        ? 'webp'
        : mimeType === 'image/png'
        ? 'png'
        : 'jpg';
      const folder = isVideo ? 'videos' : isDoc ? 'documents' : 'images';
      const filename = `${isVideo ? 'vid' : isDoc ? 'doc' : 'img'}-${Date.now()}-${id.slice(
        0,
        8
      )}.${ext}`;
      const storagePath = `${folder}/${filename}`;

      const signed = await createSignedUploadUrl({ bucket, storagePath });
      res.json({
        ok: true,
        id,
        bucket,
        visibility,
        filename,
        originalName,
        mimeType,
        storagePath: signed.path,
        signedUrl: signed.signedUrl,
        token: signed.token,
        publicUrl: signed.publicUrl,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal membuat tautan unggahan aman.',
      });
    }
  });

  // Register metadata after a direct signed upload completes
  app.post('/api/admin/media/register', requireAdmin, async (req, res) => {
    try {
      const id = String(req.body?.id || crypto.randomUUID());
      const bucket =
        req.body?.bucket === PRIVATE_MEDIA_BUCKET ? PRIVATE_MEDIA_BUCKET : PUBLIC_MEDIA_BUCKET;
      const visibility = bucket === PRIVATE_MEDIA_BUCKET ? 'private' : 'public';
      const storagePath = String(req.body?.storagePath || '');
      const filename = String(req.body?.filename || '');
      const originalName = String(req.body?.originalName || filename);
      const mimeType = String(req.body?.mimeType || 'video/mp4');
      const sizeBytes = Number(req.body?.sizeBytes || 0);
      const url = String(req.body?.publicUrl || '');

      if (!storagePath || !filename || !url || !isSafeUrl(url)) {
        res.status(400).json({ error: 'Metadata berkas unggahan tidak lengkap.' });
        return;
      }

      const title = path.parse(originalName).name.replace(/[-_]+/g, ' ').trim();
      const mediaType: 'image' | 'video' | 'document' = ALLOWED_VIDEO_MIMES.has(mimeType)
        ? 'video'
        : ALLOWED_DOC_MIMES.has(mimeType)
        ? 'document'
        : 'image';

      const asset = await insertMediaAssetRecord({
        id,
        bucket,
        visibility,
        storagePath,
        filename,
        originalName,
        mimeType,
        mediaType,
        sizeBytes,
        width: req.body?.width ? Number(req.body.width) : null,
        height: req.body?.height ? Number(req.body.height) : null,
        url,
        altText: title,
        title,
      });

      await logAudit('MEDIA_UPLOAD', 'media', `Mendaftarkan media ${filename}`, getClientIp(req));
      const mediaAssets = await listMediaAssets();
      res.json({ ok: true, asset, mediaAssets });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Gagal mencatat berkas unggahan.',
      });
    }
  });

  // Server-authenticated signed URL redirect/JSON for private media bucket
  app.get('/api/admin/media/private-url', requireAdmin, async (req, res) => {
    try {
      const storagePath = String(req.query.path || '').trim();
      if (!storagePath || storagePath.includes('..') || storagePath.startsWith('/')) {
        res.status(400).json({ error: 'Path media privat tidak valid.' });
        return;
      }
      const signedUrl = await createPrivateSignedReadUrl(storagePath, 300);
      if (req.query.format === 'json') {
        res.json({ ok: true, signedUrl, expiresInSeconds: 300 });
        return;
      }
      res.redirect(302, signedUrl);
    } catch (err) {
      res.status(404).json({
        error: err instanceof Error ? err.message : 'Media privat tidak ditemukan.',
      });
    }
  });

  app.patch('/api/admin/media/:id', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      const altText = sanitizePlainOrRichText(String(req.body?.altText || ''));
      const mediaAssets = await updateMediaAssetMeta(String(req.params.id), title, altText);
      res.json({ ok: true, mediaAssets });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal memperbarui media.' });
    }
  });

  app.delete('/api/admin/media/:id', requireAdmin, async (req, res) => {
    try {
      const force = req.query.force === 'true';
      const result = await deleteMediaAssetById(String(req.params.id), force);
      if (!result.deleted) {
        if (result.notFound) {
          res.status(404).json({ error: 'Media tidak ditemukan.' });
          return;
        }
        res.status(409).json({
          error: 'Media masih digunakan pada halaman atau galeri.',
          references: result.references || [],
          requiresForce: true,
        });
        return;
      }
      await logAudit('MEDIA_DELETE', 'media', `Menghapus media ${result.filename}`, getClientIp(req));
      res.json({ ok: true, mediaAssets: result.mediaAssets });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus media.' });
    }
  });

  // =========================================================================
  // GALLERY CATEGORIES CRUD
  // =========================================================================
  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    try {
      const name = sanitizePlainOrRichText(String(req.body?.name || ''));
      if (!name) {
        res.status(400).json({ error: 'Nama kategori wajib diisi.' });
        return;
      }
      const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${slugify(name)}-${id.slice(-4)}`;
      const categories = await createCategory(id, name, slug);
      await logAudit('CATEGORY_CREATE', 'categories', name, getClientIp(req));
      res.json({ ok: true, categories });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menambah kategori.' });
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    try {
      const name = sanitizePlainOrRichText(String(req.body?.name || ''));
      const sortOrder = Number(req.body?.sortOrder ?? 0);
      if (!name) {
        res.status(400).json({ error: 'Nama kategori wajib diisi.' });
        return;
      }
      const categories = await updateCategory(String(req.params.id), name, sortOrder);
      res.json({ ok: true, categories });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengubah kategori.' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    try {
      const categories = await deleteCategory(String(req.params.id));
      res.json({ ok: true, categories });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus kategori.' });
    }
  });

  // =========================================================================
  // GALLERY ALBUMS CRUD
  // =========================================================================
  app.post('/api/admin/albums', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      if (!title) {
        res.status(400).json({ error: 'Judul album wajib diisi.' });
        return;
      }
      const id = `alb-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${slugify(title)}-${id.slice(-4)}`;
      const albums = await createAlbum({
        id,
        title,
        slug,
        description: sanitizePlainOrRichText(String(req.body?.description || '')),
        coverMediaId: String(req.body?.coverMediaId || ''),
        coverUrl: isSafeUrl(String(req.body?.coverUrl || '')) ? String(req.body?.coverUrl || '') : '',
        categoryId: String(req.body?.categoryId || 'cat-lainnya'),
        eventDate: String(req.body?.eventDate || ''),
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });
      res.json({ ok: true, albums });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal membuat album.' });
    }
  });

  app.delete('/api/admin/albums/:id', requireAdmin, async (req, res) => {
    try {
      const albums = await deleteAlbum(String(req.params.id));
      res.json({ ok: true, albums });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus album.' });
    }
  });

  // =========================================================================
  // GALLERY PHOTOS CRUD
  // =========================================================================
  app.post('/api/admin/photos', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      const imageUrl = String(req.body?.imageUrl || '').trim();
      if (!title || !imageUrl || !isSafeUrl(imageUrl)) {
        res.status(400).json({ error: 'Judul foto dan gambar yang valid wajib diisi.' });
        return;
      }
      const id = `pho-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${slugify(title)}-${id.slice(-4)}`;
      const photos = await createPhoto({
        id,
        title,
        slug,
        description: sanitizePlainOrRichText(String(req.body?.description || '')),
        imageUrl,
        thumbnailUrl: isSafeUrl(String(req.body?.thumbnailUrl || imageUrl))
          ? String(req.body?.thumbnailUrl || imageUrl)
          : imageUrl,
        mediaAssetId: String(req.body?.mediaAssetId || ''),
        eventDate: String(req.body?.eventDate || ''),
        categoryId: String(req.body?.categoryId || 'cat-lainnya'),
        albumId: String(req.body?.albumId || ''),
        altText: sanitizePlainOrRichText(String(req.body?.altText || title)),
        featured: Boolean(req.body?.featured),
        sortOrder: Number(req.body?.sortOrder || 0),
        parentalConsent: req.body?.parentalConsent !== false,
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });
      await logAudit('PHOTO_CREATE', 'photos', title, getClientIp(req));
      res.json({ ok: true, photos });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menambah foto.' });
    }
  });

  app.put('/api/admin/photos/:id', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      const imageUrl = String(req.body?.imageUrl || '').trim();
      if (!title || !imageUrl || !isSafeUrl(imageUrl)) {
        res.status(400).json({ error: 'Judul dan URL foto wajib valid.' });
        return;
      }
      const photos = await updatePhoto(String(req.params.id), {
        title,
        description: sanitizePlainOrRichText(String(req.body?.description || '')),
        imageUrl,
        thumbnailUrl: isSafeUrl(String(req.body?.thumbnailUrl || imageUrl))
          ? String(req.body?.thumbnailUrl || imageUrl)
          : imageUrl,
        eventDate: String(req.body?.eventDate || ''),
        categoryId: String(req.body?.categoryId || 'cat-lainnya'),
        albumId: String(req.body?.albumId || ''),
        altText: sanitizePlainOrRichText(String(req.body?.altText || title)),
        featured: Boolean(req.body?.featured),
        sortOrder: Number(req.body?.sortOrder || 0),
        parentalConsent: req.body?.parentalConsent !== false,
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });
      await logAudit('PHOTO_UPDATE', 'photos', title, getClientIp(req));
      res.json({ ok: true, photos });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengubah foto.' });
    }
  });

  app.delete('/api/admin/photos/:id', requireAdmin, async (req, res) => {
    try {
      const photos = await deletePhoto(String(req.params.id));
      await logAudit('PHOTO_DELETE', 'photos', `Hapus foto ${req.params.id}`, getClientIp(req));
      res.json({ ok: true, photos });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus foto.' });
    }
  });

  // =========================================================================
  // GALLERY VIDEOS CRUD
  // =========================================================================
  app.post('/api/admin/videos', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      const sourceType = (['mp4', 'youtube', 'facebook', 'url'].includes(req.body?.sourceType)
        ? req.body.sourceType
        : 'youtube') as 'mp4' | 'youtube' | 'facebook' | 'url';
      const videoUrl = String(req.body?.videoUrl || '').trim();

      if (!title) {
        res.status(400).json({ error: 'Judul video wajib diisi.' });
        return;
      }

      const parsed = parseSafeVideoEmbed(sourceType, videoUrl);
      if (!parsed.valid) {
        res.status(400).json({ error: parsed.error || 'URL video tidak valid.' });
        return;
      }

      const id = `vid-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${slugify(title)}-${id.slice(-4)}`;
      const thumbnailUrl = String(req.body?.thumbnailUrl || parsed.thumbnailUrl || '').trim();

      const videos = await createVideo({
        id,
        title,
        slug,
        description: sanitizePlainOrRichText(String(req.body?.description || '')),
        sourceType,
        videoUrl,
        embedUrl: parsed.embedUrl,
        thumbnailUrl: isSafeUrl(thumbnailUrl) ? thumbnailUrl : '',
        mediaAssetId: String(req.body?.mediaAssetId || ''),
        categoryId: String(req.body?.categoryId || 'cat-lainnya'),
        eventDate: String(req.body?.eventDate || ''),
        featured: Boolean(req.body?.featured),
        parentalConsent: req.body?.parentalConsent !== false,
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });

      await logAudit('VIDEO_CREATE', 'videos', title, getClientIp(req));
      res.json({ ok: true, videos });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menambah video.' });
    }
  });

  app.put('/api/admin/videos/:id', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      const sourceType = (['mp4', 'youtube', 'facebook', 'url'].includes(req.body?.sourceType)
        ? req.body.sourceType
        : 'youtube') as 'mp4' | 'youtube' | 'facebook' | 'url';
      const videoUrl = String(req.body?.videoUrl || '').trim();

      const parsed = parseSafeVideoEmbed(sourceType, videoUrl);
      if (!title || !parsed.valid) {
        res.status(400).json({ error: parsed.error || 'Judul dan URL video wajib valid.' });
        return;
      }

      const thumbnailUrl = String(req.body?.thumbnailUrl || parsed.thumbnailUrl || '').trim();
      const videos = await updateVideo(String(req.params.id), {
        title,
        description: sanitizePlainOrRichText(String(req.body?.description || '')),
        sourceType,
        videoUrl,
        embedUrl: parsed.embedUrl,
        thumbnailUrl: isSafeUrl(thumbnailUrl) ? thumbnailUrl : '',
        categoryId: String(req.body?.categoryId || 'cat-lainnya'),
        eventDate: String(req.body?.eventDate || ''),
        featured: Boolean(req.body?.featured),
        parentalConsent: req.body?.parentalConsent !== false,
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });

      await logAudit('VIDEO_UPDATE', 'videos', title, getClientIp(req));
      res.json({ ok: true, videos });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengubah video.' });
    }
  });

  app.delete('/api/admin/videos/:id', requireAdmin, async (req, res) => {
    try {
      const videos = await deleteVideo(String(req.params.id));
      await logAudit('VIDEO_DELETE', 'videos', `Hapus video ${req.params.id}`, getClientIp(req));
      res.json({ ok: true, videos });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus video.' });
    }
  });

  // =========================================================================
  // ARTICLES CRUD
  // =========================================================================
  app.post('/api/admin/articles', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      if (!title) {
        res.status(400).json({ error: 'Judul berita/artikel wajib diisi.' });
        return;
      }
      const id = `art-${crypto.randomUUID().slice(0, 8)}`;
      const slug = `${slugify(String(req.body?.slug || title))}-${id.slice(-4)}`;
      const articles = await createArticle({
        id,
        title,
        slug,
        coverUrl: isSafeUrl(String(req.body?.coverUrl || '')) ? String(req.body?.coverUrl || '') : '',
        excerpt: sanitizePlainOrRichText(String(req.body?.excerpt || '')),
        body: sanitizePlainOrRichText(String(req.body?.body || '')),
        category: sanitizePlainOrRichText(String(req.body?.category || 'Berita Pondok')),
        author: sanitizePlainOrRichText(String(req.body?.author || 'Tim Redaksi PQPS')),
        publishedDate: String(req.body?.publishedDate || new Date().toISOString().slice(0, 10)),
        videoUrl: isSafeUrl(String(req.body?.videoUrl || '')) ? String(req.body?.videoUrl || '') : '',
        seoTitle: sanitizePlainOrRichText(String(req.body?.seoTitle || title)),
        metaDescription: sanitizePlainOrRichText(String(req.body?.metaDescription || '')),
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });
      await logAudit('ARTICLE_CREATE', 'articles', title, getClientIp(req));
      res.json({ ok: true, articles });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal membuat artikel.' });
    }
  });

  app.put('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    try {
      const title = sanitizePlainOrRichText(String(req.body?.title || ''));
      if (!title) {
        res.status(400).json({ error: 'Judul artikel wajib diisi.' });
        return;
      }
      const articles = await updateArticle(String(req.params.id), {
        title,
        coverUrl: isSafeUrl(String(req.body?.coverUrl || '')) ? String(req.body?.coverUrl || '') : '',
        excerpt: sanitizePlainOrRichText(String(req.body?.excerpt || '')),
        body: sanitizePlainOrRichText(String(req.body?.body || '')),
        category: sanitizePlainOrRichText(String(req.body?.category || 'Berita Pondok')),
        author: sanitizePlainOrRichText(String(req.body?.author || 'Tim Redaksi PQPS')),
        publishedDate: String(req.body?.publishedDate || new Date().toISOString().slice(0, 10)),
        videoUrl: isSafeUrl(String(req.body?.videoUrl || '')) ? String(req.body?.videoUrl || '') : '',
        seoTitle: sanitizePlainOrRichText(String(req.body?.seoTitle || title)),
        metaDescription: sanitizePlainOrRichText(String(req.body?.metaDescription || '')),
        status: req.body?.status === 'published' ? 'published' : 'draft',
      });
      await logAudit('ARTICLE_UPDATE', 'articles', title, getClientIp(req));
      res.json({ ok: true, articles });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengubah artikel.' });
    }
  });

  app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    try {
      const articles = await deleteArticle(String(req.params.id));
      await logAudit('ARTICLE_DELETE', 'articles', `Hapus artikel ${req.params.id}`, getClientIp(req));
      res.json({ ok: true, articles });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal menghapus artikel.' });
    }
  });

  // =========================================================================
  // BACKUP & RESTORE (Strictly excludes credentials, sessions, & secrets)
  // =========================================================================
  app.get('/api/admin/backup/export', requireAdmin, async (req, res) => {
    try {
      const [draft, published, categories, albums, photos, videos, articles] = await Promise.all([
        getDraftCms(),
        getPublishedCms(),
        listCategories(),
        listAlbums(false),
        listPhotos(false),
        listVideos(false),
        listArticles(false),
      ]);

      const backup = {
        schemaVersion: 'PQPS-CMS-V2.1',
        backupScope: 'CONTENT_AND_CONFIG_ONLY',
        mediaBackupNote:
          'Cadangan ini mencakup seluruh konten, tema, navigasi, metadata galeri, dan artikel dari Supabase PostgreSQL. Berkas media fisik tersimpan aman pada bucket Supabase Storage (pqps-public-media & pqps-private-media).',
        exportedAt: new Date().toISOString(),
        draft,
        published,
        categories,
        albums,
        photos,
        videos,
        articles,
      };
      await logAudit(
        'BACKUP_EXPORT',
        'backup',
        'Ekspor konfigurasi dan konten website (tanpa kredensial)',
        getClientIp(req)
      );
      res.json(backup);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengekspor backup.' });
    }
  });

  app.post('/api/admin/backup/import', requireAdmin, async (req, res) => {
    try {
      const backup = req.body?.backup;
      const validVersion =
        backup?.schemaVersion === 'PQPS-CMS-V2.1' || backup?.schemaVersion === 'PQPS-CMS-V2.0';
      if (!backup || !validVersion || !backup.draft) {
        res.status(400).json({ error: 'Format file backup PQPS tidak valid.' });
        return;
      }
      const saved = await saveDraftCms(backup.draft, 'Import Backup Konfigurasi ke Draft');
      await logAudit('BACKUP_IMPORT', 'backup', 'Import konfigurasi backup ke draft', getClientIp(req));
      const revisions = await listRevisions(25);
      res.json({
        ok: true,
        draft: saved,
        revisions,
        message:
          'Konfigurasi backup berhasil dimuat ke Draft Supabase. Tinjau preview lalu klik Publikasikan jika sudah sesuai.',
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengimpor backup.' });
    }
  });

  // Ensure unknown /api/* routes always return structured JSON (never HTML)
  app.use('/api', (_req, res) => {
    res.status(404).json({
      ok: false,
      error: 'Endpoint API PQPS tidak ditemukan.',
    });
  });

  // Safe JSON error handler for malformed JSON bodies, Multer limits, or unexpected API errors
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith('/api')) {
      next(err);
      return;
    }
    if (res.headersSent) {
      next(err);
      return;
    }
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    res.status(status >= 400 && status < 600 ? status : 500).json({
      ok: false,
      error:
        status === 400
          ? 'Format permintaan tidak valid.'
          : status === 413
          ? 'Ukuran berkas melebihi batas yang diizinkan.'
          : 'Terjadi kesalahan pada layanan API PQPS.',
    });
  });

  return app;
}
