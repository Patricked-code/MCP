import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { parseGithubIdentityPolicy, type GithubIdentityPolicyV1, type GithubIdentityPolicyV2 } from '../src/github/identityPolicy.js';
import { resolveGithubIdentity, type GithubIdentityResolutionInput } from '../src/github/identityResolution.js';

const NOW = '2026-09-07T19:00:00.000Z';
const POLICY_DIGEST = 'a'.repeat(64);

const V1: GithubIdentityPolicyV1 = {
  schemaVersion: 1,
  updatedAt: '2026-08-09T09:15:01Z',
  goal: 'link every MCP or Git intervention to governed evidence',
  currentSignals: ['mcp tool called', 'server id'],
  limits: ['human identity may require confirmation'],
  s1GithubDeploymentIdentity: {
    id: 'S1_MCP_GITHUB_DEPLOY_READ_ONLY', type: 'github_deploy_key_ssh',
    repository: 'Patricked-code/MCP', fetchAlias: 'github.com-mcp-patricked-ro',
    contentsRead: true, contentsWrite: false, pushUrl: 'disabled://mcp-s1-read-only',
    privateKeyReadableByMcp: false
  },
  requiredSuiviFields: ['date', 'actor', 'tool']
};

const BINDING = {
  bindingId: 'oauth-wealthtech-mcp-admin__patricked-code__patricked-code-mcp',
  oauthPrincipalId: 'oauth:wealthtech-mcp-admin', provider: 'github' as const,
  connectionSelector: { owner: 'Patricked-code', type: 'user' as const },
  expectedAuthenticatedLogin: 'Patricked-code', context: { repository: 'Patricked-code/MCP' },
  effect: 'IDENTITY_ONLY' as const, enabled: true
};

const V2: GithubIdentityPolicyV2 = { ...V1, schemaVersion: 2, githubPrincipalBindings: [BINDING] };

function connection(overrides: Record<string, unknown> = {}) {
  return {
    owner: 'Patricked-code', type: 'user' as const, configuredStatus: 'active',
    authenticationContextId: 'authentication-context-primary',
    principal: {
      status: 'VERIFIED' as const, observedAt: NOW, freshness: 'CURRENT' as const,
      login: 'Patricked-code', githubUserId: 270385782, accountType: 'user' as const,
      reasonCode: null
    },
    accountVerified: true,
    ...overrides
  };
}

function input(overrides: Partial<GithubIdentityResolutionInput> = {}): GithubIdentityResolutionInput {
  return {
    oauthPrincipalId: 'oauth:wealthtech-mcp-admin', repositoryContext: 'Patricked-code/MCP',
    policy: V2, policyDigest: POLICY_DIGEST, policyValid: true,
    connections: [connection(), connection({ owner: 'chainsolutions-wealthtech', type: 'organization', accountVerified: true })],
    observedAt: NOW, ...overrides
  };
}

test('Identity Policy V1 reste lisible avec toute sa sémantique historique', () => {
  const parsed = parseGithubIdentityPolicy(V1);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) assert.fail('V1 should parse');
  assert.deepEqual(parsed.policy, V1);
  assert.equal(parsed.policy.schemaVersion, 1);
  assert.equal('githubPrincipalBindings' in parsed.policy, false);
});

test('Identity Policy V2 est strictement V1 plus githubPrincipalBindings', () => {
  const parsed = parseGithubIdentityPolicy(V2);
  assert.equal(parsed.ok, true);
  if (!parsed.ok || parsed.policy.schemaVersion !== 2) assert.fail('V2 should parse');
  assert.deepEqual(parsed.policy.githubPrincipalBindings, [BINDING]);
  assert.deepEqual(parsed.policy.s1GithubDeploymentIdentity, V1.s1GithubDeploymentIdentity);
  assert.deepEqual(parsed.policy.requiredSuiviFields, V1.requiredSuiviFields);
});

