import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import type { OAuthRefreshGrantService } from '../src/oauthRefreshTokens.js';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import test, { after } from 'node:test';
import express from 'express';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

// This suite must not write under /app/data on the CI runner. Each test file
// uses one isolated store and cleans it up after all HTTP integration tests.
const codeStoreDir = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-http-codes-'));
process.env.MCP_OAUTH_CODE_STORE_PATH = path.join(codeStoreDir, 'authorization-codes.json');
after(async () => { await rm(codeStoreDir, { recursive: true, force: true }); });

const { registerOauthRoutes, inspectOauthAccessToken, oauthIssuer, consentOriginRejectionReason, getOauthConsentProvenanceEvidence } = await import('../src/oauth.js');

const REDIRECT_URI = 'https://client.example/callback';

function base64Url(input: Buffer): string {
  return input.toString('base64').replaceAll('=', '').replaceAll('+', '-').replaceAll('/', '_');
}

function pkce() {
  const verifier = base64Url(randomBytes(32));
  const challenge = base64Url(createHash('sha256').update(verifier).digest());
  return { verifier, challenge };
}

function authorizeQuery(challenge: string, overrides: Record<string, string> = {}): URLSearchParams {
  return new URLSearchParams({
    response_type: 'code',
    client_id: 'https://client.example/oauth-client',
    redirect_uri: REDIRECT_URI,
    state: 'state-123',
    scope: 'mcp:read',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    resource: oauthIssuer(),
    ...overrides
  });
}

async function withOauthServer(
  authenticated: boolean,
  fn: (baseUrl: string) => Promise<void>,
  authenticatedSubject?: string | null,
  refreshGrantService: OAuthRefreshGrantService | null = null
): Promise<void> {
  const app = express();
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  registerOauthRoutes(app, {
    isAuthenticated: () => authenticated,
    ...(authenticatedSubject !== undefined ? { authenticatedSubject: () => authenticatedSubject } : {}),
    ...(refreshGrantService !== undefined ? { refreshGrantService } : {})
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    server.close();
    await once(server, 'close');
  }
}

test('OAuth discovery, consent, and token exchange have separate rate policies', async () => {
  await withOauthServer(false, async (baseUrl) => {
    const paths = [
      ['/.well-known/oauth-authorization-server', 'GET'],
      ['/oauth/authorize', 'GET'],
      ['/oauth/authorize', 'POST'],
      ['/oauth/token', 'POST']
    ] as const;
    const policies: string[] = [];
    for (const [path, method] of paths) {
      const response = await fetch(baseUrl + path, {
        method,
        redirect: 'manual',
        ...(method === 'POST' ? { body: new URLSearchParams({ scope: 'mcp:read' }) } : {})
      });
      const policy = response.headers.get('ratelimit-policy');
      assert.ok(policy, path);
      policies.push(policy);
      await response.text();
    }
    assert.equal(policies[1], policies[2]);
    assert.notEqual(policies[0], policies[1]);
    assert.notEqual(policies[1], policies[3]);
  });
});

function unescapeHtml(value: string): string {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

function hiddenFields(html: string): URLSearchParams {
  const fields = new URLSearchParams();
  for (const match of html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)) {
    fields.append(match[1]!, unescapeHtml(match[2]!));
  }
  return fields;
}

async function consentForm(baseUrl: string, query: URLSearchParams) {
  const response = await fetch(`${baseUrl}/oauth/authorize?${query}`, { redirect: 'manual' });
  const html = await response.text();
  return { response, html, fields: hiddenFields(html) };
}

async function submitConsent(
  baseUrl: string,
  fields: URLSearchParams,
  decision: 'approve' | 'deny',
  headers: Record<string, string> = {}
) {
  const body = new URLSearchParams(fields);
  body.set('decision', decision);
  return fetch(`${baseUrl}/oauth/authorize`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
    body
  });
}

