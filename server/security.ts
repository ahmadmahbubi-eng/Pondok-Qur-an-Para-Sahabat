import crypto from 'node:crypto';

const SCRYPT_KEYLEN = 64;

// Server-side session signing secret with ephemeral in-memory fallback for local dev
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.PQPS_SESSION_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_FALLBACK_SECRET;
}

export function hashPassword(plainPassword: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, SCRYPT_KEYLEN, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return { hash: derived.toString('hex'), salt };
}

export function verifyPassword(
  plainPassword: string,
  storedHash: string,
  storedSalt: string
): boolean {
  try {
    const derived = crypto.scryptSync(plainPassword, storedSalt, SCRYPT_KEYLEN, {
      N: 16384,
      r: 8,
      p: 1,
    });
    const expected = Buffer.from(storedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyTimingSafeString(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) {
    crypto.timingSafeEqual(a, Buffer.alloc(a.length));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

/**
 * Generates a high-entropy token signed with PQPS_SESSION_SECRET (HMAC-SHA256)
 * so forged tokens are rejected before even touching the database.
 */
export function generateSessionToken(): string {
  const nonce = crypto.randomBytes(32).toString('hex');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(nonce)
    .digest('hex');
  return `${nonce}.${sig}`;
}

export function verifySignedSessionTokenFormat(rawToken: string): boolean {
  const parts = rawToken.split('.');
  if (parts.length !== 2) return false;
  const [nonce, sig] = parts;
  if (!/^[a-f0-9]{64}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(sig)) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(nonce)
    .digest('hex');
  return verifyTimingSafeString(sig, expectedSig);
}

export function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(rawToken)
    .digest('hex');
}

export function evaluatePasswordStrength(password: string): {
  valid: boolean;
  score: number;
  message: string;
} {
  if (password.length < 12) {
    return {
      valid: false,
      score: 1,
      message: 'Kata sandi minimal 12 karakter.',
    };
  }
  let score = 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 16) score++;

  return {
    valid: true,
    score: Math.min(4, score),
    message:
      score >= 3
        ? 'Kata sandi kuat.'
        : 'Kata sandi diterima; tambahkan huruf kapital, angka, atau simbol agar lebih kuat.',
  };
}

// Fast in-memory rate-limit layer (complemented by persistent Supabase audit_logs check)
interface AttemptBucket {
  count: number;
  resetAt: number;
  lockedUntil: number;
}

const loginAttempts = new Map<string, AttemptBucket>();

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket) return { allowed: true, retryAfterSec: 0 };

  if (bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((bucket.lockedUntil - now) / 1000),
    };
  }

  if (bucket.resetAt <= now) {
    loginAttempts.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const bucket = loginAttempts.get(ip);

  if (!bucket || bucket.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs, lockedUntil: 0 });
    return;
  }

  bucket.count += 1;
  if (bucket.count >= 5) {
    bucket.lockedUntil = now + 15 * 60 * 1000;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseSafeVideoEmbed(
  sourceType: 'mp4' | 'youtube' | 'facebook' | 'url',
  rawUrl: string
): { valid: boolean; embedUrl: string; thumbnailUrl?: string; error?: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: false, embedUrl: '', error: 'URL video wajib diisi.' };

  if (sourceType === 'mp4') {
    if (isSafeUrl(trimmed)) {
      return { valid: true, embedUrl: trimmed };
    }
    return { valid: false, embedUrl: '', error: 'URL file MP4 tidak valid.' };
  }

  if (!isSafeUrl(trimmed)) {
    return { valid: false, embedUrl: '', error: 'Gunakan URL http:// atau https:// yang valid.' };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    if (sourceType === 'youtube') {
      let videoId = '';
      if (host === 'youtu.be') {
        videoId = parsed.pathname.slice(1).split('/')[0];
      } else if (
        host === 'www.youtube.com' ||
        host === 'youtube.com' ||
        host === 'm.youtube.com'
      ) {
        if (parsed.pathname === '/watch') {
          videoId = parsed.searchParams.get('v') || '';
        } else if (
          parsed.pathname.startsWith('/embed/') ||
          parsed.pathname.startsWith('/shorts/')
        ) {
          videoId = parsed.pathname.split('/')[2] || '';
        }
      }
      if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        return {
          valid: false,
          embedUrl: '',
          error: 'Link YouTube tidak dikenali atau ID video tidak valid.',
        };
      }
      return {
        valid: true,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      };
    }

    if (sourceType === 'facebook') {
      const allowedFbHosts = [
        'www.facebook.com',
        'facebook.com',
        'm.facebook.com',
        'fb.watch',
        'web.facebook.com',
      ];
      if (!allowedFbHosts.includes(host)) {
        return {
          valid: false,
          embedUrl: '',
          error: 'Gunakan link video Facebook resmi (facebook.com atau fb.watch).',
        };
      }
      return {
        valid: true,
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          trimmed
        )}&show_text=false`,
      };
    }

    return { valid: true, embedUrl: trimmed };
  } catch {
    return { valid: false, embedUrl: '', error: 'Format URL video tidak valid.' };
  }
}

export function sanitizePlainOrRichText(input: string): string {
  return input
    .replace(/<(script|style|iframe|object|embed|form|meta|link)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|meta|link)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

/**
 * Validates real binary file signatures for JPEG, PNG, and WebP without native C++ addons.
 */
export function detectSafeImageMime(buffer: Buffer): 'image/webp' | 'image/jpeg' | 'image/png' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return 'image/png';
  }
  // WebP: RIFF....WEBP
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export function isValidMp4Buffer(buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  return buffer.toString('ascii', 4, 8) === 'ftyp';
}

export function isValidPdfBuffer(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.toString('ascii', 0, 5) === '%PDF-';
}