test('Identity Policy V2 refuse la perte d un champ V1 et les versions inconnues', () => {
  const { goal: _goal, ...missingGoal } = V2;
  assert.equal(parseGithubIdentityPolicy(missingGoal).ok, false);
  assert.equal(parseGithubIdentityPolicy({ ...V2, schemaVersion: 3 }).ok, false);
  assert.equal(parseGithubIdentityPolicy({ ...V2, unexpected: true }).ok, false);
});

test('le binding approuvé résout uniquement Patricked-code pour Patricked-code/MCP', () => {
  const result = resolveGithubIdentity(input());
  assert.equal(result.status, 'RESOLVED');
  assert.equal(result.bindingId, BINDING.bindingId);
  assert.equal(result.repositoryContext, 'Patricked-code/MCP');
  assert.deepEqual(result.authenticatedPrincipal, {
    provider: 'github', login: 'Patricked-code', accountType: 'user', githubUserId: 270385782
  });
  assert.deepEqual(result.selectedAccountContext, { owner: 'Patricked-code', type: 'user', source: 'durable_account' });
  assert.deepEqual(result.reasonCodes, []);
});

test('le contexte organisationnel accessible ne remplace jamais le principal GET /user', () => {
  const result = resolveGithubIdentity(input());
  assert.equal(result.authenticatedPrincipal?.login, 'Patricked-code');
  assert.deepEqual(result.accessibleAccountContexts, [
    { owner: 'chainsolutions-wealthtech', type: 'organization', verified: true },
    { owner: 'Patricked-code', type: 'user', verified: true }
  ]);
});

test('les contextes accessibles restent bornés au credential qui a prouvé le principal sélectionné', () => {
  const result = resolveGithubIdentity(input({
    connections: [
      connection(),
      connection({
        owner: 'chainsolutions-wealthtech',
        type: 'organization',
        accountVerified: true,
        authenticationContextId: 'authentication-context-other'
      })
    ]
  }));

  assert.equal(result.status, 'RESOLVED');
  assert.deepEqual(result.accessibleAccountContexts, [
    { owner: 'Patricked-code', type: 'user', verified: true }
  ]);
  assert.equal(JSON.stringify(result).includes('authentication-context'), false);
});

test('une connexion sans corrélation de credential ne peut jamais résoudre l identité', () => {
  const result = resolveGithubIdentity(input({
    connections: [connection({ authenticationContextId: null })]
  }));

  assert.equal(result.status, 'UNVERIFIED');
  assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_AUTHENTICATION_CONTEXT_UNAVAILABLE']);
  assert.equal(result.authenticatedPrincipal, null);
  assert.equal(result.selectedAccountContext, null);
  assert.deepEqual(result.accessibleAccountContexts, []);
});

test('un autre repository ou un contexte absent ne globalise jamais le binding', () => {
  const other = resolveGithubIdentity(input({ repositoryContext: 'Patricked-code/Other' }));
  assert.equal(other.status, 'NONE');
  assert.deepEqual(other.reasonCodes, ['GITHUB_IDENTITY_BINDING_NOT_FOUND']);
  const missing = resolveGithubIdentity(input({ repositoryContext: null }));
  assert.equal(missing.status, 'UNVERIFIED');
  assert.deepEqual(missing.reasonCodes, ['GITHUB_IDENTITY_CONTEXT_REQUIRED']);
});

test('zéro binding est NONE et plusieurs bindings sont AMBIGUOUS sans priorité implicite', () => {
  const none = resolveGithubIdentity(input({ oauthPrincipalId: 'oauth:another-principal' }));
  assert.equal(none.status, 'NONE');
  assert.deepEqual(none.reasonCodes, ['GITHUB_IDENTITY_BINDING_NOT_FOUND']);
  const ambiguous = resolveGithubIdentity(input({ policy: {
    ...V2, githubPrincipalBindings: [BINDING, { ...BINDING, bindingId: 'second-binding' }]
  } }));
  assert.equal(ambiguous.status, 'AMBIGUOUS');
  assert.deepEqual(ambiguous.reasonCodes, ['GITHUB_IDENTITY_BINDING_AMBIGUOUS']);
});

