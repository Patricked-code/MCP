import assert from 'node:assert/strict';
import { test } from 'node:test';
// Like the cartography test harness, provide inert config before importing
// modules that read env.ts at module evaluation time. No live secrets.
process.env.MCP_AUTH_TOKEN ??= 'unit-test-only-not-a-runtime-token';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/workers-project4-test-s1-unused';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/workers-project4-test-s2-unused';

const { inspectWorkersProject4Access, WORKERS_PROJECT4_QUERY } =
  await import('../src/tools/githubProjectAccess.js');
import type { GitHubJsonRequestOptions, GitHubJsonResponse } from '../src/github/connection.js';

function response(json: unknown, status = 200): GitHubJsonResponse {
  return { ok: status >= 200 && status < 300, status, json, tokenExpiresAt: null, oauthScopes: [] };
}
const sample = {
  data: {
    viewer: { login: 'Patricked-code' },
    user: {
      projectV2: {
        id: 'PVT_test_project4',
        number: 4,
        title: 'WORKERS — Mémoire canonique commune',
        public: true,
        url: 'https://github.com/users/Patricked-code/projects/4',
        viewerCanUpdate: true
      }
    }
  }
};

test('dedicated Projects credential rejects arbitrary GraphQL and mutations', async () => {
  const { githubJsonRequestWithPersonalProjectsCredential } =
    await import('../src/github/connection.js');
  for (const input of [
    { endpoint: '/repos/Patricked-code/MCP', options: {method:'POST' as const, jsonBody:{query:'query WorkersProject4Read($owner: String!) { viewer {login} }'}} },
    { endpoint: '/graphql', options: {method:'POST' as const, jsonBody:{query:'mutation Test { __typename }'}} },
    { endpoint: '/graphql', options: {method:'POST' as const, jsonBody:{query:'query ArbitraryQuery { viewer { login } }'}} }
  ]) {
    const r = await githubJsonRequestWithPersonalProjectsCredential(input.endpoint, input.options);
    assert.equal(r.ok, false);
    assert.equal(r.status, null);
    assert.equal(r.json, null);
  }
});

test('GraphQL operation is a query, never a mutation', () => {
  assert.match(WORKERS_PROJECT4_QUERY, /^query\s/);
  assert.doesNotMatch(WORKERS_PROJECT4_QUERY, /\bmutation\b/i);
});

test('read access verified with existing server credential and expected target', async () => {
  const result = await inspectWorkersProject4Access(async (endpoint: string, options?: GitHubJsonRequestOptions) => {
    assert.equal(endpoint, '/graphql');
    assert.equal(options?.method, 'POST');
    const args = options?.jsonBody as { variables: {owner:string;number:number};query:string };
    assert.deepEqual(args.variables, { owner: 'Patricked-code', number: 4 });
    assert.equal(args.query, WORKERS_PROJECT4_QUERY);
    return response(sample);
  });
  assert.equal(result.status, 'READ_ACCESS_VERIFIED');
  assert.equal(result.projectNodeId, 'PVT_test_project4');
  assert.equal(result.viewerCanUpdate, true);
  assert.equal(result.noMutation, true);
});

test('read does not imply mutation authorization', async () => {
  const result = await inspectWorkersProject4Access(async () => response({
    data: {
      viewer: sample.data.viewer,
      user: { projectV2: { ...sample.data.user.projectV2, viewerCanUpdate: false } }
    }
  }));
  assert.equal(result.status, 'READ_ACCESS_VERIFIED');
  assert.equal(result.viewerCanUpdate, false);
});

test('different authenticated GitHub user is blocked', async () => {
  const result = await inspectWorkersProject4Access(async () => response({
    data: { viewer: { login: 'other-user' }, user: sample.data.user }
  }));
  assert.equal(result.status, 'GITHUB_PRINCIPAL_MISMATCH');
});

test('private Project can be read without changing its visibility', async () => {
  const result = await inspectWorkersProject4Access(async () => response({
    data: {
      viewer: sample.data.viewer,
      user: { projectV2: { ...sample.data.user.projectV2, public: false } }
    }
  }));
  assert.equal(result.status, 'READ_ACCESS_VERIFIED');
  assert.equal(result.public, false);
  assert.equal(result.noMutation, true);
});

