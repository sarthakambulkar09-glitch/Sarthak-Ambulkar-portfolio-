import crypto from 'node:crypto';
import path from 'node:path';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || crypto.createHash('sha256').update(`sa-cms-${process.cwd()}`).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function randomRecoveryKey(): string {
  const raw = crypto.randomBytes(12).toString('hex').toUpperCase();
  return `${raw.slice(0, 6)}-${raw.slice(6, 12)}-${raw.slice(12, 18)}-${raw.slice(18, 24)}`;
}

export function signHmacToken(payloadObj: Record<string, unknown>, ttlMs: number): string {
  const payload = {
    ...payloadObj,
    exp: Date.now() + ttlMs
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyHmacToken<T extends Record<string, unknown>>(token: string): (T & { exp: number }) | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  try {
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T & { exp: number };
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/* ===== RFC 6238 TOTP (Google Authenticator Compatible, Pure Node Crypto) ===== */
export function generateTotpSecret(bytes = 20): string {
  const buf = crypto.randomBytes(bytes);
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(secret: string): Buffer {
  const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotpAtCounter(secretBuf: Buffer, counter: number): string {
  const counterBuf = Buffer.alloc(8);
  const hi = Math.floor(counter / 0x100000000);
  const lo = counter >>> 0;
  counterBuf.writeUInt32BE(hi, 0);
  counterBuf.writeUInt32BE(lo, 4);

  const hmac = crypto.createHmac('sha1', secretBuf).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1000000).padStart(6, '0');
}

export function verifyTotpCode(secret: string, code: string, windowSteps = 1): boolean {
  const cleanCode = String(code || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanCode) || !secret) return false;
  const key = decodeBase32(secret);
  if (!key.length) return false;

  const step = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -windowSteps; delta <= windowSteps; delta += 1) {
    const candidate = generateTotpAtCounter(key, step + delta);
    if (crypto.timingSafeEqual(Buffer.from(cleanCode), Buffer.from(candidate))) {
      return true;
    }
  }
  return false;
}

export function buildOtpAuthUri(email: string, issuer: string, secret: string): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(email)}`;
  return `otpauth://totp/${label}?secret=${encodeURIComponent(secret)}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

/* ===== Input Sanitization & Upload Security ===== */
export function sanitizeString(value: unknown, maxLen = 4000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

export function sanitizeSlug(value: unknown, fallback = 'item'): string {
  const raw = sanitizeString(value, 120)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return raw || fallback;
}

export function sanitizeUrl(value: unknown, allowEmpty = true): string {
  const raw = sanitizeString(value, 2000);
  if (!raw) return allowEmpty ? '' : '#';
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(raw)) {
    if (/^\s*javascript:/i.test(raw) || /^\s*data:/i.test(raw)) {
      return '';
    }
    return raw;
  }
  return '';
}

export function sanitizeHexColor(value: unknown, fallback: string): string {
  const raw = sanitizeString(value, 16);
  if (/^#[0-9a-fA-F]{6}$/.test(raw) || /^#[0-9a-fA-F]{3}$/.test(raw)) {
    return raw.toUpperCase();
  }
  return fallback;
}

export function sanitizeStringArray(arr: unknown, maxItems = 40, maxLen = 300): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => sanitizeString(item, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

const ALLOWED_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.svg',
  '.pdf',
  '.woff2',
  '.woff',
  '.ttf',
  '.otf'
]);

const EXT_TO_MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf'
};

