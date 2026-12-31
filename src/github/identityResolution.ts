import type { GithubIdentityPolicy, GithubPrincipalBinding } from './identityPolicy.js';

export type GithubIdentityStatus = 'RESOLVED' | 'NONE' | 'AMBIGUOUS' | 'UNVERIFIED';
export type GithubIdentityFreshness = 'CURRENT' | 'STALE' | 'UNKNOWN';
export type GithubIdentityReasonCode =
  | 'GITHUB_IDENTITY_BINDING_NOT_FOUND'
  | 'GITHUB_IDENTITY_BINDING_AMBIGUOUS'
  | 'GITHUB_IDENTITY_CONNECTION_NOT_FOUND'
  | 'GITHUB_IDENTITY_CONNECTION_AMBIGUOUS'
  | 'GITHUB_IDENTITY_AUTHENTICATION_CONTEXT_UNAVAILABLE'
  | 'GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED'
  | 'GITHUB_IDENTITY_OAUTH_PRINCIPAL_UNAVAILABLE'
  | 'GITHUB_IDENTITY_CONTEXT_REQUIRED'
  | 'GITHUB_IDENTITY_AUTH_MISSING'
  | 'GITHUB_IDENTITY_AUTH_INVALID'
  | 'GITHUB_IDENTITY_PRINCIPAL_MISMATCH'
  | 'GITHUB_IDENTITY_EVIDENCE_STALE'
  | 'GITHUB_IDENTITY_API_UNAVAILABLE'
  | 'GITHUB_IDENTITY_POLICY_INVALID'
  | 'GITHUB_IDENTITY_CACHE_MISS';

export type GithubAuthenticatedPrincipalObservation = {
  status: 'VERIFIED' | 'MISSING' | 'INVALID' | 'UNAVAILABLE';
  observedAt: string;
  freshness: GithubIdentityFreshness;
  login: string | null;
  githubUserId?: number;
  accountType: 'user' | null;
  reasonCode: GithubIdentityReasonCode | null;
};

export type DurableGithubIdentityObservation = {
  owner: string;
  type: 'user' | 'organization' | 'organization_or_user';
  configuredStatus: string;
  authenticationContextId: string | null;
  principal: GithubAuthenticatedPrincipalObservation;
  accountVerified: boolean;
  /** Internal explicit-slot observation only; absent in the historical transport. */
  credentialRef?: string;
};

export type GithubIdentityResolutionInput = {
  oauthPrincipalId: string | null;
  repositoryContext: string | null;
  /** Explicit opt-in for control-plane targets; legacy consumers remain repository scoped. */
  ownerContext?: string | null;
  policy: GithubIdentityPolicy | null;
  policyDigest: string | null;
  policyValid: boolean;
  connections: DurableGithubIdentityObservation[];
  observedAt: string;
};

export type GithubIdentityResolution = {
  status: GithubIdentityStatus;
  observedAt: string;
  bindingId: string | null;
  oauthPrincipalId: string | null;
  repositoryContext: string | null;
  authenticatedPrincipal: {
    provider: 'github';
    login: string;
    accountType: 'user';
    githubUserId?: number;
  } | null;
  selectedAccountContext: {
    owner: string;
    type: 'user' | 'organization';
    source: 'durable_account';
    credentialRef?: string;
  } | null;
  accessibleAccountContexts: Array<{
    owner: string;
    type: 'user' | 'organization';
    verified: boolean;
  }>;
  freshness: GithubIdentityFreshness;
  provenance: string[];
  reasonCodes: GithubIdentityReasonCode[];
  policyDigest: string | null;
};

/** Reject calendar-normalized UTC dates rather than treating them as fresh evidence. */
export const isGithubCredentialEvidenceTimestamp = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(v)
    && Number.isFinite(Date.parse(v))
    && new Date(v).toISOString() === (v.length === 20 ? v.slice(0, -1) + '.000Z' : v);

function same(left: string, right: string): boolean {
  return left.localeCompare(right, undefined, { sensitivity: 'accent' }) === 0;
}

function contexts(
  connections: DurableGithubIdentityObservation[],
  authenticationContextId?: string | null
) {
  if (!authenticationContextId) return [];
  return connections
    .filter((entry) => entry.authenticationContextId === authenticationContextId)
    .filter((entry): entry is DurableGithubIdentityObservation & { type: 'user' | 'organization' } => (
      entry.type === 'user' || entry.type === 'organization'
    ))
    .map((entry) => ({ owner: entry.owner, type: entry.type, verified: entry.accountVerified }))
    .sort((left, right) => left.owner.toLowerCase().localeCompare(right.owner.toLowerCase())
      || left.type.localeCompare(right.type));
}

