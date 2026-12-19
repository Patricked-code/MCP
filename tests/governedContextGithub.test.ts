import assert from 'node:assert/strict';
import test from 'node:test';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { createGithubOperationalContextCollector } = await import(
  '../src/governedContext/github.js'
);

const SHA = 'a'.repeat(40);
const BRANCH = 'mcp/session-continuity-v1-20260813';

function json(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json' }
  });
}

test('collecte PR/checks/reviews/threads/ruleset avec cache et single-flight bornés', async () => {
  const calls: Array<{ url: string; method: string; authorization: string | null }> = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const url = String(input);
    calls.push({
      url,
      method: init?.method ?? 'GET',
      authorization: new Headers(init?.headers).get('authorization')
    });
    await Promise.resolve();
    if (url.endsWith('/commits/main')) return json({ sha: SHA });
    if (url.includes('/pulls?')) return json([{
      number: 44,
      state: 'open',
      draft: false,
      merged_at: null,
      base: { ref: 'main' },
      head: { ref: BRANCH, sha: SHA },
      user: { login: 'task-owner' },
      updated_at: '2026-08-13T08:00:00Z'
    }]);
    if (url.includes('/check-runs?')) return json({
      total_count: 3,
      check_runs: [
        { name: 'validate', head_sha: SHA, status: 'completed', conclusion: 'success' },
        { name: 'security', head_sha: SHA, status: 'completed', conclusion: 'failure' },
        { name: 'optional', head_sha: SHA, status: 'in_progress', conclusion: null }
      ]
    });
    if (url.includes('/pulls/44/reviews?')) return json([
      {
        id: 10,
        state: 'CHANGES_REQUESTED',
        commit_id: SHA,
        submitted_at: '2026-08-13T07:00:00Z',
        user: { id: 101, login: 'reviewer-one' }
      },
      {
        id: 11,
        state: 'APPROVED',
        commit_id: SHA,
        submitted_at: '2026-08-13T07:30:00Z',
        user: { id: 101, login: 'reviewer-one' }
      },
      {
        id: 13,
        state: 'COMMENTED',
        commit_id: SHA,
        submitted_at: '2026-08-13T07:40:00Z',
        user: { id: 101, login: 'reviewer-one' }
      },
      {
        id: 12,
        state: 'CHANGES_REQUESTED',
        commit_id: SHA,
        submitted_at: '2026-08-13T07:45:00Z',
        user: { id: 202, login: 'reviewer-two' }
      },
      {
        id: 14,
        state: 'COMMENTED',
        commit_id: SHA,
        submitted_at: '2026-08-13T07:50:00Z',
        user: { id: 202, login: 'reviewer-two' }
      },
      {
        id: 15,
        state: 'DISMISSED',
        commit_id: SHA,
        submitted_at: '2026-08-13T07:55:00Z',
        user: { id: 303, login: 'reviewer-three' }
      }
    ]);
    if (url.endsWith('/graphql')) return json({
      data: {
        repository: {
          pullRequest: {
            reviewThreads: {
              nodes: [{ isResolved: false }, { isResolved: true }]
            }
          }
        }
      }
    });
    if (url.includes('/rulesets?')) return json([{
      id: 42,
      name: 'main-protection',
      enforcement: 'active'
    }, {
      id: 43,
      name: 'evaluate-only',
      enforcement: 'evaluate'
    }]);
    if (url.endsWith('/rulesets/42')) return json({
      id: 42,
      name: 'main-protection',
      enforcement: 'active',
      rules: [
        { type: 'pull_request' },
        {
          type: 'required_status_checks',
          parameters: {
            required_status_checks: [{ context: 'validate' }, { context: 'security' }]
          }
        },
        { type: 'required_conversation_resolution' }
      ]
    });
    return json({ message: 'unexpected endpoint' }, 500);
  };
  const collector = createGithubOperationalContextCollector({
    fetchImpl,
    readToken: async () => 'sensitive-token-never-returned',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => new Date('2026-08-13T08:00:00.000Z'),
    timeoutMs: 1_000,
    cacheTtlMs: 15_000
  });

  const [first, joined] = await Promise.all([
    collector.collect(BRANCH),
    collector.collect(BRANCH)
  ]);
  const cached = await collector.collect(BRANCH);
  const cacheOnly = await collector.getCurrent(BRANCH);

  assert.deepEqual(joined, first);
  assert.equal(first.cache.status, 'REFRESHED');
  assert.equal(cached.cache.status, 'HIT');
  assert.equal(cacheOnly.cache.status, 'HIT');
  assert.equal(cached.workBranchHead, first.workBranchHead);
  assert.equal(cacheOnly.pullRequest?.headSha, first.pullRequest?.headSha);
  assert.equal(calls.length, 7);
  assert.equal(calls.every((call) => call.authorization === 'Bearer sensitive-token-never-returned'), true);
  assert.equal(calls.filter((call) => call.method === 'POST').length, 1);
  assert.deepEqual(first, {
    status: 'CURRENT',
    observedAt: '2026-08-13T08:00:00.000Z',
    mainHead: SHA,
    workBranch: BRANCH,
    workBranchHead: SHA,
    pullRequest: {
      number: 44,
      state: 'open',
      draft: false,
      merged: false,
      base: 'main',
      head: BRANCH,
      headSha: SHA,
      author: 'task-owner',
      updatedAt: '2026-08-13T08:00:00.000Z'
    },
    checks: {
      status: 'in_progress',
      conclusion: 'failure',
      total: 3,
      failed: 1,
      headSha: SHA,
      exactHead: true,
      required: [
        { context: 'validate', status: 'completed', conclusion: 'success' },
        { context: 'security', status: 'completed', conclusion: 'failure' }
      ],
      requiredSatisfied: false
    },
    reviews: {
      approvals: 1,
      changesRequested: 1,
      unresolvedThreads: 1,
      headSha: SHA,
      exactHead: true
    },
    ruleset: {
      name: 'main-protection',
      enforcement: 'active',
      requiresPullRequest: true,
      requiredStatusChecks: ['validate', 'security'],
      requiresConversationResolution: true
    },
    ownership: { pullRequestAuthor: 'task-owner' },
    activity: { lastActivityAt: '2026-08-13T08:00:00.000Z' },
    cache: {
      status: 'REFRESHED',
      observedAt: '2026-08-13T08:00:00.000Z',
      provenance: 'github_api'
    },
    evidence: {
      main: { freshness: 'CURRENT', observedAt: '2026-08-13T08:00:00.000Z', provenance: 'github_api' },
      pullRequest: { freshness: 'CURRENT', observedAt: '2026-08-13T08:00:00.000Z', provenance: 'github_api' },
      checks: { freshness: 'CURRENT', observedAt: '2026-08-13T08:00:00.000Z', provenance: 'github_api' },
      reviews: { freshness: 'CURRENT', observedAt: '2026-08-13T08:00:00.000Z', provenance: 'github_api' },
      ruleset: { freshness: 'CURRENT', observedAt: '2026-08-13T08:00:00.000Z', provenance: 'github_api' }
    },
    reasonCodes: ['GITHUB_REQUIRED_CHECKS_FAILED', 'GITHUB_REVIEW_BLOCKING'],
    uncertainties: [],
    error: null
  });
  assert.equal(JSON.stringify(first).includes('sensitive-token'), false);
  assert.match(calls.find((call) => call.url.includes('/pulls?'))?.url ?? '', /per_page=10/);
  assert.match(calls.find((call) => call.url.includes('/check-runs?'))?.url ?? '', /per_page=100/);
  assert.match(calls.find((call) => call.url.includes('/reviews?'))?.url ?? '', /per_page=100/);
  assert.match(calls.find((call) => call.url.includes('/rulesets?'))?.url ?? '', /per_page=20/);
  assert.equal(calls.filter((call) => /\/rulesets\/[0-9]+$/.test(call.url)).length, 1);
  assert.equal(calls.some((call) => call.url.endsWith('/rulesets/43')), false);

  const [forced, forcedJoined] = await Promise.all([
    collector.reconcileExplicit(BRANCH),
    collector.reconcileExplicit(BRANCH)
  ]);
  assert.deepEqual(forcedJoined, forced);
  assert.equal(forced.cache.status, 'REFRESHED');
  assert.equal(calls.length, 14);
});

