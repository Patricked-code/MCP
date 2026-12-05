/**
 * WT-IAM-20261205-01 / IAM-13..14: bounded, read-only projection.
 * The durable account file remains the authority for declared references,
 * its existing observer for account evidence. A slot reference is NOT a
 * provider PAT ID, proof of effective permissions, or a usable secret.
 * No I/O, secret values, new persistence, transport selection or grants.
 */
import type { DurableGithubIdentityObservation } from './identityResolution.js';
import type { DurableGithubRepositoryObservation } from './repositoryResolution.js';

type Purpose = 'account' | 'e2_journal';
type AccountType = 'user' | 'organization';
type State = 'VERIFIED' | 'UNVERIFIED' | 'DECLARED_ONLY';
type Declaration = {
  owner?: unknown; type?: unknown; tokenFile?: unknown; credentialRef?: unknown;
  e2JournalTokenFile?: unknown; e2JournalCredentialRef?: unknown;
};
export type CredentialAccessBinding = {
  owner: string; accountType: AccountType; credentialRef: string; purpose: Purpose;
  status: State; principal: { githubUserId: number; login: string } | null;
  observedAt: string | null;
  effectivePermissions: 'UNVERIFIED';
};
export type GithubCredentialAccessProjection = {
  status: 'OBSERVED' | 'PARTIAL' | 'CONFLICT';
  observedAt: string | null;
  credentials: Array<{ credentialRef: string; purpose: Purpose }>;
  bindings: CredentialAccessBinding[];
  reasons: string[];
  grantsPermission: false;
  writesPerformed: false;
};
const refValid = (v: unknown): v is string =>
  typeof v === 'string' && /^WT-CRED-[A-Z0-9][A-Z0-9-]{0,63}$/.test(v);
const pathValid = (v: unknown): v is string =>
  typeof v === 'string' && /^\/app\/secrets\/[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$/.test(v) && !v.includes('..');
const loginValid = (v: unknown): v is string =>
  typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9-]{0,99}$/.test(v);
const typeValid = (v: unknown): v is AccountType => v === 'user' || v === 'organization';
const dateValid = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(v)
    && Number.isFinite(Date.parse(v));
const key = (owner: string, type: AccountType) => type + ':' + owner.toLowerCase();
const MAX_AGE_MS = 5 * 60 * 1000;