test('missing Project visibility fails closed', async () => {
  const result = await inspectWorkersProject4Access(async () => response({
    data: {
      viewer: sample.data.viewer,
      user: { projectV2: { ...sample.data.user.projectV2, public: null } }
    }
  }));
  assert.equal(result.status, 'PROJECT_IDENTITY_MISMATCH');
});

test('inaccessible project is not reported as absent', async () => {
  const result = await inspectWorkersProject4Access(async () => response({
    data: { viewer: sample.data.viewer, user: { projectV2: null } }
  }));
  assert.equal(result.status, 'PROJECT_UNAVAILABLE_OR_UNAUTHORIZED');
});

test('API error strings and tokens are never included in result', async () => {
  const secret = 'ghp_secret_must_not_appear';
  const result = await inspectWorkersProject4Access(async () => response({
    errors: [{ message: secret }], data: null
  }));
  assert.equal(result.status, 'GITHUB_GRAPHQL_REJECTED');
  assert.doesNotMatch(JSON.stringify(result), /ghp_secret/);
});

test('HTTP authorization refusal stays a bounded error', async () => {
  const result = await inspectWorkersProject4Access(async () => response(null, 403));
  assert.equal(result.status, 'GITHUB_REQUEST_UNAVAILABLE');
  assert.equal(result.httpStatus, 403);
});

test('transport exception stays bounded and read-only', async () => {
  const result = await inspectWorkersProject4Access(async () => {
    throw Error('sensitive');
  });
  assert.equal(result.status, 'GITHUB_REQUEST_UNAVAILABLE');
  assert.equal(result.noMutation, true);
  assert.doesNotMatch(JSON.stringify(result), /sensitive/);
});