test('getCurrent sur cache miss ne déclenche aucun accès GitHub', async () => {
  let calls = 0;
  const collector = createGithubOperationalContextCollector({
    fetchImpl: async () => { calls += 1; return json({}); },
    readToken: async () => 'must-not-be-read-for-cache-only',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => new Date('2026-08-13T08:00:00.000Z')
  });

  const result = await collector.getCurrent('mcp/another-branch');
  assert.equal(calls, 0);
  assert.equal(result.status, 'UNAVAILABLE');
  assert.equal(result.error, 'github_cache_miss');
  assert.equal(result.cache.status, 'MISS');
  assert.deepEqual(result.reasonCodes, ['GITHUB_CACHE_MISS']);
});

test('un body malformé dégrade la vue avec champs bornés sans propager de secret', async () => {
  const collector = createGithubOperationalContextCollector({
    fetchImpl: async (input) => String(input).endsWith('/commits/main')
      ? json({ sha: 'invalid' })
      : json({ malformed: true }),
    readToken: async () => 'another-sensitive-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => new Date('2026-08-13T08:00:00.000Z'),
    timeoutMs: 1_000
  });

  const result = await collector.collect(BRANCH);
  assert.equal(result.status, 'DEGRADED');
  assert.equal(result.mainHead, null);
  assert.equal(result.pullRequest, null);
  assert.equal(result.checks.total <= 100, true);
  assert.equal(result.reviews.unresolvedThreads, null);
  assert.equal(result.error?.includes('another-sensitive-token'), false);
  assert.match(result.error ?? '', /^[a-z0-9_|-]{1,240}$/);
});