test('les connexions absentes ou dupliquées échouent fermé', () => {
  const absent = resolveGithubIdentity(input({ connections: [] }));
  assert.equal(absent.status, 'UNVERIFIED');
  assert.deepEqual(absent.reasonCodes, ['GITHUB_IDENTITY_CONNECTION_NOT_FOUND']);
  const duplicate = resolveGithubIdentity(input({ connections: [connection(), connection()] }));
  assert.equal(duplicate.status, 'AMBIGUOUS');
  assert.deepEqual(duplicate.reasonCodes, ['GITHUB_IDENTITY_CONNECTION_AMBIGUOUS']);
});

test('un contexte de compte configuré mais non vérifié ne peut jamais être RESOLVED', () => {
  const result = resolveGithubIdentity(input({
    connections: [connection({ accountVerified: false })]
  }));
  assert.equal(result.status, 'UNVERIFIED');
  assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED']);
  assert.equal(result.authenticatedPrincipal, null);
  assert.equal(result.selectedAccountContext, null);
});

test('principal, policy, preuve et fraîcheur insuffisants produisent UNVERIFIED', () => {
  assert.deepEqual(resolveGithubIdentity(input({ oauthPrincipalId: null })).reasonCodes,
    ['GITHUB_IDENTITY_OAUTH_PRINCIPAL_UNAVAILABLE']);
  assert.deepEqual(resolveGithubIdentity(input({ policyValid: false, policy: null })).reasonCodes,
    ['GITHUB_IDENTITY_POLICY_INVALID']);
  assert.deepEqual(resolveGithubIdentity(input({ connections: [connection({ principal: {
    ...connection().principal, status: 'MISSING', login: null, reasonCode: 'GITHUB_IDENTITY_AUTH_MISSING'
  } })] })).reasonCodes, ['GITHUB_IDENTITY_AUTH_MISSING']);
  assert.deepEqual(resolveGithubIdentity(input({ connections: [connection({ principal: {
    ...connection().principal, freshness: 'STALE'
  } })] })).reasonCodes, ['GITHUB_IDENTITY_EVIDENCE_STALE']);
});

test('une contradiction de login reste UNVERIFIED', () => {
  const result = resolveGithubIdentity(input({ connections: [connection({ principal: {
    ...connection().principal, login: 'another-user'
  } })] }));
  assert.equal(result.status, 'UNVERIFIED');
  assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_PRINCIPAL_MISMATCH']);
});

test('un futur compte contextuel coexiste sans casser le binding actuel', () => {
  const future = {
    ...BINDING, bindingId: 'future-chainsolutions-binding',
    connectionSelector: { owner: 'chainsolutions-wealthtech', type: 'organization' as const },
    context: { repository: 'chainsolutions-wealthtech/another-project' }
  };
  const result = resolveGithubIdentity(input({ policy: { ...V2, githubPrincipalBindings: [BINDING, future] } }));
  assert.equal(result.status, 'RESOLVED');
  assert.equal(result.bindingId, BINDING.bindingId);
  assert.equal(result.selectedAccountContext?.owner, 'Patricked-code');
});

test('la projection ne contient ni permission ni secret', () => {
  const raw = JSON.stringify(resolveGithubIdentity(input()));
  for (const forbidden of [
    'permissionsGranted', 'grants', 'mayWrite', 'mayMerge', 'mayDeploy',
    'oauthScopes', 'tokenFile', 'Authorization', 'sensitive-token'
  ]) assert.equal(raw.includes(forbidden), false, `forbidden identity output: ${forbidden}`);
});

test('les identifiants GitHub et le repository sont comparés sans dépendre de la casse', () => {
  const result = resolveGithubIdentity(input({
    repositoryContext: 'patricked-code/mcp',
    connections: [connection({
      owner: 'patricked-code',
      principal: { ...connection().principal, login: 'patricked-CODE' }
    })]
  }));
  assert.equal(result.status, 'RESOLVED');
  assert.equal(result.authenticatedPrincipal?.login, 'patricked-CODE');
});

