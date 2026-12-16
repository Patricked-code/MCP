import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, writeFile, chmod, symlink, link, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// A missing module at the original baseline is an explicit RED assertion.
const module = await import('../src/github/e2JournalCredential.js').catch((error: NodeJS.ErrnoException) => {
  if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
  return null;
});
const ROOT = '/repos/Patricked-code/MCP/issues/359/comments';
const SHARED = '/app/secrets/github_token';
const DEDICATED = '/app/secrets/github_token_e2_journal';
const fixture = () => ({ accounts: [
  { owner: 'chainsolutions-wealthtech', type: 'organization', status: 'active', tokenFile: SHARED },
  { owner: 'Patricked-code', type: 'user', status: 'active', tokenFile: SHARED, e2JournalTokenFile: DEDICATED },
  { owner: 'Wealthtechinnovations', type: 'user', status: 'pending_s2_token_sync', tokenFile: '/app/secrets/github_token_wealthtechinnovations' }
] });

test('E2 has a dedicated credential routing capability', () => {
  assert.equal(typeof module?.createE2JournalRequest, 'function', 'E2 dedicated credential routing is absent');
});

function setup(registry: unknown = fixture(), secret: string | null = 'fixture-only', principal: unknown = { login: 'Patricked-code', id: 270385782, type: 'User' }, journalStatus = 201, sharedPath = SHARED) {
  assert.ok(module, 'E2 dedicated credential routing is absent');
  const calls: string[] = [];
  const request = module.createE2JournalRequest({
    journalRoot: ROOT,
    readRegistry: async () => registry,
    readDedicated: async path => { calls.push('file:' + path); return secret; },
    sharedTokenFile: sharedPath,
    legacy: async endpoint => { calls.push('legacy:' + endpoint); return { ok: true, status: 200, json: null }; },
    request: async (credential, endpoint, options) => {
      assert.equal(credential, 'fixture-only');
      calls.push((options?.method ?? 'GET') + ':' + endpoint);
      if (endpoint === '/user') return { ok: true, status: 200, json: principal };
      if (options?.method === 'POST') return { ok: journalStatus === 201, status: journalStatus, json: null };
      return { ok: true, status: 200, json: [] };
    }
  });
  return { calls, request };
}

test('journal POST and native readback use the dedicated credential and preserve the original transport', async () => {
  const f = setup();
  assert.equal((await f.request(ROOT, { method: 'POST', jsonBody: { body: 'fixture' } })).status, 201);
  assert.equal((await f.request('/repos/Patricked-code/MCP/issues/comments/123')).status, 200);
  assert.deepEqual(f.calls, ['file:' + DEDICATED, 'GET:/user', 'POST:' + ROOT,
    'file:' + DEDICATED, 'GET:/user', 'GET:/repos/Patricked-code/MCP/issues/comments/123']);
});

test('journal pagination uses the dedicated credential; other E2 operations keep the existing transport', async () => {
  const f = setup();
  await f.request(ROOT + '?per_page=100&page=2');
  await f.request('/repos/Patricked-code/MCP/issues/492');
  await f.request('/repos/Patricked-code/MCP/issues', { method: 'POST', jsonBody: { title: 'fixture' } });
  assert.deepEqual(f.calls, ['file:' + DEDICATED, 'GET:/user', 'GET:' + ROOT + '?per_page=100&page=2',
    'legacy:/repos/Patricked-code/MCP/issues/492', 'legacy:/repos/Patricked-code/MCP/issues']);
});

test('an unconfigured legacy installation retains the original journal behavior', async () => {
  const r = fixture();
  delete (r.accounts[1] as { e2JournalTokenFile?: string }).e2JournalTokenFile;
  const f = setup(r);
  await f.request(ROOT);
  assert.deepEqual(f.calls, ['legacy:' + ROOT]);
});

test('configured but unavailable credential refuses the journal without fallback', async () => {
  const f = setup(fixture(), null);
  assert.deepEqual(await f.request(ROOT, { method: 'POST' }), { ok: false, status: null, json: null });
  assert.deepEqual(f.calls, ['file:' + DEDICATED]);
});

test('ambiguous owner, shared path, wrong configured path and unreadable registry fail closed', async () => {
  const duplicate = fixture(); duplicate.accounts.push({ ...duplicate.accounts[1]! });
  const collision = fixture(); collision.accounts[0]!.tokenFile = DEDICATED;
  const wrong = fixture(); wrong.accounts[1]!.e2JournalTokenFile = '/app/secrets/cug-app-private.pem';
  for (const r of [duplicate, collision, wrong, null, { accounts: [] }]) {
    const f = setup(r);
    assert.equal((await f.request(ROOT)).ok, false);
    assert.deepEqual(f.calls, []);
  }
  const f = setup(fixture(), 'fixture-only', undefined, 201, DEDICATED);
  assert.equal((await f.request(ROOT)).ok, false);
  assert.deepEqual(f.calls, []);
});

test('wrong authenticated principal cannot write or fall back', async () => {
  const f = setup(fixture(), 'fixture-only', { login: 'someone-else', id: 1, type: 'User' });
  assert.equal((await f.request(ROOT, { method: 'POST' })).ok, false);
  assert.deepEqual(f.calls, ['file:' + DEDICATED, 'GET:/user']);
});

test('GitHub denial remains a denial with its HTTP status and no fallback', async () => {
  const f = setup(fixture(), 'fixture-only', undefined, 403);
  assert.equal((await f.request(ROOT, { method: 'POST' })).status, 403);
  assert.deepEqual(f.calls, ['file:' + DEDICATED, 'GET:/user', 'POST:' + ROOT]);
});

test('dedicated secret file must be regular, mode 0600, not symlink or hardlinked', async () => {
  assert.ok(module, 'E2 dedicated credential routing is absent');
  const dir = await mkdtemp(join(tmpdir(), 'e2-journal-fixture-'));
  const file = join(dir, 'fixture');
  const value = 'github' + '_pat_' + 'T'.repeat(40);
  try {
    await writeFile(file, value + '\n', { mode: 0o600 });
    assert.equal(await module.readProtectedE2Credential(file), value);
    await chmod(file, 0o644);
    assert.equal(await module.readProtectedE2Credential(file), null);
    await chmod(file, 0o600);
    await symlink(file, join(dir, 'symlink'));
    assert.equal(await module.readProtectedE2Credential(join(dir, 'symlink')), null);
    await link(file, join(dir, 'hardlink'));
    assert.equal(await module.readProtectedE2Credential(file), null);
    assert.equal(await module.readProtectedE2Credential(join(dir, 'missing')), null);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