test('le timeout global est borné et retourne UNAVAILABLE sans throw', async () => {
  const collector = createGithubOperationalContextCollector({
    fetchImpl: async (_input, init) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    }),
    readToken: async () => 'timeout-sensitive-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    timeoutMs: 10
  });

  const result = await collector.collect(BRANCH);
  assert.equal(result.status, 'UNAVAILABLE');
  assert.equal(result.error, 'github_timeout');
  assert.deepEqual(result.reasonCodes, ['GITHUB_TIMEOUT']);
  assert.equal(JSON.stringify(result).includes('timeout-sensitive-token'), false);
});

const IDENTITY_POLICY = {
  schemaVersion: 2 as const,
  updatedAt: '2026-08-09T09:15:01Z',
  goal: 'link every MCP or Git intervention to governed evidence',
  currentSignals: ['mcp tool called'],
  limits: ['human identity may require confirmation'],
  s1GithubDeploymentIdentity: {
    id: 'S1_MCP_GITHUB_DEPLOY_READ_ONLY',
    type: 'github_deploy_key_ssh',
    repository: 'Patricked-code/MCP',
    fetchAlias: 'github.com-mcp-patricked-ro',
    contentsRead: true,
    contentsWrite: false,
    pushUrl: 'disabled://mcp-s1-read-only',
    privateKeyReadableByMcp: false
  },
  requiredSuiviFields: ['date'],
  githubPrincipalBindings: [{
    bindingId: 'oauth-wealthtech-mcp-admin__patricked-code__patricked-code-mcp',
    oauthPrincipalId: 'oauth:wealthtech-mcp-admin',
    provider: 'github' as const,
    connectionSelector: { owner: 'Patricked-code', type: 'user' as const },
    expectedAuthenticatedLogin: 'Patricked-code',
    context: { repository: 'Patricked-code/MCP' },
    effect: 'IDENTITY_ONLY' as const,
    enabled: true
  }]
};

const IDENTITY_SCOPE = {
  oauthPrincipalId: 'oauth:wealthtech-mcp-admin',
  repositoryContext: 'Patricked-code/MCP'
};

function identityConnection(observedAt = '2026-09-07T21:00:00.000Z') {
  return {
    owner: 'Patricked-code',
    type: 'user' as const,
    configuredStatus: 'active',
    authenticationContextId: 'authentication-context-primary',
    accountVerified: true,
    principal: {
      status: 'VERIFIED' as const,
      observedAt,
      freshness: 'CURRENT' as const,
      login: 'Patricked-code',
      githubUserId: 270385782,
      accountType: 'user' as const,
      reasonCode: null
    }
  };
}

