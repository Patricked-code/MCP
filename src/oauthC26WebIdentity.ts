import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, timingSafeEqual } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';

/**
 * Additive, OAuth-only operator identity for C26. This credential never grants
 * access to /mcp Bearer or the administrator's web dashboard.
 *
 * The value is provisioned locally under the existing /app/secrets mount and
 * must NOT be committed, logged, passed through a GitHub action or sent in chat.
 */
export const C26_OAUTH_SUBJECT = 'wealthtech-mcp-c26-agent';
export const C26_OAUTH_LOGIN_SECRET_PATH = '/app/secrets/mcp-c26-oauth-login-token';
export const C26_OAUTH_COOKIE_NAME = 'mcp_c26_oauth_session';
export const C26_OAUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  path: '/oauth',
  sameSite: 'lax',
  secure: true
} as const;

const SESSION_NONCE_BYTES = 12;
const SESSION_TAG_BYTES = 16;
const SESSION_KEY_INFO = 'wealthtech-mcp:c26:oauth-cookie:v2';

type C26SessionOptions = {
  maxAgeSeconds: number;
  now?: number;
  readSecret?: () => string | null;
};

function readConfiguredSecret(): string | null {
  try {
    const info = lstatSync(C26_OAUTH_LOGIN_SECRET_PATH);
    // Deny shared-readable credentials and non-regular special devices.
    if (!info.isFile() || (info.mode & 0o077) !== 0) return null;
    const value = readFileSync(C26_OAUTH_LOGIN_SECRET_PATH, 'utf8').trim();
    // Reusing the shared administrative Bearer is never a C26 identity.
    if (value === process.env.MCP_AUTH_TOKEN) return null;
    return /^[A-Za-z0-9_-]{43,256}$/.test(value) ? value : null;
  } catch {
    // An unprovisioned or unreadable secret DISABLES C26, not OAuth admin.
    return null;
  }
}

function equalsConstantTime(input: string, expected: string): boolean {
  const candidate = Buffer.from(input, 'utf8');
  const known = Buffer.from(expected, 'utf8');
  return candidate.length === known.length && timingSafeEqual(candidate, known);
}

function sessionKey(secret: string): ArrayBuffer {
  return hkdfSync('sha256', secret, Buffer.alloc(0), SESSION_KEY_INFO, 32);
}

function sealSessionExpiry(secret: string, expiresAt: number): string {
  const nonce = randomBytes(SESSION_NONCE_BYTES);
  const expiry = Buffer.alloc(8);
  expiry.writeBigUInt64BE(BigInt(expiresAt));
  const cipher = createCipheriv('aes-256-gcm', sessionKey(secret), nonce, { authTagLength: SESSION_TAG_BYTES });
  const ciphertext = Buffer.concat([cipher.update(expiry), cipher.final()]);
  return 'v2.' + Buffer.concat([nonce, ciphertext, cipher.getAuthTag()]).toString('base64url');
}

function openSessionExpiry(secret: string, value: string): number | null {
  // 12-byte nonce, 8-byte expiry and 16-byte authentication tag.
  if (!/^v2\.[A-Za-z0-9_-]{48}$/.test(value)) return null;
  const payload = Buffer.from(value.slice(3), 'base64url');
  const nonce = payload.subarray(0, SESSION_NONCE_BYTES);
  const ciphertext = payload.subarray(SESSION_NONCE_BYTES, -SESSION_TAG_BYTES);
  const tag = payload.subarray(-SESSION_TAG_BYTES);
  try {
    const decipher = createDecipheriv('aes-256-gcm', sessionKey(secret), nonce, { authTagLength: SESSION_TAG_BYTES });
    decipher.setAuthTag(tag);
    const expiry = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return Number(expiry.readBigUInt64BE());
  } catch {
    return null;
  }
}

function cookieValue(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null;
  for (const entry of cookieHeader.split(';')) {
    const at = entry.indexOf('=');
    if (at < 1 || entry.slice(0, at).trim() !== C26_OAUTH_COOKIE_NAME) continue;
    try {
      return decodeURIComponent(entry.slice(at + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

export function verifyC26OAuthLoginToken(
  input: string,
  readSecret: () => string | null = readConfiguredSecret
): boolean {
  const secret = readSecret();
  return typeof secret === 'string' && /^[A-Za-z0-9_-]{43,256}$/.test(secret)
    && equalsConstantTime(input, secret);
}

/**
 * The verified credential derives the encryption key for this session, even
 * across a concurrent operator-controlled secret rotation.
 */
export function sealC26OAuthSession(input: string, options: C26SessionOptions): string | null {
  const secret = (options.readSecret ?? readConfiguredSecret)();
  if (!secret || secret === process.env.MCP_AUTH_TOKEN
    || !/^[A-Za-z0-9_-]{43,256}$/.test(secret) || !equalsConstantTime(input, secret)) return null;
  if (!Number.isSafeInteger(options.maxAgeSeconds)
    || options.maxAgeSeconds < 60 || options.maxAgeSeconds > 86_400) {
    throw new Error('C26_OAUTH_SESSION_TTL_INVALID');
  }
  const expiresAt = (options.now ?? Date.now()) + options.maxAgeSeconds * 1000;
  return sealSessionExpiry(secret, expiresAt);
}

export function c26SubjectFromCookie(
  header: string | undefined,
  options: { now?: number; readSecret?: () => string | null } = {}
): string | null {
  const secret = (options.readSecret ?? readConfiguredSecret)();
  if (secret === null || secret === process.env.MCP_AUTH_TOKEN || !/^[A-Za-z0-9_-]{43,256}$/.test(secret)) return null;
  const value = cookieValue(header);
  if (!value) return null;
  const expiresAt = openSessionExpiry(secret, value);
  const now = options.now ?? Date.now();
  return expiresAt !== null && Number.isSafeInteger(expiresAt)
    && expiresAt > now && expiresAt <= now + 86_400_000
    ? C26_OAUTH_SUBJECT
    : null;
}

/**
 * Never accept an OAuth client_id, browser-supplied subject, or cookie name
 * as identity. An already verified administrative web/Bearer credential has
 * priority, preserving the pre-existing Regulatory principal.
 */
export function resolveVerifiedOAuthWebSubject(
  adminVerified: boolean,
  cookieHeader: string | undefined,
  options: { now?: number; readSecret?: () => string | null } = {}
): string | null {
  if (adminVerified) return 'wealthtech-mcp-admin';
  return c26SubjectFromCookie(cookieHeader, options);
}
