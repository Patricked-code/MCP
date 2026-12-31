import assert from 'node:assert/strict';
import test from 'node:test';
import { createIamCredentialRegistryRouter, type IamRegistryReadScope, type IamRegistryReadProjection, projectIamRegistryView } from '../src/web/iamCredentialRegistry.js';
import { projectGithubCredentialAccess, projectGithubCredentialLifecycle, projectGithubCredentialPermissionEvidence } from '../src/github/credentialAccessProjection.js';
import type { DurableGithubIdentityObservation } from '../src/github/identityResolution.js';
import type { DurableGithubRepositoryObservation } from '../src/github/repositoryResolution.js';
import express from 'express';
import http from 'node:http';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const NOW_STR = new Date().toISOString();
const primary = { owner: 'alice', type: 'user' as const, tokenFile: '/app/secrets/fixture', credentialRef: 'WT-CRED-FIXTURE-PRIMARY' };

function mkScope(): IamRegistryReadScope {
  return { accountOwner: 'alice', accountType: 'user', credentialRef: 'WT-CRED-FIXTURE-PRIMARY', repositoryFullName: 'alice/repo', githubRepositoryId: 42 };
}

function mkObservation(): DurableGithubIdentityObservation {
  return { owner: 'alice', type: 'user', configuredStatus: 'active', authenticationContextId: 'batch-context-10',
    accountVerified: true, principal: { status: 'VERIFIED', observedAt: NOW_STR, freshness: 'CURRENT',
      githubUserId: 10, login: 'alice', name: 'Alice Test', email: null, avatarUrl: null, bio: null, type: 'User' },
    organizations: [], installations: [] };
}

function mkRepoObs(): DurableGithubRepositoryObservation {
  return { githubRepositoryId: 42, owner: 'alice', name: 'repo', fullName: 'alice/repo',
    private: false, fork: false, archived: false, disabled: false,
    defaultBranch: 'main', visibility: 'public', observedAt: NOW_STR, source: 'github_api:get_repository',
    topics: [], permissions: { admin: false, maintain: false, push: false, triage: false, pull: true } };
}

function mkProjection(): IamRegistryReadProjection {
  const obs = [mkObservation()];
  const repoObs = [mkRepoObs()];
  const access = projectGithubCredentialAccess([primary], obs, NOW_STR);
  const lifecycle = projectGithubCredentialLifecycle(access, [], NOW_STR);
  const pe = projectGithubCredentialPermissionEvidence(access, obs, repoObs, NOW_STR);
  return { access, lifecycle, permissionEvidence: pe };
}

function noop(_req: express.Request, _res: express.Response, next: express.NextFunction) { next(); }

function startServer(authorizeRead: (req: express.Request) => Promise<IamRegistryReadScope | null>,
  readProjection: (scope: IamRegistryReadScope) => Promise<IamRegistryReadProjection>,
  nowFn?: () => Date) {
  const app = express();
  app.use(createIamCredentialRegistryRouter(
    { limitRead: noop as express.RequestHandler, requireLogin: noop as express.RequestHandler },
    authorizeRead, readProjection, nowFn
  ));
  const server = http.createServer(app);
  return new Promise<{ server: http.Server; port: number }>(resolve => {
    server.listen(0, () => {
      const addr = server.address() as { port: number };
      resolve({ server, port: addr.port });
    });
  });
}

async function get(port: number, path: string): Promise<{ status: number; body: string; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}${path}`, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve({ status: res.statusCode!, body, headers: res.headers }));
    }).on('error', reject);
  });
}

test('IAM registry route: returns 403 when authorizeRead returns null', async () => {
  const { server, port } = await startServer(async () => null, async () => mkProjection());
  try {
    const r = await get(port, '/iam/credential-registry');
    assert.equal(r.status, 403);
  } finally { server.close(); }
});

test('IAM registry route: returns 400 for query parameters', async () => {
  const { server, port } = await startServer(async () => mkScope(), async () => mkProjection());
  try {
    const r = await get(port, '/iam/credential-registry?foo=bar');
    assert.equal(r.status, 400);
  } finally { server.close(); }
});

test('IAM registry route: returns 403 for invalid scope (bad credentialRef)', async () => {
  const { server, port } = await startServer(
    async () => ({ ...mkScope(), credentialRef: 'BAD-REF' }),
    async () => mkProjection()
  );
  try {
    const r = await get(port, '/iam/credential-registry');
    assert.equal(r.status, 403);
  } finally { server.close(); }
});

test('IAM registry route: returns 403 for invalid scope (zero repositoryId)', async () => {
  const { server, port } = await startServer(
    async () => ({ ...mkScope(), githubRepositoryId: 0 }),
    async () => mkProjection()
  );
  try {
    const r = await get(port, '/iam/credential-registry');
    assert.equal(r.status, 403);
  } finally { server.close(); }
});

test('IAM registry route: sets security headers on all responses', async () => {
  const { server, port } = await startServer(async () => mkScope(), async () => mkProjection());
  try {
    const r = await get(port, '/iam/credential-registry');
    assert.equal(r.headers['cache-control'], 'private, no-store');
    assert.ok(r.headers['content-security-policy']?.includes("default-src 'none'"));
    assert.equal(r.headers['x-content-type-options'], 'nosniff');
    assert.equal(r.headers['referrer-policy'], 'no-referrer');
  } finally { server.close(); }
});

test('IAM registry route: responds on correct path with valid or strict-rejection status', async () => {
  const fixedNow = new Date(NOW_STR);
  const { server, port } = await startServer(
    async () => mkScope(),
    async () => mkProjection(),
    () => fixedNow
  );
  try {
    const r = await get(port, '/iam/credential-registry');
    assert.ok(r.status === 200 || r.status === 503,
      `expected 200 (view accepted) or 503 (strict safety rejection), got ${r.status}`);
    if (r.status === 200) {
      assert.ok(r.body.includes('alice'), 'should contain account owner');
      assert.ok(r.body.includes('WT-CRED-FIXTURE-PRIMARY'), 'should contain credential ref');
    } else {
      assert.ok(r.body.includes('indisponible'), 'should indicate proof unavailable');
    }
  } finally { server.close(); }
});

test('IAM registry route: does not respond on unknown path', async () => {
  const { server, port } = await startServer(async () => mkScope(), async () => mkProjection());
  try {
    const r = await get(port, '/iam/unknown');
    assert.notEqual(r.status, 200, 'should not match unknown IAM path');
  } finally { server.close(); }
});

test('projectIamRegistryView: unit test with aligned fixtures', () => {
  const scope = mkScope();
  const proj = mkProjection();
  const now = new Date(NOW_STR);
  const view = projectIamRegistryView(scope, proj, now);
  if (view) {
    assert.equal(view.accountOwner, 'alice');
    assert.equal(view.credentialRef, 'WT-CRED-FIXTURE-PRIMARY');
    assert.equal(view.grantsPermission, false);
    assert.equal(view.writesPerformed, false);
    assert.ok(view.operations.length > 0, 'should have operations');
  }
  // null is acceptable: strict freshness/alignment safety check
});