test('la réconciliation explicite attache B1 et le cache reste isolé par tout le contexte', async () => {
  let now = new Date('2026-09-07T21:00:00.000Z');
  let policyDigest = 'a'.repeat(64);
  let workCalls = 0;
  let identityCalls = 0;
  const collector = createGithubOperationalContextCollector({
    fetchImpl: async (input) => {
      workCalls += 1;
      const url = String(input);
      if (url.endsWith('/commits/main') || url.includes('/commits/mcp%2F')) return json({ sha: SHA });
      if (url.includes('/pulls?')) return json([]);
      if (url.includes('/rulesets?')) return json([]);
      return json({ message: 'unexpected endpoint' }, 500);
    },
    readToken: async () => 'work-state-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => now,
    cacheTtlMs: 1_000,
    loadIdentityPolicy: async () => ({
      parse: { ok: true as const, policy: IDENTITY_POLICY },
      digest: policyDigest
    }),
    observeIdentityConnections: async () => {
      identityCalls += 1;
      return [identityConnection(now.toISOString())];
    }
  });

  const first = await collector.reconcileExplicit(BRANCH, IDENTITY_SCOPE);
  assert.equal(first.identity?.status, 'RESOLVED');
  assert.equal(first.identity?.authenticatedPrincipal?.login, 'Patricked-code');
  assert.equal(first.identity?.selectedAccountContext?.owner, 'Patricked-code');
  assert.equal(first.identity?.policyDigest, 'a'.repeat(64));
  assert.equal(identityCalls, 1);

  const cached = await collector.getCurrent(BRANCH, IDENTITY_SCOPE);
  assert.equal(cached.cache.status, 'HIT');
  assert.equal(cached.identity?.status, 'RESOLVED');
  assert.equal(identityCalls, 1);
  const callsAfterCacheHit = workCalls;

  const otherPrincipal = await collector.getCurrent(BRANCH, {
    ...IDENTITY_SCOPE,
    oauthPrincipalId: 'oauth:another-principal'
  });
  const otherRepository = await collector.getCurrent(BRANCH, {
    ...IDENTITY_SCOPE,
    repositoryContext: 'Patricked-code/Other'
  });
  const otherBranch = await collector.getCurrent('mcp/another-branch', IDENTITY_SCOPE);
  for (const result of [otherPrincipal, otherRepository, otherBranch]) {
    assert.equal(result.cache.status, 'MISS');
    assert.equal(result.identity?.status, 'UNVERIFIED');
    assert.deepEqual(result.identity?.reasonCodes, ['GITHUB_IDENTITY_CACHE_MISS']);
  }
  assert.equal(workCalls, callsAfterCacheHit);
  assert.equal(identityCalls, 1);

  policyDigest = 'b'.repeat(64);
  const refreshed = await collector.reconcileExplicit(BRANCH, IDENTITY_SCOPE);
  assert.equal(refreshed.identity?.policyDigest, 'b'.repeat(64));
  assert.equal(identityCalls, 2);
  const newest = await collector.getCurrent(BRANCH, IDENTITY_SCOPE);
  assert.equal(newest.identity?.policyDigest, 'b'.repeat(64));

  now = new Date('2026-09-07T21:00:02.000Z');
  const stale = await collector.getCurrent(BRANCH, IDENTITY_SCOPE);
  assert.equal(stale.status, 'DEGRADED');
  assert.equal(stale.identity?.status, 'UNVERIFIED');
  assert.equal(stale.identity?.freshness, 'STALE');
  assert.deepEqual(stale.identity?.reasonCodes, ['GITHUB_IDENTITY_EVIDENCE_STALE']);
  assert.equal(stale.identity?.authenticatedPrincipal, null);
});

