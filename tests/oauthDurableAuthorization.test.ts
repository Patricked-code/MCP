import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { fork } from 'node:child_process';
import { chmod, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';
process.env.MCP_WEB_BASE_URL ??= 'https://mcp.wealthtechinnovations.com';

const { inspectOauthAccessToken } = await import('../src/oauth.js');
const { createOAuthRefreshGrantService: createRefreshService, loadOAuthRefreshIntegrityKey } = await import('../src/oauthRefreshTokens.js');
// Deterministic TEST-ONLY key shared by the isolated OS process fixture.
const TEST_INTEGRITY_KEY=Buffer.from(Array.from({length:32},(_,i)=>i+1));
const createOAuthRefreshGrantService=(options:Parameters<typeof createRefreshService>[0])=>
  createRefreshService({...options,integrityKey:TEST_INTEGRITY_KEY});
const { createOAuthAuthorizationCodeService } = await import('../src/oauthAuthorizationCodes.js');

function base64Url(value: string): string {
  return Buffer.from(value).toString('base64url');
}

function signedAccessToken(overrides: Record<string, unknown> = {}): string {
  const now = Math.floor(Date.now() / 1_000);
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64Url(JSON.stringify({
    typ: 'wealthtech-mcp-oauth',
    iss: 'https://mcp.wealthtechinnovations.com',
    aud: 'https://mcp.wealthtechinnovations.com',
    resource: 'https://mcp.wealthtechinnovations.com',
    sub: 'wealthtech-mcp-admin',
    client_id: 'chatgpt-client',
    scope: 'mcp:read offline_access',
    iat: now,
    exp: now + 3_600,
    jti: 'durable-auth-test',
    oauth_attempt_ref: 'oa_abcdefghijklmnopqrstuv',
    grant_id: '11111111-1111-4111-8111-111111111111',
    ...overrides
  }));
  const input = `${header}.${body}`;
  const signature = createHmac('sha256', process.env.MCP_AUTH_TOKEN!).update(input).digest('base64url');
  return `${input}.${signature}`;
}

test('A3.2 projette des références OAuth bornées sans exposer de token brut', () => {
  const identity = inspectOauthAccessToken(signedAccessToken(), 'mcp:read');
  assert.deepEqual(identity, {
    subject: 'wealthtech-mcp-admin',
    clientId: 'chatgpt-client',
    scopes: ['mcp:read', 'offline_access'],
    expiresAt: identity?.expiresAt,
    oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv',
    oauthGrantId: '11111111-1111-4111-8111-111111111111'
  });
  assert.equal(Object.hasOwn(identity ?? {}, 'token'), false);
  assert.equal(Object.hasOwn(identity ?? {}, 'refreshToken'), false);
});

test('refresh token durable: rotation, hash-only persistence et replay revocation', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-refresh-'));
  const storePath = path.join(directory, 'refresh-grants.json');
  let now = new Date('2026-09-30T00:00:00.000Z');

  try {
    const service = createOAuthRefreshGrantService({
      storePath,
      idleTtlSeconds: 30 * 24 * 60 * 60,
      absoluteTtlSeconds: 90 * 24 * 60 * 60,
      now: () => now
    });

    const issued = await service.issue({
      subject: 'wealthtech-mcp-admin',
      clientId: 'chatgpt-client',
      resource: 'https://mcp.wealthtechinnovations.com',
      scopes: ['mcp:read', 'offline_access'],
      oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv'
    });

    assert.match(issued.refreshToken, /^mcp_rt2\.[0-9a-f-]{36}\.0\.[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{43}$/);
    assert.match(issued.grantId, /^[0-9a-f-]{36}$/);

    const persistedAfterIssue = await readFile(storePath, 'utf8');
    assert.equal(persistedAfterIssue.includes(issued.refreshToken), false);
    assert.equal(persistedAfterIssue.includes(createHash('sha256').update(issued.refreshToken).digest('hex')), true);

    now = new Date('2026-09-30T01:00:00.000Z');
    const rotated = await service.rotate({
      refreshToken: issued.refreshToken,
      clientId: 'chatgpt-client',
      resource: 'https://mcp.wealthtechinnovations.com'
    });

    assert.equal(rotated.grantId, issued.grantId);
    assert.equal(rotated.oauthAttemptRef, 'oa_abcdefghijklmnopqrstuv');
    assert.deepEqual(rotated.scopes, ['mcp:read', 'offline_access']);
    assert.notEqual(rotated.refreshToken, issued.refreshToken);
    assert.match(rotated.refreshToken, /^mcp_rt2\.[0-9a-f-]{36}\.1\.[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{43}$/);

    await assert.rejects(
      service.rotate({
        refreshToken: issued.refreshToken,
        clientId: 'chatgpt-client',
        resource: 'https://mcp.wealthtechinnovations.com'
      }),
      /OAUTH_REFRESH_TOKEN_REPLAY/
    );

    await assert.rejects(
      service.rotate({
        refreshToken: rotated.refreshToken,
        clientId: 'chatgpt-client',
        resource: 'https://mcp.wealthtechinnovations.com'
      }),
      /OAUTH_REFRESH_GRANT_REVOKED/
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('two independent refresh grant services cannot both consume one generation', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-race-'));
  const storePath = path.join(directory, 'refresh-grants.json');
  const createService = () => createOAuthRefreshGrantService({
    storePath,
    idleTtlSeconds: 3600,
    absoluteTtlSeconds: 86400,
    lockTimeoutMs: 1000
  });
  try {
    const issuer = createService();
    const issued = await issuer.issue({
      subject: 'oauth-race-test',
      clientId: 'race-client',
      resource: 'https://mcp.wealthtechinnovations.com',
      scopes: ['mcp:read', 'offline_access'],
      oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv'
    });
    const a = createService();
    const b = createService();
    const results = await Promise.allSettled([
      a.rotate({ refreshToken: issued.refreshToken, clientId: 'race-client' }),
      b.rotate({ refreshToken: issued.refreshToken, clientId: 'race-client' })
    ]);
    assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1,
      'one refresh generation must never be accepted twice');
    assert.equal(results.filter((result) => result.status === 'rejected').length, 1);
    const persisted = JSON.parse(await readFile(storePath, 'utf8'));
    assert.equal(persisted.grants.length, 1);
    assert.equal(persisted.grants[0].currentGeneration, 1);
    assert.equal(persisted.grants[0].revokedAt !== null, true,
      'a replayed predecessor revokes the entire existing family');
    assert.equal(persisted.grants[0].revokeReason, 'replay_detected');
    const successor = results.find((result) => result.status === 'fulfilled');
    if (!successor || successor.status !== 'fulfilled') throw new Error('NO_SUCCESSOR');
    await assert.rejects(
      createService().rotate({ refreshToken: successor.value.refreshToken, clientId: 'race-client' }),
      /OAUTH_REFRESH_GRANT_REVOKED/
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('two OS processes never both accept the same refresh generation', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-multiprocess-'));
  const storePath = path.join(directory, 'refresh-grants.json');
  const issuer = createOAuthRefreshGrantService({
    storePath, idleTtlSeconds: 3600, absoluteTtlSeconds: 86400
  });
  const workers: ReturnType<typeof fork>[] = [];
  try {
    const issued = await issuer.issue({
      subject: 'oauth-multiprocess-test',
      clientId: 'race-client',
      resource: 'https://mcp.wealthtechinnovations.com',
      scopes: ['mcp:read', 'offline_access'],
      oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv'
    });
    const createWorker = () => {
      const child = fork(new URL('./fixtures/oauthRefreshTransactionWorker.mjs', import.meta.url), [], {
        execArgv: ['--import', 'tsx'],
        silent: true
      });
      workers.push(child);
      let readyResolve!: () => void;
      let readyReject!: (reason?: unknown) => void;
      let resultResolve!: (result: string) => void;
      let resultReject!: (reason?: unknown) => void;
      const ready = new Promise<void>((resolve, reject) => {
        readyResolve = resolve;
        readyReject = reject;
      });
      const result = new Promise<string>((resolve, reject) => {
        resultResolve = resolve;
        resultReject = reject;
      });
      // Attach rejection handlers immediately to avoid an unhandled rejection
      // if a worker exits before the test awaits the result.
      void result.catch(() => undefined);
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        child.kill();
        const error = new Error('OAUTH_TEST_WORKER_TIMEOUT');
        readyReject(error);
        resultReject(error);
      }, 15000);
      child.on('message', (message: { kind?: string; outcome?: string }) => {
        if (message.kind === 'READY') readyResolve();
        if (message.kind === 'RESULT' && !done) {
          done = true;
          clearTimeout(timer);
          resultResolve(message.outcome ?? 'MISSING_OUTCOME');
        }
      });
      child.once('error', (error) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        readyReject(error);
        resultReject(error);
      });
      child.once('exit', (code) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        const error = new Error(`OAUTH_TEST_WORKER_EXIT_${code}`);
        readyReject(error);
        resultReject(error);
      });
      return { child, ready, result };
    };
    const first = createWorker();
    const second = createWorker();
    await Promise.all([first.ready, second.ready]);
    // Both processes begin the read-modify-write using their own store
    // instances, against the same mounted JSON file and transaction lock.
    first.child.send({ kind: 'ROTATE', storePath, refreshToken: issued.refreshToken });
    second.child.send({ kind: 'ROTATE', storePath, refreshToken: issued.refreshToken });
    const outcomes = await Promise.all([first.result, second.result]);
    assert.deepEqual(outcomes.sort(), ['OAUTH_REFRESH_TOKEN_REPLAY', 'SUCCESS']);
    const stored = JSON.parse(await readFile(storePath, 'utf8'));
    assert.equal(stored.grants[0].currentGeneration, 1);
    assert.equal(stored.grants[0].revokeReason, 'replay_detected');
    assert.equal(stored.storeRevision, 3, 'issue, single rotation, then replay revocation');
  } finally {
    for (const child of workers) child.kill();
    await rm(directory, { recursive: true, force: true });
  }
});

test('interrupted refresh transaction remains fail-closed, then orderly restart uses persisted revision', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-restart-'));
  const storePath = path.join(directory, 'refresh-grants.json');
  const lockPath = `${storePath}.transaction-lock`;
  const createService = () => createOAuthRefreshGrantService({
    storePath,
    idleTtlSeconds: 3600,
    absoluteTtlSeconds: 86400,
    lockTimeoutMs: 100
  });
  try {
    const issued = await createService().issue({
      subject: 'oauth-restart-test',
      clientId: 'restart-client',
      resource: 'https://mcp.wealthtechinnovations.com',
      scopes: ['mcp:read', 'offline_access'],
      oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv'
    });
    await mkdir(lockPath, { mode: 0o700 }); // simulate a lock left by a crashed owner
    await assert.rejects(
      createService().rotate({ refreshToken: issued.refreshToken, clientId: 'restart-client' }),
      /OPERATIONAL_STORE_LOCK_TIMEOUT/,
      'never bypass an unverified lock after a crash'
    );
    assert.equal(JSON.parse(await readFile(storePath, 'utf8')).grants[0].currentGeneration, 0);
    await rm(lockPath, { recursive: true });
    const rotated = await createService().rotate({
      refreshToken: issued.refreshToken, clientId: 'restart-client'
    });
    assert.equal(JSON.parse(await readFile(storePath, 'utf8')).grants[0].currentGeneration, 1);
    const restarted = createService();
    const again = await restarted.rotate({ refreshToken: rotated.refreshToken, clientId: 'restart-client' });
    assert.equal(JSON.parse(await readFile(storePath, 'utf8')).grants[0].currentGeneration, 2);
    assert.notEqual(again.refreshToken, rotated.refreshToken);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('durable OAuth authorization codes store only their hash and are consumed exactly once', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-codes-durable-'));
  const storePath = path.join(directory, 'codes.json');
  const record = {
    clientId: 'https://client.example/oauth-client',
    redirectUri: 'https://client.example/callback',
    scope: 'mcp:read',
    resource: 'https://mcp.wealthtechinnovations.com',
    codeChallenge: 'A'.repeat(43),
    codeChallengeMethod: 'S256' as const,
    subject: 'wealthtech-mcp-admin',
    oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv',
    expiresAt: Date.now() + 300000
  };
  const service = () => createOAuthAuthorizationCodeService({ storePath });
  try {
    const rawCode = await service().issue(record);
    assert.match(rawCode, /^[A-Za-z0-9_-]{43}$/);
    const persisted = await readFile(storePath, 'utf8');
    assert.equal(persisted.includes(rawCode), false);
    assert.equal(persisted.includes(createHash('sha256').update(rawCode).digest('hex')), true);
    // A fresh instance after a restart sees the same durable record.
    const twoIndependentReaders = await Promise.all([
      service().consume(rawCode),
      service().consume(rawCode)
    ]);
    assert.equal(twoIndependentReaders.filter(Boolean).length, 1);
    assert.deepEqual(twoIndependentReaders.find(Boolean), record);
    assert.equal(await service().consume(rawCode), null);
    const state = JSON.parse(await readFile(storePath, 'utf8'));
    assert.equal(state.codes.length, 0);
    assert.equal(state.storeRevision, 2, 'issue and single consumption');
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('two real OS processes cannot both exchange one authorization code', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-code-multiprocess-'));
  const storePath = path.join(directory, 'codes.json');
  const workers: ReturnType<typeof fork>[] = [];
  try {
    const code = await createOAuthAuthorizationCodeService({ storePath }).issue({
      clientId: 'race-client',
      redirectUri: 'https://client.example/callback',
      scope: 'mcp:read',
      resource: 'https://mcp.wealthtechinnovations.com',
      codeChallenge: 'C'.repeat(43),
      codeChallengeMethod: 'S256',
      subject: 'wealthtech-mcp-admin',
      oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv',
      expiresAt: Date.now() + 300_000
    });
    const makeWorker = () => {
      const child = fork(new URL('./fixtures/oauthRefreshTransactionWorker.mjs', import.meta.url), [], {
        execArgv: ['--import', 'tsx'], silent: true
      });
      workers.push(child);
      let readyResolve!: () => void;
      let readyReject!: (err: Error) => void;
      let resultResolve!: (outcome: string) => void;
      let resultReject!: (err: Error) => void;
      const ready = new Promise<void>((resolve, reject) => { readyResolve = resolve; readyReject = reject; });
      const result = new Promise<string>((resolve, reject) => { resultResolve = resolve; resultReject = reject; });
      void result.catch(() => undefined);
      let finished = false;
      const timer = setTimeout(() => {
        if (finished) return;
        finished = true;
        child.kill();
        const err = new Error('OAUTH_CODE_WORKER_TIMEOUT');
        readyReject(err);
        resultReject(err);
      }, 15000);
      child.on('message', (message: { kind?: string; outcome?: string }) => {
        if (message.kind === 'READY') readyResolve();
        if (message.kind === 'RESULT' && !finished) {
          finished = true;
          clearTimeout(timer);
          resultResolve(message.outcome ?? 'UNKNOWN');
        }
      });
      child.once('error', err => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        readyReject(err);
        resultReject(err);
      });
      child.once('exit', code => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        const err = new Error(`OAUTH_CODE_WORKER_EXIT_${code}`);
        readyReject(err);
        resultReject(err);
      });
      return { child, ready, result };
    };
    const a = makeWorker(), b = makeWorker();
    await Promise.all([a.ready, b.ready]);
    a.child.send({ kind: 'CONSUME_AUTH_CODE', storePath, authorizationCode: code });
    b.child.send({ kind: 'CONSUME_AUTH_CODE', storePath, authorizationCode: code });
    const outcomes = await Promise.all([a.result, b.result]);
    assert.deepEqual(outcomes.sort(), ['ALREADY_CONSUMED', 'CONSUMED']);
    const stored = JSON.parse(await readFile(storePath, 'utf8'));
    assert.equal(stored.codes.length, 0);
    assert.equal(stored.storeRevision, 2);
  } finally {
    for (const worker of workers) worker.kill();
    await rm(directory, { recursive: true, force: true });
  }
});

test('expired OAuth authorization codes never resume after restart or exchange', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'mcp-oauth-codes-expiry-'));
  const storePath = path.join(directory, 'codes.json');
  let now = Date.parse('2026-11-09T00:00:00Z');
  const service = () => createOAuthAuthorizationCodeService({ storePath, now: () => now });
  try {
    const rawCode = await service().issue({
      clientId: 'client', redirectUri: 'https://client.example/callback',
      scope: 'mcp:read', resource: 'https://mcp.wealthtechinnovations.com',
      codeChallenge: 'B'.repeat(43), codeChallengeMethod: 'S256',
      subject: 'wealthtech-mcp-admin',
      oauthAttemptRef: 'oa_abcdefghijklmnopqrstuv',
      expiresAt: now + 60_000
    });
    now += 61_000;
    assert.equal(await service().consume(rawCode), null);
    assert.equal(await service().consume(rawCode), null);
    assert.equal(JSON.parse(await readFile(storePath, 'utf8')).codes.length, 0);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('le serveur OAuth annonce refresh_token et offline_access de façon additive', async () => {
  const source = await readFile(new URL('../src/oauth.ts', import.meta.url), 'utf8');

  assert.match(source, /grant_types_supported:[^\n]*authorization_code[^\n]*refresh_token/s);
  assert.match(source, /SUPPORTED_SCOPES[^\n]*offline_access/s);
  assert.match(source, /grantType\s*===\s*['"]refresh_token['"]/);
  assert.match(source, /refresh_token/);
  assert.match(source, /offline_access/);
});


test('CC-V2 durable grants sharing a principal keep independent client/resource bindings and revisions', async () => {
  const dir=await mkdtemp(path.join(tmpdir(),'mcp-cc-grant-isolation-'));
  const storePath=path.join(dir,'grants.json');
  try {
    const grants=createOAuthRefreshGrantService({storePath,idleTtlSeconds:3600,absoluteTtlSeconds:86400});
    const a=await grants.issue({subject:'wealthtech-mcp-admin',clientId:'client-a',
      resource:'https://service-a.example',scopes:['mcp:read','offline_access'],
      oauthAttemptRef:'oa_abcdefghijklmnopqrstuv'});
    const b=await grants.issue({subject:'wealthtech-mcp-admin',clientId:'client-b',
      resource:'https://service-b.example',scopes:['mcp:read','offline_access'],
      oauthAttemptRef:'oa_zyxwvutsrqponmlkjihgfe'});
    const initial=JSON.parse(await readFile(storePath,'utf8'));
    await assert.rejects(grants.rotate({refreshToken:a.refreshToken,clientId:'client-b'}),/OAUTH_REFRESH_CLIENT_MISMATCH/);
    await assert.rejects(grants.rotate({refreshToken:a.refreshToken,clientId:'client-a',
      resource:'https://service-b.example'}),/OAUTH_REFRESH_RESOURCE_MISMATCH/);
    assert.deepEqual(JSON.parse(await readFile(storePath,'utf8')),initial,'failed cross-client/resource rotations do not rewrite the shared store');
    const rotated=await grants.rotate({refreshToken:a.refreshToken,clientId:'client-a',resource:'https://service-a.example'});
    assert.equal(rotated.grantId,a.grantId);
    assert.notEqual(rotated.refreshToken,a.refreshToken);
    const after=JSON.parse(await readFile(storePath,'utf8'));
    assert.deepEqual(after.grants.find((g:any)=>g.grantId===b.grantId),
      initial.grants.find((g:any)=>g.grantId===b.grantId));
    assert.notEqual(a.grantId,b.grantId);
    assert.ok(!JSON.stringify(after).includes(a.refreshToken)&&!JSON.stringify(after).includes(b.refreshToken));
  } finally { await rm(dir,{recursive:true,force:true}); }
});

test('CC-06 an altered retired refresh token cannot revoke the legitimate successor', async () => {
  const dir=await mkdtemp(path.join(tmpdir(),'mcp-cc-integrity-'));
  const storePath=path.join(dir,'grants.json');
  try {
    const service=createOAuthRefreshGrantService({storePath,idleTtlSeconds:3600,absoluteTtlSeconds:86400});
    const issued=await service.issue({subject:'test-only-principal',clientId:'test-client',
      resource:'https://resource.example',scopes:['mcp:read','offline_access'],
      oauthAttemptRef:'oa_abcdefghijklmnopqrstuv'});
    const successor=await service.rotate({refreshToken:issued.refreshToken,clientId:'test-client'});
    const before=await readFile(storePath,'utf8');
    // This value is altered from a synthetic token created in this isolated test.
    // Neither token material nor secret values are emitted by the test.
    const fields=issued.refreshToken.split('.');
    fields[3]= (fields[3]![0]==='A'?'B':'A')+fields[3]!.slice(1);
    let outcome='NO_REJECTION';
    try{await service.rotate({refreshToken:fields.join('.'),clientId:'test-client'});}
    catch(error){outcome=error instanceof Error?error.message:'UNEXPECTED_ERROR';}
    assert.equal(outcome,'OAUTH_REFRESH_TOKEN_INVALID','an unauthentic retired token is not verified replay');
    assert.equal(await readFile(storePath,'utf8'),before,'invalid tokens must never change the store');
    const next=await service.rotate({refreshToken:successor.refreshToken,clientId:'test-client'});
    assert.equal(next.grantId,issued.grantId);
    // A genuine retired token still invalidates the family.
    await assert.rejects(service.rotate({refreshToken:issued.refreshToken,clientId:'test-client'}),/OAUTH_REFRESH_TOKEN_REPLAY/);
    await assert.rejects(service.rotate({refreshToken:next.refreshToken,clientId:'test-client'}),/OAUTH_REFRESH_GRANT_REVOKED/);
  } finally { await rm(dir,{recursive:true,force:true}); }
});


test('CC-06 integrity key file is bounded, owner-only, non-symlink and independent',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'mcp-cc-integrity-key-'));
  try{
    const keyPath=path.join(dir,'key');
    const alias=path.join(dir,'link');
    assert.throws(()=>loadOAuthRefreshIntegrityKey(keyPath),/OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE/);
    await writeFile(keyPath,TEST_INTEGRITY_KEY,{mode:0o600});
    assert.deepEqual(loadOAuthRefreshIntegrityKey(keyPath),TEST_INTEGRITY_KEY);
    await symlink(keyPath,alias);
    assert.throws(()=>loadOAuthRefreshIntegrityKey(alias),/OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE/);
    await chmod(keyPath,0o644);
    assert.throws(()=>loadOAuthRefreshIntegrityKey(keyPath),/OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE/);
    await chmod(keyPath,0o600);
    await writeFile(keyPath,Buffer.alloc(31));
    assert.throws(()=>loadOAuthRefreshIntegrityKey(keyPath),/OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE/);
    await writeFile(keyPath,Buffer.alloc(32));
    assert.throws(()=>loadOAuthRefreshIntegrityKey(keyPath),/OAUTH_REFRESH_INTEGRITY_KEY_UNAVAILABLE/);
  }finally{await rm(dir,{recursive:true,force:true});}
});
test('CC-06 a different process key or unsigned legacy format fails closed without family mutation',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'mcp-cc-key-mismatch-'));
  const storePath=path.join(dir,'grants.json');
  try{
    const input={storePath,idleTtlSeconds:3600,absoluteTtlSeconds:86400};
    const service=createOAuthRefreshGrantService(input);
    const issued=await service.issue({subject:'test-principal',clientId:'client',
      resource:'https://resource.example',scopes:['mcp:read','offline_access'],
      oauthAttemptRef:'oa_abcdefghijklmnopqrstuv'});
    const before=await readFile(storePath,'utf8');
    const differentKey=Buffer.from(Array.from({length:32},(_,i)=>i+101));
    const unshared=createRefreshService({...input,integrityKey:differentKey});
    await assert.rejects(unshared.rotate({refreshToken:issued.refreshToken}),/OAUTH_REFRESH_TOKEN_INVALID/);
    const unsigned=issued.refreshToken.split('.').slice(0,4).join('.').replace('mcp_rt2','mcp_rt1');
    await assert.rejects(service.rotate({refreshToken:unsigned}),/OAUTH_REFRESH_TOKEN_INVALID/);
    assert.equal(await readFile(storePath,'utf8'),before);
    assert.ok(!before.includes(TEST_INTEGRITY_KEY.toString('hex'))&&!before.includes(TEST_INTEGRITY_KEY.toString('base64url')));
    const successor=await createOAuthRefreshGrantService(input).rotate({refreshToken:issued.refreshToken});
    assert.equal(successor.grantId,issued.grantId);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('CC-32 recovery of a proven current snapshot keeps the latest refresh generation and consumed codes',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'mcp-cc-current-snapshot-'));
  const original=path.join(dir,'original'), restored=path.join(dir,'restored');
  const grantOptions={idleTtlSeconds:3600,absoluteTtlSeconds:86400};
  const instance=(root:string)=>createOAuthRefreshGrantService({
    ...grantOptions,storePath:path.join(root,'grants.json')
  });
  const codes=(root:string)=>createOAuthAuthorizationCodeService({storePath:path.join(root,'codes.json')});
  const input={subject:'test-principal',clientId:'restore-client',
    resource:'https://resource.example',scopes:['mcp:read','offline_access'],
    oauthAttemptRef:'oa_abcdefghijklmnopqrstuv'};
  try{
    await mkdir(original);await mkdir(restored);
    const first=await instance(original).issue(input);
    const current=await instance(original).rotate({refreshToken:first.refreshToken,clientId:input.clientId});
    const code=await codes(original).issue({
      clientId:input.clientId,redirectUri:'https://client.example/callback',
      scope:'mcp:read',resource:input.resource,codeChallenge:'A'.repeat(43),
      codeChallengeMethod:'S256',subject:input.subject,oauthAttemptRef:input.oauthAttemptRef,
      expiresAt:Date.now()+300000
    });
    assert.ok(await codes(original).consume(code));
    for(const name of ['grants.json','codes.json']){
      await writeFile(path.join(restored,name),await readFile(path.join(original,name)),{mode:0o600});
    }
    const resumed=await instance(restored).rotate({refreshToken:current.refreshToken,clientId:input.clientId});
    assert.equal(resumed.grantId,first.grantId);
    assert.notEqual(resumed.refreshToken,current.refreshToken);
    assert.equal(JSON.parse(await readFile(path.join(restored,'grants.json'),'utf8')).grants[0].currentGeneration,2);
    assert.equal(await codes(restored).consume(code),null,'a code already consumed in the verified snapshot stays consumed');
    await assert.rejects(instance(restored).rotate({refreshToken:first.refreshToken}),/OAUTH_REFRESH_TOKEN_REPLAY/);
  }finally{await rm(dir,{recursive:true,force:true});}
});