test('an authenticated authorize request renders an explicit consent page instead of issuing a code', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { response, html } = await consentForm(baseUrl, authorizeQuery(challenge));

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('location'), null);
    assert.match(response.headers.get('content-type') ?? '', /text\/html/);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.match(response.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/);
    assert.match(html, /<form method="post" action="\/oauth\/authorize">/);
    assert.match(html, /https:\/\/client\.example/);
    assert.match(html, /mcp:read/);
    assert.match(html, /name="decision" value="approve"/);
    assert.match(html, /name="decision" value="deny"/);
    assert.match(html, /name="consent_ticket"/);
  });
});

test('an approved consent issues a code for the original request and the token exchange still works', async () => {
  const { verifier, challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const approved = await submitConsent(baseUrl, fields, 'approve');

    assert.equal(approved.status, 302);
    const location = new URL(approved.headers.get('location') ?? 'about:blank');
    assert.equal(`${location.origin}${location.pathname}`, REDIRECT_URI);
    assert.equal(location.searchParams.get('state'), 'state-123');
    assert.equal(location.searchParams.get('iss'), oauthIssuer());
    const code = location.searchParams.get('code');
    assert.ok(code);

    const token = await fetch(`${baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI,
        client_id: 'https://client.example/oauth-client',
        code_verifier: verifier,
        resource: oauthIssuer()
      })
    });
    assert.equal(token.status, 200);
    const body = await token.json() as { access_token: string; scope: string };
    assert.equal(body.scope, 'mcp:read');
    assert.equal(Object.hasOwn(body, 'refresh_token'), false, 'legacy clients must not receive a refresh grant');
    assert.equal(inspectOauthAccessToken(body.access_token, 'mcp:read')?.subject, 'wealthtech-mcp-admin');
  });
});

test('invalid PKCE burns the code permanently even when the next request is valid', async () => {
  const { challenge, verifier } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const approved = await submitConsent(baseUrl, fields, 'approve');
    assert.equal(approved.status, 302);
    const code = new URL(approved.headers.get('location') ?? 'about:blank').searchParams.get('code');
    assert.ok(code);
    const exchange = (codeVerifier: string) => fetch(`${baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code, redirect_uri: REDIRECT_URI,
        client_id: 'https://client.example/oauth-client',
        code_verifier: codeVerifier, resource: oauthIssuer()
      })
    });
    const failedPkce = await exchange('wrong-code-verifier');
    assert.equal(failedPkce.status, 400);
    assert.equal((await failedPkce.json()).error, 'invalid_grant');
    const validButReplayed = await exchange(verifier);
    assert.equal(validButReplayed.status, 400, 'failed PKCE must have burned the code');
    assert.equal((await validButReplayed.json()).error, 'invalid_grant');
  });
});

test('client mismatch burns the code before a second legitimate exchange', async () => {
  const { challenge, verifier } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const approved = await submitConsent(baseUrl, fields, 'approve');
    assert.equal(approved.status, 302);
    const code = new URL(approved.headers.get('location') ?? 'about:blank').searchParams.get('code');
    assert.ok(code);
    const exchange = (clientId: string) => fetch(`${baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI,
        client_id: clientId, code_verifier: verifier, resource: oauthIssuer()
      })
    });
    const wrongClient = await exchange('attacker-client');
    assert.equal(wrongClient.status, 400);
    assert.equal((await wrongClient.json()).error, 'invalid_grant');
    const retry = await exchange('https://client.example/oauth-client');
    assert.equal(retry.status, 400);
    assert.equal((await retry.json()).error, 'invalid_grant');
  });
});

test('dedicated C26 OAuth subject comes only from verified server-side authentication', async () => {
  const { verifier, challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const approved = await submitConsent(baseUrl, fields, 'approve');
    assert.equal(approved.status, 302);
    const code = new URL(approved.headers.get('location') ?? 'about:blank').searchParams.get('code');
    assert.ok(code);
    const token = await fetch(`${baseUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI,
        client_id: 'https://client.example/oauth-client',
        code_verifier: verifier, resource: oauthIssuer()
      })
    });
    assert.equal(token.status, 200);
    const body = await token.json() as { access_token: string };
    assert.equal(inspectOauthAccessToken(body.access_token, 'mcp:read')?.subject, 'wealthtech-mcp-c26-agent');
    assert.notEqual(inspectOauthAccessToken(body.access_token, 'mcp:read')?.subject, 'wealthtech-mcp-admin');
  }, 'wealthtech-mcp-c26-agent');
});

