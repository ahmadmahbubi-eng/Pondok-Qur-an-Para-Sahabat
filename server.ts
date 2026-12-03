import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import sharp from 'sharp';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  db,
  findMediaReferences,
  getDraftCms,
  getPublishedCms,
  listAlbums,
  listArticles,
  listAuditLogs,
  listCategories,
  listMediaAssets,
  listPhotos,
  listRevisions,
  listVideos,
  logAudit,
  publishDraftCms,
  restoreRevisionToDraft,
  saveDraftCms,
  UPLOAD_DIR,
} from './server/db';
import {
  checkLoginRateLimit,
  clearFailedLogins,
  evaluatePasswordStrength,
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  isSafeUrl,
  isValidMp4Buffer,
  parseSafeVideoEmbed,
  recordFailedLogin,
  resolveSafeUploadPath,
  sanitizePlainOrRichText,
  slugify,
  verifyPassword,
  verifyTimingSafeString,
} from './server/security';
import { THEME_PRESETS } from './src/data/cmsDefaults';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'pqps_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max (videos), images further checked at 12MB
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
  // Emit HttpOnly; Secure; SameSite=None; Partitioned so iframe previews and HTTPS production both work
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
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

function isValidAdminSession(req: Request): boolean {
  const rawToken = extractRawToken(req);
  if (!rawToken) return false;

  const tokenHash = hashSessionToken(rawToken);
  const row = db
    .prepare('SELECT id, expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(tokenHash) as { id: string; expires_at: string } | undefined;

  if (!row) return false;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(row.id);
    return false;
  }
  return true;
}

function verifyCsrfProtection(req: Request): boolean {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return true;
  }
  // Bearer-authenticated API requests are inherently immune to cross-site cookie CSRF
  if (typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ')) {
    return true;
  }
  // Custom header check (cannot be set cross-origin without CORS preflight)
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    return true;
  }
  // Origin / Host match check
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

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!verifyCsrfProtection(req)) {
    res.status(403).json({ error: 'Permintaan ditolak oleh perlindungan CSRF.' });
    return;
  }
  if (!isValidAdminSession(req)) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau telah berakhir. Silakan login kembali.' });
    return;
  }
  next();
}

function hasStoredAdminCredential(): boolean {
  const row = db.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  return Boolean(row);
}

function isEnvPasswordConfigured(): boolean {
  const envPass = process.env.PQPS_ADMIN_PASSWORD?.trim();
  return Boolean(envPass && envPass.length >= 8);
}