export function projectGithubCredentialAccess(
  accounts: readonly Declaration[],
  observations: readonly DurableGithubIdentityObservation[],
  observedAt: string
): GithubCredentialAccessProjection {
  const at = dateValid(observedAt) ? observedAt : null;
  const empty = { observedAt: at, credentials: [], bindings: [], grantsPermission: false as const, writesPerformed: false as const };
  const conflict = (reason: string): GithubCredentialAccessProjection =>
    ({ ...empty, status: 'CONFLICT', reasons: [reason] });
  if (!at || !Array.isArray(accounts) || !Array.isArray(observations)
      || accounts.length > 100 || observations.length > 100)
    return conflict('INPUT_INVALID_OR_LIMIT');
  const reasons = new Set<string>();
  const slots = new Map<string, { file: string; purpose: Purpose }>();
  const fileRefs = new Map<string, string>();
  const seenAccounts = new Set<string>();
  const evidence = new Map<string, DurableGithubIdentityObservation>();
  for (const o of observations) {
    if (!o || !loginValid(o.owner) || !typeValid(o.type)) {
      reasons.add('OBSERVATION_UNVERIFIED'); continue;
    }
    const k = key(o.owner, o.type);
    if (evidence.has(k)) return conflict('ACCOUNT_EVIDENCE_CONFLICT');
    evidence.set(k, o);
  }
  const bindings: CredentialAccessBinding[] = [];
  const principalByRef = new Map<string, number>();
  const contextByRef = new Map<string, string>();
  const refByContext = new Map<string, string>();
  for (const a of accounts) {
    if (!a || !loginValid(a.owner) || !typeValid(a.type)) return conflict('ACCOUNT_DECLARATION_INVALID');
    const k = key(a.owner, a.type);
    if (seenAccounts.has(k)) return conflict('ACCOUNT_DECLARATION_CONFLICT');
    seenAccounts.add(k);
    const declared: Array<{ref: unknown; file: unknown; purpose: Purpose}> = [
      {ref:a.credentialRef, file:a.tokenFile, purpose:'account'}
    ];
    if (a.e2JournalTokenFile !== undefined || a.e2JournalCredentialRef !== undefined)
      declared.push({ref:a.e2JournalCredentialRef,file:a.e2JournalTokenFile,purpose:'e2_journal'});
    for (const s of declared) {
      // Unannotated legacy slots remain compatible but cannot become evidence.
      if (s.ref === undefined) { reasons.add('REFERENCE_NOT_DECLARED'); continue; }
      if (!refValid(s.ref) || !pathValid(s.file)) return conflict('REFERENCE_DECLARATION_INVALID');
      const existing = slots.get(s.ref);
      if (existing && (existing.file !== s.file || existing.purpose !== s.purpose))
        return conflict('REFERENCE_CONFLICT');
      if (fileRefs.has(s.file) && fileRefs.get(s.file) !== s.ref) return conflict('SLOT_ALIAS_CONFLICT');
      slots.set(s.ref,{file:s.file,purpose:s.purpose});
      fileRefs.set(s.file,s.ref);
      let status: State = s.purpose === 'e2_journal' ? 'DECLARED_ONLY' : 'UNVERIFIED';
      let principal: CredentialAccessBinding['principal'] = null;
      let proofAt: string | null = null;
      const o = evidence.get(k);
      const p = o?.principal;
      // The shared observer cannot attest a different, dedicated credential.
      if (s.purpose === 'account' && o?.accountVerified === true
          && typeof o.authenticationContextId === 'string' && o.authenticationContextId.length > 0
          && p?.status === 'VERIFIED' && p.freshness === 'CURRENT' && p.accountType === 'user'
          && loginValid(p.login) && typeof p.githubUserId === 'number'
          && Number.isSafeInteger(p.githubUserId) && p.githubUserId > 0
          && dateValid(p.observedAt) && Date.parse(p.observedAt) <= Date.parse(at)
          && Date.parse(at) - Date.parse(p.observedAt) <= MAX_AGE_MS
          && (a.type !== 'user' || a.owner.toLowerCase() === p.login.toLowerCase())) {
        const context = o.authenticationContextId;
        if ((contextByRef.has(s.ref) && contextByRef.get(s.ref) !== context)
            || (refByContext.has(context) && refByContext.get(context) !== s.ref))
          return conflict('AUTHENTICATION_CONTEXT_CONFLICT');
        contextByRef.set(s.ref,context);
        refByContext.set(context,s.ref);
        const previous = principalByRef.get(s.ref);
        if (previous !== undefined && previous !== p.githubUserId) return conflict('PRINCIPAL_CONFLICT');
        principalByRef.set(s.ref,p.githubUserId);
        status = 'VERIFIED';
        principal = {githubUserId:p.githubUserId,login:p.login};
        proofAt = p.observedAt;
      }
      if (status !== 'VERIFIED') reasons.add(status === 'DECLARED_ONLY' ? 'DEDICATED_EVIDENCE_REQUIRED' : 'ACCOUNT_EVIDENCE_UNVERIFIED');
      bindings.push({owner:a.owner,accountType:a.type,credentialRef:s.ref,purpose:s.purpose,status,
        principal,observedAt:proofAt,effectivePermissions:'UNVERIFIED'});
    }
  }
  for (const k of evidence.keys()) if (!seenAccounts.has(k)) return conflict('UNBOUND_ACCOUNT_EVIDENCE');
  if (accounts.length === 0) reasons.add('NO_DECLARED_ACCOUNTS');
  return {
    status: reasons.size ? 'PARTIAL' : 'OBSERVED', observedAt: at,
    credentials: [...slots].map(([credentialRef,s])=>({credentialRef,purpose:s.purpose}))
      .sort((a,b)=>a.credentialRef.localeCompare(b.credentialRef)),
    bindings: bindings.sort((a,b)=>key(a.owner,a.accountType).localeCompare(key(b.owner,b.accountType))
      || a.purpose.localeCompare(b.purpose)),
    reasons: [...reasons].sort(), grantsPermission:false, writesPerformed:false
  };
}