test('unrecognized or absent authenticated identity cannot issue any OAuth authorization code', async () => {
  const { challenge } = pkce();
  for (const untrustedSubject of [null, 'attacker-chosen-subject']) {
    await withOauthServer(true, async (baseUrl) => {
      const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
      const response = await submitConsent(baseUrl, fields, 'approve');
      assert.equal(response.status, 401);
      assert.equal(response.headers.get('location'), null);
    }, untrustedSubject);
  }
});

test('a denied consent redirects with access_denied and never issues a code', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const denied = await submitConsent(baseUrl, fields, 'deny');

    assert.equal(denied.status, 302);
    const location = new URL(denied.headers.get('location') ?? 'about:blank');
    assert.equal(`${location.origin}${location.pathname}`, REDIRECT_URI);
    assert.equal(location.searchParams.get('error'), 'access_denied');
    assert.equal(location.searchParams.get('state'), 'state-123');
    assert.equal(location.searchParams.get('code'), null);
  });
});

test('tampered consent parameters or tickets are refused without issuing a code', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));

    const tamperedRedirect = new URLSearchParams(fields);
    tamperedRedirect.set('redirect_uri', 'https://attacker.example/callback');
    const tamperedScope = new URLSearchParams(fields);
    tamperedScope.set('scope', 'mcp:read mcp:write');
    const tamperedTicket = new URLSearchParams(fields);
    tamperedTicket.set('consent_ticket', `${Date.now() + 60_000}.${'A'.repeat(43)}`);
    const missingTicket = new URLSearchParams(fields);
    missingTicket.delete('consent_ticket');

    for (const candidate of [tamperedRedirect, tamperedScope, tamperedTicket, missingTicket]) {
      for (const decision of ['approve', 'deny'] as const) {
        const response = await submitConsent(baseUrl, candidate, decision);
        assert.equal(response.status, 400, `${decision} ${candidate.toString()}`);
        assert.equal(response.headers.get('location'), null);
      }
    }
  });
});

test('a consent submission without an operator session is refused', async () => {
  const { challenge } = pkce();
  let fields = new URLSearchParams();
  await withOauthServer(true, async (baseUrl) => {
    fields = (await consentForm(baseUrl, authorizeQuery(challenge))).fields;
  });
  await withOauthServer(false, async (baseUrl) => {
    const response = await submitConsent(baseUrl, fields, 'approve');
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('location'), null);
  });
});

test('a cross-site consent submission is refused', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));

    for (const headers of [
      { origin: 'https://attacker.example' },
      { 'sec-fetch-site': 'cross-site' },
      { 'sec-fetch-site': 'same-site' }
    ]) {
      const response = await submitConsent(baseUrl, fields, 'approve', headers);
      assert.equal(response.status, 403, JSON.stringify(headers));
      assert.equal(response.headers.get('location'), null);
    }

    const sameOrigin = await submitConsent(baseUrl, fields, 'approve', {
      origin: new URL(oauthIssuer()).origin,
      'sec-fetch-site': 'same-origin'
    });
    assert.equal(sameOrigin.status, 302);
  });
});

test('an expired consent ticket is refused', async (t) => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 11 * 60 * 1000 });
    try {
      const response = await submitConsent(baseUrl, fields, 'approve');
      assert.equal(response.status, 400);
      assert.equal(response.headers.get('location'), null);
    } finally {
      t.mock.timers.reset();
    }
  });
});