function repositoryApiProof(status: 'VERIFIED' | 'NOT_FOUND_OR_INVISIBLE' = 'VERIFIED') {
  return status === 'VERIFIED'
    ? {
        status,
        observedAt: '2026-09-07T21:00:00.000Z',
        freshness: 'CURRENT' as const,
        requestedFullName: 'Patricked-code/MCP',
        repository: {
          githubRepositoryId: 1285534440,
          owner: 'Patricked-code',
          ownerType: 'user' as const,
          name: 'MCP',
          fullName: 'Patricked-code/MCP',
          defaultBranch: 'main',
          visibility: 'public' as const,
          archived: false,
          fork: false
        },
        reasonCode: null
      }
    : {
        status,
        observedAt: '2026-09-07T21:00:00.000Z',
        freshness: 'UNKNOWN' as const,
        requestedFullName: 'Patricked-code/MCP',
        repository: null,
        reasonCode: 'GITHUB_REPOSITORY_NOT_FOUND_OR_INVISIBLE' as const
      };
}

function b2Collector(options: {
  repositoryStatus?: 'VERIFIED' | 'NOT_FOUND_OR_INVISIBLE';
  repositoryContext?: string | null;
  policyWithoutRepositoryContext?: boolean;
  registry?: { available: boolean; schemaVersion: 1; mappings: Array<{ githubOwner: string; githubRepo: string }>; digest: string | null };
  observedAuthenticationContexts?: string[];
}) {
  const policy = options.policyWithoutRepositoryContext
    ? {
        ...IDENTITY_POLICY,
        githubPrincipalBindings: IDENTITY_POLICY.githubPrincipalBindings.map((binding) => ({
          ...binding,
          context: undefined
        }))
      }
    : IDENTITY_POLICY;
  return createGithubOperationalContextCollector({
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/commits/main')) return json({ sha: SHA });
      if (url.includes('/rulesets?')) return json([]);
      return json({ message: 'unexpected endpoint' }, 500);
    },
    readToken: async () => 'work-state-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => new Date('2026-09-07T21:00:00.000Z'),
    loadIdentityPolicy: async () => ({
      parse: { ok: true as const, policy },
      digest: 'policy-digest'
    }),
    collectObservationBatch: async () => ({
      identityObservations: [identityConnection()],
      observeRepository: async (authenticationContextId, repository) => {
        options.observedAuthenticationContexts?.push(authenticationContextId);
        assert.deepEqual(repository, { owner: 'Patricked-code', name: 'MCP' });
        return repositoryApiProof(options.repositoryStatus);
      }
    }),
    readRepositoryRegistry: async () => options.registry ?? ({
      available: true, schemaVersion: 1 as const, mappings: [], digest: 'registry-digest'
    })
  });
}

test('SLOT-07 résout le ConnectionContext exact avec le même contexte authentifié B1', async () => {
  const observedAuthenticationContexts: string[] = [];
  const collector = b2Collector({
    repositoryContext: 'Patricked-code/MCP',
    observedAuthenticationContexts,
    registry: { available: false, schemaVersion: 1, mappings: [], digest: null }
  });
  const result = await collector.reconcileExplicit(null, IDENTITY_SCOPE);
  assert.equal(result.repositoryResolution?.status, 'RESOLVED');
  assert.equal(result.repositoryResolution?.selectionSource, 'connection_context');
  assert.equal(result.repositoryResolution?.selectedRepository?.repositoryId, 'github:Patricked-code/MCP');
  assert.deepEqual(observedAuthenticationContexts, ['authentication-context-primary']);
  const serialized = JSON.stringify(result.repositoryResolution);
  for (const forbidden of ['permissions', 'grants', 'mayWrite', 'mayDeploy']) {
    assert.equal(serialized.includes(forbidden), false);
  }
});

test('SLOT-07 utilise uniquement un candidat explicite GitRegistry V1 quand le contexte exact manque', async () => {
  const observedAuthenticationContexts: string[] = [];
  const collector = b2Collector({
    repositoryContext: null,
    policyWithoutRepositoryContext: true,
    observedAuthenticationContexts,
    registry: {
      available: true,
      schemaVersion: 1,
      mappings: [{ githubOwner: 'Patricked-code', githubRepo: 'MCP' }],
      digest: 'registry-digest'
    }
  });
  const result = await collector.reconcileExplicit(null, {
    ...IDENTITY_SCOPE, repositoryContext: null
  });
  assert.equal(result.repositoryResolution?.status, 'RESOLVED');
  assert.equal(result.repositoryResolution?.selectionSource, 'git_registry');
  assert.deepEqual(observedAuthenticationContexts, ['authentication-context-primary']);
});