test('CC-32 recovery from an uncertain older snapshot uses a fresh integrity key and expired codes, not old accepted tokens',async()=>{
  const dir=await mkdtemp(path.join(tmpdir(),'mcp-cc-stale-snapshot-'));
  const original=path.join(dir,'original'), restored=path.join(dir,'restored');
  const grantOptions={idleTtlSeconds:3600,absoluteTtlSeconds:86400};
  const input={subject:'test-principal',clientId:'restore-client',
    resource:'https://resource.example',scopes:['mcp:read','offline_access'],
    oauthAttemptRef:'oa_abcdefghijklmnopqrstuv'};
  const issuedAt=Date.now(), expiry=issuedAt+300000;
  const rec={clientId:input.clientId,redirectUri:'https://client.example/callback',
    scope:'mcp:read',resource:input.resource,codeChallenge:'A'.repeat(43),
    codeChallengeMethod:'S256' as const,subject:input.subject,oauthAttemptRef:input.oauthAttemptRef,expiresAt:expiry};
  try{
    await mkdir(original);await mkdir(restored);
    const before=createOAuthRefreshGrantService({...grantOptions,storePath:path.join(original,'grants.json')});
    const codeService=createOAuthAuthorizationCodeService({storePath:path.join(original,'codes.json'),now:()=>issuedAt});
    const first=await before.issue(input);
    const raw=await codeService.issue(rec);
    const staleGrantBytes=await readFile(path.join(original,'grants.json'));
    const staleCodeBytes=await readFile(path.join(original,'codes.json'));
    const newer=await before.rotate({refreshToken:first.refreshToken});
    assert.ok(await codeService.consume(raw));
    // Isolated disaster-recovery exercise, NOT a live restore. The replacement
    // server uses a distinct integrity key when the newest revision is uncertain.
    const restoredGrantPath=path.join(restored,'grants.json');
    const restoredCodePath=path.join(restored,'codes.json');
    await writeFile(restoredGrantPath,staleGrantBytes,{mode:0o600});
    await writeFile(restoredCodePath,staleCodeBytes,{mode:0o600});
    const recoveryKey=Buffer.from(Array.from({length:32},(_,i)=>i+101));
    const recovered=createRefreshService({...grantOptions,storePath:restoredGrantPath,integrityKey:recoveryKey});
    await assert.rejects(recovered.rotate({refreshToken:first.refreshToken}),/OAUTH_REFRESH_TOKEN_INVALID/);
    await assert.rejects(recovered.rotate({refreshToken:newer.refreshToken}),/OAUTH_REFRESH_TOKEN_INVALID/);
    assert.deepEqual(await readFile(restoredGrantPath),staleGrantBytes,'unverified pre-recovery generations do not mutate');
    const postRecoveryCodeService=createOAuthAuthorizationCodeService({storePath:restoredCodePath,now:()=>expiry});
    assert.equal(await postRecoveryCodeService.consume(raw),null,'never reopen a stale code store before all pre-recovery codes expire');
    const renewed=await recovered.issue(input);
    assert.notEqual(renewed.grantId,first.grantId);
    assert.equal((await recovered.rotate({refreshToken:renewed.refreshToken})).grantId,renewed.grantId);
  }finally{await rm(dir,{recursive:true,force:true});}
});