test('an unauthenticated authorize request still redirects to the operator login', async () => {
  const { challenge } = pkce();
  await withOauthServer(false, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/oauth/authorize?${authorizeQuery(challenge)}`, {
      redirect: 'manual'
    });
    assert.equal(response.status, 302);
    assert.match(response.headers.get('location') ?? '', /^\/login\?next=/);
  });
});

test('the consent page escapes untrusted request values', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { response, html } = await consentForm(baseUrl, authorizeQuery(challenge, {
      client_id: 'client"><script>alert(1)</script>',
      state: '"><img src=x onerror=alert(1)>'
    }));

    assert.equal(response.status, 200);
    assert.equal(html.includes('<script>alert(1)</script>'), false);
    assert.equal(html.includes('<img src=x'), false);
    assert.match(html, /&lt;script&gt;/);
  });
});

test('invalid authorization requests still fail before any consent page', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const missingChallenge = authorizeQuery(challenge);
    missingChallenge.delete('code_challenge');
    const insecureRedirect = authorizeQuery(challenge, { redirect_uri: 'http://client.example/callback' });

    for (const query of [missingChallenge, insecureRedirect]) {
      const response = await fetch(`${baseUrl}/oauth/authorize?${query}`, { redirect: 'manual' });
      assert.equal(response.status, 400);
      const body = await response.json() as { error: string };
      assert.equal(body.error, 'invalid_request');
    }
  });
});

test('OAuth consent provenance diagnostics expose bounded reason codes only', () => {
  const classify = (headers: Record<string, string>) => {
    const request = {
      header(name: string) { return headers[name.toLowerCase()]; }
    } as Parameters<typeof consentOriginRejectionReason>[0];
    return consentOriginRejectionReason(request);
  };
  assert.equal(classify({}), null);
  assert.equal(classify({ 'sec-fetch-site': 'same-origin', origin: new URL(oauthIssuer()).origin }), null);
  assert.equal(classify({ 'sec-fetch-site': 'cross-site', origin: 'https://attacker.example' }), 'fetch_site_mismatch');
  assert.equal(classify({ 'sec-fetch-site': 'same-site' }), 'fetch_site_mismatch');
  assert.equal(classify({ 'sec-fetch-site': 'same-origin', origin: 'https://attacker.example' }), 'origin_mismatch');
  assert.equal(classify({ origin: new URL(oauthIssuer()).origin }), null);
});

test('OAuth consent OIDC evidence contains only bounded aggregate categories', () => {
  const evidence = JSON.parse(getOauthConsentProvenanceEvidence());
  assert.equal(evidence.schemaVersion, 1);
  assert.equal(evidence.scope, 'current_process_since_start');
  assert.equal(evidence.persistent, false);
  assert.equal(evidence.mutationAllowed, false);
  assert.deepEqual(Object.keys(evidence.counts).sort(), ['fetch_site_mismatch', 'origin_mismatch']);
  for (const value of Object.values(evidence.counts)) {
    assert.equal(typeof value, 'number');
    assert.ok(Number.isSafeInteger(value));
  }
  assert.doesNotMatch(JSON.stringify(evidence), /client_id|cookie|authorization|refresh_token|sec-fetch-site|origin:|bearer/i);
});

test('OAuth evidence classifies issuer/public origin alignment without leaking URLs', () => {
  const evidence = JSON.parse(getOauthConsentProvenanceEvidence());
  assert.equal(typeof evidence.issuerMatchesPublicOrigin, 'boolean');
  assert.deepEqual(Object.keys(evidence.originMismatchClasses).sort(), [
    'origin_missing_or_invalid', 'other_origin', 'public_origin_with_nonpublic_issuer'
  ]);
  for (const count of Object.values(evidence.originMismatchClasses)) {
    assert.ok(Number.isSafeInteger(count));
  }
  assert.equal(JSON.stringify(evidence).includes('https://'), false);
  assert.equal(JSON.stringify(evidence).includes('http://'), false);
});

test('OAuth evidence exposes only bounded opaque-Origin classification without raw header values', () => {
  const evidence = JSON.parse(getOauthConsentProvenanceEvidence());
  assert.deepEqual(Object.keys(evidence.originWireClasses).sort(), [
    'malformed_or_missing', 'noncanonical_valid', 'opaque_null'
  ]);
  for (const count of Object.values(evidence.originWireClasses)) {
    assert.ok(Number.isSafeInteger(count));
    assert.ok((count as number) >= 0);
  }
  assert.equal(JSON.stringify(evidence).includes('https://'), false);
});

test('opaque Origin with same-origin Fetch Metadata and signed consent completes OAuth', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const response = await submitConsent(baseUrl, fields, 'approve', {
      origin: 'null', 'sec-fetch-site': 'same-origin'
    });
    assert.equal(response.status, 302);
    assert.ok(new URL(response.headers.get('location')!).searchParams.get('code'));
  });
});

test('opaque Origin without a valid signed ticket is rejected', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    fields.set('consent_ticket', 'forged');
    const response = await submitConsent(baseUrl, fields, 'approve', {
      origin: 'null', 'sec-fetch-site': 'same-origin'
    });
    assert.equal(response.status, 403);
  });
});

test('opaque Origin from cross-site context is rejected even with a valid ticket', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const response = await submitConsent(baseUrl, fields, 'approve', {
      origin: 'null', 'sec-fetch-site': 'cross-site'
    });
    assert.equal(response.status, 403);
  });
});

test('opaque Origin without Fetch Metadata is rejected', async () => {
  const { challenge } = pkce();
  await withOauthServer(true, async (baseUrl) => {
    const { fields } = await consentForm(baseUrl, authorizeQuery(challenge));
    const response = await submitConsent(baseUrl, fields, 'approve', { origin: 'null' });
    assert.equal(response.status, 403);
  });
});


// CC-V2: prove the HTTP protocol, not just the persisted grant primitive.
// The temporary store is injected server-side; no write to the production path.
test('CC durable HTTP OAuth flow keeps identity, rotates refresh, rejects wrong binding and replay', async () => {
  const {createOAuthRefreshGrantService}=await import('../src/oauthRefreshTokens.js');
  const grantPath=path.join(codeStoreDir,'cc-http-refresh-grants.json');
  const grants=createOAuthRefreshGrantService({storePath:grantPath,idleTtlSeconds:3600,absoluteTtlSeconds:86400,
    integrityKey:Buffer.from(Array.from({length:32},(_,i)=>i+1))});
  const {challenge,verifier}=pkce();
  await withOauthServer(true,async base=>{
    const metadata=await (await fetch(base+'/.well-known/oauth-authorization-server')).json() as {grant_types_supported:string[];scopes_supported:string[]};
    assert.ok(metadata.grant_types_supported.includes('refresh_token'),'server must advertise refresh_token for compatible clients');
    assert.ok(metadata.scopes_supported.includes('offline_access'));
    const {fields}=await consentForm(base,authorizeQuery(challenge,{scope:'mcp:read offline_access'}));
    const approved=await submitConsent(base,fields,'approve');
    assert.equal(approved.status,302);
    const code=new URL(approved.headers.get('location')!).searchParams.get('code');
    assert.ok(code);
    const post=(values:Record<string,string>)=>fetch(base+'/oauth/token',{
      method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(values)
    });
    const client='https://client.example/oauth-client';
    const first=await post({grant_type:'authorization_code',code,redirect_uri:REDIRECT_URI,
      client_id:client,code_verifier:verifier,resource:oauthIssuer()});
    assert.equal(first.status,200);
    const issued=await first.json() as {access_token:string;refresh_token:string;scope:string;expires_in:number};
    assert.ok(issued.refresh_token);
    assert.ok(issued.scope.split(' ').includes('offline_access'));
    const initialIdentity=inspectOauthAccessToken(issued.access_token,'mcp:read');
    assert.ok(initialIdentity?.oauthGrantId);
    const refresh=(token:string,clientId=client,resource=oauthIssuer())=>post({
      grant_type:'refresh_token',refresh_token:token,client_id:clientId,resource
    });
    const mismatch=await refresh(issued.refresh_token,'wrong-client');
    assert.equal(mismatch.status,400);
    assert.equal((await mismatch.json() as {error:string}).error,'invalid_grant');
    const wrongResource=await refresh(issued.refresh_token,client,'https://wrong.example');
    assert.equal(wrongResource.status,400);
    assert.equal((await wrongResource.json() as {error:string}).error,'invalid_target');
    const renewed=await refresh(issued.refresh_token);
    assert.equal(renewed.status,200);
    const next=await renewed.json() as typeof issued;
    assert.notEqual(next.refresh_token,issued.refresh_token);
    const identity=inspectOauthAccessToken(next.access_token,'mcp:read');
    assert.equal(identity?.subject,initialIdentity.subject);
    assert.equal(identity?.clientId,initialIdentity.clientId);
    assert.equal(identity?.oauthAttemptRef,initialIdentity.oauthAttemptRef);
    assert.equal(identity?.oauthGrantId,initialIdentity.oauthGrantId);
    const stored=await readFile(grantPath,'utf8');
    assert.ok(!stored.includes(issued.refresh_token)&&!stored.includes(next.refresh_token));
    assert.match(stored,new RegExp(createHash('sha256').update(next.refresh_token).digest('hex')));
    const replay=await refresh(issued.refresh_token);
    assert.equal(replay.status,400);
    assert.equal((await replay.json() as {error:string}).error,'invalid_grant');
    const revoked=await refresh(next.refresh_token);
    assert.equal(revoked.status,400);
    assert.equal((await revoked.json() as {error:string}).error,'invalid_grant');
  },undefined,grants);
});


test('CC-06 without an integrity service, discovery and consent disable refresh but legacy PKCE stays available', async()=>{
  const {challenge,verifier}=pkce();
  await withOauthServer(true,async base=>{
    const meta=await (await fetch(base+'/.well-known/oauth-authorization-server')).json() as {grant_types_supported:string[];scopes_supported:string[]};
    assert.deepEqual(meta.grant_types_supported,['authorization_code']);
    assert.ok(!meta.scopes_supported.includes('offline_access'));
    const blocked=await consentForm(base,authorizeQuery(challenge,{scope:'mcp:read offline_access'}));
    assert.equal(blocked.response.status,400);
    assert.equal((JSON.parse(blocked.html) as {error:string}).error,'invalid_scope');
    const old=await consentForm(base,authorizeQuery(challenge));
    const approved=await submitConsent(base,old.fields,'approve');
    assert.equal(approved.status,302);
    const code=new URL(approved.headers.get('location')!).searchParams.get('code');
    assert.ok(code);
    const response=await fetch(base+'/oauth/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:REDIRECT_URI,client_id:'https://client.example/oauth-client',code_verifier:verifier,resource:oauthIssuer()})});
    assert.equal(response.status,200);
    const issued=await response.json() as {access_token:string;refresh_token?:string};
    assert.ok(issued.access_token);
    assert.equal(Object.hasOwn(issued,'refresh_token'),false);
  },undefined,null);
});

test('CC-06 refresh requires a signing key of at least 32 UTF-8 bytes', async () => {
  const { env } = await import('../src/config/env.js');
  const { createOAuthRefreshGrantService } = await import('../src/oauthRefreshTokens.js');
  const grants = createOAuthRefreshGrantService({
    storePath: path.join(codeStoreDir, 'cc-signing-key-refresh-grants.json'),
    idleTtlSeconds: 3600,
    absoluteTtlSeconds: 86400,
    integrityKey: Buffer.from(Array.from({ length: 32 }, (_, i) => i + 1))
  });
  const previousKey = env.MCP_AUTH_TOKEN;
  const { challenge, verifier } = pkce();

  try {
    env.MCP_AUTH_TOKEN = 'x'.repeat(31);
    await withOauthServer(true, async (base) => {
      const metadata = await (await fetch(base + '/.well-known/oauth-authorization-server')).json() as {
        grant_types_supported: string[];
        scopes_supported: string[];
      };
      assert.deepEqual(metadata.grant_types_supported, ['authorization_code']);
      assert.ok(!metadata.scopes_supported.includes('offline_access'));

      const blocked = await consentForm(base, authorizeQuery(challenge, { scope: 'mcp:read offline_access' }));
      assert.equal(blocked.response.status, 400);
      assert.equal((JSON.parse(blocked.html) as { error: string }).error, 'invalid_scope');

      const refresh = await fetch(base + '/oauth/token', {
        method: 'POST',
        body: new URLSearchParams({ grant_type: 'refresh_token' })
      });
      assert.equal(refresh.status, 400);
      assert.equal((await refresh.json() as { error: string }).error, 'unsupported_grant_type');

      const legacy = await consentForm(base, authorizeQuery(challenge));
      assert.equal(legacy.response.status, 200);
      const approved = await submitConsent(base, legacy.fields, 'approve');
      assert.equal(approved.status, 302);
      const code = new URL(approved.headers.get('location')!).searchParams.get('code');
      assert.ok(code);
      const exchange = await fetch(base + '/oauth/token', {
        method: 'POST',
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: REDIRECT_URI,
          client_id: 'https://client.example/oauth-client',
          code_verifier: verifier,
          resource: oauthIssuer()
        })
      });
      assert.equal(exchange.status, 200);
      const issued = await exchange.json() as { access_token: string; refresh_token?: string };
      assert.ok(issued.access_token);
      assert.equal(Object.hasOwn(issued, 'refresh_token'), false);
    }, undefined, grants);

    env.MCP_AUTH_TOKEN = 'x'.repeat(24) + 'é'.repeat(4);
    await withOauthServer(true, async (base) => {
      const metadata = await (await fetch(base + '/.well-known/oauth-authorization-server')).json() as {
        grant_types_supported: string[];
        scopes_supported: string[];
      };
      assert.deepEqual(metadata.grant_types_supported, ['authorization_code', 'refresh_token']);
      assert.ok(metadata.scopes_supported.includes('offline_access'));
    }, undefined, grants);
  } finally {
    env.MCP_AUTH_TOKEN = previousKey;
  }
});

test('CC-06 startup diagnostics disclose only fixed categories and keep the generic error', async () => {
  const { writeFile, chmod } = await import('node:fs/promises');
  const { loadOAuthRefreshIntegrityKey, refreshStartupFailure } = await import('../src/oauthRefreshTokens.js');
  const dir = await mkdtemp(path.join(tmpdir(), 'mcp-cc-diagnose-'));
  const file = path.join(dir, 'key');
  const check = (category: string) => assert.throws(() => loadOAuthRefreshIntegrityKey(file), error =>
    error instanceof Error && error.message === 'OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE'
    && refreshStartupFailure(error) === category);
  try {
    check('MISSING');
    await writeFile(file, randomBytes(32), {mode: 0o600});
    await chmod(file, 0o644);
    check('MODE');
    await chmod(file, 0o600);
    await writeFile(file, Buffer.alloc(31));
    check('SIZE');
    await writeFile(file, Buffer.alloc(32));
    check('MATERIAL');
    const valid = randomBytes(32);
    await writeFile(file, valid);
    assert.ok(loadOAuthRefreshIntegrityKey(file).equals(valid));
    assert.equal(refreshStartupFailure(new Error(file)), 'SERVICE_INIT');
    assert.equal(refreshStartupFailure({category: file}), 'SERVICE_INIT');
  } finally { await rm(dir, {recursive: true, force: true}); }
});

