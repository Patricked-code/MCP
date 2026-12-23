import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import express from 'express';

process.env.NODE_ENV = 'test';
process.env.MCP_AUTH_TOKEN ??= 'mcp-web-login-test-credential-only';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { registerWebLoginRoutes } = await import('../src/server.js');
const { c26SubjectFromCookie, C26_OAUTH_SUBJECT } = await import('../src/oauthC26WebIdentity.js');

async function withWebLogin(fn: (base: URL) => Promise<void>, readC26Secret?: () => string): Promise<void> {
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  registerWebLoginRoutes(app, readC26Secret);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    await fn(new URL('http://127.0.0.1:' + (server.address() as AddressInfo).port));
  } finally {
    server.close();
    await once(server, 'close');
  }
}

function postLogin(base: URL, token: string, next: string): Promise<Response> {
  return fetch(new URL('/login', base), {
    method: 'POST',
    redirect: 'manual',
    body: new URLSearchParams({ token, next })
  });
}

test('web login preserves a local deep link and rejects an absolute return address', async () => {
  await withWebLogin(async (base) => {
    const localPath = '/git?repository=Patricked-code%2FMCP';
    const localResponse = await postLogin(base, process.env.MCP_AUTH_TOKEN!, localPath);
    assert.equal(localResponse.status, 302);
    const localLocation = localResponse.headers.get('location');
    assert.ok(localLocation?.startsWith('/./'));
    assert.equal(new URL(localLocation, new URL('/login', base)).href, new URL(localPath, base).href);
    assert.match(localResponse.headers.get('set-cookie') ?? '', /^mcp_web_session=/);
    await localResponse.text();

    const externalResponse = await postLogin(base, process.env.MCP_AUTH_TOKEN!, 'https://example.test/help');
    assert.equal(externalResponse.status, 302);
    assert.equal(externalResponse.headers.get('location'), '/dashboard');
    await externalResponse.text();
  });
});

test('both login responses protect the form and encode the return-path attribute', async () => {
  await withWebLogin(async (base) => {
    const localPath = '/git?name=A&B="C"<D>';
    const getUrl = new URL('/login', base);
    getUrl.searchParams.set('next', localPath);
    const get = await fetch(getUrl);
    const denied = await postLogin(base, 'ordinary-invalid-test-credential', localPath);
    assert.equal(get.status, 200);
    assert.equal(denied.status, 401);
    for (const response of [get, denied]) {
      assert.equal(response.headers.get('cache-control'), 'no-store');
      assert.match(response.headers.get('content-security-policy') ?? '', /form-action 'self'/);
      assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'none'/);
      const html = await response.text();
      assert.ok(html.includes('name="next" value="/git?name=A&amp;B=&quot;C&quot;&lt;D&gt;"'));
      assert.ok(!html.includes(localPath));
    }
  });
});

test('a web login without form data receives the normal authentication error', async () => {
  await withWebLogin(async (base) => {
    const response = await fetch(new URL('/login', base), { method: 'POST' });
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('set-cookie'), null);
    await response.text();
  });
});

test('the login form has a separate rate budget from credential submissions', async () => {
  await withWebLogin(async (base) => {
    const form = await fetch(new URL('/login', base));
    assert.equal(form.status, 200);
    assert.match(form.headers.get('ratelimit-policy') ?? '', /mcp-web-login-form.*q=120/);
    const denied = await postLogin(base, 'ordinary-invalid-test-credential', '/dashboard');
    assert.equal(denied.status, 401);
    assert.match(denied.headers.get('ratelimit-policy') ?? '', /"mcp-web-login".*q=30/);
    await form.text();
    await denied.text();
  });
});

test('C26 issues a Secure HttpOnly cookie only for the OAuth authorization route', async () => {
  const c26TestCredential = 'c26-browser-test-value-' + 'a'.repeat(40);
  const readSecret = () => c26TestCredential;
  await withWebLogin(async (base) => {
    const allowedPath = '/oauth/authorize?client_id=client.example';
    const granted = await postLogin(base, c26TestCredential, allowedPath);
    assert.equal(granted.status, 302);
    assert.equal(granted.headers.get('location'), allowedPath);
    const cookies = granted.headers.getSetCookie();
    assert.equal(cookies.length, 1);
    const cookie = cookies[0] ?? '';
    assert.ok(/^mcp_c26_oauth_session=v2\.[A-Za-z0-9_-]{48};/.test(cookie));
    assert.ok(/(?:^|; )Secure(?:;|$)/.test(cookie) && cookie.includes('; HttpOnly'));
    assert.ok(cookie.includes('; SameSite=Lax') && cookie.includes('; Path=/oauth'));
    assert.equal(cookie.includes(c26TestCredential), false);
    assert.equal(c26SubjectFromCookie(cookie, { readSecret }), C26_OAUTH_SUBJECT);
    await granted.text();

    const denied = await postLogin(base, c26TestCredential, '/oauth/authorize/details');
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get('set-cookie'), null);
    await denied.text();
  }, readSecret);
});

test('logout expires the Secure C26 cookie on the OAuth path and clears the legacy cookie', async () => {
  await withWebLogin(async (base) => {
    const response = await fetch(new URL('/logout', base), { redirect: 'manual' });
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('location'), '/login');
    const cookies = response.headers.getSetCookie();
    assert.match(cookies.find(cookie => cookie.startsWith('mcp_web_session=')) ?? '', /Max-Age=0/);
    const c26 = cookies.find(cookie => cookie.startsWith('mcp_c26_oauth_session=')) ?? '';
    assert.match(c26, /^mcp_c26_oauth_session=;/);
    assert.match(c26, /Path=\/oauth/);
    assert.match(c26, /Expires=Thu, 01 Jan 1970/);
    assert.match(c26, /(?:^|; )Secure(?:;|$)/);
    assert.match(c26, /HttpOnly/);
    assert.match(c26, /SameSite=Lax/);
    await response.text();
  });
});

test('failed web logins are limited and logout retains a separate budget', async () => {
  await withWebLogin(async (base) => {
    const first = await postLogin(base, 'ordinary-invalid-test-credential', '/dashboard');
    assert.equal(first.status, 401);
    assert.match(first.headers.get('ratelimit-policy') ?? '', /q=30/);
    await first.text();
    for (let attempt = 1; attempt < 30; attempt++) {
      const response = await postLogin(base, 'ordinary-invalid-test-credential', '/dashboard');
      assert.equal(response.status, 401);
      await response.text();
    }
    const limited = await postLogin(base, 'ordinary-invalid-test-credential', '/dashboard');
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get('retry-after')) > 0);
    await limited.text();
    const logout = await fetch(new URL('/logout', base), { redirect: 'manual' });
    assert.equal(logout.status, 302);
    await logout.text();
  });
});