test('SLOT-07 conserve 404 comme UNVERIFIED avec visibilité incertaine', async () => {
  const collector = b2Collector({ repositoryStatus: 'NOT_FOUND_OR_INVISIBLE' });
  const result = await collector.reconcileExplicit(null, IDENTITY_SCOPE);
  assert.equal(result.repositoryResolution?.status, 'UNVERIFIED');
  assert.deepEqual(result.repositoryResolution?.reasonCodes, [
    'GITHUB_REPOSITORY_NOT_FOUND_OR_INVISIBLE'
  ]);
  assert.deepEqual(result.repositoryResolution?.uncertainties, [
    'GITHUB_REPOSITORY_VISIBILITY_UNCERTAIN'
  ]);
});

test('SLOT-07 rend NONE uniquement pour un registre V1 disponible sans candidat', async () => {
  const collector = b2Collector({
    repositoryContext: null,
    policyWithoutRepositoryContext: true,
    registry: { available: true, schemaVersion: 1, mappings: [], digest: 'registry-digest' }
  });
  const result = await collector.reconcileExplicit(null, {
    ...IDENTITY_SCOPE, repositoryContext: null
  });
  assert.equal(result.repositoryResolution?.status, 'NONE');
  assert.deepEqual(result.repositoryResolution?.reasonCodes, [
    'GITHUB_REPOSITORY_CANDIDATE_NOT_FOUND'
  ]);
});

test('le cache B2 manque fermé et retire la preuve sélectionnée lorsqu elle devient stale', async () => {
  let now = new Date('2026-09-07T21:00:00.000Z');
  const collector = createGithubOperationalContextCollector({
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/commits/main')) return json({ sha: SHA });
      if (url.includes('/rulesets?')) return json([]);
      return json({ message: 'unexpected endpoint' }, 500);
    },
    readToken: async () => 'work-state-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => now,
    cacheTtlMs: 1_000,
    loadIdentityPolicy: async () => ({
      parse: { ok: true as const, policy: IDENTITY_POLICY }, digest: 'policy-digest'
    }),
    collectObservationBatch: async () => ({
      identityObservations: [identityConnection(now.toISOString())],
      observeRepository: async () => repositoryApiProof()
    }),
    readRepositoryRegistry: async () => ({
      available: true, schemaVersion: 1, mappings: [], digest: 'registry-digest'
    })
  });
  const miss = await collector.getCurrent(null, IDENTITY_SCOPE);
  assert.equal(miss.repositoryResolution?.status, 'UNVERIFIED');
  assert.deepEqual(miss.repositoryResolution?.reasonCodes, ['GITHUB_REPOSITORY_CACHE_MISS']);
  const fresh = await collector.reconcileExplicit(null, IDENTITY_SCOPE);
  assert.equal(fresh.repositoryResolution?.status, 'RESOLVED');
  const repositoryObservedAt = fresh.repositoryResolution?.observedAt;
  now = new Date('2026-09-07T21:00:02.000Z');
  const stale = await collector.getCurrent(null, IDENTITY_SCOPE);
  assert.equal(stale.repositoryResolution?.status, 'UNVERIFIED');
  assert.equal(stale.repositoryResolution?.freshness, 'STALE');
  assert.equal(stale.repositoryResolution?.selectedRepository, null);
  assert.deepEqual(stale.repositoryResolution?.reasonCodes, [
    'GITHUB_REPOSITORY_EVIDENCE_STALE'
  ]);
  assert.equal(stale.repositoryResolution?.observedAt, repositoryObservedAt);
});

