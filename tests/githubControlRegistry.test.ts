import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveGithubIdentity, type GithubIdentityResolutionInput } from '../src/github/identityResolution.js';
import { bindGithubControlTarget } from '../src/github/controlOwner.js';
import type { GithubIdentityPolicyV2 } from '../src/github/identityPolicy.js';
import type { DurableGithubAccountConfig } from '../src/tools/durableAccounts.js';

// Exercise the checked-in declarations, never a secret file or real GitHub request.
const read = (file: string) => JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const policy: GithubIdentityPolicyV2 = read('.mcp/identity-policy.json');
const accounts: DurableGithubAccountConfig[] = read('data/github-accounts.json').accounts;
const primary = 'WT-CRED-GITHUB-S1-PRIMARY';
const secondary = 'WT-CRED-GITHUB-S1-SECONDARY';
const user = 'Wealthtechinnovations';
const now = '2026-12-27T01:57:32.440Z';
const scenarios = [
  ['Patricked-code', 'MCP', primary, 'Patricked-code'],
  ['Patricked-code', 'financialdata', primary, 'Patricked-code'],
  ['chainsolutions-wealthtech', 'Looping-', primary, 'Patricked-code'],
  ['chainsolutions-wealthtech', 'chkc-universal', primary, 'Patricked-code'],
  [user, 'api_opcv', secondary, user],
  [user, 'front_end_opcvm', secondary, user]
] as const;

function observation(owner: string, repository: string, login: string): GithubIdentityResolutionInput {
  const found = accounts.filter(a => a.owner === owner);
  assert.equal(found.length, 1);
  const a = found[0]!;
  assert.ok(a.type === 'user' || a.type === 'organization');
  return {
    policy, policyValid: true, policyDigest: null, observedAt: now,
    oauthPrincipalId: 'oauth:wealthtech-mcp-admin', ownerContext: owner,
    repositoryContext: owner + '/' + repository,
    connections: [{owner, type:a.type, configuredStatus:a.status!, accountVerified:true,
      // Preserve the original untagged exact binding for Patricked-code/MCP.
      credentialRef: owner === 'Patricked-code' && repository === 'MCP' ? undefined : a.credentialRef,
      authenticationContextId:'fixture-' + owner,
      principal:{status:'VERIFIED', observedAt:now, freshness:'CURRENT', login, accountType:'user', reasonCode:null}}]
  };
}

for (const [owner, repository, ref, login] of scenarios) {
  test('#606 versioned IAM selects ' + owner + '/' + repository, () => {
    const input = observation(owner, repository, login);
    const account = accounts.find(a => a.owner === owner)!;
    assert.equal(account.credentialRef, ref);
    assert.equal(account.status, 'active');
    const resolved = resolveGithubIdentity(input);
    assert.equal(resolved.status, 'RESOLVED');
    assert.equal(resolved.authenticatedPrincipal?.login, login);
    assert.equal(resolved.selectedAccountContext?.owner, owner);
    assert.equal(resolved.selectedAccountContext?.credentialRef, input.connections[0]!.credentialRef);
    if (owner === user) {
      const match = policy.githubPrincipalBindings.find(b => b.bindingId === resolved.bindingId)!;
      assert.deepEqual(match.context, {owner});
      assert.equal(match.effect, 'IDENTITY_ONLY');
      assert.equal(match.connectionSelector.credentialRef, secondary);
      assert.equal(resolveGithubIdentity({...input, ownerContext:undefined}).status, 'NONE');
    }
  });
}

test('#606 the secondary binding cannot use a different credential, principal, repository owner or inactive account', () => {
  const input = observation(user, 'api_opcv', user);
  const c = input.connections[0]!;
  const refuse = (patch: Partial<GithubIdentityResolutionInput>, reason: string) => {
    const result = resolveGithubIdentity({...input, ...patch});
    assert.notEqual(result.status, 'RESOLVED');
    assert.equal(result.selectedAccountContext, null);
    assert.deepEqual(result.reasonCodes, [reason]);
  };
  refuse({oauthPrincipalId:'oauth:unbound'}, 'GITHUB_IDENTITY_BINDING_NOT_FOUND');
  refuse({repositoryContext:'Patricked-code/MCP'}, 'GITHUB_IDENTITY_CONTEXT_REQUIRED');
  refuse({connections:[{...c, credentialRef:primary}]}, 'GITHUB_IDENTITY_CONNECTION_NOT_FOUND');
  refuse({connections:[{...c, principal:{...c.principal, login:'Patricked-code'}}]}, 'GITHUB_IDENTITY_PRINCIPAL_MISMATCH');
  refuse({connections:[{...c, principal:{...c.principal, freshness:'STALE'}}]}, 'GITHUB_IDENTITY_EVIDENCE_STALE');
  refuse({connections:[c,c]}, 'GITHUB_IDENTITY_CONNECTION_AMBIGUOUS');
  for (const configuredStatus of ['pending_s2_token_sync','disabled','unknown']) {
    refuse({connections:[{...c,configuredStatus}]}, 'GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED');
  }
});

test('#606 organization-only and invalid repository operations stop before provider access', async () => {
  const request = async () => { throw Error('unexpected provider call'); };
  const deps = {configuredOrg:'chainsolutions-wealthtech',request,
    resolveTarget:async () => ({owner:user, type:'user' as const, request})};
  await assert.rejects(bindGithubControlTarget(deps,user,null,{},true), /GITHUB_CONTROL_OWNER_TYPE_NOT_ALLOWED/);
  await assert.rejects(bindGithubControlTarget(deps,user,'..',{}), /GITHUB_CONTROL_REPOSITORY_NOT_ALLOWED/);
});

test('#606 the Git project registry agrees on the secondary account type without claiming S2 access', () => {
  const registry = read('data/mcp-git-registry.json');
  const matches = registry.accounts.filter((a: {login:string}) => a.login === user);
  assert.equal(matches.length, 1);
  const secondaryAccount = matches[0];
  assert.equal(secondaryAccount.accountType, accounts.find(a => a.owner === user)!.type);
  assert.equal(secondaryAccount.accountType, 'user');
  assert.equal(secondaryAccount.enabledOnPublicMcpDomain, false);
  assert.equal(secondaryAccount.canWriteReposHint, false);
  assert.equal(secondaryAccount.canAdminOrgHint, false);
  assert.equal(secondaryAccount.status, 'warning');
  assert.doesNotMatch(secondaryAccount.warnings.join(' '), /attente de synchronisation du token S2/i);
  const consumers = registry.repoMappings.filter((m: {serverId:string;githubOwner:string}) =>
    m.serverId === 'S2' && m.githubOwner === user);
  assert.ok(consumers.length > 0);
  for (const consumer of consumers) {
    assert.equal(consumer.allowedAccess, 'read');
    assert.equal(consumer.deployEnabled, false);
  }
});