/** IAM-06: explicit, bounded resource observations. Never a permission grant.
 * Stable GitHub numeric IDs supplement (do not replace) GitRegistry mappings.
 * Only an internal producer may associate observations with an authenticated
 * slot; untrusted callers must not supply evidence to an authorization gate.
 */
export type CredentialRepositoryTarget = {
  credentialRef: string; accountOwner: string; accountType: AccountType;
  repositoryFullName: string;
};
export type CredentialRepositoryEvidence = {
  target: CredentialRepositoryTarget;
  principalGithubUserId: number | null;
  observation: DurableGithubRepositoryObservation | null;
};
export type GithubCredentialResourceInventory = {
  status: 'OBSERVED' | 'PARTIAL' | 'CONFLICT';
  observedAt: string | null;
  coverage: 'EXPLICIT_TARGETS_ONLY';
  resources: Array<{ githubRepositoryId: number; fullName: string }>;
  observations: Array<{
    credentialRef: string; accountOwner: string; accountType: AccountType;
    requestedFullName: string; githubRepositoryId: number | null;
    status: 'VISIBLE' | 'DENIED' | 'UNVERIFIED'; observedAt: string | null;
    effectivePermissions: 'UNVERIFIED';
  }>;
  reasons: string[];
  grantsPermission: false;
  writesPerformed: false;
};
export const MAX_CREDENTIAL_REPOSITORY_TARGETS = 100;
const repoNameValid = (v: unknown): v is string =>
  typeof v === 'string' && /^[A-Za-z0-9_.-]{1,100}$/.test(v) && v !== '.' && v !== '..';
const repoFullNameValid = (v: unknown): v is string => {
  if (typeof v !== 'string') return false;
  const [owner, name, ...rest] = v.split('/');
  return rest.length === 0 && loginValid(owner) && repoNameValid(name);
};
const positiveId = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
const freshAt = (v: unknown, at: string): v is string =>
  dateValid(v) && Date.parse(v) <= Date.parse(at) && Date.parse(at) - Date.parse(v) <= MAX_AGE_MS;
const targetKey = (t: CredentialRepositoryTarget) =>
  [t.credentialRef,key(t.accountOwner,t.accountType),t.repositoryFullName.toLowerCase()].join('|');

function targetBinding(access: GithubCredentialAccessProjection, t: CredentialRepositoryTarget) {
  return access.bindings.find(b => b.purpose === 'account' && b.credentialRef === t.credentialRef
    && b.accountType === t.accountType && b.owner.toLowerCase() === t.accountOwner.toLowerCase());
}