test('collect avec identité réobserve les autorités au lieu de réutiliser leur ancien cache', async () => {
  let policyDigest = 'a'.repeat(64);
  let repositoryName = 'MCP';
  let identityCalls = 0;
  let registryCalls = 0;
  const policy = {
    ...IDENTITY_POLICY,
    githubPrincipalBindings: IDENTITY_POLICY.githubPrincipalBindings.map((binding) => ({
      ...binding,
      context: undefined
    }))
  };
  const collector = createGithubOperationalContextCollector({
    fetchImpl: async (input) => {
      const url = String(input);
      if (url.endsWith('/commits/main')) return json({ sha: SHA });
      if (url.includes('/rulesets?')) return json([]);
      return json({ message: 'unexpected endpoint' }, 500);
    },
    readToken: async () => 'work-state-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => new Date('2026-09-07T21:00:00.000Z'),
    cacheTtlMs: 15_000,
    loadIdentityPolicy: async () => ({
      parse: { ok: true as const, policy }, digest: policyDigest
    }),
    collectObservationBatch: async () => {
      identityCalls += 1;
      return {
        identityObservations: [identityConnection()],
        observeRepository: async (_authenticationContextId, repository) => ({
          ...repositoryApiProof(),
          requestedFullName: `${repository.owner}/${repository.name}`,
          repository: {
            ...repositoryApiProof().repository!,
            name: repository.name,
            fullName: `${repository.owner}/${repository.name}`
          }
        })
      };
    },
    readRepositoryRegistry: async () => {
      registryCalls += 1;
      return {
        available: true,
        schemaVersion: 1 as const,
        mappings: [{ githubOwner: 'Patricked-code', githubRepo: repositoryName }],
        digest: `${repositoryName}-digest`
      };
    }
  });
  const scope = { ...IDENTITY_SCOPE, repositoryContext: null };
  const first = await collector.collect(null, scope);
  assert.equal(first.repositoryResolution?.selectedRepository?.fullName, 'Patricked-code/MCP');
  policyDigest = 'b'.repeat(64);
  repositoryName = 'Other';
  const refreshed = await collector.collect(null, scope);
  assert.equal(refreshed.cache.status, 'REFRESHED');
  assert.equal(refreshed.identity?.policyDigest, 'b'.repeat(64));
  assert.equal(refreshed.repositoryResolution?.selectedRepository?.fullName, 'Patricked-code/Other');
  assert.equal(identityCalls, 2);
  assert.equal(registryCalls, 2);
});

test('un contexte repository invalide ne partage ni cache ni single-flight avec le contexte valide', async () => {
  const collector = b2Collector({});
  const invalidScope = {
    ...IDENTITY_SCOPE,
    repositoryContext: ' Patricked-code/MCP '
  };
  const [valid, invalid] = await Promise.all([
    collector.collect(null, IDENTITY_SCOPE),
    collector.collect(null, invalidScope)
  ]);
  assert.equal(valid.repositoryResolution?.status, 'RESOLVED');
  assert.equal(invalid.repositoryResolution?.status, 'UNVERIFIED');
  assert.equal(invalid.repositoryResolution?.selectedRepository, null);
  const cacheOnly = await collector.getCurrent(null, invalidScope);
  assert.equal(cacheOnly.repositoryResolution?.status, 'UNVERIFIED');
  assert.equal(cacheOnly.repositoryResolution?.selectedRepository, null);
});


test('AF-22/AF-30 bind review evidence to the exact PR head and expose stale review heads', async () => {
  const currentHead = 'b'.repeat(40);
  const reviewedHead = 'c'.repeat(40);
  const fetchImpl: typeof fetch = async (input) => {
    const url = String(input);
    if (url.endsWith('/commits/main')) return json({ sha: SHA });
    if (url.includes('/pulls?')) return json([{
      number: 95,
      state: 'open',
      draft: false,
      merged_at: null,
      base: { ref: 'main' },
      head: { ref: BRANCH, sha: currentHead },
      user: { login: 'owner' },
      updated_at: '2026-09-19T00:00:00Z'
    }]);
    if (url.includes('/check-runs?')) return json({
      total_count: 1,
      check_runs: [
        { name: 'validate', head_sha: currentHead, status: 'completed', conclusion: 'success' }
      ]
    });
    if (url.includes('/reviews?')) return json([{
      id: 901,
      state: 'APPROVED',
      commit_id: reviewedHead,
      submitted_at: '2026-09-18T23:55:00Z',
      user: { id: 77, login: 'reviewer' }
    }]);
    if (url.endsWith('/graphql')) return json({
      data: { repository: { pullRequest: { reviewThreads: { nodes: [] } } } }
    });
    if (url.includes('/rulesets?')) return json([]);
    return json({ message: 'unexpected endpoint' }, 500);
  };
  const collector = createGithubOperationalContextCollector({
    fetchImpl,
    readToken: async () => 'bounded-test-token',
    apiBase: 'https://api.github.test',
    allowedHosts: 'api.github.test',
    now: () => new Date('2026-09-19T00:00:00.000Z')
  });

  const result = await collector.reconcileExplicit(BRANCH);
  const reviews = result.reviews as typeof result.reviews & {
    headSha?: string | null;
    exactHead?: boolean | null;
  };

  assert.equal(reviews.approvals, 1);
  assert.equal(reviews.headSha, reviewedHead);
  assert.equal(reviews.exactHead, false);
  assert.ok(result.reasonCodes.includes('GITHUB_HEAD_MISMATCH'));
});