test('la policy versionnée V2 préserve les champs V1 et les liaisons contextuelles', async () => {
  const raw = await readFile(new URL('../.mcp/identity-policy.json', import.meta.url), 'utf8');
  const parsed = parseGithubIdentityPolicy(JSON.parse(raw));
  assert.equal(parsed.ok, true);
  if (!parsed.ok || parsed.policy.schemaVersion !== 2) assert.fail('versioned V2 policy required');
  assert.equal(parsed.policy.goal, V1.goal.replace(
    'governed evidence',
    'actor, tool, server, project, branch, objective, risk, backup, tests, result and point de reprise'
  ));
  assert.deepEqual(parsed.policy.s1GithubDeploymentIdentity, V1.s1GithubDeploymentIdentity);
  assert.equal(parsed.policy.githubPrincipalBindings.length, 5);
  assert.deepEqual(parsed.policy.githubPrincipalBindings[0], BINDING);
  const dockerfile = await readFile(new URL('../Dockerfile', import.meta.url), 'utf8');
  assert.match(dockerfile, /COPY \.mcp\/identity-policy\.json \.\/\.mcp\/identity-policy\.json/);
});

test('an exact selected slot with stale evidence never borrows a fresh equivalent principal', () => {
  const selectedRef = 'WT-CRED-FIXTURE-SELECTED';
  const binding = { ...BINDING, connectionSelector: { ...BINDING.connectionSelector, credentialRef: selectedRef } };
  const exact = connection({ credentialRef: selectedRef });
  const alternate = connection({ credentialRef: 'WT-CRED-FIXTURE-OTHER', authenticationContextId: 'authentication-context-other' });
  const stale = { ...exact, principal: { ...exact.principal, freshness: 'STALE' as const } };
  const options = { policy: { ...V2, githubPrincipalBindings: [binding] } };
  for (const connections of [[alternate, stale], [stale, alternate]]) {
    const result = resolveGithubIdentity(input({ ...options, connections }));
    assert.equal(result.status, 'UNVERIFIED');
    assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_EVIDENCE_STALE']);
    assert.equal(result.selectedAccountContext, null);
    assert.equal(result.authenticatedPrincipal, null);
  }
  const recovered = resolveGithubIdentity(input({ ...options, connections: [alternate, exact] }));
  assert.equal(recovered.status, 'RESOLVED');
  assert.equal(recovered.selectedAccountContext?.credentialRef, selectedRef);
});

// IAM-01/03/15: the exact slot must not turn a malformed calendar value
// into a verified identity merely because its observer reported CURRENT.
const CALENDAR_INVALID = ['2024-02-30T12:00:00Z', '2025-02-29T12:00:00.000Z',
  '2024-04-31T12:00:00.000Z', 'not-a-date', '2024-02-29T12:00:00+00:00'];
const CALENDAR_VALID = ['2024-02-29T12:00:00Z', '2024-02-29T12:00:00.125Z',
  '2024-03-01T00:00:00.000Z'];