export function validateUploadedFile(
  originalName: string,
  buffer: Buffer
): { ok: true; ext: string; mime: string; cleanBuffer: Buffer } | { ok: false; error: string } {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: 'Uploaded file is empty.' };
  }
  if (buffer.length > 8 * 1024 * 1024) {
    return { ok: false, error: 'File exceeds the 8 MB upload limit.' };
  }

  const ext = path.extname(originalName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { ok: false, error: `Unsupported file type (${ext || 'unknown'}). Allowed: JPG, PNG, WebP, SVG, PDF, WOFF2, WOFF, TTF, OTF.` };
  }

  // Magic byte validation
  if (ext === '.jpg' || ext === '.jpeg') {
    if (!(buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)) {
      return { ok: false, error: 'Invalid JPEG file header.' };
    }
  } else if (ext === '.png') {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (!pngSig.every((b, idx) => buffer[idx] === b)) {
      return { ok: false, error: 'Invalid PNG file header.' };
    }
  } else if (ext === '.webp') {
    if (buffer.slice(0, 4).toString('ascii') !== 'RIFF' || buffer.slice(8, 12).toString('ascii') !== 'WEBP') {
      return { ok: false, error: 'Invalid WebP file header.' };
    }
  } else if (ext === '.pdf') {
    if (buffer.slice(0, 5).toString('ascii') !== '%PDF-') {
      return { ok: false, error: 'Invalid PDF file header.' };
    }
  } else if (ext === '.woff2') {
    if (buffer.slice(0, 4).toString('ascii') !== 'wOF2') {
      return { ok: false, error: 'Invalid WOFF2 font header.' };
    }
  } else if (ext === '.woff') {
    if (buffer.slice(0, 4).toString('ascii') !== 'wOFF') {
      return { ok: false, error: 'Invalid WOFF font header.' };
    }
  } else if (ext === '.svg') {
    let text = buffer.toString('utf8');
    if (!/<svg[\s>]/i.test(text)) {
      return { ok: false, error: 'Invalid SVG markup.' };
    }
    // Strip active scripts, foreignObject, event handlers, and javascript: links
    text = text
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, 'blocked:');
    return {
      ok: true,
      ext,
      mime: EXT_TO_MIME[ext],
      cleanBuffer: Buffer.from(text, 'utf8')
    };
  }

  return {
    ok: true,
    ext,
    mime: EXT_TO_MIME[ext] || 'application/octet-stream',
    cleanBuffer: buffer
  };
}

export function sanitizeFolder(folder: unknown): string {
  const clean = sanitizeSlug(folder, 'general');
  return clean.slice(0, 40) || 'general';
}

export function extractImageDimensions(ext: string, buffer: Buffer): { width: number; height: number } {
  const lower = ext.toLowerCase();
  try {
    if (lower === '.png' && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20)
      };
    }
    if ((lower === '.jpg' || lower === '.jpeg') && buffer.length >= 4) {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
          offset += 2;
          continue;
        }
        const segLen = buffer.readUInt16BE(offset + 2);
        if (segLen < 2) break;
        const isSof =
          (marker >= 0xc0 && marker <= 0xc3) ||
          (marker >= 0xc5 && marker <= 0xc7) ||
          (marker >= 0xc9 && marker <= 0xcb) ||
          (marker >= 0xcd && marker <= 0xcf);
        if (isSof && offset + 9 < buffer.length) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7)
          };
        }
        offset += 2 + segLen;
      }
    }
    if (lower === '.webp' && buffer.length >= 30) {
      const chunk = buffer.slice(12, 16).toString('ascii');
      if (chunk === 'VP8 ' && buffer.length >= 30) {
        return {
          width: buffer.readUInt16LE(26) & 0x3fff,
          height: buffer.readUInt16LE(28) & 0x3fff
        };
      }
      if (chunk === 'VP8L' && buffer.length >= 25) {
        const b0 = buffer[21];
        const b1 = buffer.readUInt16LE(22);
        const b2 = buffer[24];
        const bits = b0 | (b1 << 8) | (b2 << 24);
        return {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1
        };
      }
      if (chunk === 'VP8X' && buffer.length >= 30) {
        const w = (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16)) + 1;
        const h = (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16)) + 1;
        return { width: w, height: h };
      }
    }
    if (lower === '.svg') {
      const head = buffer.slice(0, 2048).toString('utf8');
      const vb = head.match(/viewBox\s*=\s*["']\s*[-+]?[\d.]+\s+[-+]?[\d.]+\s+([\d.]+)\s+([\d.]+)/i);
      const wm = head.match(/\bwidth\s*=\s*["']\s*([\d.]+)/i);
      const hm = head.match(/\bheight\s*=\s*["']\s*([\d.]+)/i);
      const width = Math.round(Number(wm?.[1] || vb?.[1] || 0));
      const height = Math.round(Number(hm?.[1] || vb?.[2] || 0));
      return { width: Number.isFinite(width) ? width : 0, height: Number.isFinite(height) ? height : 0 };
    }
  } catch {
    // ignore malformed dimension metadata
  }
  return { width: 0, height: 0 };
}