test('IAM-15 governed context uses exact policy credential observation, not the first account match',async()=>{
  const ref='WT-CRED-FIXTURE-ALTERNATE';
  const policy={...IDENTITY_POLICY,githubPrincipalBindings:IDENTITY_POLICY.githubPrincipalBindings.map(b=>({
    ...b,connectionSelector:{...b.connectionSelector,credentialRef:ref}}))};
  const contexts:string[]=[];
  const collector=createGithubOperationalContextCollector({
    fetchImpl:async input=>{const url=String(input);if(url.endsWith('/commits/main'))return json({sha:SHA});
      if(url.includes('/rulesets?'))return json([]);return json({message:'unexpected endpoint'},500);},
    readToken:async()=> 'fixture-work-state',apiBase:'https://api.github.test',allowedHosts:'api.github.test',
    now:()=>new Date('2026-09-07T21:00:00.000Z'),
    loadIdentityPolicy:async()=>({parse:{ok:true as const,policy},digest:'policy-digest'}),
    collectObservationBatch:async()=>({identityObservations:[
      identityConnection(),{...identityConnection(),credentialRef:ref,authenticationContextId:'authentication-context-alternate'}],
      observeRepository:async id=>{contexts.push(id);return repositoryApiProof();}}),
    readRepositoryRegistry:async()=>({available:true,schemaVersion:1 as const,mappings:[],digest:'registry-digest'})
  });
  const result=await collector.reconcileExplicit(null,IDENTITY_SCOPE);
  assert.equal(result.identity?.selectedAccountContext?.credentialRef,ref);
  assert.equal(result.repositoryResolution?.status,'RESOLVED');
  assert.deepEqual(contexts,['authentication-context-alternate']);
});
test('IAM-15 governed context does not probe a legacy slot when exact policy credential is absent',async()=>{
  const policy={...IDENTITY_POLICY,githubPrincipalBindings:IDENTITY_POLICY.githubPrincipalBindings.map(b=>({
    ...b,connectionSelector:{...b.connectionSelector,credentialRef:'WT-CRED-FIXTURE-ABSENT'}}))};
  let probes=0;
  const collector=createGithubOperationalContextCollector({
    fetchImpl:async input=>{const url=String(input);if(url.endsWith('/commits/main'))return json({sha:SHA});
      if(url.includes('/rulesets?'))return json([]);return json({message:'unexpected endpoint'},500);},
    readToken:async()=> 'fixture-work-state',apiBase:'https://api.github.test',allowedHosts:'api.github.test',
    now:()=>new Date('2026-09-07T21:00:00.000Z'),
    loadIdentityPolicy:async()=>({parse:{ok:true as const,policy},digest:'policy-digest'}),
    collectObservationBatch:async()=>({identityObservations:[identityConnection()],
      observeRepository:async()=>{probes++;return repositoryApiProof();}}),
    readRepositoryRegistry:async()=>({available:true,schemaVersion:1 as const,mappings:[],digest:'registry-digest'})
  });
  const result=await collector.reconcileExplicit(null,IDENTITY_SCOPE);
  assert.equal(result.identity?.status,'UNVERIFIED');assert.equal(probes,0);
});
