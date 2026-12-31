import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const {
  C26_OAUTH_SUBJECT,
  C26_OAUTH_COOKIE_NAME,
  verifyC26OAuthLoginToken,
  sealC26OAuthSession,
  c26SubjectFromCookie,
  resolveVerifiedOAuthWebSubject
} = await import('../src/oauthC26WebIdentity.js');

const c26Secret = 'C26testRandomSecret_' + 'M'.repeat(48);
const wrongSecret = 'DifferentSecret_OnlyForTests_' + 'X'.repeat(48);

function c26Cookie(value: string): string {
  return C26_OAUTH_COOKIE_NAME + '=' + value;
}

test('C26 OAuth-only identity is opt-in, requires the distinct secret, and is time-bound', () => {
  const at = Date.parse('2026-11-09T00:00:00.000Z');
  assert.equal(verifyC26OAuthLoginToken(c26Secret, () => null), false);
  assert.equal(verifyC26OAuthLoginToken(c26Secret, () => c26Secret), true);
  assert.equal(verifyC26OAuthLoginToken('not-the-password', () => c26Secret), false);
  const session = sealC26OAuthSession(c26Secret, {
    now: at, maxAgeSeconds: 3600, readSecret: () => c26Secret
  });
  assert.ok(session);
  assert.equal(session.includes(c26Secret), false);
  assert.equal(sealC26OAuthSession('wrong-login-token', {
    now: at, maxAgeSeconds: 3600, readSecret: () => c26Secret
  }), null);
  const header = c26Cookie(session);
  assert.equal(c26SubjectFromCookie(header, { now: at + 5_000, readSecret: () => c26Secret }), C26_OAUTH_SUBJECT);
  assert.equal(resolveVerifiedOAuthWebSubject(false, header, {
    now: at + 5_000, readSecret: () => c26Secret
  }), C26_OAUTH_SUBJECT);
  assert.equal(resolveVerifiedOAuthWebSubject(true, header, {
    now: at + 5_000, readSecret: () => c26Secret
  }), 'wealthtech-mcp-admin');
  assert.equal(resolveVerifiedOAuthWebSubject(false, 'mcp_web_session=legacy_admin_cookie', {
    now: at + 5_000, readSecret: () => c26Secret
  }), null);
  assert.equal(c26SubjectFromCookie(header, { now: at + 3_600_001, readSecret: () => c26Secret }), null);
  assert.equal(c26SubjectFromCookie(header, { now: at + 5_000, readSecret: () => wrongSecret }), null);
  assert.equal(c26SubjectFromCookie(header, { now: at + 5_000, readSecret: () => null }), null);
});

test('C26 issues a fresh opaque session for each verified login', () => {
  const now = Date.parse('2026-12-16T18:00:00.000Z');
  const options = { now, maxAgeSeconds: 3600, readSecret: () => c26Secret };
  const first = sealC26OAuthSession(c26Secret, options);
  const second = sealC26OAuthSession(c26Secret, options);
  assert.ok(first && second);
  assert.notEqual(first, second);
  assert.equal(first.includes(String(now + 3_600_000)), false);
  assert.equal(c26SubjectFromCookie(c26Cookie(first), { now, readSecret: options.readSecret }), C26_OAUTH_SUBJECT);
  assert.equal(c26SubjectFromCookie(c26Cookie(second), { now, readSecret: options.readSecret }), C26_OAUTH_SUBJECT);
});

test('C26 identity is not elevatable by a legacy administrative cookie or a malformed cookie', () => {
  const at = Date.now();
  const token = sealC26OAuthSession(c26Secret, {
    now: at, maxAgeSeconds: 3600, readSecret: () => c26Secret
  });
  assert.ok(token);
  const altered = token.slice(0, -1) + (token.endsWith('0') ? '1' : '0');
  assert.equal(c26SubjectFromCookie(c26Cookie(altered), { now: at, readSecret: () => c26Secret }), null);
  assert.equal(c26SubjectFromCookie('mcp_web_session=not-c26', { now: at, readSecret: () => c26Secret }), null);
  assert.equal(c26SubjectFromCookie(`${C26_OAUTH_COOKIE_NAME}=%invalid`, { now: at, readSecret: () => c26Secret }), null);
  assert.equal(sealC26OAuthSession(c26Secret, {
    now: at, maxAgeSeconds: 3600, readSecret: () => null
  }), null);
  assert.throws(() => sealC26OAuthSession(c26Secret, {
    now: at, maxAgeSeconds: 86_401, readSecret: () => c26Secret
  }), /C26_OAUTH_SESSION_TTL_INVALID/);
});

test('C26 subject can only enter the OAuth route; web admin and shared Bearer remain legacy-only', async () => {
  const server = await readFile(new URL('../src/server.ts', import.meta.url), 'utf8');
  const auth = await readFile(new URL('../src/auth.ts', import.meta.url), 'utf8');
  assert.match(server, /registerOauthRoutes\(app, \{\s*isAuthenticated: isOAuthWebAuthenticated,\s*authenticatedSubject: oauthAuthenticatedSubject/);
  assert.match(server, /function requireWebLogin\([\s\S]*?if \(isWebAuthenticated\(req\)\)/);
  assert.doesNotMatch(server.match(/function isWebAuthenticated\([\s\S]*?\n\}/)?.[0] ?? '', /c26SubjectFromCookie/);
  assert.match(server, /sealC26OAuthSession\(token, \{/);
  assert.match(server, /res\.cookie\(C26_OAUTH_COOKIE_NAME, c26Session, \{/);
  assert.match(server, /isSafeWebReturnPath\(next\) && next\.split\(\/\[\?\#\]\/, 1\)\[0\] === C26_OAUTH_AUTHORIZE_PATH/);
  assert.match(auth, /token === env\.MCP_AUTH_TOKEN/);
  assert.doesNotMatch(auth, /C26_OAUTH_COOKIE_NAME|verifyC26OAuthLoginToken/);
});