const CALENDAR_REF = 'WT-CRED-FIXTURE-SELECTED';
const calendarBinding = { ...BINDING, connectionSelector: { ...BINDING.connectionSelector, credentialRef: CALENDAR_REF } };
const calendarPolicy = { ...V2, githubPrincipalBindings: [calendarBinding] };
const calendarExact = connection({ credentialRef: CALENDAR_REF });
const calendarOther = connection({ credentialRef: 'WT-CRED-FIXTURE-OTHER', authenticationContextId: 'calendar-other-context' });
for (const timestamp of CALENDAR_INVALID) {
  test(`IAM exact slot rejects invalid observation timestamp ${timestamp}`, () => {
    const invalid = { ...calendarExact, principal: { ...calendarExact.principal, observedAt: timestamp } };
    for (const connections of [[invalid, calendarOther], [calendarOther, invalid]]) {
      const result = resolveGithubIdentity(input({ policy: calendarPolicy, connections }));
      assert.equal(result.status, 'UNVERIFIED');
      assert.equal(result.selectedAccountContext, null);
      assert.equal(result.authenticatedPrincipal, null);
      assert.equal(result.freshness, 'UNKNOWN');
      assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_EVIDENCE_STALE']);
    }
  });
  test(`IAM exact slot rejects invalid aggregate timestamp ${timestamp}`, () => {
    const result = resolveGithubIdentity(input({ policy: calendarPolicy, connections: [calendarExact, calendarOther], observedAt: timestamp }));
    assert.equal(result.status, 'UNVERIFIED');
    assert.equal(result.selectedAccountContext, null);
    assert.equal(result.authenticatedPrincipal, null);
  });
}
for (const timestamp of CALENDAR_VALID) {
  test(`IAM exact slot preserves valid calendar timestamp ${timestamp}`, () => {
    const result = resolveGithubIdentity(input({ policy: calendarPolicy, observedAt: timestamp,
      connections: [{ ...calendarExact, principal: { ...calendarExact.principal, observedAt: timestamp } }, calendarOther] }));
    assert.equal(result.status, 'RESOLVED');
    assert.equal(result.selectedAccountContext?.credentialRef, CALENDAR_REF);
  });
}
test('IAM calendar validation preserves the legacy selector contract', () => {
  assert.equal(resolveGithubIdentity(input()).status, 'RESOLVED');
});
test('IAM calendar validation preserves the collector start time contract', () => {
  const result = resolveGithubIdentity(input({ policy: calendarPolicy, observedAt: '2024-02-29T12:00:00.000Z',
    connections: [{ ...calendarExact, principal: { ...calendarExact.principal, observedAt: '2024-02-29T12:00:01.000Z' } }] }));
  assert.equal(result.status, 'RESOLVED');
});

test('IAM-15 CAP15 shared authenticationContextId across slots rejects as AMBIGUOUS', () => {
  const REF_A = 'WT-CRED-SLOT-A';
  const REF_B = 'WT-CRED-SLOT-B';
  const slotBinding = {
    ...BINDING,
    connectionSelector: { ...BINDING.connectionSelector, credentialRef: REF_A }
  };
  const slotPolicy: GithubIdentityPolicyV2 = { ...V2, githubPrincipalBindings: [slotBinding] };
  const sharedAuthCtx = 'authentication-context-shared';
  const connA = connection({ credentialRef: REF_A, authenticationContextId: sharedAuthCtx });
  const connB = connection({ credentialRef: REF_B, authenticationContextId: sharedAuthCtx });
  const result = resolveGithubIdentity(input({
    policy: slotPolicy, connections: [connA, connB]
  }));
  assert.equal(result.status, 'AMBIGUOUS');
  assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_CONNECTION_AMBIGUOUS']);
});

test('IAM-15 CAP15 exact slot resolves when authenticationContextId is unique to slot', () => {
  const REF_A = 'WT-CRED-SLOT-A';
  const slotBinding = {
    ...BINDING,
    connectionSelector: { ...BINDING.connectionSelector, credentialRef: REF_A }
  };
  const slotPolicy: GithubIdentityPolicyV2 = { ...V2, githubPrincipalBindings: [slotBinding] };
  const connA = connection({ credentialRef: REF_A, authenticationContextId: 'ctx-a' });
  const connB = connection({ credentialRef: 'WT-CRED-SLOT-B', authenticationContextId: 'ctx-b',
    owner: 'chainsolutions-wealthtech', type: 'organization' as const });
  const result = resolveGithubIdentity(input({
    policy: slotPolicy, connections: [connA, connB]
  }));
  assert.equal(result.status, 'RESOLVED');
  assert.equal(result.selectedAccountContext?.credentialRef, REF_A);
});

test('IAM-15 CAP15 legacy selector without credentialRef rejects when tagged slots exist', () => {
  const connTagged = connection({ credentialRef: 'WT-CRED-TAGGED' });
  const connLegacy = connection();
  const result = resolveGithubIdentity(input({
    connections: [connTagged, connLegacy]
  }));
  assert.equal(result.status, 'AMBIGUOUS');
  assert.deepEqual(result.reasonCodes, ['GITHUB_IDENTITY_CONNECTION_AMBIGUOUS']);
});