export function projectGithubCredentialResources(
  access: GithubCredentialAccessProjection,
  evidence: readonly CredentialRepositoryEvidence[],
  observedAt: string
): GithubCredentialResourceInventory {
  const at = dateValid(observedAt) ? observedAt : null;
  const empty = { observedAt: at, coverage: 'EXPLICIT_TARGETS_ONLY' as const,
    resources: [], observations: [], grantsPermission: false as const, writesPerformed: false as const };
  const conflict = (reason: string): GithubCredentialResourceInventory =>
    ({ ...empty, status:'CONFLICT', reasons:[reason] });
  if (!at || !Array.isArray(evidence) || evidence.length > MAX_CREDENTIAL_REPOSITORY_TARGETS)
    return conflict('RESOURCE_INPUT_INVALID_OR_LIMIT');
  if (access.status === 'CONFLICT') return conflict('CREDENTIAL_PROJECTION_CONFLICT');
  const seen = new Set<string>();
  const byId = new Map<number,string>();
  const byName = new Map<string,number>();
  const reasons = new Set<string>();
  const observations: GithubCredentialResourceInventory['observations'] = [];
  for (const e of evidence) {
    const t = e?.target;
    if (!t || !refValid(t.credentialRef) || !loginValid(t.accountOwner)
        || !typeValid(t.accountType) || !repoFullNameValid(t.repositoryFullName))
      return conflict('RESOURCE_TARGET_INVALID');
    const k = targetKey(t);
    if (seen.has(k)) return conflict('RESOURCE_TARGET_DUPLICATE');
    seen.add(k);
    const binding = targetBinding(access,t);
    if (!binding) return conflict('RESOURCE_TARGET_NOT_BOUND');
    const o = e.observation;
    const targetName = t.repositoryFullName.toLowerCase();
    const row: GithubCredentialResourceInventory['observations'][number] = {
      credentialRef:t.credentialRef, accountOwner:binding.owner, accountType:t.accountType,
      requestedFullName:targetName, githubRepositoryId:null, status:'UNVERIFIED',
      observedAt:null, effectivePermissions:'UNVERIFIED'
    };
    if (e.principalGithubUserId !== null && (!positiveId(e.principalGithubUserId)
        || e.principalGithubUserId !== binding.principal?.githubUserId))
      return conflict('RESOURCE_PRINCIPAL_MISMATCH');
    if (binding.status !== 'VERIFIED' || !binding.principal || e.principalGithubUserId === null
        || !freshAt(access.observedAt,at) || !freshAt(binding.observedAt,at) || !o) {
      reasons.add('RESOURCE_EVIDENCE_UNVERIFIED');
    } else if (!freshAt(o.observedAt,at) || Date.parse(o.observedAt) < Date.parse(binding.observedAt!)) {
      reasons.add('RESOURCE_EVIDENCE_STALE_OR_UNORDERED');
    } else if (!repoFullNameValid(o.requestedFullName) || o.requestedFullName.toLowerCase() !== targetName) {
      return conflict('RESOURCE_REQUEST_MISMATCH');
    } else if (o.status === 'PERMISSION_DENIED' || o.status === 'AUTH_INVALID') {
      row.status='DENIED'; row.observedAt=o.observedAt; reasons.add('RESOURCE_ACCESS_DENIED');
    } else if (o.status !== 'VERIFIED' || o.freshness !== 'CURRENT' || !o.repository) {
      reasons.add('RESOURCE_EVIDENCE_UNVERIFIED');
    } else {
      const r = o.repository;
      if (!positiveId(r.githubRepositoryId) || !loginValid(r.owner) || !repoNameValid(r.name)
          || !typeValid(r.ownerType) || !repoFullNameValid(r.fullName)
          || r.fullName.toLowerCase() !== targetName
          || r.fullName.toLowerCase() !== (r.owner+'/'+r.name).toLowerCase()
          || (r.owner.toLowerCase() === t.accountOwner.toLowerCase() && r.ownerType !== t.accountType))
        return conflict('RESOURCE_PROVIDER_IDENTITY_MISMATCH');
      const id = r.githubRepositoryId;
      if ((byId.has(id) && byId.get(id)!==targetName)
          || (byName.has(targetName) && byName.get(targetName)!==id))
        return conflict('RESOURCE_ID_NAME_CONFLICT');
      byId.set(id,targetName); byName.set(targetName,id);
      row.githubRepositoryId=id; row.status='VISIBLE'; row.observedAt=o.observedAt;
    }
    observations.push(row);
  }
  if (!evidence.length) reasons.add('NO_RESOURCE_TARGETS');
  return {
    ...empty, status:reasons.size ? 'PARTIAL' : 'OBSERVED',
    resources:[...byId].map(([githubRepositoryId,fullName])=>({githubRepositoryId,fullName}))
      .sort((a,b)=>a.githubRepositoryId-b.githubRepositoryId),
    observations:observations.sort((a,b)=>targetKey({credentialRef:a.credentialRef,accountOwner:a.accountOwner,
      accountType:a.accountType,repositoryFullName:a.requestedFullName}).localeCompare(targetKey({
      credentialRef:b.credentialRef,accountOwner:b.accountOwner,accountType:b.accountType,
      repositoryFullName:b.requestedFullName}))),
    reasons:[...reasons].sort()
  };
}