test('dedicated Projects token file is read only when regular and owner-only', async () => {
  const { readProtectedTokenFile } = await import('../src/github/connection.js');
  const { mkdtemp, writeFile, chmod, symlink, mkdir, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = await mkdtemp(join(tmpdir(), 'projects-credential-'));
  try {
    const file = join(dir, 'credential');
    assert.deepEqual(await readProtectedTokenFile(file), { state: 'absent' });
    await writeFile(file, 'fixture-value\n', { mode: 0o600 });
    assert.deepEqual(await readProtectedTokenFile(file), { state: 'ready', token: 'fixture-value' });
    await symlink(file, join(dir, 'link'));
    assert.deepEqual(await readProtectedTokenFile(join(dir, 'link')), { state: 'denied' });
    await symlink(join(dir, 'missing'), join(dir, 'dangling'));
    assert.deepEqual(await readProtectedTokenFile(join(dir, 'dangling')), { state: 'denied' });
    await mkdir(join(dir, 'folder'), { mode: 0o700 });
    assert.deepEqual(await readProtectedTokenFile(join(dir, 'folder')), { state: 'denied' });
    await chmod(file, 0o640);
    assert.deepEqual(await readProtectedTokenFile(file), { state: 'denied' });
    await chmod(file, 0o600);
    await writeFile(file, '  \n');
    assert.deepEqual(await readProtectedTokenFile(file), { state: 'denied' });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

type ProjectsCall = { via: 'dedicated' | 'server'; credential: string | null; query: unknown };
const PROJECTS_REF = 'WT-CRED-GITHUB-S1-PROJECTS-READ';
const PROJECTS_FILE = '/app/secrets/github_token_projects_read';
function projectsRegistry(slot: unknown = undefined): { accounts: Record<string, unknown>[] } {
  const row = { owner: 'Patricked-code', type: 'user', status: 'active',
    credentialRef: 'WT-CRED-GITHUB-S1-PRIMARY', tokenFile: '/app/secrets/github_token' };
  return { accounts: [
    { ...row, owner: 'chainsolutions-wealthtech', type: 'organization' },
    slot === undefined ? row : { ...row, additionalAccountCredentials: slot }
  ] };
}
async function projectsHarness(registry: unknown, file: unknown = { state: 'ready', token: 'fixture-dedicated' }) {
  const { createPersonalProjectsRequest } = await import('../src/github/connection.js');
  const calls: ProjectsCall[] = [];
  const reads: string[] = [];
  const request = createPersonalProjectsRequest({
    readRegistry: async () => { if (registry instanceof Error) throw registry; return registry; },
    readDedicated: async path => { reads.push(path); return file as never; },
    server: async (_endpoint, options) => {
      calls.push({ via: 'server', credential: null, query: (options?.jsonBody as { query: unknown }).query });
      return response({ data: {} });
    },
    request: async (credential, _endpoint, options) => {
      calls.push({ via: 'dedicated', credential, query: (options?.jsonBody as { query: unknown }).query });
      return response({ data: {} });
    }
  });
  return { request, calls, reads };
}
const declared = [{ credentialRef: PROJECTS_REF, tokenFile: PROJECTS_FILE }];

test('every static Projects read document is accepted, and only those', async () => {
  const { PROJECTS_READ_DOCUMENTS } = await import('../src/github/projectsReadCredential.js');
  const { WORKERS_STRUCTURE_QUERY } = await import('../src/tools/githubProjectWorkflows.js');
  const { DISCOVER_QUERIES, INSPECT_QUERIES } = await import('../src/tools/githubProjectsDiscovery.js');
  const used = [WORKERS_PROJECT4_QUERY, WORKERS_STRUCTURE_QUERY,
    DISCOVER_QUERIES.user, DISCOVER_QUERIES.organization, INSPECT_QUERIES.user, INSPECT_QUERIES.organization];
  assert.deepEqual([...PROJECTS_READ_DOCUMENTS].sort(), [...used].sort());
  for (const query of used) {
    assert.doesNotMatch(query, /\b(?:mutation|subscription)\b/i);
    const { request, calls } = await projectsHarness(projectsRegistry());
    const r = await request('/graphql', { method: 'POST', jsonBody: { query, variables: { owner: 'Patricked-code' } } });
    assert.equal(r.ok, true, 'legitimate read refused');
    assert.deepEqual(calls.map(c => c.via), ['server']);
  }
});

test('a write cannot ride along with an allowed Projects read', async () => {
  const mutation = 'mutation X { deleteProjectV2(input: {projectId: "PVT_x"}) { clientMutationId } }';
  const q = WORKERS_PROJECT4_QUERY;
  const bodies: Record<string, unknown> = {
    'appended mutation': { query: `${q}\n${mutation}`, operationName: 'X' },
    'appended mutation without operationName': { query: `${q}\n${mutation}` },
    'prepended mutation': { query: `${mutation}\n${q}` },
    'comment hiding a mutation': { query: `# ${q.split('\n')[0]}\n${mutation}` },
    'allowed name with another body': { query: 'query WorkersProject4Read($owner: String!) { viewer { login email } }' },
    'extra field in an allowed document': { query: q.replace('viewer { login }', 'viewer { login email }') },
    'appended subscription': { query: `${q}\nsubscription S { x }` },
    'operationName alone': { query: q, operationName: 'WorkersProject4Read' },
    'persisted query extension': { query: q, extensions: { persistedQuery: { sha256Hash: 'x' } } },
    'query as an array': { query: [q] },
    'batched body': [{ query: q }, { query: mutation }],
    'variables as an array': { query: q, variables: [mutation] },
    'no body': undefined
  };
  for (const [label, jsonBody] of Object.entries(bodies)) {
    for (const registry of [projectsRegistry(), projectsRegistry(declared)]) {
      const { request, calls, reads } = await projectsHarness(registry);
      const r = await request('/graphql', { method: 'POST', jsonBody });
      assert.deepEqual([r.ok, r.status, r.json], [false, null, null], label);
      assert.equal(calls.length + reads.length, 0, `${label}: nothing may be sent or read`);
    }
  }
  const { request, calls } = await projectsHarness(projectsRegistry(declared));
  assert.equal((await request('/graphql', { jsonBody: { query: q } })).ok, false, 'GET must be refused');
  assert.equal((await request('/graphql?x=1', { method: 'POST', jsonBody: { query: q } })).ok, false, 'other endpoint');
  assert.equal(calls.length, 0);
});

test('the Projects credential is selected through the durable IAM registry', async () => {
  const send = (request: Awaited<ReturnType<typeof projectsHarness>>['request']) =>
    request('/graphql', { method: 'POST', jsonBody: { query: WORKERS_PROJECT4_QUERY } });

  const undeclared = await projectsHarness(projectsRegistry());
  await send(undeclared.request);
  assert.deepEqual(undeclared.calls.map(c => c.via), ['server'], 'undeclared keeps the existing credential');
  assert.deepEqual(undeclared.reads, [], 'an undeclared file is never opened');

  const other = await projectsHarness(projectsRegistry([{ credentialRef: 'WT-CRED-OTHER', tokenFile: '/app/secrets/other' }]));
  await send(other.request);
  assert.deepEqual(other.calls.map(c => c.via), ['server'], 'another reference is never inferred');
  assert.deepEqual(other.reads, []);

  const ready = await projectsHarness(projectsRegistry(declared));
  await send(ready.request);
  assert.deepEqual(ready.reads, [PROJECTS_FILE]);
  assert.deepEqual(ready.calls.map(c => [c.via, c.credential]), [['dedicated', 'fixture-dedicated']]);
});

test('a declared Projects credential fails closed instead of using the repository one', async () => {
  const inactive = projectsRegistry(declared);
  inactive.accounts[1]!.status = 'revoked';
  const duplicated = projectsRegistry(declared);
  duplicated.accounts.push({ ...duplicated.accounts[1]! });
  const cases: [string, unknown, unknown?][] = [
    ['file absent', projectsRegistry(declared), { state: 'absent' }],
    ['file denied', projectsRegistry(declared), { state: 'denied' }],
    ['account inactive', inactive],
    ['account duplicated', duplicated],
    ['same file as the repository credential', projectsRegistry([{ credentialRef: PROJECTS_REF, tokenFile: '/app/secrets/github_token' }])],
    ['path outside secrets', projectsRegistry([{ credentialRef: PROJECTS_REF, tokenFile: '/app/data/x' }])],
    ['malformed slot list', projectsRegistry({ credentialRef: PROJECTS_REF })],
    ['invalid registry', { accounts: 'x' }],
    ['unreadable registry', new Error('fixture')]
  ];
  for (const [label, registry, file] of cases) {
    const { request, calls } = await projectsHarness(registry, file);
    const r = await request('/graphql', { method: 'POST', jsonBody: { query: WORKERS_PROJECT4_QUERY } });
    assert.equal(r.ok, false, label);
    assert.equal(calls.length, 0, `${label}: no credential may be used`);
  }
});

test('the versioned account registry stays valid and keeps the current behaviour', async () => {
  const { readFile } = await import('node:fs/promises');
  const { request, calls } = await projectsHarness(JSON.parse(await readFile('data/github-accounts.json', 'utf8')));
  await request('/graphql', { method: 'POST', jsonBody: { query: WORKERS_PROJECT4_QUERY } });
  assert.deepEqual(calls.map(c => c.via), ['server']);
});

test('a Projects reference declared in the wrong place is refused, never ignored', async () => {
  const send = (request: Awaited<ReturnType<typeof projectsHarness>>['request']) =>
    request('/graphql', { method: 'POST', jsonBody: { query: WORKERS_PROJECT4_QUERY } });
  const onOtherAccount = projectsRegistry();
  onOtherAccount.accounts[0]!.additionalAccountCredentials = declared;
  const asJournal = projectsRegistry();
  Object.assign(asJournal.accounts[1]!, { e2JournalCredentialRef: PROJECTS_REF, e2JournalTokenFile: PROJECTS_FILE });
  for (const [label, registry] of [['other account', onOtherAccount], ['journal slot', asJournal]] as const) {
    const { request, calls } = await projectsHarness(registry);
    assert.equal((await send(request)).ok, false, label);
    assert.equal(calls.length, 0, `${label}: no silent fallback`);
  }
});

test('the versioned account registry declares no Projects credential and keeps the existing one', async () => {
  const { readFile } = await import('node:fs/promises');
  const registry = JSON.parse(await readFile(new URL('../data/github-accounts.json', import.meta.url), 'utf8'));
  const { request, calls, reads } = await projectsHarness(registry);
  const body = { method: 'POST' as const, jsonBody: { query: WORKERS_PROJECT4_QUERY } };
  assert.equal((await request('/graphql', body)).ok, true);
  assert.deepEqual([calls.map(c => c.via), reads], [['server'], []]);
  registry.accounts.find((a: { owner: string }) => a.owner === 'Patricked-code').additionalAccountCredentials = declared;
  const withSlot = await projectsHarness(registry);
  await withSlot.request('/graphql', body);
  assert.deepEqual(withSlot.calls.map(c => c.via), ['dedicated'], 'the real registry shape accepts the declaration');
});