test('RG-004 #606: exact organization binding preserves principal and rejects unverified or unrelated contexts', async () => {
  const parsed = parseGithubIdentityPolicy(JSON.parse(await readFile(new URL('../.mcp/identity-policy.json', import.meta.url), 'utf8')));
  assert.equal(parsed.ok, true);
  if (!parsed.ok || parsed.policy.schemaVersion !== 2) assert.fail('versioned V2 policy required');
  const policy = parsed.policy;
  const repo = 'chainsolutions-wealthtech/Looping-';
  const credentialRef = 'WT-CRED-GITHUB-S1-PRIMARY';
  const org = connection({ owner: 'chainsolutions-wealthtech', type: 'organization', credentialRef });
  const verified = resolveGithubIdentity(input({ policy, repositoryContext: repo, connections: [org] }));
  assert.equal(verified.status, 'RESOLVED');
  assert.equal(verified.authenticatedPrincipal?.login, 'Patricked-code');
  assert.deepEqual(verified.selectedAccountContext, { owner: 'chainsolutions-wealthtech', type: 'organization', source: 'durable_account', credentialRef });
  assert.equal(resolveGithubIdentity(input({ policy, repositoryContext: repo, connections: [{ ...org, accountVerified: false }] })).status, 'UNVERIFIED');
  assert.notEqual(resolveGithubIdentity(input({ policy, repositoryContext: repo, connections: [connection({ ...org, credentialRef: 'WT-CRED-FIXTURE-OTHER' })] })).status, 'RESOLVED');
  assert.equal(resolveGithubIdentity(input({ policy, repositoryContext: 'chainsolutions-wealthtech/Other', connections: [org] })).status, 'NONE');
  assert.equal(resolveGithubIdentity(input({ policy, repositoryContext: repo, oauthPrincipalId: 'oauth:another-principal', connections: [org] })).status, 'NONE');
  assert.equal(resolveGithubIdentity(input({ policy, repositoryContext: null, connections: [org] })).status, 'UNVERIFIED');
  assert.equal(resolveGithubIdentity(input({ policy })).status, 'RESOLVED');
});


// #606: owner scopes are explicit, credential-bound and opt-in by the control plane.
const OWNER_REF = 'WT-CRED-GITHUB-S1-PRIMARY';
const OWNER_BINDING = {
  ...BINDING, bindingId: 'owner-scope-patricked-code',
  context: { owner: 'Patricked-code' },
  connectionSelector: { ...BINDING.connectionSelector, credentialRef: OWNER_REF }
};
const ownerPolicy = { ...V2, githubPrincipalBindings: [OWNER_BINDING] };
const ownerConnection = connection({ credentialRef: OWNER_REF });
const ownerInput = (repositoryContext: string | null, ownerContext = 'Patricked-code') => ({
  ...input({ repositoryContext, connections: [ownerConnection] }),
  ownerContext, policy: ownerPolicy
});

test('#606 RED: explicit owner scope parses and resolves arbitrary repositories and owner-only requests', () => {
  assert.equal(parseGithubIdentityPolicy(ownerPolicy).ok, true);
  for (const repo of ['Patricked-code/financialdata', 'patricked-code/Other', null]) {
    const result = resolveGithubIdentity(ownerInput(repo));
    assert.equal(result.status, 'RESOLVED');
    assert.equal(result.selectedAccountContext?.credentialRef, OWNER_REF);
  }
});

test('#606 owner scope cannot widen legacy callers or contradict the repository owner', () => {
  assert.notEqual(resolveGithubIdentity(input({ policy: ownerPolicy, repositoryContext: 'Patricked-code/Other', connections: [ownerConnection] })).status, 'RESOLVED');
  assert.notEqual(resolveGithubIdentity(ownerInput('another-owner/Other')).status, 'RESOLVED');
  assert.notEqual(resolveGithubIdentity(ownerInput('Patricked-code/Other', 'another-owner')).status, 'RESOLVED');
  assert.notEqual(resolveGithubIdentity(ownerInput('Patricked-code/..')).status, 'RESOLVED');
});