function verifyAdminPasswordAgainstServer(inputPassword: string): boolean {
  // Stored rotated DB hash takes precedence after password change; env var acts as initial/reset override when explicitly changed
  const row = db
    .prepare('SELECT password_hash, password_salt FROM admin_credentials WHERE id = 1')
    .get() as { password_hash: string; password_salt: string } | undefined;

  const envPass = process.env.PQPS_ADMIN_PASSWORD?.trim();

  if (row) {
    if (verifyPassword(inputPassword, row.password_hash, row.password_salt)) {
      return true;
    }
    // If owner explicitly set PQPS_ADMIN_PASSWORD as a server reset mechanism, also allow matching it
    if (envPass && envPass.length >= 8 && verifyTimingSafeString(inputPassword, envPass)) {
      return true;
    }
    return false;
  }

  if (envPass && envPass.length >= 8) {
    return verifyTimingSafeString(inputPassword, envPass);
  }

  return false;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cookieParser());
  app.use(express.json({ limit: '6mb' }));

  // Basic security headers (never set X-Frame-Options so AI Studio preview iframe works cleanly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // =========================================================================
  // PERSISTENT UPLOADED MEDIA SERVING (Path-confined & nosniff)
  // =========================================================================
  app.get('/uploads/:filename', (req, res) => {
    const safePath = resolveSafeUploadPath(UPLOAD_DIR, req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Berkas media tidak ditemukan.' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(safePath);
  });

  // =========================================================================
  // PUBLIC READ-ONLY API (Strictly published content only)
  // =========================================================================
  app.get('/api/public/bootstrap', (req, res) => {
    const wantsDraftPreview = req.query.preview === 'draft' && isValidAdminSession(req);
    const cms = wantsDraftPreview ? getDraftCms() : getPublishedCms();
    res.json({
      cms,
      galleryCategories: listCategories(),
      galleryAlbums: listAlbums(!wantsDraftPreview),
      photos: listPhotos(!wantsDraftPreview),
      videos: listVideos(!wantsDraftPreview),
      articles: listArticles(!wantsDraftPreview),
      isDraftPreview: wantsDraftPreview,
    });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION (Password-Only, Backend Scrypt, Rate-Limited)
  // =========================================================================
  app.get('/api/admin/auth/status', (req, res) => {
    const authenticated = isValidAdminSession(req);
    const configured = hasStoredAdminCredential() || isEnvPasswordConfigured();
    res.json({
      authenticated,
      needsInitialSetup: !configured,
      envConfigured: isEnvPasswordConfigured(),
    });
  });

  // One-time secure first-run password setup (locked permanently once configured)
  app.post('/api/admin/auth/setup', (req, res) => {
    if (!verifyCsrfProtection(req)) {
      res.status(403).json({ error: 'Permintaan ditolak oleh perlindungan CSRF.' });
      return;
    }
    if (hasStoredAdminCredential() || isEnvPasswordConfigured()) {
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
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO admin_credentials (id, password_hash, password_salt, algorithm, updated_at) VALUES (1, ?, ?, ?, ?)'
    ).run(hash, salt, 'scrypt', now);

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
    const ip = getClientIp(req);

    db.prepare(
      'INSERT INTO admin_sessions (id, token_hash, ip_address, user_agent, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), tokenHash, ip, String(req.headers['user-agent'] || ''), expiresAt, now);

    setSessionCookie(res, rawToken);
    logAudit('AUTH_SETUP', 'admin', 'Konfigurasi kata sandi admin awal selesai', ip);

    res.json({ ok: true, token: rawToken, expiresAt });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    if (!verifyCsrfProtection(req)) {
      res.status(403).json({ error: 'Permintaan ditolak oleh perlindungan CSRF.' });
      return;
    }

    const ip = getClientIp(req);
    const limit = checkLoginRateLimit(ip);
    if (!limit.allowed) {
      res
        .status(429)
        .json({
          error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${Math.ceil(
            limit.retryAfterSec / 60
          )} menit.`,
        });
      return;
    }

    if (!hasStoredAdminCredential() && !isEnvPasswordConfigured()) {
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

    if (!verifyAdminPasswordAgainstServer(password)) {
      recordFailedLogin(ip);
      logAudit('AUTH_FAILED', 'admin', 'Percobaan login gagal', ip);
      res.status(401).json({ error: 'Kata sandi admin tidak sesuai.' });
      return;
    }

    clearFailedLogins(ip);
    // Clean expired sessions opportunistically
    db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(new Date().toISOString());

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

    db.prepare(
      'INSERT INTO admin_sessions (id, token_hash, ip_address, user_agent, expires_at, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(crypto.randomUUID(), tokenHash, ip, String(req.headers['user-agent'] || ''), expiresAt, now);

    setSessionCookie(res, rawToken);
    logAudit('AUTH_LOGIN', 'admin', 'Admin berhasil masuk ke PQPS Smart CMS', ip);

    res.json({ ok: true, token: rawToken, expiresAt });
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const rawToken = extractRawToken(req);
    if (rawToken) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashSessionToken(rawToken));
    }
    clearSessionCookie(res);
    logAudit('AUTH_LOGOUT', 'admin', 'Admin keluar dari dashboard', getClientIp(req));
    res.json({ ok: true });
  });

  // Change password (Pengaturan > Keamanan) -> revokes ALL existing sessions
  app.post('/api/admin/auth/password', requireAdmin, (req, res) => {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const confirmPassword =
      typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : '';

    if (!verifyAdminPasswordAgainstServer(currentPassword)) {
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
    const now = new Date().toISOString();

    db.prepare(
      'INSERT INTO admin_credentials (id, password_hash, password_salt, algorithm, updated_at) VALUES (1, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash, password_salt = excluded.password_salt, updated_at = excluded.updated_at'
    ).run(hash, salt, 'scrypt', now);

    // Revoke ALL active sessions and force re-login
    db.prepare('DELETE FROM admin_sessions').run();
    clearSessionCookie(res);
    logAudit('AUTH_PASSWORD_CHANGED', 'security', 'Kata sandi admin diubah dan seluruh sesi lama dicabut', getClientIp(req));

    res.json({
      ok: true,
      message: 'Kata sandi berhasil diperbarui. Seluruh sesi lama telah dicabut, silakan login kembali.',
    });
  });

  // =========================================================================
  // ADMIN CMS DATA & REVISIONS
  // =========================================================================
  app.get('/api/admin/bootstrap', requireAdmin, (_req, res) => {
    const draft = getDraftCms();
    const published = getPublishedCms();
    res.json({
      draft,
      published,
      categories: listCategories(),
      albums: listAlbums(false),
      photos: listPhotos(false),
      videos: listVideos(false),
      mediaAssets: listMediaAssets(),
      articles: listArticles(false),
      revisions: listRevisions(25),
      auditLogs: listAuditLogs(40),
      storageInfo: {
        databaseEngine: 'SQLite Persisten (data/pqps.db) · Siap Migrasi PostgreSQL/Supabase via database/schema.sql',
        objectStorage: 'Local Persistent Storage (/data/uploads) dengan optimasi Sharp',
        maxImageSizeMb: 12,
        maxVideoSizeMb: 50,
      },
    });
  });

  app.put('/api/admin/cms/draft', requireAdmin, (req, res) => {
    const payload = req.body?.draft;
    const label = typeof req.body?.label === 'string' ? req.body.label.slice(0, 100) : 'Simpan Draft';
    if (!payload || typeof payload !== 'object') {
      res.status(400).json({ error: 'Payload draft tidak valid.' });
      return;
    }

    // Validate critical URLs in navigation & hero before persisting
    if (payload.hero?.primaryCtaLink && !isSafeUrl(payload.hero.primaryCtaLink)) {
      res.status(400).json({ error: 'URL tombol utama Hero tidak valid.' });
      return;
    }
    if (payload.hero?.secondaryCtaLink && !isSafeUrl(payload.hero.secondaryCtaLink)) {
      res.status(400).json({ error: 'URL tombol kedua Hero tidak valid.' });
      return;
    }

    const saved = saveDraftCms(payload, label);
    logAudit('CMS_SAVE_DRAFT', 'cms', label, getClientIp(req));
    res.json({ ok: true, draft: saved, revisions: listRevisions(25) });
  });

  app.post('/api/admin/cms/publish', requireAdmin, (req, res) => {
    const label =
      typeof req.body?.label === 'string' ? req.body.label.slice(0, 100) : 'Publikasi Perubahan Website';
    if (req.body?.draft && typeof req.body.draft === 'object') {
      saveDraftCms(req.body.draft, `${label} (Draft)`);
    }
    const published = publishDraftCms(label);
    logAudit('CMS_PUBLISH', 'cms', label, getClientIp(req));
    res.json({ ok: true, published, draft: published, revisions: listRevisions(25) });
  });

  app.post('/api/admin/cms/reset-theme', requireAdmin, (req, res) => {
    const draft = getDraftCms();
    draft.theme = { ...THEME_PRESETS['emerald-cinematic'] };
    const saved = saveDraftCms(draft, 'Reset Tema ke Emerald Cinematic Edition');
    logAudit('THEME_RESET', 'theme', 'Reset tema ke default Emerald Cinematic', getClientIp(req));
    res.json({ ok: true, draft: saved });
  });

  app.post('/api/admin/cms/revisions/:id/restore', requireAdmin, (req, res) => {
    const revId = Number(req.params.id);
    if (!Number.isInteger(revId)) {
      res.status(400).json({ error: 'ID revisi tidak valid.' });
      return;
    }
    const restored = restoreRevisionToDraft(revId);
    if (!restored) {
      res.status(404).json({ error: 'Revisi tidak ditemukan.' });
      return;
    }
    logAudit('CMS_RESTORE_REVISION', 'revisions', `Restore versi #${revId} ke draft`, getClientIp(req));
    res.json({ ok: true, draft: restored, revisions: listRevisions(25) });
  });

  // =========================================================================
  // MEDIA UPLOAD & LIBRARY (Sharp Image Optimization + MP4 Magic Byte Check)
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

        const uploadedAssets = [];
        const now = new Date().toISOString();

        for (const file of files) {
          const isImage = ALLOWED_IMAGE_MIMES.has(file.mimetype);
          const isVideo = ALLOWED_VIDEO_MIMES.has(file.mimetype);

          if (!isImage && !isVideo) {
            res.status(400).json({
              error: `Format file "${file.originalname}" tidak didukung. Gunakan JPG, JPEG, PNG, WebP, atau MP4.`,
            });
            return;
          }

          if (isImage) {
            if (file.size > 12 * 1024 * 1024) {
              res.status(400).json({ error: `Ukuran foto "${file.originalname}" melebihi batas 12MB.` });
              return;
            }
            // Optimize & re-encode via Sharp (validates real image signature & strips EXIF metadata)
            const id = crypto.randomUUID();
            const safeFilename = `img-${Date.now()}-${id.slice(0, 8)}.webp`;
            const targetPath = resolveSafeUploadPath(UPLOAD_DIR, safeFilename);
            if (!targetPath) {
              res.status(400).json({ error: 'Nama file tidak valid.' });
              return;
            }

            const processed = await sharp(file.buffer)
              .rotate()
              .resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
              .webp({ quality: 84 })
              .toFile(targetPath);

            const url = `/uploads/${safeFilename}`;
            const title = path.parse(file.originalname).name.replace(/[-_]+/g, ' ').trim();

            db.prepare(
              'INSERT INTO media_assets (id, filename, original_name, mime_type, media_type, size_bytes, width, height, url, alt_text, title, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            ).run(
              id,
              safeFilename,
              file.originalname,
              'image/webp',
              'image',
              processed.size,
              processed.width,
              processed.height,
              url,
              title,
              title,
              now
            );

            uploadedAssets.push({
              id,
              filename: safeFilename,
              originalName: file.originalname,
              mimeType: 'image/webp',
              mediaType: 'image',
              sizeBytes: processed.size,
              width: processed.width,
              height: processed.height,
              url,
              altText: title,
              title,
              createdAt: now,
            });
          } else if (isVideo) {
            if (!isValidMp4Buffer(file.buffer)) {
              res.status(400).json({
                error: `File "${file.originalname}" bukan berkas MP4 yang valid.`,
              });
              return;
            }
            const id = crypto.randomUUID();
            const safeFilename = `vid-${Date.now()}-${id.slice(0, 8)}.mp4`;
            const targetPath = resolveSafeUploadPath(UPLOAD_DIR, safeFilename);
            if (!targetPath) {
              res.status(400).json({ error: 'Nama file video tidak valid.' });
              return;
            }
            fs.writeFileSync(targetPath, file.buffer);
            const url = `/uploads/${safeFilename}`;
            const title = path.parse(file.originalname).name.replace(/[-_]+/g, ' ').trim();

            db.prepare(
              'INSERT INTO media_assets (id, filename, original_name, mime_type, media_type, size_bytes, width, height, url, alt_text, title, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            ).run(
              id,
              safeFilename,
              file.originalname,
              'video/mp4',
              'video',
              file.size,
              null,
              null,
              url,
              title,
              title,
              now
            );

            uploadedAssets.push({
              id,
              filename: safeFilename,
              originalName: file.originalname,
              mimeType: 'video/mp4',
              mediaType: 'video',
              sizeBytes: file.size,
              url,
              altText: title,
              title,
              createdAt: now,
            });
          }
        }

        logAudit('MEDIA_UPLOAD', 'media', `Mengunggah ${uploadedAssets.length} berkas media`, getClientIp(req));
        res.json({ ok: true, assets: uploadedAssets, mediaAssets: listMediaAssets() });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal memproses unggahan media.';
        res.status(400).json({ error: `Gagal mengoptimalkan berkas: ${message}` });
      }
    }
  );

  app.patch('/api/admin/media/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const title = sanitizePlainOrRichText(String(req.body?.title || ''));
    const altText = sanitizePlainOrRichText(String(req.body?.altText || ''));
    db.prepare('UPDATE media_assets SET title = ?, alt_text = ? WHERE id = ?').run(title, altText, id);
    res.json({ ok: true, mediaAssets: listMediaAssets() });
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const force = req.query.force === 'true';
    const row = db
      .prepare('SELECT id, filename, url FROM media_assets WHERE id = ?')
      .get(id) as { id: string; filename: string; url: string } | undefined;

    if (!row) {
      res.status(404).json({ error: 'Media tidak ditemukan.' });
      return;
    }

    const refs = findMediaReferences(row.url, row.id);
    if (refs.length > 0 && !force) {
      res.status(409).json({
        error: 'Media masih digunakan pada halaman atau galeri.',
        references: refs,
        requiresForce: true,
      });
      return;
    }

    const filePath = resolveSafeUploadPath(UPLOAD_DIR, row.filename);
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
    logAudit('MEDIA_DELETE', 'media', `Menghapus media ${row.filename}`, getClientIp(req));
    res.json({ ok: true, mediaAssets: listMediaAssets() });
  });

  // =========================================================================
  // GALLERY CATEGORIES CRUD
  // =========================================================================
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = sanitizePlainOrRichText(String(req.body?.name || ''));
    if (!name) {
      res.status(400).json({ error: 'Nama kategori wajib diisi.' });
      return;
    }
    const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(name)}-${id.slice(-4)}`;
    const maxOrder = (
      db.prepare('SELECT MAX(sort_order) as m FROM categories').get() as { m: number | null }
    ).m || 0;
    db.prepare('INSERT INTO categories (id, name, slug, sort_order) VALUES (?, ?, ?, ?)').run(
      id,
      name,
      slug,
      maxOrder + 1
    );
    logAudit('CATEGORY_CREATE', 'categories', name, getClientIp(req));
    res.json({ ok: true, categories: listCategories() });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const name = sanitizePlainOrRichText(String(req.body?.name || ''));
    const sortOrder = Number(req.body?.sortOrder ?? 0);
    if (!name) {
      res.status(400).json({ error: 'Nama kategori wajib diisi.' });
      return;
    }
    db.prepare('UPDATE categories SET name = ?, sort_order = ? WHERE id = ?').run(name, sortOrder, id);
    res.json({ ok: true, categories: listCategories() });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    res.json({ ok: true, categories: listCategories() });
  });

  // =========================================================================
  // GALLERY ALBUMS CRUD
  // =========================================================================
  app.post('/api/admin/albums', requireAdmin, (req, res) => {
    const title = sanitizePlainOrRichText(String(req.body?.title || ''));
    if (!title) {
      res.status(400).json({ error: 'Judul album wajib diisi.' });
      return;
    }
    const id = `alb-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(title)}-${id.slice(-4)}`;
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO albums (id, title, slug, description, cover_media_id, cover_url, category_id, event_date, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      title,
      slug,
      sanitizePlainOrRichText(String(req.body?.description || '')),
      String(req.body?.coverMediaId || ''),
      String(req.body?.coverUrl || ''),
      String(req.body?.categoryId || 'cat-lainnya'),
      String(req.body?.eventDate || ''),
      req.body?.status === 'published' ? 'published' : 'draft',
      now
    );
    res.json({ ok: true, albums: listAlbums(false) });
  });

  app.delete('/api/admin/albums/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM albums WHERE id = ?').run(req.params.id);
    res.json({ ok: true, albums: listAlbums(false) });
  });

  // =========================================================================
  // GALLERY PHOTOS CRUD
  // =========================================================================
  app.post('/api/admin/photos', requireAdmin, (req, res) => {
    const title = sanitizePlainOrRichText(String(req.body?.title || ''));
    const imageUrl = String(req.body?.imageUrl || '').trim();
    if (!title || !imageUrl || !isSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Judul foto dan gambar yang valid wajib diisi.' });
      return;
    }
    const id = `pho-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${slugify(title)}-${id.slice(-4)}`;
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO photos (id, title, slug, description, image_url, thumbnail_url, media_asset_id, event_date, category_id, album_id, alt_text, featured, sort_order, parental_consent, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      title,
      slug,
      sanitizePlainOrRichText(String(req.body?.description || '')),
      imageUrl,
      String(req.body?.thumbnailUrl || imageUrl),
      String(req.body?.mediaAssetId || ''),
      String(req.body?.eventDate || ''),
      String(req.body?.categoryId || 'cat-lainnya'),
      String(req.body?.albumId || ''),
      sanitizePlainOrRichText(String(req.body?.altText || title)),
      req.body?.featured ? 1 : 0,
      Number(req.body?.sortOrder || 0),
      req.body?.parentalConsent === false ? 0 : 1,
      req.body?.status === 'published' ? 'published' : 'draft',
      now,
      now
    );
    logAudit('PHOTO_CREATE', 'photos', title, getClientIp(req));
    res.json({ ok: true, photos: listPhotos(false) });
  });

  app.put('/api/admin/photos/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const title = sanitizePlainOrRichText(String(req.body?.title || ''));
    const imageUrl = String(req.body?.imageUrl || '').trim();
    if (!title || !imageUrl || !isSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Judul dan URL foto wajib valid.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare(
      'UPDATE photos SET title = ?, description = ?, image_url = ?, thumbnail_url = ?, event_date = ?, category_id = ?, album_id = ?, alt_text = ?, featured = ?, sort_order = ?, parental_consent = ?, status = ?, updated_at = ? WHERE id = ?'
    ).run(
      title,
      sanitizePlainOrRichText(String(req.body?.description || '')),
      imageUrl,
      String(req.body?.thumbnailUrl || imageUrl),
      String(req.body?.eventDate || ''),
      String(req.body?.categoryId || 'cat-lainnya'),
      String(req.body?.albumId || ''),
      sanitizePlainOrRichText(String(req.body?.altText || title)),
      req.body?.featured ? 1 : 0,
      Number(req.body?.sortOrder || 0),
      req.body?.parentalConsent === false ? 0 : 1,
      req.body?.status === 'published' ? 'published' : 'draft',
      now,
      id
    );
    logAudit('PHOTO_UPDATE', 'photos', title, getClientIp(req));
    res.json({ ok: true, photos: listPhotos(false) });
  });

  app.delete('/api/admin/photos/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM photos WHERE id = ?').run(req.params.id);
    logAudit('PHOTO_DELETE', 'photos', `Hapus foto ${req.params.id}`, getClientIp(req));
    res.json({ ok: true, photos: listPhotos(false) });
  });

  // =========================================================================
  // GALLERY VIDEOS CRUD
  // =========================================================================
  app.post('/api/admin/videos', requireAdmin, (req, res) => {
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
    const now = new Date().toISOString();
    const thumbnailUrl = String(req.body?.thumbnailUrl || parsed.thumbnailUrl || '').trim();

    db.prepare(
      'INSERT INTO videos (id, title, slug, description, source_type, video_url, embed_url, thumbnail_url, media_asset_id, category_id, event_date, featured, parental_consent, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      title,
      slug,
      sanitizePlainOrRichText(String(req.body?.description || '')),
      sourceType,
      videoUrl,
      parsed.embedUrl,
      isSafeUrl(thumbnailUrl) ? thumbnailUrl : '',
      String(req.body?.mediaAssetId || ''),
      String(req.body?.categoryId || 'cat-lainnya'),
      String(req.body?.eventDate || ''),
      req.body?.featured ? 1 : 0,
      req.body?.parentalConsent === false ? 0 : 1,
      req.body?.status === 'published' ? 'published' : 'draft',
      now,
      now
    );

    logAudit('VIDEO_CREATE', 'videos', title, getClientIp(req));
    res.json({ ok: true, videos: listVideos(false) });
  });

  app.put('/api/admin/videos/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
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

    const now = new Date().toISOString();
    const thumbnailUrl = String(req.body?.thumbnailUrl || parsed.thumbnailUrl || '').trim();

    db.prepare(
      'UPDATE videos SET title = ?, description = ?, source_type = ?, video_url = ?, embed_url = ?, thumbnail_url = ?, category_id = ?, event_date = ?, featured = ?, parental_consent = ?, status = ?, updated_at = ? WHERE id = ?'
    ).run(
      title,
      sanitizePlainOrRichText(String(req.body?.description || '')),
      sourceType,
      videoUrl,
      parsed.embedUrl,
      isSafeUrl(thumbnailUrl) ? thumbnailUrl : '',
      String(req.body?.categoryId || 'cat-lainnya'),
      String(req.body?.eventDate || ''),
      req.body?.featured ? 1 : 0,
      req.body?.parentalConsent === false ? 0 : 1,
      req.body?.status === 'published' ? 'published' : 'draft',
      now,
      id
    );
    logAudit('VIDEO_UPDATE', 'videos', title, getClientIp(req));
    res.json({ ok: true, videos: listVideos(false) });
  });

  app.delete('/api/admin/videos/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM videos WHERE id = ?').run(req.params.id);
    logAudit('VIDEO_DELETE', 'videos', `Hapus video ${req.params.id}`, getClientIp(req));
    res.json({ ok: true, videos: listVideos(false) });
  });

  // =========================================================================
  // ARTICLES CRUD
  // =========================================================================
  app.post('/api/admin/articles', requireAdmin, (req, res) => {
    const title = sanitizePlainOrRichText(String(req.body?.title || ''));
    if (!title) {
      res.status(400).json({ error: 'Judul berita/artikel wajib diisi.' });
      return;
    }
    const id = `art-${crypto.randomUUID().slice(0, 8)}`;
    const slug = slugify(String(req.body?.slug || title));
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO articles (id, title, slug, cover_url, excerpt, body, category, author, published_date, video_url, seo_title, meta_description, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      id,
      title,
      `${slug}-${id.slice(-4)}`,
      isSafeUrl(String(req.body?.coverUrl || '')) ? String(req.body?.coverUrl || '') : '',
      sanitizePlainOrRichText(String(req.body?.excerpt || '')),
      sanitizePlainOrRichText(String(req.body?.body || '')),
      sanitizePlainOrRichText(String(req.body?.category || 'Berita Pondok')),
      sanitizePlainOrRichText(String(req.body?.author || 'Tim Redaksi PQPS')),
      String(req.body?.publishedDate || now.slice(0, 10)),
      isSafeUrl(String(req.body?.videoUrl || '')) ? String(req.body?.videoUrl || '') : '',
      sanitizePlainOrRichText(String(req.body?.seoTitle || title)),
      sanitizePlainOrRichText(String(req.body?.metaDescription || '')),
      req.body?.status === 'published' ? 'published' : 'draft',
      now
    );
    logAudit('ARTICLE_CREATE', 'articles', title, getClientIp(req));
    res.json({ ok: true, articles: listArticles(false) });
  });

  app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const title = sanitizePlainOrRichText(String(req.body?.title || ''));
    if (!title) {
      res.status(400).json({ error: 'Judul artikel wajib diisi.' });
      return;
    }
    const now = new Date().toISOString();
    db.prepare(
      'UPDATE articles SET title = ?, cover_url = ?, excerpt = ?, body = ?, category = ?, author = ?, published_date = ?, video_url = ?, seo_title = ?, meta_description = ?, status = ?, updated_at = ? WHERE id = ?'
    ).run(
      title,
      isSafeUrl(String(req.body?.coverUrl || '')) ? String(req.body?.coverUrl || '') : '',
      sanitizePlainOrRichText(String(req.body?.excerpt || '')),
      sanitizePlainOrRichText(String(req.body?.body || '')),
      sanitizePlainOrRichText(String(req.body?.category || 'Berita Pondok')),
      sanitizePlainOrRichText(String(req.body?.author || 'Tim Redaksi PQPS')),
      String(req.body?.publishedDate || now.slice(0, 10)),
      isSafeUrl(String(req.body?.videoUrl || '')) ? String(req.body?.videoUrl || '') : '',
      sanitizePlainOrRichText(String(req.body?.seoTitle || title)),
      sanitizePlainOrRichText(String(req.body?.metaDescription || '')),
      req.body?.status === 'published' ? 'published' : 'draft',
      now,
      id
    );
    logAudit('ARTICLE_UPDATE', 'articles', title, getClientIp(req));
    res.json({ ok: true, articles: listArticles(false) });
  });

  app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
    db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id);
    logAudit('ARTICLE_DELETE', 'articles', `Hapus artikel ${req.params.id}`, getClientIp(req));
    res.json({ ok: true, articles: listArticles(false) });
  });

  // =========================================================================
  // BACKUP & RESTORE (Strictly excludes credentials, sessions, & secrets)
  // =========================================================================
  app.get('/api/admin/backup/export', requireAdmin, (req, res) => {
    const backup = {
      schemaVersion: 'PQPS-CMS-V2.0',
      backupScope: 'CONTENT_AND_CONFIG_ONLY',
      mediaBackupNote:
        'Cadangan ini mencakup seluruh konten, tema, navigasi, metadata galeri, dan artikel. Berkas foto/video fisik pada folder /data/uploads perlu dicadangkan terpisah.',
      exportedAt: new Date().toISOString(),
      draft: getDraftCms(),
      published: getPublishedCms(),
      categories: listCategories(),
      albums: listAlbums(false),
      photos: listPhotos(false),
      videos: listVideos(false),
      articles: listArticles(false),
    };
    logAudit('BACKUP_EXPORT', 'backup', 'Ekspor konfigurasi dan konten website (tanpa kredensial)', getClientIp(req));
    res.json(backup);
  });

  app.post('/api/admin/backup/import', requireAdmin, (req, res) => {
    const backup = req.body?.backup;
    if (!backup || backup.schemaVersion !== 'PQPS-CMS-V2.0' || !backup.draft) {
      res.status(400).json({ error: 'Format file backup PQPS tidak valid.' });
      return;
    }
    const saved = saveDraftCms(backup.draft, 'Import Backup Konfigurasi ke Draft');
    logAudit('BACKUP_IMPORT', 'backup', 'Import konfigurasi backup ke draft', getClientIp(req));
    res.json({
      ok: true,
      draft: saved,
      revisions: listRevisions(25),
      message: 'Konfigurasi backup berhasil dimuat ke Draft. Tinjau preview lalu klik Publikasikan jika sudah sesuai.',
    });
  });

  // =========================================================================
  // VITE DEV MIDDLEWARE / PRODUCTION STATIC SPA SERVING
  // =========================================================================
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PQPS Digital Ecosystem V2.0 running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PQPS server:', err);
  process.exit(1);
});