function unresolved(
  input: GithubIdentityResolutionInput,
  status: Exclude<GithubIdentityStatus, 'RESOLVED'>,
  reasonCode: GithubIdentityReasonCode,
  bindingId: string | null = null,
  freshness: GithubIdentityFreshness = 'UNKNOWN'
): GithubIdentityResolution {
  return {
    status,
    observedAt: input.observedAt,
    bindingId,
    oauthPrincipalId: input.oauthPrincipalId,
    repositoryContext: input.repositoryContext,
    authenticatedPrincipal: null,
    selectedAccountContext: null,
    accessibleAccountContexts: contexts(input.connections),
    freshness,
    provenance: ['identity_policy', 'durable_accounts'],
    reasonCodes: [reasonCode],
    policyDigest: input.policyDigest
  };
}

export type GithubIdentityBindingSelection =
  | {status:'MATCHED';binding:GithubPrincipalBinding}
  | {status:'NONE'|'AMBIGUOUS'|'UNVERIFIED';reasonCode:GithubIdentityReasonCode};

export function selectGithubIdentityBinding(input:Pick<GithubIdentityResolutionInput,
  'oauthPrincipalId'|'repositoryContext'|'ownerContext'|'policy'|'policyValid'>):GithubIdentityBindingSelection {
  if(!input.policyValid||!input.policy) return {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_POLICY_INVALID'};
  if(!input.oauthPrincipalId) return {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_OAUTH_PRINCIPAL_UNAVAILABLE'};
  const owner=input.ownerContext;
  if(owner!==undefined && owner!==null) {
    const repo=input.repositoryContext;
    const match=repo===null?null:/^([A-Za-z0-9][A-Za-z0-9-]{0,38})\/([A-Za-z0-9_.-]+)$/.exec(repo);
    if(!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/.test(owner) ||
      (repo!==null&&(!match||!same(match[1]!,owner)||match[2]==='.'||match[2]==='..')))
      return {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_CONTEXT_REQUIRED'};
  }
  const principalBindings=input.policy.schemaVersion===2?input.policy.githubPrincipalBindings.filter(binding=>
    binding.provider==='github'&&same(binding.oauthPrincipalId,input.oauthPrincipalId!)):[];
  // Owner scope is never implicitly inferred in other IAM consumers.
  const bindings=principalBindings.filter(binding=>binding.enabled&&(!binding.context?.owner||Boolean(owner)));
  const contextRequired=bindings.some(binding=>Boolean(binding.context?.repository)&&!input.repositoryContext);
  const legacy=bindings.filter(binding=>!binding.context?.owner&&(
    !binding.context?.repository||Boolean(input.repositoryContext&&same(binding.context.repository,input.repositoryContext))));
  const ownerMatches=bindings.filter(binding=>Boolean(owner&&binding.context?.owner&&same(binding.context.owner,owner)));
  const exact=legacy.filter(binding=>Boolean(binding.context?.repository));
  const hasDisabledExact=Boolean(ownerMatches.length&&input.repositoryContext&&principalBindings.some(binding=>
    !binding.enabled&&binding.context?.repository&&same(binding.context.repository,input.repositoryContext!)));
  if(hasDisabledExact) return {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_BINDING_NOT_FOUND'};
  // Preserve ambiguity for legacy global + exact bindings. Only suppress a broader
  // owner match when an exact repository binding is present, never retry on failure.
  const applicable=exact.length?legacy:[...legacy,...ownerMatches];
  if(applicable.length===0) return contextRequired
    ? {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_CONTEXT_REQUIRED'}
    : {status:'NONE',reasonCode:'GITHUB_IDENTITY_BINDING_NOT_FOUND'};
  if(applicable.length>1) return {status:'AMBIGUOUS',reasonCode:'GITHUB_IDENTITY_BINDING_AMBIGUOUS'};
  const binding=applicable[0]!;
  const ref=binding.connectionSelector.credentialRef;
  if(ref!==undefined&&(!/^WT-CRED-[A-Z0-9][A-Z0-9-]{0,63}$/.test(ref)||!(binding.context?.repository||binding.context?.owner)))
    return {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_POLICY_INVALID'};
  if(binding.context?.owner&&(!ref||binding.context.repository||!same(binding.context.owner,binding.connectionSelector.owner)))
    return {status:'UNVERIFIED',reasonCode:'GITHUB_IDENTITY_POLICY_INVALID'};
  return {status:'MATCHED',binding};
}

export function resolveGithubIdentity(
  input: GithubIdentityResolutionInput
): GithubIdentityResolution {
  const selection=selectGithubIdentityBinding(input);
  if(selection.status!=='MATCHED') return unresolved(input,selection.status,selection.reasonCode);
  const binding=selection.binding;
  const exactRef=binding.connectionSelector.credentialRef;
  const accountMatches=input.connections.filter(connection=>same(connection.owner,binding.connectionSelector.owner)
    &&connection.type===binding.connectionSelector.type);
  // Legacy selection must never silently select an alternative tagged slot.
  if(exactRef===undefined&&accountMatches.some(c=>c.credentialRef!==undefined))
    return unresolved(input,'AMBIGUOUS','GITHUB_IDENTITY_CONNECTION_AMBIGUOUS',binding.bindingId);
  const matches=exactRef===undefined?accountMatches:accountMatches.filter(c=>c.credentialRef===exactRef);
  if (matches.length === 0) {
    return unresolved(input, 'UNVERIFIED', 'GITHUB_IDENTITY_CONNECTION_NOT_FOUND', binding.bindingId);
  }
  if (matches.length > 1) {
    return unresolved(input, 'AMBIGUOUS', 'GITHUB_IDENTITY_CONNECTION_AMBIGUOUS', binding.bindingId);
  }
  const connection = matches[0]!;
  if (binding.context?.owner && connection.configuredStatus !== 'active')
    return unresolved(input,'UNVERIFIED','GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED',binding.bindingId);
  if (!connection.authenticationContextId) {
    return unresolved(
      input,
      'UNVERIFIED',
      'GITHUB_IDENTITY_AUTHENTICATION_CONTEXT_UNAVAILABLE',
      binding.bindingId
    );
  }
  if(exactRef!==undefined&&input.connections.some(c=>c.authenticationContextId===connection.authenticationContextId
    &&c.credentialRef!==exactRef))
    return unresolved(input,'AMBIGUOUS','GITHUB_IDENTITY_CONNECTION_AMBIGUOUS',binding.bindingId);
  const principal = connection.principal;
  // The explicitly selected IAM slot must carry valid UTC evidence. The
  // historical collector records its start time before provider observations;
  // do not impose a new ordering or alter the legacy selector contract here.
  if (exactRef !== undefined && (!isGithubCredentialEvidenceTimestamp(input.observedAt)
    || !isGithubCredentialEvidenceTimestamp(principal.observedAt))) {
    return unresolved(input, 'UNVERIFIED', 'GITHUB_IDENTITY_EVIDENCE_STALE', binding.bindingId, 'UNKNOWN');
  }
  if (principal.freshness !== 'CURRENT') {
    return unresolved(input, 'UNVERIFIED', 'GITHUB_IDENTITY_EVIDENCE_STALE', binding.bindingId, principal.freshness);
  }
  if (principal.status !== 'VERIFIED' || !principal.login || principal.accountType !== 'user') {
    return unresolved(
      input,
      'UNVERIFIED',
      principal.reasonCode ?? 'GITHUB_IDENTITY_API_UNAVAILABLE',
      binding.bindingId,
      principal.freshness
    );
  }
  if (!same(principal.login, binding.expectedAuthenticatedLogin)) {
    return unresolved(input, 'UNVERIFIED', 'GITHUB_IDENTITY_PRINCIPAL_MISMATCH', binding.bindingId, principal.freshness);
  }
  if (!connection.accountVerified) {
    return unresolved(
      input,
      'UNVERIFIED',
      'GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED',
      binding.bindingId,
      principal.freshness
    );
  }
  return {
    status: 'RESOLVED',
    observedAt: input.observedAt,
    bindingId: binding.bindingId,
    oauthPrincipalId: input.oauthPrincipalId,
    repositoryContext: input.repositoryContext,
    authenticatedPrincipal: {
      provider: 'github',
      login: principal.login,
      accountType: 'user',
      ...(principal.githubUserId !== undefined ? { githubUserId: principal.githubUserId } : {})
    },
    selectedAccountContext: {
      owner: connection.owner,
      type: binding.connectionSelector.type,
      source: 'durable_account',
      ...(exactRef!==undefined?{credentialRef:exactRef}:{})
    },
    accessibleAccountContexts: contexts(input.connections, connection.authenticationContextId),
    freshness: 'CURRENT',
    provenance: ['identity_policy', 'durable_accounts', 'github_api:get_user'],
    reasonCodes: [],
    policyDigest: input.policyDigest
  };
}