test('#606 rejects owner scope without exact credential or with a contradictory selector or dual context', () => {
  for (const binding of [
    { ...OWNER_BINDING, connectionSelector: BINDING.connectionSelector },
    { ...OWNER_BINDING, context: { owner: 'another-owner' } },
    { ...OWNER_BINDING, context: { owner: 'Patricked-code', repository: 'Patricked-code/MCP' } }
  ]) assert.equal(parseGithubIdentityPolicy({ ...V2, githubPrincipalBindings: [binding] }).ok, false);
});

test('#606 exact repository binding remains authoritative and cannot fall back on failure', () => {
  const options = ownerInput('Patricked-code/MCP');
  const policy = { ...V2, githubPrincipalBindings: [OWNER_BINDING, BINDING] };
  const result = resolveGithubIdentity({ ...options, policy, connections: [connection()] });
  assert.equal(result.status, 'RESOLVED');
  assert.equal(result.bindingId, BINDING.bindingId);
  assert.notEqual(resolveGithubIdentity({ ...options, policy }).status, 'RESOLVED');
  const disabledPolicy = { ...V2, githubPrincipalBindings: [OWNER_BINDING, { ...BINDING, enabled: false }] };
  assert.notEqual(resolveGithubIdentity({ ...options, policy: disabledPolicy }).status, 'RESOLVED');
});

test('#606 rejects collisions, missing or inactive credentials, principal mismatch and unverified ownership', () => {
  const options = ownerInput('Patricked-code/Other');
  const duplicatePolicy = { ...V2, githubPrincipalBindings: [OWNER_BINDING, { ...OWNER_BINDING, bindingId: 'owner-duplicate' }] };
  assert.equal(resolveGithubIdentity({ ...options, policy: duplicatePolicy }).status, 'AMBIGUOUS');
  for (const connections of [
    [],
    [connection({ credentialRef: 'WT-CRED-OTHER' })],
    [connection({ credentialRef: OWNER_REF, configuredStatus: 'pending_s2_token_sync' })],
    [connection({ credentialRef: OWNER_REF, accountVerified: false })],
    [connection({ credentialRef: OWNER_REF, principal: { ...connection().principal, login: 'other-user' } })],
    [ownerConnection, connection({ credentialRef: 'WT-CRED-OTHER' })]
  ]) assert.notEqual(resolveGithubIdentity({ ...options, connections }).status, 'RESOLVED');
  assert.notEqual(resolveGithubIdentity({ ...options, oauthPrincipalId: 'oauth:unknown' }).status, 'RESOLVED');
});


test('#606 versioned owner scopes are restricted to active primary owner credential and opt-in', async () => {
  const parsed = parseGithubIdentityPolicy(JSON.parse(await readFile(new URL('../.mcp/identity-policy.json', import.meta.url), 'utf8')));
  if (!parsed.ok || parsed.policy.schemaVersion !== 2) assert.fail('versioned V2 policy required');
  for (const [owner, type, repository] of [
    ['Patricked-code', 'user', 'financialdata'],
    ['chainsolutions-wealthtech', 'organization', 'chkc-universal']
  ] as const) {
    const options = { ...input({ policy: parsed.policy, repositoryContext: owner+'/'+repository,
      connections: [connection({owner, type, credentialRef: OWNER_REF})] }), ownerContext: owner };
    assert.equal(resolveGithubIdentity(options).status, 'RESOLVED');
    assert.equal(resolveGithubIdentity({...options, ownerContext: undefined}).status, 'NONE');
    assert.notEqual(resolveGithubIdentity({...options, connections: [connection({owner,type,credentialRef: OWNER_REF,configuredStatus:'pending_s2_token_sync'})]}).status,'RESOLVED');
  }
});
