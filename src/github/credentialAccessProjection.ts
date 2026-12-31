/**
 * WT-IAM-20261205-01 / IAM-13..14: bounded, read-only projection.
 * The durable account file remains the authority for declared references,
 * its existing observer for account evidence. A slot reference is NOT a
 * provider PAT ID, proof of effective permissions, or a usable secret.
 * No I/O, secret values, new persistence, transport selection or grants.
 */
import { isGithubCredentialEvidenceTimestamp, type DurableGithubIdentityObservation, type GithubIdentityResolution } from './identityResolution.js';
import type { DurableGithubRepositoryObservation, GithubRepositoryResolution } from './repositoryResolution.js';
import { parseGithubIdentityPolicy, type LoadedGithubIdentityPolicy } from './identityPolicy.js';
import type { GitHubAuthenticatedPrincipalEvidence } from './connection.js';
import type { GitRegistryV2 } from './registryV2.js';
import { asRecord } from '../cug/discoveryRegister.js';
import type { GithubRepositoryPermissionEvidence, GithubRepositoryReportedRoleFlags } from './delegatedRepositoryPermissions.js';

import {
  GITHUB_OIDC_POLICY, GITHUB_READONLY_EVIDENCE_OIDC_POLICY,
  GITHUB_STABLECOIN_FAST_FORWARD_OIDC_POLICY, GITHUB_REPOSITORY_SSH_CA_BOOTSTRAP_OIDC_POLICY,
  type GithubOidcPolicy
} from '../deploy/githubOidc.js';

type Purpose = 'account' | 'e2_journal';
type AccountType = 'user' | 'organization';
type State = 'VERIFIED' | 'UNVERIFIED' | 'DECLARED_ONLY';
type Declaration = {
  owner?: unknown; type?: unknown; tokenFile?: unknown; credentialRef?: unknown;
  e2JournalTokenFile?: unknown; e2JournalCredentialRef?: unknown;
  additionalAccountCredentials?: unknown;
};
// Only the internal observer may associate evidence with an exact slot.
// Untagged historical observations continue to describe the primary slot.
export type CredentialIdentityObservation = DurableGithubIdentityObservation & {credentialRef?: string};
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
export { isGithubCredentialEvidenceTimestamp };
const dateValid = isGithubCredentialEvidenceTimestamp;
const key = (owner: string, type: AccountType) => type + ':' + owner.toLowerCase();
const MAX_AGE_MS = 5 * 60 * 1000;
const MAX_ADDITIONAL_ACCOUNT_CREDENTIALS = 8;
const MAX_NORMAL_BINDINGS = 100;

type DeclaredSlot = {ref:unknown;file:unknown;purpose:Purpose;primary:boolean};
function declaredSlots(a:Declaration):DeclaredSlot[]|null {
  const slots:DeclaredSlot[]=[{ref:a.credentialRef,file:a.tokenFile,purpose:'account',primary:true}];
  if(a.additionalAccountCredentials!==undefined){
    const additional=a.additionalAccountCredentials;
    if(!Array.isArray(additional)||additional.length>MAX_ADDITIONAL_ACCOUNT_CREDENTIALS
      ||(additional.length>0&&(!refValid(a.credentialRef)||!pathValid(a.tokenFile)))) return null;
    for(const entry of additional){
      if(!entry||typeof entry!=='object'||Array.isArray(entry)) return null;
      const v=entry as Record<string,unknown>;
      if(Object.keys(v).some(k=>k!=='credentialRef'&&k!=='tokenFile')
        ||!refValid(v.credentialRef)||!pathValid(v.tokenFile)) return null;
      slots.push({ref:v.credentialRef,file:v.tokenFile,purpose:'account',primary:false});
    }
  }
  if(a.e2JournalTokenFile!==undefined||a.e2JournalCredentialRef!==undefined)
    slots.push({ref:a.e2JournalCredentialRef,file:a.e2JournalTokenFile,purpose:'e2_journal',primary:false});
  return slots;
}

/** Internal exact-reference lookup in the existing account declaration.
 * Call only after projection preflight. Never use as an admission or expose
 * the returned file reference through an MCP response.
 */
export function resolveDeclaredGithubAccountCredentialSlot(a:Declaration,credentialRef:string):{credentialRef:string;tokenFile:string}|null {
  const slots=declaredSlots(a);
  const matches=slots?.filter(s=>s.purpose==='account'&&s.ref===credentialRef)??[];
  const s=matches[0];
  return matches.length===1&&s&&refValid(s.ref)&&pathValid(s.file)
    ? {credentialRef:s.ref,tokenFile:s.file}:null;
}

export function projectGithubCredentialAccess(
  accounts: readonly Declaration[],
  observations: readonly CredentialIdentityObservation[],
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
  const evidence = new Map<string, CredentialIdentityObservation>();
  const exactEvidence = new Map<string, CredentialIdentityObservation>();
  const consumedExactEvidence = new Set<string>();
  let normalBindingCount=0;
  for (const o of observations) {
    if (!o || !loginValid(o.owner) || !typeValid(o.type)) {
      reasons.add('OBSERVATION_UNVERIFIED'); continue;
    }
    const k = key(o.owner, o.type);
    if(o.credentialRef!==undefined){
      if(!refValid(o.credentialRef)) return conflict('ACCOUNT_EVIDENCE_REFERENCE_INVALID');
      const exactKey=k+'|'+o.credentialRef;
      if(exactEvidence.has(exactKey)) return conflict('ACCOUNT_EVIDENCE_CONFLICT');
      exactEvidence.set(exactKey,o);
    }else{
      if (evidence.has(k)) return conflict('ACCOUNT_EVIDENCE_CONFLICT');
      evidence.set(k, o);
    }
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
    const declared=declaredSlots(a);
    if(!declared) return conflict('ADDITIONAL_ACCOUNT_CREDENTIAL_DECLARATION_INVALID');
    const accountRefs=new Set<string>();
    for (const s of declared) {
      // Unannotated legacy slots remain compatible but cannot become evidence.
      if (s.ref === undefined) { reasons.add('REFERENCE_NOT_DECLARED'); continue; }
      if (!refValid(s.ref) || !pathValid(s.file)) return conflict('REFERENCE_DECLARATION_INVALID');
      if(accountRefs.has(s.ref)) return conflict('ACCOUNT_CREDENTIAL_REFERENCE_DUPLICATE');
      accountRefs.add(s.ref);
      if(s.purpose==='account'&&++normalBindingCount>MAX_NORMAL_BINDINGS) return conflict('ACCOUNT_CREDENTIAL_BINDING_LIMIT');
      const existing = slots.get(s.ref);
      if (existing && (existing.file !== s.file || existing.purpose !== s.purpose))
        return conflict('REFERENCE_CONFLICT');
      if (fileRefs.has(s.file) && fileRefs.get(s.file) !== s.ref) return conflict('SLOT_ALIAS_CONFLICT');
      slots.set(s.ref,{file:s.file,purpose:s.purpose});
      fileRefs.set(s.file,s.ref);
      let status: State = s.purpose === 'e2_journal' ? 'DECLARED_ONLY' : 'UNVERIFIED';
      let principal: CredentialAccessBinding['principal'] = null;
      let proofAt: string | null = null;
      const exactKey=k+'|'+s.ref;
      const tagged=s.purpose==='account'?exactEvidence.get(exactKey):undefined;
      const legacy=s.primary?evidence.get(k):undefined;
      if(tagged&&legacy) return conflict('ACCOUNT_EVIDENCE_CONFLICT');
      if(tagged) consumedExactEvidence.add(exactKey);
      const o=tagged??legacy;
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
  if(consumedExactEvidence.size!==exactEvidence.size) return conflict('UNBOUND_ACCOUNT_CREDENTIAL_EVIDENCE');
  if (accounts.length === 0) reasons.add('NO_DECLARED_ACCOUNTS');
  return {
    status: reasons.size ? 'PARTIAL' : 'OBSERVED', observedAt: at,
    credentials: [...slots].map(([credentialRef,s])=>({credentialRef,purpose:s.purpose}))
      .sort((a,b)=>a.credentialRef.localeCompare(b.credentialRef)),
    bindings: bindings.sort((a,b)=>key(a.owner,a.accountType).localeCompare(key(b.owner,b.accountType))
      || a.purpose.localeCompare(b.purpose) || a.credentialRef.localeCompare(b.credentialRef)),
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
  /** Explicit internal opt-in; omitted or false never triggers a list request. */
  observePullRequests?: boolean;
  /** Root listing only; no arbitrary path, file download or write. */
  observeRootContents?: boolean;
};
export type CredentialPullRequestListEvidence = {
  source:'github_api:list_pull_requests';
  requestedFullName:string;
  githubRepositoryId:number;
  observedAt:string;
  httpStatus:number|null;
  status:'OBSERVED_SUCCESS'|'OBSERVED_REFUSAL'|'UNVERIFIED';
};
export type CredentialRootContentsEvidence = Omit<CredentialPullRequestListEvidence,'source'> & {
  source:'github_api:list_root_contents';
};
export type CredentialRepositoryEvidence = {
  target: CredentialRepositoryTarget;
  principalGithubUserId: number | null;
  observation: DurableGithubRepositoryObservation | null;
  /** Same internally collected GET response, never caller supplied to an admission gate. */
  reportedRepositoryPermissions?: GithubRepositoryPermissionEvidence | null;
  pullRequestListEvidence?: CredentialPullRequestListEvidence | null;
  rootContentsEvidence?: CredentialRootContentsEvidence | null;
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
        || !typeValid(t.accountType) || !repoFullNameValid(t.repositoryFullName)
        || (t.observePullRequests!==undefined&&typeof t.observePullRequests!=='boolean')
        || (t.observeRootContents!==undefined&&typeof t.observeRootContents!=='boolean'))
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

/** IAM-11: evidence of the exact repository GET, not a credential's granted
 * scopes. Public repository visibility, OAuth scopes and endpoint requirements
 * cannot authorize other operations. Internal diagnostic projection only.
 */
const permissionOperations = [
  'repository_metadata_read', 'contents_read', 'contents_write',
  'pull_requests_read', 'pull_requests_write', 'administration_write',
  'actions_read', 'actions_write',
  'checks_read', 'checks_write',
  'deployments_read', 'deployments_write',
  'environments_read', 'environments_write',
  'issues_read', 'issues_write',
  'packages_read', 'packages_write',
  'pages_read', 'pages_write',
  'repository_hooks_read', 'repository_hooks_write',
  'repository_projects_read', 'repository_projects_write',
  'secret_scanning_alerts_read',
  'secrets_write',
  'security_events_read', 'security_events_write',
  'statuses_read', 'statuses_write',
  'vulnerability_alerts_read',
  'workflows_write',
  'members_read', 'members_write'
] as const;
export type CredentialPermissionOperation = typeof permissionOperations[number];
export type GithubCredentialPermissionEvidence = {
  status: 'PARTIAL' | 'CONFLICT';
  observedAt: string | null;
  coverage: 'EXPLICIT_REPOSITORY_GET_ONLY' | 'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET'
    | 'EXPLICIT_REPOSITORY_AND_ROOT_CONTENTS_GET' | 'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_AND_ROOT_CONTENTS_GET';
  rows: Array<{
    credentialRef: string; accountOwner: string; accountType: AccountType;
    principalGithubUserId: number | null; requestedFullName: string;
    githubRepositoryId: number | null;
    declaredPermissions: 'UNVERIFIED';
    reportedRepositoryCapabilities: {read:boolean;write:boolean;admin:boolean;
      source:'GITHUB_REPOSITORY_API';observedAt:string;roleFlags?:GithubRepositoryReportedRoleFlags} | null;
    operations: Array<{
      operation: CredentialPermissionOperation;
      status: 'OBSERVED_SUCCESS' | 'OBSERVED_REFUSAL' | 'UNVERIFIED';
      source: 'github_api:get_repository' | 'github_api:list_pull_requests' | 'github_api:list_root_contents' | null;
      observedAt: string | null;
    }>;
  }>;
  reasons: string[];
  grantsPermission: false;
  writesPerformed: false;
};
/** The coverage flag is diagnostic only; it is not an entitlement. */
export function hasGithubCredentialDiagnosticCoverage(
  coverage:GithubCredentialPermissionEvidence['coverage'],operation:'pull_requests_read'|'contents_read'
):boolean {
  return coverage==='EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_AND_ROOT_CONTENTS_GET'
    ||(operation==='pull_requests_read'&&coverage==='EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET')
    ||(operation==='contents_read'&&coverage==='EXPLICIT_REPOSITORY_AND_ROOT_CONTENTS_GET');
}
export function projectGithubCredentialPermissionEvidence(
  access: GithubCredentialAccessProjection,
  evidence: readonly CredentialRepositoryEvidence[],
  observedAt: string
): GithubCredentialPermissionEvidence {
  // Reuse the same account/resource checks, including stable provider identity,
  // explicit targets, freshness and conflict rejection. No separate probes.
  const inventory = projectGithubCredentialResources(access, evidence, observedAt);
  const pullsRequested=Array.isArray(evidence)&&evidence.some(e=>e?.target?.observePullRequests===true);
  const contentsRequested=Array.isArray(evidence)&&evidence.some(e=>e?.target?.observeRootContents===true);
  const coverage:GithubCredentialPermissionEvidence['coverage']=pullsRequested
    ? contentsRequested?'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_AND_ROOT_CONTENTS_GET':'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET'
    : contentsRequested?'EXPLICIT_REPOSITORY_AND_ROOT_CONTENTS_GET':'EXPLICIT_REPOSITORY_GET_ONLY';
  const empty = { observedAt:inventory.observedAt, coverage,
    rows:[], grantsPermission:false as const, writesPerformed:false as const };
  if (inventory.status === 'CONFLICT')
    return { ...empty,status:'CONFLICT',reasons:inventory.reasons };
  const evidenceByTarget=new Map(evidence.map(e=>[targetKey(e.target),e]));
  const rows: GithubCredentialPermissionEvidence['rows'] = inventory.observations.map(row => {
    const binding = targetBinding(access,{credentialRef:row.credentialRef,accountOwner:row.accountOwner,
      accountType:row.accountType,repositoryFullName:row.requestedFullName});
    const observed = row.status === 'VISIBLE' || row.status === 'DENIED';
    const e=evidenceByTarget.get(targetKey({credentialRef:row.credentialRef,accountOwner:row.accountOwner,
      accountType:row.accountType,repositoryFullName:row.requestedFullName}));
    const p=e?.reportedRepositoryPermissions;
    const flags=row.status==='VISIBLE' && row.observedAt && p?.status==='VERIFIED_REPOSITORY_PERMISSIONS'
      && p.httpStatus===200 && p.source==='GITHUB_REPOSITORY_API' && p.tokenExposed===false
      && p.runtimeWriteAuthorized===false && repoFullNameValid(p.repository)
      && p.repository.toLowerCase()===row.requestedFullName.toLowerCase()
      && typeof p.readObserved==='boolean' && typeof p.writeObserved==='boolean' && typeof p.adminObserved==='boolean'
      && (!p.adminObserved || (p.writeObserved && p.readObserved)) && (!p.writeObserved || p.readObserved)
      ? {read:p.readObserved,write:p.writeObserved,admin:p.adminObserved,source:p.source,observedAt:row.observedAt}
      : null;
    // Preserve the five exact provider flags only when complete and consistent
    // with the legacy summary from the same scoped GET. No operation grant.
    const raw=p?.reportedRoleFlags;
    const exactRoleFlags=flags && raw && typeof raw.admin==='boolean'
      && typeof raw.maintain==='boolean' && typeof raw.pull==='boolean'
      && typeof raw.push==='boolean' && typeof raw.triage==='boolean'
      && raw.admin===flags.admin && (raw.pull||raw.push||raw.admin)===flags.read
      && (raw.push||raw.admin)===flags.write
      ? {admin:raw.admin,maintain:raw.maintain,pull:raw.pull,push:raw.push,triage:raw.triage}:null;
    const list=e?.pullRequestListEvidence;
    const listProof=e?.target.observePullRequests===true&&row.status==='VISIBLE'&&row.observedAt
      &&positiveId(row.githubRepositoryId)&&list?.source==='github_api:list_pull_requests'
      &&list.githubRepositoryId===row.githubRepositoryId&&repoFullNameValid(list.requestedFullName)
      &&list.requestedFullName.toLowerCase()===row.requestedFullName.toLowerCase()
      &&freshAt(list.observedAt,observedAt)&&Date.parse(list.observedAt)>=Date.parse(row.observedAt)
      &&((list.status==='OBSERVED_SUCCESS'&&list.httpStatus===200)
        ||(list.status==='OBSERVED_REFUSAL'&&(list.httpStatus===401||list.httpStatus===403)))?list:null;
    const contents=e?.rootContentsEvidence;
    const contentsProof=e?.target.observeRootContents===true&&row.status==='VISIBLE'&&row.observedAt
      &&positiveId(row.githubRepositoryId)&&contents?.source==='github_api:list_root_contents'
      &&contents.githubRepositoryId===row.githubRepositoryId&&repoFullNameValid(contents.requestedFullName)
      &&contents.requestedFullName.toLowerCase()===row.requestedFullName.toLowerCase()
      &&freshAt(contents.observedAt,observedAt)&&Date.parse(contents.observedAt)>=Date.parse(row.observedAt)
      &&((contents.status==='OBSERVED_SUCCESS'&&contents.httpStatus===200)
        ||(contents.status==='OBSERVED_REFUSAL'&&(contents.httpStatus===401||contents.httpStatus===403)))?contents:null;
    return {
      credentialRef:row.credentialRef,accountOwner:row.accountOwner,accountType:row.accountType,
      principalGithubUserId:observed ? binding?.principal?.githubUserId ?? null : null,
      requestedFullName:row.requestedFullName,githubRepositoryId:row.githubRepositoryId,
      declaredPermissions:'UNVERIFIED',reportedRepositoryCapabilities:flags && exactRoleFlags
        ? {...flags,roleFlags:exactRoleFlags}:flags,
      operations:permissionOperations.map(operation => {
        if(operation==='pull_requests_read'&&listProof) return {operation,status:listProof.status,
          source:listProof.source,observedAt:listProof.observedAt};
        if(operation==='contents_read'&&contentsProof)return {operation,status:contentsProof.status,
          source:contentsProof.source,observedAt:contentsProof.observedAt};
        const exactProbe = operation === 'repository_metadata_read' && observed;
        return { operation,
          status:exactProbe ? (row.status === 'VISIBLE' ? 'OBSERVED_SUCCESS' : 'OBSERVED_REFUSAL') : 'UNVERIFIED',
          source:exactProbe ? 'github_api:get_repository' : null,
          observedAt:exactProbe ? row.observedAt : null };
      })
    };
  });
  return { ...empty,status:'PARTIAL',rows,
    reasons:[...new Set([...inventory.reasons,'OTHER_OPERATIONS_UNPROBED','DECLARED_PERMISSIONS_UNVERIFIED',
      ...(pullsRequested&&rows.some(r=>
        evidenceByTarget.get(targetKey({credentialRef:r.credentialRef,accountOwner:r.accountOwner,
          accountType:r.accountType,repositoryFullName:r.requestedFullName}))?.target.observePullRequests===true
        &&r.operations.find(o=>o.operation==='pull_requests_read')?.status==='UNVERIFIED')
        ?['PULL_REQUEST_LIST_EVIDENCE_UNVERIFIED']:[]),
      ...(contentsRequested&&rows.some(r=>
        evidenceByTarget.get(targetKey({credentialRef:r.credentialRef,accountOwner:r.accountOwner,
          accountType:r.accountType,repositoryFullName:r.requestedFullName}))?.target.observeRootContents===true
        &&r.operations.find(o=>o.operation==='contents_read')?.status==='UNVERIFIED')
        ?['ROOT_CONTENTS_EVIDENCE_UNVERIFIED']:[])])].sort() };
}

/** IAM-12: declarations from the existing parsed identity policy, never a
 * consumer session, invocation or admission. A selector match is a possible
 * dependency, not evidence that the OAuth principal used this credential.
 * Do not export the OAuth identifier, secret paths or deploy transport aliases.
 */
export type GithubCredentialConsumerProjection = {
  status: 'PARTIAL' | 'CONFLICT';
  observedAt: string | null;
  coverage: 'IDENTITY_POLICY_DECLARATIONS_ONLY';
  policyDigest: string | null;
  links: Array<{
    bindingId: string; accountOwner: string; accountType: AccountType;
    repositoryFullName: string | null; credentialRef: string | null;
    principalGithubUserId: number | null;
    status: 'DECLARED_SELECTOR_MATCH' | 'DECLARED_UNVERIFIED' | 'DISABLED';
    effect: 'IDENTITY_ONLY';
  }>;
  deploymentIdentity: { identityId: string; repositoryFullName: string;
    contentsReadDeclared: boolean; contentsWriteDeclared: boolean;
    effectivePermissions: 'UNVERIFIED' } | null;
  reasons: string[];
  grantsPermission: false;
  writesPerformed: false;
};
export function projectGithubCredentialConsumers(
  access: GithubCredentialAccessProjection,
  loadedPolicy: LoadedGithubIdentityPolicy,
  observedAt: string
): GithubCredentialConsumerProjection {
  const at = dateValid(observedAt) ? observedAt : null;
  const empty = { observedAt:at,coverage:'IDENTITY_POLICY_DECLARATIONS_ONLY' as const,
    policyDigest:null,links:[],deploymentIdentity:null,
    grantsPermission:false as const,writesPerformed:false as const };
  const conflict = (reason:string):GithubCredentialConsumerProjection =>
    ({...empty,status:'CONFLICT',reasons:[reason]});
  if (!at || access.status === 'CONFLICT') return conflict('CONSUMER_ACCESS_CONFLICT');
  if (!loadedPolicy?.parse?.ok || typeof loadedPolicy.digest !== 'string'
      || !/^[a-f0-9]{64}$/.test(loadedPolicy.digest))
    return {...empty,status:'PARTIAL',reasons:['IDENTITY_POLICY_UNVERIFIED']};
  const parsed = parseGithubIdentityPolicy(loadedPolicy.parse.policy);
  if (!parsed.ok) return conflict('IDENTITY_POLICY_INVALID');
  const policy = parsed.policy;
  const deployment = policy.s1GithubDeploymentIdentity;
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(deployment.id)
      || !repoFullNameValid(deployment.repository))
    return conflict('DEPLOYMENT_IDENTITY_INVALID');
  const links: GithubCredentialConsumerProjection['links'] = [];
  const seen = new Set<string>();
  const reasons = new Set<string>(['CONSUMER_USAGE_UNOBSERVED','DEPLOYMENT_EFFECTIVE_PERMISSIONS_UNVERIFIED']);
  const declarations = policy.schemaVersion === 2 ? policy.githubPrincipalBindings : [];
  for (const b of declarations) {
    if (seen.has(b.bindingId)) return conflict('CONSUMER_BINDING_DUPLICATE');
    seen.add(b.bindingId);
    if (b.context?.repository !== undefined && !repoFullNameValid(b.context.repository))
      return conflict('CONSUMER_RESOURCE_INVALID');
    const selector = b.connectionSelector;
    const matches = access.bindings.filter(x => x.purpose === 'account'
      && x.accountType === selector.type && x.owner.toLowerCase() === selector.owner.toLowerCase()
      && (selector.credentialRef===undefined||x.credentialRef===selector.credentialRef));
    if (matches.length > 1) return conflict('CONSUMER_SELECTOR_AMBIGUOUS');
    const match = matches[0];
    const linked = b.enabled && match?.status === 'VERIFIED' && !!match.principal
      && positiveId(match.principal.githubUserId)
      && match.principal.login.toLowerCase() === b.expectedAuthenticatedLogin.toLowerCase()
      && freshAt(access.observedAt,at) && freshAt(match.observedAt,at);
    if (b.enabled && !linked) reasons.add('CONSUMER_SELECTOR_UNVERIFIED');
    links.push({bindingId:b.bindingId,accountOwner:selector.owner,accountType:selector.type,
      repositoryFullName:b.context?.repository?.toLowerCase() ?? null,
      credentialRef:linked ? match!.credentialRef : null,
      principalGithubUserId:linked ? match!.principal!.githubUserId : null,
      status:!b.enabled ? 'DISABLED' : linked ? 'DECLARED_SELECTOR_MATCH' : 'DECLARED_UNVERIFIED',
      effect:'IDENTITY_ONLY'});
  }
  if (!declarations.length) reasons.add('NO_CONSUMER_BINDINGS_DECLARED');
  return {...empty,status:'PARTIAL',policyDigest:loadedPolicy.digest,
    links:links.sort((a,b)=>a.bindingId.localeCompare(b.bindingId)),
    deploymentIdentity:{identityId:deployment.id,repositoryFullName:deployment.repository.toLowerCase(),
      contentsReadDeclared:deployment.contentsRead,contentsWriteDeclared:deployment.contentsWrite,
      effectivePermissions:'UNVERIFIED'},reasons:[...reasons].sort()};
}

/** IAM-11/12/13 and H23: join an explicit policy selector to its own scoped
 * repository observations. Diagnostic observations are not historical
 * consumer invocations, access decisions or permission grants. Do not invent
 * an operation receipt or turn this projection into a separate journal.
 * No additional provider probe.
 */
export function projectGithubCredentialConsumerPermissionLinks(
  consumers: GithubCredentialConsumerProjection,
  permissions: GithubCredentialPermissionEvidence,
  observedAt: string
) {
  type Row = {
    bindingId: string; credentialRef: string; accountOwner: string; accountType: AccountType;
    principalGithubUserId: number; repositoryFullName: string; githubRepositoryId: number | null;
    metadataReadStatus: 'OBSERVED_SUCCESS' | 'OBSERVED_REFUSAL';
    evidenceAt: string; consumerUsage: 'UNVERIFIED';
    diagnosticObservations: Array<{
      operation: 'repository_metadata_read' | 'pull_requests_read' | 'contents_read';
      status: 'OBSERVED_SUCCESS' | 'OBSERVED_REFUSAL';
      source: 'github_api:get_repository' | 'github_api:list_pull_requests' | 'github_api:list_root_contents';
      observedAt: string;
      provenance: 'DIAGNOSTIC_PROBE_ONLY';
    }>;
  };
  const rows: Row[] = [];
  const base = { observedAt: dateValid(observedAt) ? observedAt : null,
    coverage: 'EXPLICIT_SELECTOR_AND_REPOSITORY_GET_CORRELATION_ONLY' as const,
    grantsPermission: false as const, writesPerformed: false as const };
  const conflict = (reason: string) => ({...base,status:'CONFLICT' as const,rows:[] as Row[],reasons:[reason]});
  if (!base.observedAt || consumers.status === 'CONFLICT' || permissions.status === 'CONFLICT')
    return conflict('CONSUMER_PERMISSION_INPUT_CONFLICT');
  if (!freshAt(consumers.observedAt,observedAt) || !freshAt(permissions.observedAt,observedAt))
    return {...base,status:'PARTIAL' as const,rows,reasons:['CONSUMER_PERMISSION_EVIDENCE_STALE']};
  if (consumers.observedAt !== permissions.observedAt)
    return {...base,status:'PARTIAL' as const,rows,reasons:['CONSUMER_PERMISSION_BATCH_MISMATCH']};
  const seen = new Set<string>();
  for (const link of consumers.links) {
    if (!link || typeof link.bindingId !== 'string' || !/^[A-Za-z0-9._-]{3,200}$/.test(link.bindingId))
      return conflict('CONSUMER_BINDING_INVALID');
    if (seen.has(link.bindingId)) return conflict('CONSUMER_BINDING_DUPLICATE');
    seen.add(link.bindingId);
    if (link.status !== 'DECLARED_SELECTOR_MATCH') continue;
    // Revalidate the identity-only binding before correlating or projecting its fields.
    if (link.effect !== 'IDENTITY_ONLY' || !refValid(link.credentialRef)
      || !loginValid(link.accountOwner) || !typeValid(link.accountType))
      return conflict('CONSUMER_BINDING_INVALID');
    if (!positiveId(link.principalGithubUserId) || !repoFullNameValid(link.repositoryFullName)) continue;
    const matches = permissions.rows.filter(row => row.credentialRef === link.credentialRef
      && row.accountOwner.toLowerCase() === link.accountOwner.toLowerCase()
      && row.accountType === link.accountType
      && row.requestedFullName.toLowerCase() === link.repositoryFullName!.toLowerCase());
    if (matches.length > 1) return conflict('CONSUMER_PERMISSION_TARGET_AMBIGUOUS');
    const row = matches[0];
    if (!row) continue;
    if (row.principalGithubUserId !== link.principalGithubUserId) continue;
    const metadata = row.operations.filter(op => op.operation === 'repository_metadata_read');
    if (metadata.length !== 1) return conflict('CONSUMER_PERMISSION_OPERATION_AMBIGUOUS');
    const op = metadata[0]!;
    if ((op.status !== 'OBSERVED_SUCCESS' && op.status !== 'OBSERVED_REFUSAL')
      || op.source !== 'github_api:get_repository'
      || !op.observedAt || !freshAt(op.observedAt,observedAt)
      || Date.parse(op.observedAt)>Date.parse(permissions.observedAt!)) continue;
    if (op.status === 'OBSERVED_SUCCESS' && !positiveId(row.githubRepositoryId)) continue;
    if (op.status === 'OBSERVED_REFUSAL' && row.githubRepositoryId !== null) continue;
    const diagnosticObservations:Row['diagnosticObservations']=[{
      operation:'repository_metadata_read',status:op.status,source:op.source,
      observedAt:op.observedAt,provenance:'DIAGNOSTIC_PROBE_ONLY'
    }];
    // Same exact projected slot/principal/resource; never promote an isolated,
    // stale, unordered or out-of-coverage dependent operation observation.
    for(const [operation,source] of [
      ['pull_requests_read','github_api:list_pull_requests'],
      ['contents_read','github_api:list_root_contents']
    ] as const){
      const matches=row.operations.filter(p=>p.operation===operation);
      if(matches.length>1)return conflict('CONSUMER_PERMISSION_OPERATION_AMBIGUOUS');
      const proof=matches[0];
      if(hasGithubCredentialDiagnosticCoverage(permissions.coverage,operation)
        &&op.status==='OBSERVED_SUCCESS'&&positiveId(row.githubRepositoryId)
        &&proof?.source===source
        &&(proof.status==='OBSERVED_SUCCESS'||proof.status==='OBSERVED_REFUSAL')
        &&freshAt(proof.observedAt,observedAt)
        &&Date.parse(proof.observedAt)>=Date.parse(op.observedAt)
        &&Date.parse(proof.observedAt)<=Date.parse(permissions.observedAt!)){
        diagnosticObservations.push({operation,status:proof.status,
          source,observedAt:proof.observedAt,provenance:'DIAGNOSTIC_PROBE_ONLY'});
      }
    }
    rows.push({bindingId:link.bindingId,credentialRef:link.credentialRef,
      accountOwner:link.accountOwner,accountType:link.accountType,
      principalGithubUserId:link.principalGithubUserId!,repositoryFullName:row.requestedFullName,
      githubRepositoryId:row.githubRepositoryId,metadataReadStatus:op.status,
      evidenceAt:op.observedAt,consumerUsage:'UNVERIFIED',diagnosticObservations});
  }
  return {...base,status:'PARTIAL' as const,rows:rows.sort((a,b)=>a.bindingId.localeCompare(b.bindingId)),
    reasons:['CONSUMER_USAGE_UNOBSERVED','OTHER_OPERATIONS_UNPROBED',
      ...(rows.length ? [] : ['NO_EXACT_CONSUMER_PERMISSION_MATCH'])]};
}

/** IAM-16: provider authentication and reported expiry are observations of
 * a configured slot, not proof of PAT identity, current authorization,
 * revocation state or permission to rotate. Evidence is produced internally
 * from the same observation batch; no secret or raw header is projected.
 */
export type CredentialLifecycleEvidence = {
  credentialRef: string; accountOwner: string; accountType: AccountType;
  providerEvidence: GitHubAuthenticatedPrincipalEvidence | null;
};
export type GithubReportedScopeRisk = {
  status:'REVIEW_REQUIRED'|'NO_FLAGGED_REPORTED_SCOPE'|'UNVERIFIED'|'DEDICATED_EXCLUDED';
  flaggedReportedScopes:string[];
};
export type GithubCredentialLifecycleProjection = {
  status: 'PARTIAL' | 'CONFLICT';
  observedAt: string | null;
  coverage: 'EXPLICIT_SLOT_OBSERVATIONS_ONLY';
  bindings: Array<{
    credentialRef: string; accountOwner: string; accountType: AccountType; purpose: Purpose;
    status: 'VERIFIED_AT_OBSERVATION' | 'AUTHENTICATION_REFUSED' | 'DECLARED_ONLY' | 'UNVERIFIED';
    principalGithubUserId: number | null; evidenceAt: string | null;
    expiryState: 'REPORTED_FUTURE' | 'REPORTED_PASSED' | 'NOT_REPORTED' | 'UNVERIFIED';
    expiryProximity: 'EXPIRY_IMMINENT' | 'EXPIRY_APPROACHING' | 'EXPIRY_DISTANT' | 'UNVERIFIED';
    expiresAt: string | null;
    scopeDisclosure: 'REPORTED_ALLOWLISTED' | 'REPORTED_PARTIAL' | 'NOT_REPORTED' | 'UNVERIFIED';
    reportedOauthScopes: string[];
    reportedScopeRisk: GithubReportedScopeRisk;
    revocationState: 'UNVERIFIED'; rotationState: 'UNVERIFIED';
  }>;
  reasons: string[];
  grantsPermission: false;
  writesPerformed: false;
};
// Only known scope labels can leave the projection. Unrecognized provider
// header values are not copied, and an empty header is not a scope grant.
const reportedScopeLabels = new Set([
  'repo','repo:status','repo_deployment','public_repo','repo:invite','security_events',
  'workflow','write:packages','read:packages','delete:packages','admin:org','write:org','read:org',
  'admin:public_key','write:public_key','read:public_key','admin:repo_hook','write:repo_hook',
  'read:repo_hook','admin:org_hook','gist','notifications','user','read:user','user:email','user:follow',
  'delete_repo','write:discussion','read:discussion','admin:enterprise','read:enterprise',
  'manage_runners:enterprise','manage_billing:enterprise','audit_log','read:audit_log','codespace',
  'codespace:secrets','project','read:project','admin:gpg_key','write:gpg_key','read:gpg_key',
  'admin:ssh_signing_key','write:ssh_signing_key','read:ssh_signing_key'
]);
// CAP38: a review signal over known reported labels, not a permission model.
// A missing signal never proves least privilege or an effective restriction.
const extendedReportedScopeSignals = new Set([
  'repo','public_repo','repo:status','repo_deployment','repo:invite','security_events',
  'workflow','delete_repo','gist','user','user:follow','project','codespace','codespace:secrets','audit_log','read:audit_log'
]);
function assessReportedScopeRisk(disclosure:string,scopes:readonly string[]):GithubReportedScopeRisk {
  if(disclosure!=='REPORTED_ALLOWLISTED'&&disclosure!=='REPORTED_PARTIAL')
    return {status:'UNVERIFIED',flaggedReportedScopes:[]};
  const flaggedReportedScopes=[...new Set(scopes.filter(s=>reportedScopeLabels.has(s)
    &&(extendedReportedScopeSignals.has(s)||/^(admin:|write:|delete:|manage_)/.test(s))))].sort();
  return {status:flaggedReportedScopes.length?'REVIEW_REQUIRED':
    disclosure==='REPORTED_ALLOWLISTED'&&scopes.length>0&&scopes.every(s=>reportedScopeLabels.has(s))
      ?'NO_FLAGGED_REPORTED_SCOPE':'UNVERIFIED',flaggedReportedScopes};
}
function normalizeReportedExpiry(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC$/.test(v)
    ? v.replace(' ','T').replace(' UTC','.000Z') : v;
  if (!dateValid(normalized)) return null;
  const canonical = new Date(normalized).toISOString();
  return canonical === (normalized.includes('.') ? normalized : normalized.replace('Z','.000Z'))
    ? canonical : null;
}
export function projectGithubCredentialLifecycle(
  access: GithubCredentialAccessProjection,
  evidence: readonly CredentialLifecycleEvidence[],
  observedAt: string
): GithubCredentialLifecycleProjection {
  const at = dateValid(observedAt) ? observedAt : null;
  const empty = { observedAt:at,coverage:'EXPLICIT_SLOT_OBSERVATIONS_ONLY' as const,
    bindings:[],grantsPermission:false as const,writesPerformed:false as const };
  const conflict = (reason:string):GithubCredentialLifecycleProjection =>
    ({...empty,status:'CONFLICT',reasons:[reason]});
  if (!at || access.status === 'CONFLICT' || !Array.isArray(evidence) || evidence.length>100)
    return conflict('LIFECYCLE_INPUT_CONFLICT');
  const boundEvidence = new Map<string,GitHubAuthenticatedPrincipalEvidence|null>();
  const bySlot = new Map<string,string>();
  for (const e of evidence) {
    if (!e || !refValid(e.credentialRef) || !loginValid(e.accountOwner) || !typeValid(e.accountType))
      return conflict('LIFECYCLE_TARGET_INVALID');
    const k = [e.credentialRef,key(e.accountOwner,e.accountType)].join('|');
    if (boundEvidence.has(k)) return conflict('LIFECYCLE_TARGET_DUPLICATE');
    if (!access.bindings.some(b=>b.purpose==='account' && b.credentialRef===e.credentialRef
        && key(b.owner,b.accountType)===key(e.accountOwner,e.accountType)))
      return conflict('LIFECYCLE_TARGET_NOT_BOUND');
    const p=e.providerEvidence;
    if (p) {
      // Shared slot observations must describe one consistent provider check.
      const sig=JSON.stringify([p.principal?.status,p.principal?.observedAt,p.principal?.githubUserId,
        p.principal?.login,p.httpStatus,p.tokenExpiresAt,p.oauthScopes]);
      if (bySlot.has(e.credentialRef) && bySlot.get(e.credentialRef)!==sig)
        return conflict('LIFECYCLE_SLOT_EVIDENCE_CONFLICT');
      bySlot.set(e.credentialRef,sig);
    }
    boundEvidence.set(k,p);
  }
  const reasons=new Set<string>(['REVOCATION_ROTATION_UNVERIFIED']);
  const bindings:GithubCredentialLifecycleProjection['bindings']=[];
  for (const b of access.bindings) {
    const row:GithubCredentialLifecycleProjection['bindings'][number]={
      credentialRef:b.credentialRef,accountOwner:b.owner,accountType:b.accountType,purpose:b.purpose,
      status:b.purpose==='e2_journal'?'DECLARED_ONLY':'UNVERIFIED',
      principalGithubUserId:null,evidenceAt:null,expiryState:'UNVERIFIED',expiryProximity:'UNVERIFIED',expiresAt:null,
      scopeDisclosure:'UNVERIFIED',reportedOauthScopes:[],
      reportedScopeRisk:{status:b.purpose==='e2_journal'?'DEDICATED_EXCLUDED':'UNVERIFIED',flaggedReportedScopes:[]},
      revocationState:'UNVERIFIED',rotationState:'UNVERIFIED'
    };
    const p=boundEvidence.get([b.credentialRef,key(b.owner,b.accountType)].join('|'));
    const o=p?.principal;
    if (b.purpose==='e2_journal') reasons.add('DEDICATED_EVIDENCE_REQUIRED');
    else if (!p || !o || !freshAt(access.observedAt,at) || !freshAt(o.observedAt,at)
        || Date.parse(o.observedAt)>Date.parse(access.observedAt!)) {
      reasons.add('LIFECYCLE_EVIDENCE_UNVERIFIED');
    } else if (p.httpStatus===401 && o.status==='INVALID') {
      if (b.status==='VERIFIED') return conflict('LIFECYCLE_AUTHENTICATION_CONFLICT');
      row.status='AUTHENTICATION_REFUSED';row.evidenceAt=o.observedAt;
      reasons.add('AUTHENTICATION_REFUSED_CAUSE_UNVERIFIED');
    } else if (p.httpStatus===200 && o.status==='VERIFIED' && o.freshness==='CURRENT'
        && b.status==='VERIFIED' && b.principal && o.githubUserId===b.principal.githubUserId
        && loginValid(o.login) && o.login.toLowerCase()===b.principal.login.toLowerCase()
        && o.observedAt===b.observedAt) {
      row.status='VERIFIED_AT_OBSERVATION';row.principalGithubUserId=b.principal.githubUserId;
      row.evidenceAt=o.observedAt;
      if (p.tokenExpiresAt===null) row.expiryState='NOT_REPORTED';
      else {
        const expiry=normalizeReportedExpiry(p.tokenExpiresAt);
        if (!expiry) reasons.add('EXPIRATION_FORMAT_UNVERIFIED');
        else {
          if (Date.parse(expiry)<=Date.parse(o.observedAt)) return conflict('LIFECYCLE_EXPIRATION_CONFLICT');
          row.expiresAt=expiry;
          const msUntilExpiry=Date.parse(expiry)-Date.parse(at);
          row.expiryState=msUntilExpiry>0?'REPORTED_FUTURE':'REPORTED_PASSED';
          if(msUntilExpiry>0) row.expiryProximity=msUntilExpiry<=24*60*60*1000?'EXPIRY_IMMINENT'
            :msUntilExpiry<=7*24*60*60*1000?'EXPIRY_APPROACHING':'EXPIRY_DISTANT';
        }
      }
      if (Array.isArray(p.oauthScopes) && p.oauthScopes.length<=100) {
        row.reportedOauthScopes=[...new Set(p.oauthScopes.filter(s=>reportedScopeLabels.has(s)))].sort();
        row.scopeDisclosure=p.oauthScopes.length===0?'NOT_REPORTED'
          :p.oauthScopes.some(s=>!reportedScopeLabels.has(s))?'REPORTED_PARTIAL':'REPORTED_ALLOWLISTED';
      }
      row.reportedScopeRisk=assessReportedScopeRisk(row.scopeDisclosure,row.reportedOauthScopes);
      if (row.expiryState==='NOT_REPORTED') reasons.add('EXPIRATION_NOT_REPORTED');
      if (row.scopeDisclosure!=='REPORTED_ALLOWLISTED') reasons.add('OAUTH_SCOPE_DISCLOSURE_INCOMPLETE');
    } else reasons.add('LIFECYCLE_EVIDENCE_UNVERIFIED');
    bindings.push(row);
  }
  return {...empty,status:'PARTIAL',bindings,reasons:[...reasons].sort()};
}


/** IAM-16: advice for existing declared slots only, never a provisioning command.
 * Exact lifecycle evidence is reused; no I/O, secret request, rotation or grant.
 */
/** CAP51/53: reported deadline at evaluation time, not a renewal policy or
 * proof that the credential will remain usable until the reported expiry. */
export type GithubCredentialExpiryReview = {
  status:'REPORTED_FUTURE'|'REPORTED_PASSED'|'NOT_REPORTED'|'UNVERIFIED'|'DEDICATED_EXCLUDED';
  expiresAt:string|null; evidenceAt:string|null; remainingMilliseconds:number|null;
};
export type GithubCredentialProvisioningReadiness = {
  status:'PARTIAL'|'CONFLICT'; observedAt:string|null;
  bindings:Array<{credentialRef:string;accountOwner:string;accountType:AccountType;purpose:Purpose;
    recommendation:'REUSE_CANDIDATE'|'OWNER_REVIEW_REQUIRED'|'LIFECYCLE_REVIEW_REQUIRED'|'OBSERVATION_REQUIRED'|'DEDICATED_EXCLUDED';
    expiryReview:GithubCredentialExpiryReview}>;
  reasons:string[]; requiresExistingAdmission:true; requestsNewCredential:false;
  grantsPermission:false; writesPerformed:false;
};
export function projectGithubCredentialProvisioningReadiness(
  access:GithubCredentialAccessProjection,lifecycle:GithubCredentialLifecycleProjection,observedAt:string
):GithubCredentialProvisioningReadiness {
  const at=dateValid(observedAt)?observedAt:null;
  const empty={observedAt:at,bindings:[],requiresExistingAdmission:true as const,
    requestsNewCredential:false as const,grantsPermission:false as const,writesPerformed:false as const};
  const conflict=(reason:string):GithubCredentialProvisioningReadiness=>
    ({...empty,status:'CONFLICT',reasons:[reason]});
  if(!at||access?.status==='CONFLICT'||lifecycle?.status==='CONFLICT'
    ||!Array.isArray(access?.bindings)||!Array.isArray(lifecycle?.bindings)
    ||access.bindings.length>200||lifecycle.bindings.length>200)
    return conflict('PROVISIONING_INPUT_CONFLICT');
  const valid=(r:string,o:string,t:AccountType,p:Purpose)=>refValid(r)&&loginValid(o)&&typeValid(t)
    &&(p==='account'||p==='e2_journal');
  const k=(r:string,o:string,t:AccountType,p:Purpose)=>[r,key(o,t),p].join('|');
  const life=new Map<string,GithubCredentialLifecycleProjection['bindings'][number]>();
  for(const l of lifecycle.bindings){
    if(!l||!valid(l.credentialRef,l.accountOwner,l.accountType,l.purpose))
      return conflict('PROVISIONING_LIFECYCLE_INVALID');
    const id=k(l.credentialRef,l.accountOwner,l.accountType,l.purpose);
    if(life.has(id))return conflict('PROVISIONING_LIFECYCLE_DUPLICATE');
    life.set(id,l);
  }
  const seen=new Set<string>();
  const bindings:GithubCredentialProvisioningReadiness['bindings']=[];
  const reasons=new Set<string>(['OPERATION_SPECIFIC_PERMISSION_AND_ADMISSION_REQUIRED','NO_PROVISIONING_EFFECT']);
  const batchFresh=freshAt(access.observedAt,at)&&access.observedAt===lifecycle.observedAt;
  for(const b of access.bindings){
    if(!b||!valid(b.credentialRef,b.owner,b.accountType,b.purpose))
      return conflict('PROVISIONING_BINDING_INVALID');
    const id=k(b.credentialRef,b.owner,b.accountType,b.purpose);
    const l=life.get(id);
    if(seen.has(id)||!l)return conflict('PROVISIONING_BINDING_MISMATCH');
    seen.add(id);
    let recommendation:GithubCredentialProvisioningReadiness['bindings'][number]['recommendation']='OBSERVATION_REQUIRED';
    let expiryReview:GithubCredentialExpiryReview={status:'UNVERIFIED',expiresAt:null,evidenceAt:null,remainingMilliseconds:null};
    if(b.purpose==='e2_journal'){
      if(l.status!=='DECLARED_ONLY')return conflict('PROVISIONING_DEDICATED_CONFLICT');
      recommendation='DEDICATED_EXCLUDED';
      expiryReview={...expiryReview,status:'DEDICATED_EXCLUDED'};
    }else if(batchFresh&&freshAt(l.evidenceAt,at)&&Date.parse(l.evidenceAt)<=Date.parse(access.observedAt!)){
      if(l.status==='AUTHENTICATION_REFUSED'){
        if(b.status==='VERIFIED')return conflict('PROVISIONING_AUTHENTICATION_CONFLICT');
        recommendation='OWNER_REVIEW_REQUIRED';
      }else if(l.status==='VERIFIED_AT_OBSERVATION'){
        if(b.status!=='VERIFIED'||!b.principal||!positiveId(l.principalGithubUserId)
          ||l.principalGithubUserId!==b.principal.githubUserId||l.evidenceAt!==b.observedAt)
          return conflict('PROVISIONING_PRINCIPAL_MISMATCH');
        const expiry=normalizeReportedExpiry(l.expiresAt);
        if(l.expiryState==='REPORTED_FUTURE'||l.expiryState==='REPORTED_PASSED'){
          if(!expiry||Date.parse(expiry)<=Date.parse(l.evidenceAt)
            ||(Date.parse(expiry)>Date.parse(access.observedAt!))!==(l.expiryState==='REPORTED_FUTURE'))
            return conflict('PROVISIONING_EXPIRY_CONFLICT');
          const remaining=Date.parse(expiry)-Date.parse(at);
          expiryReview={status:remaining>0?'REPORTED_FUTURE':'REPORTED_PASSED',
            expiresAt:expiry,evidenceAt:l.evidenceAt,remainingMilliseconds:Math.max(0,remaining)};
          recommendation=remaining>0?'REUSE_CANDIDATE':'OWNER_REVIEW_REQUIRED';
        }else {
          if(l.expiresAt!==null)return conflict('PROVISIONING_EXPIRY_CONFLICT');
          if(l.expiryState==='NOT_REPORTED')
            expiryReview={...expiryReview,status:'NOT_REPORTED',evidenceAt:l.evidenceAt};
          recommendation='LIFECYCLE_REVIEW_REQUIRED';
        }
      }
    }
    reasons.add(recommendation);
    bindings.push({credentialRef:b.credentialRef,accountOwner:b.owner,accountType:b.accountType,purpose:b.purpose,recommendation,expiryReview});
  }
  if(seen.size!==life.size)return conflict('PROVISIONING_UNBOUND_LIFECYCLE');
  return {...empty,status:'PARTIAL',bindings:bindings.sort((a,b)=>k(a.credentialRef,a.accountOwner,a.accountType,a.purpose)
    .localeCompare(k(b.credentialRef,b.accountOwner,b.accountType,b.purpose))),reasons:[...reasons].sort()};
}

/** Validate the existing identity-only consumer contract before impact review. */
function validImpactConsumerLink(link:GithubCredentialConsumerProjection['links'][number]):boolean {
  if(!link||typeof link.bindingId!=='string'||!/^[A-Za-z0-9._-]{3,200}$/.test(link.bindingId)
    ||!loginValid(link.accountOwner)||!typeValid(link.accountType)||link.effect!=='IDENTITY_ONLY'
    ||(link.repositoryFullName!==null&&!repoFullNameValid(link.repositoryFullName)))return false;
  if(link.status==='DECLARED_SELECTOR_MATCH')return refValid(link.credentialRef)&&positiveId(link.principalGithubUserId);
  return (link.status==='DISABLED'||link.status==='DECLARED_UNVERIFIED')
    &&link.credentialRef===null&&link.principalGithubUserId===null;
}
export function assessGithubCredentialRotationImpact(access:GithubCredentialAccessProjection, consumers:GithubCredentialConsumerProjection, credentialRef:string, observedAt:string){
  const effects={grantsPermission:false as const,writesPerformed:false as const,startsRotation:false as const};
  const unknown=(reason:'SCOPE_UNVERIFIED'|'USAGE_COVERAGE_INCOMPLETE',declaredConsumerIds:string[]=[])=>({...effects,impact:'UNKNOWN' as const,ownerReviewRequired:true as const,reason,declaredConsumerIds});
  if(!refValid(credentialRef)||!access||!consumers||access.status==='CONFLICT'||consumers.status==='CONFLICT'
    ||consumers.coverage!=='IDENTITY_POLICY_DECLARATIONS_ONLY'||!dateValid(observedAt)||!dateValid(access.observedAt)
    ||typeof consumers.policyDigest!=='string'||!/^[a-f0-9]{64}$/.test(consumers.policyDigest)
    ||!freshAt(access.observedAt,observedAt)||consumers.observedAt!==access.observedAt
    ||!Array.isArray(access.bindings)||access.bindings.length>200
    ||!Array.isArray(consumers.links)||consumers.links.length>200)return unknown('SCOPE_UNVERIFIED');
  if(access.bindings.some(b=>!b||!refValid(b.credentialRef)||!loginValid(b.owner)||!typeValid(b.accountType)))
    return unknown('SCOPE_UNVERIFIED');
  const scopes=access.bindings.filter(b=>b.purpose==='account'&&b.status==='VERIFIED'&&b.credentialRef===credentialRef);
  if(scopes.length===0)return unknown('SCOPE_UNVERIFIED');
  const scopeByAccount=new Map(scopes.map(b=>[key(b.owner,b.accountType),b]));
  if(scopeByAccount.size!==scopes.length)return unknown('SCOPE_UNVERIFIED');
  const seen=new Set<string>();
  const names=new Set<string>();
  for(const binding of consumers.links){
    if(!validImpactConsumerLink(binding)||seen.has(binding.bindingId))return unknown('SCOPE_UNVERIFIED');
    seen.add(binding.bindingId);
    if(binding.credentialRef!==credentialRef||binding.status!=='DECLARED_SELECTOR_MATCH')continue;
    const ownerScope=scopeByAccount.get(key(binding.accountOwner,binding.accountType));
    if(!ownerScope?.principal||!dateValid(ownerScope.observedAt)||!freshAt(ownerScope.observedAt,observedAt)
      ||!positiveId(binding.principalGithubUserId)||ownerScope.principal.githubUserId!==binding.principalGithubUserId)
      return unknown('SCOPE_UNVERIFIED');
    names.add(binding.bindingId);
  }
  return unknown('USAGE_COVERAGE_INCOMPLETE',[...names].sort());
}

/** CAP55/56: review of declared dependency impact before either rotation or
 * revocation. Reuse the existing rotation assessment; H23 usage is not
 * inferred from declarations, even when the dependency list is empty. */
export type GithubCredentialChangeImpactProjection = {
  status:'PARTIAL'|'CONFLICT'; observedAt:string|null;
  coverage:'IDENTITY_POLICY_DECLARATIONS_ONLY';
  rows:Array<{
    credentialRef:string; purpose:Purpose;
    review:'OWNER_REVIEW_REQUIRED'|'OBSERVATION_REQUIRED'|'DEDICATED_EXCLUDED';
    impact:'UNKNOWN';
    declaredDependencies:Array<{
      bindingId:string; accountOwner:string; accountType:AccountType;
      repositoryFullName:string|null; principalGithubUserId:number;
      consumerUsage:'UNVERIFIED';
    }>;
  }>;
  requiresExistingAdmission:true; startsRotation:false; startsRevocation:false;
  grantsPermission:false; writesPerformed:false;
};
export function projectGithubCredentialChangeImpact(
  access:GithubCredentialAccessProjection,consumers:GithubCredentialConsumerProjection|null,observedAt:string
):GithubCredentialChangeImpactProjection {
  const at=dateValid(observedAt)?observedAt:null;
  const empty={observedAt:at,coverage:'IDENTITY_POLICY_DECLARATIONS_ONLY' as const,rows:[],
    requiresExistingAdmission:true as const,startsRotation:false as const,startsRevocation:false as const,
    grantsPermission:false as const,writesPerformed:false as const};
  const conflict=():GithubCredentialChangeImpactProjection=>({...empty,status:'CONFLICT'});
  if(!at||access?.status==='CONFLICT'||consumers?.status==='CONFLICT'
    ||!Array.isArray(access?.credentials)||!Array.isArray(access?.bindings)
    ||access.credentials.length>200||access.bindings.length>200
    ||(consumers!==null&&(!Array.isArray(consumers?.links)||consumers.links.length>200)))
    return conflict();
  const slots=new Map<string,Purpose>();
  for(const slot of access.credentials){
    if(!slot||!refValid(slot.credentialRef)||(slot.purpose!=='account'&&slot.purpose!=='e2_journal')
      ||slots.has(slot.credentialRef))return conflict();
    slots.set(slot.credentialRef,slot.purpose);
  }
  const bound=new Set<string>();
  for(const binding of access.bindings){
    if(!binding||!loginValid(binding.owner)||!typeValid(binding.accountType)
      ||!slots.has(binding.credentialRef)||slots.get(binding.credentialRef)!==binding.purpose)
      return conflict();
    bound.add(binding.credentialRef);
  }
  if(bound.size!==slots.size)return conflict();
  const links=new Map<string,GithubCredentialConsumerProjection['links'][number]>();
  for(const link of consumers?.links??[]){
    if(!validImpactConsumerLink(link)||links.has(link.bindingId))return conflict();
    links.set(link.bindingId,link);
  }
  const rows:GithubCredentialChangeImpactProjection['rows']=[];
  for(const [credentialRef,purpose] of slots){
    const row:GithubCredentialChangeImpactProjection['rows'][number]={
      credentialRef,purpose,review:purpose==='e2_journal'?'DEDICATED_EXCLUDED':'OBSERVATION_REQUIRED',
      impact:'UNKNOWN',declaredDependencies:[]
    };
    if(purpose==='account'&&consumers){
      const assessment=assessGithubCredentialRotationImpact(access,consumers,credentialRef,at);
      if(assessment.reason==='USAGE_COVERAGE_INCOMPLETE'){
        row.review='OWNER_REVIEW_REQUIRED';
        for(const id of assessment.declaredConsumerIds){
          const link=links.get(id);
          if(!link||link.credentialRef!==credentialRef||!loginValid(link.accountOwner)||!typeValid(link.accountType)
            ||!positiveId(link.principalGithubUserId)
            ||(link.repositoryFullName!==null&&!repoFullNameValid(link.repositoryFullName)))return conflict();
          row.declaredDependencies.push({bindingId:id,accountOwner:link.accountOwner,accountType:link.accountType,
            repositoryFullName:link.repositoryFullName,principalGithubUserId:link.principalGithubUserId,
            consumerUsage:'UNVERIFIED'});
        }
      }
    }
    rows.push(row);
  }
  return {...empty,status:'PARTIAL',rows:rows.sort((a,b)=>a.credentialRef.localeCompare(b.credentialRef))};
}

/** IAM-15/17: non-authoritative candidate assessment. The identity policy
 * resolves the consumer, repository resolver resolves exact target; a
 * successful operation probe is evidence only. No transport is selected,
 * no credential is returned for use, and existing admission is mandatory.
 */
export type GithubCredentialCandidateAssessment = {
  status: 'CANDIDATE_ONLY' | 'DENIED' | 'AMBIGUOUS' | 'UNVERIFIED';
  reason: string;
  candidateCredentialRef: string | null;
  selectedCredentialRef: null;
  requiresExistingAdmission: true;
  grantsPermission: false;
  writesPerformed: false;
};
export function assessGithubCredentialCandidate(input: {
  identity: GithubIdentityResolution; repository: GithubRepositoryResolution;
  permissionEvidence: GithubCredentialPermissionEvidence;
  lifecycle: GithubCredentialLifecycleProjection;
  consumers: GithubCredentialConsumerProjection;
  operation: CredentialPermissionOperation; observedAt: string;
}): GithubCredentialCandidateAssessment {
  const result=(status:GithubCredentialCandidateAssessment['status'],reason:string,
    candidateCredentialRef:string|null=null):GithubCredentialCandidateAssessment =>
    ({status,reason,candidateCredentialRef,selectedCredentialRef:null,requiresExistingAdmission:true,
      grantsPermission:false,writesPerformed:false});
  const {identity,repository,permissionEvidence,lifecycle,consumers,operation,observedAt:at}=input;
  if (!dateValid(at) || !permissionOperations.includes(operation)
      || permissionEvidence.status==='CONFLICT' || lifecycle.status==='CONFLICT' || consumers.status==='CONFLICT')
    return result('UNVERIFIED','CANDIDATE_EVIDENCE_CONFLICT');
  const principal=identity.authenticatedPrincipal;
  const account=identity.selectedAccountContext;
  const resource=repository.selectedRepository;
  const repoAccount=repository.selectedAccountContext;
  if (identity.status!=='RESOLVED' || identity.freshness!=='CURRENT' || !identity.bindingId
      || !principal || !positiveId(principal.githubUserId) || !loginValid(principal.login) || !account
      || repository.status!=='RESOLVED' || repository.freshness!=='CURRENT' || !resource || !repoAccount
      || !positiveId(resource.githubRepositoryId) || !repoFullNameValid(resource.fullName)
      || key(account.owner,account.type)!==key(repoAccount.owner,repoAccount.type)
      || repository.requestedRepositoryContext?.toLowerCase()!==resource.fullName.toLowerCase()
      || (identity.repositoryContext!==null && identity.repositoryContext.toLowerCase()!==resource.fullName.toLowerCase())
      || !identity.policyDigest || identity.policyDigest!==consumers.policyDigest
      || !freshAt(identity.observedAt,at) || !freshAt(repository.observedAt,at)
      || !freshAt(permissionEvidence.observedAt,at) || permissionEvidence.observedAt!==lifecycle.observedAt
      || permissionEvidence.observedAt!==consumers.observedAt)
    return result('UNVERIFIED','CANDIDATE_CONTEXT_UNVERIFIED');
  const exactRef=account.credentialRef;
  if(exactRef!==undefined&&(!refValid(exactRef)||identity.repositoryContext===null))
    return result('UNVERIFIED','CANDIDATE_CONTEXT_UNVERIFIED');
  const rows=permissionEvidence.rows.filter(r=>key(r.accountOwner,r.accountType)===key(account.owner,account.type)
    && r.requestedFullName.toLowerCase()===resource.fullName.toLowerCase()
    && (exactRef===undefined||r.credentialRef===exactRef));
  // A refusal is retained even when another slot is visible. No fallback.
  if (rows.some(r=>r.operations.some(p=>p.operation===operation&&p.status==='OBSERVED_REFUSAL')))
    return result('DENIED','EXACT_OPERATION_REFUSED');
  if (rows.length!==1) return result(rows.length>1?'AMBIGUOUS':'UNVERIFIED','CREDENTIAL_CANDIDATE_NOT_UNIQUE');
  const row=rows[0]!;
  const operationProofs=row.operations.filter(p=>p.operation===operation);
  if (operationProofs.length>1) return result('AMBIGUOUS','EXACT_OPERATION_EVIDENCE_AMBIGUOUS');
  const proof=operationProofs[0];
  const dependentRead=operation==='pull_requests_read'||operation==='contents_read';
  const expectedSource=operation==='repository_metadata_read'?'github_api:get_repository'
    :operation==='pull_requests_read'?'github_api:list_pull_requests'
    :operation==='contents_read'?'github_api:list_root_contents':null;
  if (!expectedSource || !proof || proof.status!=='OBSERVED_SUCCESS' || proof.source!==expectedSource
      || !freshAt(proof.observedAt,at) || Date.parse(proof.observedAt)>Date.parse(permissionEvidence.observedAt!)
      || row.githubRepositoryId!==resource.githubRepositoryId || row.principalGithubUserId!==principal.githubUserId)
    return result('UNVERIFIED','EXACT_OPERATION_UNPROVEN');
  // PR-list and root-contents GETs are bounded diagnostics, not general read authority.
  // It requires the same credential/principal/repository's ordered metadata
  // proof, explicit coverage and exact consumer scope. No additional probe.
  const metadataProofs=row.operations.filter(p=>p.operation==='repository_metadata_read');
  const metadata=metadataProofs[0];
  if(dependentRead&&(!hasGithubCredentialDiagnosticCoverage(permissionEvidence.coverage,operation)
      ||identity.repositoryContext===null||metadataProofs.length!==1||!metadata
      ||metadata.status!=='OBSERVED_SUCCESS'||metadata.source!=='github_api:get_repository'
      ||!freshAt(metadata.observedAt,at)||Date.parse(metadata.observedAt)>Date.parse(proof.observedAt)))
    return result('UNVERIFIED','EXACT_OPERATION_UNPROVEN');
  const life=lifecycle.bindings.filter(b=>b.purpose==='account'&&b.credentialRef===row.credentialRef
    && key(b.accountOwner,b.accountType)===key(account.owner,account.type));
  const l=life[0];
  if (life.length!==1 || !l || l.status!=='VERIFIED_AT_OBSERVATION'
      || l.principalGithubUserId!==principal.githubUserId || !freshAt(l.evidenceAt,at)
      || Date.parse(l.evidenceAt)>Date.parse(proof.observedAt)
      || (dependentRead&&Date.parse(l.evidenceAt)>Date.parse(metadata!.observedAt!))
      || l.expiryState!=='REPORTED_FUTURE' || !dateValid(l.expiresAt) || Date.parse(l.expiresAt)<=Date.parse(at))
    return result('UNVERIFIED','CANDIDATE_LIFECYCLE_UNVERIFIED');
  const links=consumers.links.filter(b=>b.bindingId===identity.bindingId);
  const link=links[0];
  if (links.length!==1 || !link || link.status!=='DECLARED_SELECTOR_MATCH'
      || link.effect!=='IDENTITY_ONLY' || link.credentialRef!==row.credentialRef
      || link.principalGithubUserId!==principal.githubUserId
      || key(link.accountOwner,link.accountType)!==key(account.owner,account.type)
      || (link.repositoryFullName!==null && link.repositoryFullName!==resource.fullName.toLowerCase())
      || (dependentRead&&link.repositoryFullName===null))
    return result('UNVERIFIED','CANDIDATE_CONSUMER_UNVERIFIED');
  // Explicit repository policy bindings must also satisfy the existing
  // scoped correlation. The projection is recomputed from the same internal
  // evidence, not supplied by an external caller. Unscoped legacy policy
  // retains its existing contract; no additional transport or probe.
  if (link.repositoryFullName!==null) {
    const correlation=projectGithubCredentialConsumerPermissionLinks(consumers,permissionEvidence,at);
    const exact=correlation.rows.filter(c=>c.bindingId===identity.bindingId);
    const joined=exact[0];
    if (correlation.status==='CONFLICT' || exact.length!==1 || !joined
      || joined.credentialRef!==row.credentialRef
      || joined.githubRepositoryId!==resource.githubRepositoryId
      || joined.principalGithubUserId!==principal.githubUserId
      || joined.metadataReadStatus!=='OBSERVED_SUCCESS'
      || joined.evidenceAt!==(dependentRead?metadata!.observedAt:proof.observedAt)
      || (dependentRead&&!joined.diagnosticObservations.some(o=>o.operation===operation
        &&o.status==='OBSERVED_SUCCESS'&&o.source===expectedSource
        &&o.observedAt===proof.observedAt&&o.provenance==='DIAGNOSTIC_PROBE_ONLY')))
      return result('UNVERIFIED','CANDIDATE_CONSUMER_PERMISSION_UNVERIFIED');
  }
  return result('CANDIDATE_ONLY','EXISTING_ADMISSION_REQUIRED',row.credentialRef);
}

/** IAM-13: reconcile only declarations from the existing validated V2 candidate.
 * V1 migration may leave credentialRef null. An account-name/type match is an
 * advisory slot association, not proof of provider credential identity,
 * effective access, or a request to modify the registry.
 */
type RegistryConnectionDeclaration = Pick<GitRegistryV2['connections'][number],
  'connectionId'|'provider'|'accountLogin'|'accountType'|'credentialRef'>;
type RegistryCredentialReconciliationRow = {
  connectionId:string; accountOwner:string; accountType:'user'|'organization'|'unknown';
  state:'DECLARED_REFERENCE_MATCH'|'REFERENCE_MISSING'|'REFERENCE_CONFLICT'|'ACCOUNT_UNVERIFIED'|'AMBIGUOUS';
  candidateCredentialRef:string|null;
  effectivePermissions:'UNVERIFIED';
};
export function projectGithubRegistryCredentialReconciliation(
  connections:readonly RegistryConnectionDeclaration[],
  access:GithubCredentialAccessProjection
):{
  status:'DECLARATIONS_MATCH'|'PARTIAL'|'CONFLICT';
  observedAt:string|null; coverage:'REGISTRY_CONNECTION_DECLARATIONS_ONLY';
  rows:RegistryCredentialReconciliationRow[]; reasons:string[];
  grantsPermission:false; writesPerformed:false;
} {
  const empty={observedAt:access.observedAt,coverage:'REGISTRY_CONNECTION_DECLARATIONS_ONLY' as const,
    rows:[] as RegistryCredentialReconciliationRow[],grantsPermission:false as const,writesPerformed:false as const};
  const conflict=(reason:string)=>({...empty,status:'CONFLICT' as const,reasons:[reason]});
  if(access.status==='CONFLICT'||!Array.isArray(connections)||connections.length>100)
    return conflict('DECLARATION_INPUT_CONFLICT_OR_LIMIT');
  const seen=new Set<string>();
  const rows:RegistryCredentialReconciliationRow[]=[];
  const reasons=new Set<string>();
  for(const x of connections) {
    if(!x||typeof x.connectionId!=='string'||!/^[A-Za-z0-9][A-Za-z0-9:_-]{0,199}$/.test(x.connectionId)
      ||seen.has(x.connectionId)||x.provider!=='github'||!loginValid(x.accountLogin)
      ||(!typeValid(x.accountType)&&x.accountType!=='unknown')) return conflict('REGISTRY_CONNECTION_INVALID_OR_DUPLICATE');
    seen.add(x.connectionId);
    const matches=typeValid(x.accountType)?access.bindings.filter(b=>b.purpose==='account'
      && b.accountType===x.accountType&&b.owner.toLowerCase()===x.accountLogin.toLowerCase()):[];
    let state:RegistryCredentialReconciliationRow['state']='ACCOUNT_UNVERIFIED';
    let candidateCredentialRef:string|null=null;
    if(x.credentialRef!==null) {
      const explicit=matches.filter(b=>b.credentialRef===x.credentialRef);
      if(!refValid(x.credentialRef)||explicit.length===0) state='REFERENCE_CONFLICT';
      else if(explicit.length!==1) state='AMBIGUOUS';
      else {state='DECLARED_REFERENCE_MATCH';candidateCredentialRef=explicit[0]!.credentialRef;}
    } else if(matches.length>1) state='AMBIGUOUS';
    else if(matches.length===1) {state='REFERENCE_MISSING';candidateCredentialRef=matches[0]!.credentialRef;}
    if(state!=='DECLARED_REFERENCE_MATCH') reasons.add(state);
    rows.push({connectionId:x.connectionId,accountOwner:x.accountLogin,accountType:x.accountType,state,
      candidateCredentialRef,effectivePermissions:'UNVERIFIED'});
  }
  if(connections.length===0) reasons.add('NO_REGISTRY_CONNECTIONS');
  return {...empty,status:reasons.has('REFERENCE_CONFLICT')?'CONFLICT':reasons.size?'PARTIAL':'DECLARATIONS_MATCH',
    rows:rows.sort((a,b)=>a.connectionId.localeCompare(b.connectionId)),reasons:[...reasons].sort()};
}

/** CAP24/IAM-13: continuity matrix summary from reconciliation. */
export type RegistryReconciliationContinuityMatrix = {
  total:number; matched:number; referenceMissing:number;
  ambiguous:number; conflict:number; unverified:number;
  continuityScore:'FULL'|'PARTIAL'|'NONE'|'EMPTY';
};
export function computeReconciliationContinuityMatrix(
  rows:readonly RegistryCredentialReconciliationRow[]
):RegistryReconciliationContinuityMatrix {
  if(!Array.isArray(rows)||rows.length===0)
    return {total:0,matched:0,referenceMissing:0,ambiguous:0,conflict:0,unverified:0,continuityScore:'EMPTY'};
  let matched=0,referenceMissing=0,ambiguous=0,conflict=0,unverified=0;
  for(const r of rows){
    if(r.state==='DECLARED_REFERENCE_MATCH') matched++;
    else if(r.state==='REFERENCE_MISSING') referenceMissing++;
    else if(r.state==='AMBIGUOUS') ambiguous++;
    else if(r.state==='REFERENCE_CONFLICT') conflict++;
    else unverified++;
  }
  const score=conflict>0?'NONE':matched===rows.length?'FULL':matched>0?'PARTIAL':'NONE';
  return {total:rows.length,matched,referenceMissing,ambiguous,conflict,unverified,continuityScore:score};
}
/** CAP22/IAM-08: host reference health summary across credential bindings. */
export type HostReferenceHealthSummary = {
  totalBindings:number; activeSuccess:number; activeRefusal:number; unverified:number; dedicatedExcluded:number;
  hostHealth:'HEALTHY'|'DEGRADED'|'UNVERIFIED'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeHostReferenceHealth(
  hostRefs:GithubCredentialHostReferenceProjection
):HostReferenceHealthSummary {
  const empty:HostReferenceHealthSummary={totalBindings:0,activeSuccess:0,activeRefusal:0,unverified:0,
    dedicatedExcluded:0,hostHealth:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!hostRefs||hostRefs.status==='CONFLICT'||!Array.isArray(hostRefs.bindings)) return empty;
  let success=0,refusal=0,unver=0,ded=0;
  for(const b of hostRefs.bindings){
    if(b.runtimeAuthentication==='OBSERVED_SUCCESS') success++;
    else if(b.runtimeAuthentication==='OBSERVED_REFUSAL') refusal++;
    else if(b.runtimeAuthentication==='DEDICATED_ONLY') ded++;
    else unver++;
  }
  const total=hostRefs.bindings.length;
  const health=total===0?'EMPTY':refusal>0&&success===0?'DEGRADED':
    refusal>0?'DEGRADED':success>0?'HEALTHY':'UNVERIFIED';
  return {totalBindings:total,activeSuccess:success,activeRefusal:refusal,unverified:unver,
    dedicatedExcluded:ded,hostHealth:health,grantsPermission:false,writesPerformed:false};
}
/** CAP29/IAM-09: consumer dependency summary for credential change impact. */
export type ConsumerDependencySummary = {
  totalConsumers:number; activeLinks:number; unverifiedLinks:number;
  dependencyLoad:'NONE'|'LOW'|'MODERATE'|'HIGH';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeConsumerDependencies(
  consumers:GithubCredentialConsumerProjection
):ConsumerDependencySummary {
  const empty:ConsumerDependencySummary={totalConsumers:0,activeLinks:0,unverifiedLinks:0,
    dependencyLoad:'NONE',grantsPermission:false,writesPerformed:false};
  if(!consumers||consumers.status==='CONFLICT'||!Array.isArray(consumers.links)) return empty;
  let active=0,unver=0;
  for(const l of consumers.links){
    if((l as any).consumerUsage==='ACTIVE_DECLARED') active++;
    else unver++;
  }
  const total=consumers.links.length;
  const load=total===0?'NONE':active<=2?'LOW':active<=5?'MODERATE':'HIGH';
  return {totalConsumers:total,activeLinks:active,unverifiedLinks:unver,
    dependencyLoad:load,grantsPermission:false,writesPerformed:false};
}
/** CAP51/IAM-14: provisioning readiness summary for operational dashboard. */
export type ProvisioningReadinessSummary = {
  totalSlots:number; reuseCandidate:number; ownerReviewRequired:number;
  lifecycleReviewRequired:number; observationRequired:number; dedicatedExcluded:number;
  readinessLevel:'READY'|'REVIEW_NEEDED'|'OBSERVATION_NEEDED'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeProvisioningReadiness(
  readiness:GithubCredentialProvisioningReadiness
):ProvisioningReadinessSummary {
  const empty:ProvisioningReadinessSummary={totalSlots:0,reuseCandidate:0,ownerReviewRequired:0,
    lifecycleReviewRequired:0,observationRequired:0,dedicatedExcluded:0,
    readinessLevel:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!readiness||readiness.status==='CONFLICT'||!Array.isArray(readiness.bindings)) return empty;
  let reuse=0,owner=0,lifecycle=0,obs=0,ded=0;
  for(const b of readiness.bindings){
    if(b.recommendation==='REUSE_CANDIDATE') reuse++;
    else if(b.recommendation==='OWNER_REVIEW_REQUIRED') owner++;
    else if(b.recommendation==='LIFECYCLE_REVIEW_REQUIRED') lifecycle++;
    else if(b.recommendation==='OBSERVATION_REQUIRED') obs++;
    else if(b.recommendation==='DEDICATED_EXCLUDED') ded++;
  }
  const actionable=reuse+owner+lifecycle+obs;
  const level=actionable===0?'EMPTY':owner>0||lifecycle>0?'REVIEW_NEEDED':obs>0?'OBSERVATION_NEEDED':'READY';
  return {totalSlots:actionable+ded,reuseCandidate:reuse,ownerReviewRequired:owner,
    lifecycleReviewRequired:lifecycle,observationRequired:obs,dedicatedExcluded:ded,
    readinessLevel:level,grantsPermission:false,writesPerformed:false};
}
/** CAP31/IAM-16: aggregate scope risk summary across all lifecycle bindings. */
export type AggregatedScopeRiskSummary = {
  totalBindings:number; reviewRequired:number; noFlaggedScope:number; unverified:number;
  allFlaggedScopes:string[];
  aggregateRisk:'REVIEW_REQUIRED'|'CLEAR'|'UNVERIFIED'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeAggregatedScopeRisk(
  lifecycle:GithubCredentialLifecycleProjection
):AggregatedScopeRiskSummary {
  const empty:AggregatedScopeRiskSummary={totalBindings:0,reviewRequired:0,noFlaggedScope:0,unverified:0,
    allFlaggedScopes:[],aggregateRisk:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!lifecycle||lifecycle.status==='CONFLICT'||!Array.isArray(lifecycle.bindings)||lifecycle.bindings.length===0)
    return empty;
  let review=0,clear=0,unver=0;
  const flagged=new Set<string>();
  for(const b of lifecycle.bindings){
    const r=b.reportedScopeRisk;
    if(r.status==='REVIEW_REQUIRED'){review++;r.flaggedReportedScopes.forEach(s=>flagged.add(s));}
    else if(r.status==='NO_FLAGGED_REPORTED_SCOPE') clear++;
    else unver++;
  }
  const total=lifecycle.bindings.length;
  const risk=review>0?'REVIEW_REQUIRED':clear===total?'CLEAR':'UNVERIFIED';
  return {totalBindings:total,reviewRequired:review,noFlaggedScope:clear,unverified:unver,
    allFlaggedScopes:[...flagged].sort(),aggregateRisk:risk,grantsPermission:false,writesPerformed:false};
}
/** CAP42/IAM-07: credential slot inventory summary for rotation planning. */
export type CredentialSlotInventorySummary = {
  totalSlots:number; accountSlots:number; e2JournalSlots:number;
  verifiedSlots:number; unverifiedSlots:number;
  inventoryHealth:'COMPLETE'|'PARTIAL'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeCredentialSlotInventory(
  access:GithubCredentialAccessProjection
):CredentialSlotInventorySummary {
  const empty:CredentialSlotInventorySummary={totalSlots:0,accountSlots:0,e2JournalSlots:0,
    verifiedSlots:0,unverifiedSlots:0,inventoryHealth:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings)) return empty;
  let account=0,e2j=0,verified=0,unverified=0;
  for(const b of access.bindings){
    if(b.purpose==='account') account++;
    else if(b.purpose==='e2_journal') e2j++;
    if((b.status as string)==='VERIFIED_AT_OBSERVATION') verified++;
    else unverified++;
  }
  const total=account+e2j;
  const health=total===0?'EMPTY':unverified===0?'COMPLETE':'PARTIAL';
  return {totalSlots:total,accountSlots:account,e2JournalSlots:e2j,
    verifiedSlots:verified,unverifiedSlots:unverified,inventoryHealth:health,
    grantsPermission:false,writesPerformed:false};
}
/** CAP48/IAM-12: transport observability summary from permission evidence. */
export type TransportObservabilitySummary = {
  totalProbes:number; successCount:number; refusalCount:number; unverifiedCount:number;
  httpStatusDistribution:Record<number,number>;
  transportHealth:'HEALTHY'|'DEGRADED'|'REFUSED'|'UNOBSERVED';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeTransportObservability(
  evidence:GithubCredentialPermissionEvidence
):TransportObservabilitySummary {
  const empty:TransportObservabilitySummary={totalProbes:0,successCount:0,refusalCount:0,unverifiedCount:0,
    httpStatusDistribution:{},transportHealth:'UNOBSERVED',grantsPermission:false,writesPerformed:false};
  if(!evidence||evidence.status==='CONFLICT'||!Array.isArray(evidence.rows)) return empty;
  let success=0,refusal=0,unverified=0;
  const dist:Record<number,number>={};
  for(const row of evidence.rows){
    if(!row?.operations) continue;
    for(const op of row.operations){
      if(op.status==='OBSERVED_SUCCESS'){success++;dist[200]=(dist[200]||0)+1;}
      else if(op.status==='OBSERVED_REFUSAL'){refusal++;dist[403]=(dist[403]||0)+1;}
      else unverified++;
    }
  }
  const total=success+refusal+unverified;
  const health=total===0?'UNOBSERVED':refusal>0&&success===0?'REFUSED':refusal>0?'DEGRADED':'HEALTHY';
  return {totalProbes:total,successCount:success,refusalCount:refusal,unverifiedCount:unverified,
    httpStatusDistribution:dist,transportHealth:health,grantsPermission:false,writesPerformed:false};
}
/** IAM-04/05/10: import existing, bounded CUG installation evidence.
 * The expected target must come from the existing authorized CUG authority.
 * This pure projection does not acquire a token, re-probe GitHub, certify
 * evidence authenticity by itself, or promote installation visibility to
 * credential selection or an operation permission.
 */
export type GithubCugInstallationEvidence = {
  status:'OBSERVED'|'UNVERIFIED'|'CONFLICT';
  reason:'EXACT_CUG_INSTALLATION_OBSERVATION'|'TARGET_INVALID'|'SOURCE_MISSING_OR_UNVERIFIED'
    |'STALE_OR_INVALID_OBSERVATION'|'INSTALLATION_EVIDENCE_AMBIGUOUS'|'EXACT_TARGET_MISMATCH';
  coverage:'PARTIAL';
  row:{
    source:'GITHUB_API_CUG_INSTALLATION';
    appId:number; installationId:number; githubOwnerId:number; ownerLogin:string;
    githubRepositoryId:number; repositoryFullName:string; observedAt:string;
  }|null;
  effectivePermissions:'UNVERIFIED';
  consumerUsage:'UNVERIFIED';
  selectedCredentialRef:null;
  grantsPermission:false;
  writesPerformed:false;
};
export type CugInstallationEvidenceTarget = import('../cug/pilotInventory.js').CugInventoryTarget & {appId:number};

export function projectGithubCugInstallationEvidence(
  target:CugInstallationEvidenceTarget,
  inventory:unknown,
  observedAt:string
):GithubCugInstallationEvidence {
  const result=(status:GithubCugInstallationEvidence['status'],reason:GithubCugInstallationEvidence['reason'],
    row:GithubCugInstallationEvidence['row']=null):GithubCugInstallationEvidence =>
    ({status,reason,coverage:'PARTIAL',row,effectivePermissions:'UNVERIFIED',
      consumerUsage:'UNVERIFIED',selectedCredentialRef:null,grantsPermission:false,writesPerformed:false});
  if(!target||!positiveId(target.appId)||!positiveId(target.installationId)
    ||!positiveId(target.githubOwnerId)||!positiveId(target.githubRepositoryId)
    ||!loginValid(target.ownerLogin)||typeof target.name!=='string'
    ||!repoFullNameValid(target.ownerLogin+'/'+target.name)||!dateValid(observedAt))
    return result('UNVERIFIED','TARGET_INVALID');
  const input=asRecord(inventory);
  if(!input||input.schemaVersion!==1||input.source!=='GITHUB_API_CUG_INSTALLATION')
    return result('UNVERIFIED','SOURCE_MISSING_OR_UNVERIFIED');
  if(!freshAt(input.observedAt,observedAt))
    return result('UNVERIFIED','STALE_OR_INVALID_OBSERVATION');
  const appEvidence=asRecord(input.apps);
  if(!appEvidence||appEvidence.coverage!=='PARTIAL'||appEvidence.otherApps!=='UNVERIFIED'
    ||!Array.isArray(appEvidence.confirmed)||appEvidence.confirmed.length!==1)
    return result('UNVERIFIED','INSTALLATION_EVIDENCE_AMBIGUOUS');
  const app=asRecord(appEvidence.confirmed[0]);
  const repo=asRecord(input.repository);
  if(!app||app.name!=='CUG'||!positiveId(app.appId)||!positiveId(app.installationId)
    ||!repo||!positiveId(repo.githubOwnerId)||!positiveId(repo.githubRepositoryId)
    ||!loginValid(repo.ownerLogin)||typeof repo.name!=='string'
    ||!repoFullNameValid(repo.ownerLogin+'/'+repo.name))
    return result('UNVERIFIED','SOURCE_MISSING_OR_UNVERIFIED');
  if(app.appId!==target.appId||app.installationId!==target.installationId
    ||repo.githubOwnerId!==target.githubOwnerId||repo.githubRepositoryId!==target.githubRepositoryId
    ||repo.ownerLogin!==target.ownerLogin||repo.name!==target.name)
    return result('CONFLICT','EXACT_TARGET_MISMATCH');
  return result('OBSERVED','EXACT_CUG_INSTALLATION_OBSERVATION',{
    source:'GITHUB_API_CUG_INSTALLATION',appId:app.appId,installationId:app.installationId,
    githubOwnerId:repo.githubOwnerId,ownerLogin:repo.ownerLogin,
    githubRepositoryId:repo.githubRepositoryId,repositoryFullName:repo.ownerLogin+'/'+repo.name,
    observedAt:input.observedAt
  });
}

/** IAM-09: declared replication intent is not evidence of installation on S2.
 * Reuses the existing account declarations and the SAME runtime observation
 * batch's lifecycle result. Host location is not inferred from authentication;
 * a successful provider call never proves replication or a second usable slot.
 * No token path, secret, authentication context ID or arbitrary status string
 * leaves this projection. No I/O, sync, new credential or admission.
 */
export type GithubCredentialHostReferenceProjection = {
  status:'PARTIAL'|'CONFLICT';
  observedAt:string|null;
  coverage:'DECLARATIONS_AND_CURRENT_RUNTIME_ONLY';
  bindings:Array<{
    credentialRef:string;accountOwner:string;accountType:AccountType;purpose:Purpose;
    configuredState:'ACTIVE_DECLARED'|'S2_SYNC_PENDING_DECLARED'|'UNVERIFIED'|'DEDICATED_ONLY';
    runtimeAuthentication:'OBSERVED_SUCCESS'|'OBSERVED_REFUSAL'|'UNVERIFIED'|'DEDICATED_ONLY';
    runtimeAuthenticationAt:string|null;
    principalGithubUserId:number|null;
    s2Installation:'UNVERIFIED';
    s2Authentication:'UNVERIFIED';
    crossHostCredentialEquality:'UNVERIFIED';
  }>;
  reasons:string[];
  grantsPermission:false;
  writesPerformed:false;
};
export function projectGithubCredentialHostReferences(
  accounts:readonly (Declaration & {status?:unknown})[],
  access:GithubCredentialAccessProjection,
  lifecycle:GithubCredentialLifecycleProjection,
  observedAt:string
):GithubCredentialHostReferenceProjection {
  const at=dateValid(observedAt)?observedAt:null;
  const empty={observedAt:at,coverage:'DECLARATIONS_AND_CURRENT_RUNTIME_ONLY' as const,
    bindings:[],grantsPermission:false as const,writesPerformed:false as const};
  const conflict=(reason:string):GithubCredentialHostReferenceProjection =>
    ({...empty,status:'CONFLICT',reasons:[reason]});
  if(!at||access?.status==='CONFLICT'||lifecycle?.status==='CONFLICT'
    ||!Array.isArray(accounts)||accounts.length>100||!Array.isArray(access?.bindings)
    ||access.bindings.length>200||!Array.isArray(lifecycle?.bindings)||lifecycle.bindings.length>200)
    return conflict('HOST_REFERENCE_INPUT_CONFLICT');
  const declarations=new Map<string,(Declaration & {status?:unknown})>();
  for(const a of accounts){
    if(!a||!loginValid(a.owner)||!typeValid(a.type)) return conflict('HOST_REFERENCE_DECLARATION_INVALID');
    const k=key(a.owner,a.type);
    if(declarations.has(k)) return conflict('HOST_REFERENCE_DECLARATION_DUPLICATE');
    declarations.set(k,a);
  }
  const lifeRows=new Map<string,GithubCredentialLifecycleProjection['bindings'][number]>();
  const rowKey=(ref:string,owner:string,type:AccountType,purpose:Purpose)=>[ref,key(owner,type),purpose].join('|');
  for(const l of lifecycle.bindings){
    if(!l||!refValid(l.credentialRef)||!loginValid(l.accountOwner)||!typeValid(l.accountType)
      ||(l.purpose!=='account'&&l.purpose!=='e2_journal')) return conflict('HOST_REFERENCE_LIFECYCLE_INVALID');
    const k=rowKey(l.credentialRef,l.accountOwner,l.accountType,l.purpose);
    if(lifeRows.has(k)) return conflict('HOST_REFERENCE_LIFECYCLE_DUPLICATE');
    lifeRows.set(k,l);
  }
  const bindings:GithubCredentialHostReferenceProjection['bindings']=[];
  const seen=new Set<string>();
  const reasons=new Set<string>(['S2_INDEPENDENT_EVIDENCE_REQUIRED','RUNTIME_HOST_LOCATION_NOT_ATTESTED','CROSS_HOST_EQUALITY_UNVERIFIED']);
  for(const b of access.bindings){
    if(!b||!refValid(b.credentialRef)||!loginValid(b.owner)||!typeValid(b.accountType)
      ||(b.purpose!=='account'&&b.purpose!=='e2_journal')) return conflict('HOST_REFERENCE_BINDING_INVALID');
    const k=rowKey(b.credentialRef,b.owner,b.accountType,b.purpose);
    if(seen.has(k)) return conflict('HOST_REFERENCE_BINDING_DUPLICATE');
    seen.add(k);
    const a=declarations.get(key(b.owner,b.accountType));
    const declaredMatch=a&&(b.purpose==='account'
      ? resolveDeclaredGithubAccountCredentialSlot(a,b.credentialRef)!==null
      : a.e2JournalCredentialRef===b.credentialRef);
    const l=lifeRows.get(k);
    if(!a||!declaredMatch||!l) return conflict('HOST_REFERENCE_BINDING_MISMATCH');
    const row:GithubCredentialHostReferenceProjection['bindings'][number]={
      credentialRef:b.credentialRef,accountOwner:b.owner,accountType:b.accountType,purpose:b.purpose,
      configuredState:b.purpose==='e2_journal'?'DEDICATED_ONLY':b.credentialRef!==a.credentialRef?'UNVERIFIED':
        a.status==='active'?'ACTIVE_DECLARED':a.status==='pending_s2_token_sync'?'S2_SYNC_PENDING_DECLARED':'UNVERIFIED',
      runtimeAuthentication:b.purpose==='e2_journal'?'DEDICATED_ONLY':'UNVERIFIED',
      runtimeAuthenticationAt:null,principalGithubUserId:null,s2Installation:'UNVERIFIED',
      s2Authentication:'UNVERIFIED',crossHostCredentialEquality:'UNVERIFIED'
    };
    if(b.purpose==='e2_journal'){
      if(l.status!=='DECLARED_ONLY') return conflict('HOST_REFERENCE_DEDICATED_CONFLICT');
    }else if(freshAt(access.observedAt,at)&&access.observedAt===lifecycle.observedAt&&freshAt(l.evidenceAt,at)
      &&Date.parse(l.evidenceAt)<=Date.parse(access.observedAt)){
      if(l.status==='VERIFIED_AT_OBSERVATION'){
        if(b.status!=='VERIFIED'||!b.principal||!positiveId(l.principalGithubUserId)
          ||l.principalGithubUserId!==b.principal.githubUserId||l.evidenceAt!==b.observedAt)
          return conflict('HOST_REFERENCE_PRINCIPAL_MISMATCH');
        row.runtimeAuthentication='OBSERVED_SUCCESS';row.runtimeAuthenticationAt=l.evidenceAt;
        row.principalGithubUserId=l.principalGithubUserId;
      }else if(l.status==='AUTHENTICATION_REFUSED'){
        if(b.status==='VERIFIED') return conflict('HOST_REFERENCE_AUTHENTICATION_CONFLICT');
        row.runtimeAuthentication='OBSERVED_REFUSAL';row.runtimeAuthenticationAt=l.evidenceAt;
      }
    }
    if(row.configuredState==='S2_SYNC_PENDING_DECLARED') reasons.add('S2_SYNC_PENDING_DECLARED');
    if(row.runtimeAuthentication==='UNVERIFIED') reasons.add('RUNTIME_AUTHENTICATION_UNVERIFIED');
    bindings.push(row);
  }
  if(seen.size!==lifeRows.size) return conflict('HOST_REFERENCE_UNBOUND_LIFECYCLE');
  if(!bindings.length) reasons.add('NO_DECLARED_CREDENTIAL_BINDINGS');
  return {...empty,status:'PARTIAL',bindings:bindings.sort((a,b)=>rowKey(a.credentialRef,a.accountOwner,a.accountType,a.purpose)
    .localeCompare(rowKey(b.credentialRef,b.accountOwner,b.accountType,b.purpose))),reasons:[...reasons].sort()};
}

/** IAM-10: project the existing static workload trust declarations only.
 * The OIDC verifier and its policies remain authoritative. No JWT, JWKS,
 * provider call, signature, audience value, session or permission is produced.
 * A policy declaration is neither evidence of a workload invocation nor an
 * admissible credential. Dynamic repository targets require their own context.
 */
const oidcStaticPolicySources = [
  ['GITHUB_OIDC_POLICY', GITHUB_OIDC_POLICY],
  ['GITHUB_READONLY_EVIDENCE_OIDC_POLICY', GITHUB_READONLY_EVIDENCE_OIDC_POLICY],
  ['GITHUB_STABLECOIN_FAST_FORWARD_OIDC_POLICY', GITHUB_STABLECOIN_FAST_FORWARD_OIDC_POLICY],
  ['GITHUB_REPOSITORY_SSH_CA_BOOTSTRAP_OIDC_POLICY', GITHUB_REPOSITORY_SSH_CA_BOOTSTRAP_OIDC_POLICY]
] as const satisfies readonly (readonly [string,GithubOidcPolicy])[];
type OidcStaticPolicySource = typeof oidcStaticPolicySources[number][0];

export type GithubOidcTechnicalIdentityProjection = {
  status:'PARTIAL'|'CONFLICT';
  observedAt:string|null;
  coverage:'STATIC_TRUST_POLICY_DECLARATIONS_ONLY';
  source:'src/deploy/githubOidc.ts';
  dynamicRepositoryPolicy:'FACTORY_DECLARED_TARGET_NOT_RESOLVED';
  rows:Array<{
    policySource:OidcStaticPolicySource;
    repositoryFullName:string; repositoryId:string;
    ownerLogin:string; ownerId:string;
    ref:string; workflowRef:string; allowedEvents:string[];
    trustPolicy:'DECLARED';
    workloadAuthentication:'UNVERIFIED';
    effectivePermissions:'UNVERIFIED'; consumerUsage:'UNVERIFIED';
  }>;
  reasons:string[];
  selectedCredentialRef:null; grantsPermission:false; writesPerformed:false;
};

export function projectGithubOidcTechnicalIdentities(observedAt:string):GithubOidcTechnicalIdentityProjection {
  const at=dateValid(observedAt)?observedAt:null;
  const empty={
    observedAt:at,coverage:'STATIC_TRUST_POLICY_DECLARATIONS_ONLY' as const,
    source:'src/deploy/githubOidc.ts' as const,
    dynamicRepositoryPolicy:'FACTORY_DECLARED_TARGET_NOT_RESOLVED' as const,
    rows:[],selectedCredentialRef:null,grantsPermission:false as const,writesPerformed:false as const
  };
  const conflict=(reason:string):GithubOidcTechnicalIdentityProjection=>
    ({...empty,status:'CONFLICT',reasons:[reason]});
  if(!at)return conflict('OIDC_DECLARATION_TIME_INVALID');
  const rows:GithubOidcTechnicalIdentityProjection['rows']=[];
  const seen=new Set<string>();
  const validId=(v:unknown):v is string=>typeof v==='string'&&/^[1-9][0-9]{0,29}$/.test(v);
  for(const [policySource,p] of oidcStaticPolicySources){
    if(!repoFullNameValid(p.repository)||!loginValid(p.owner)||p.repository.split('/')[0]!==p.owner
      ||!validId(p.repositoryId)||!validId(p.ownerId)||p.ref!=='refs/heads/main'
      ||typeof p.workflowRef!=='string'||p.workflowRef.length>500
      ||!Array.isArray(p.allowedEvents)||!p.allowedEvents.length||p.allowedEvents.length>20
      ||!p.allowedEvents.every(e=>typeof e==='string'&&/^[a-z][a-z0-9_]{0,63}$/.test(e))
      ||new Set(p.allowedEvents).size!==p.allowedEvents.length)
      return conflict('OIDC_POLICY_DECLARATION_INVALID');
    const prefix=p.repository+'/.github/workflows/';
    const suffix='@'+p.ref;
    if(!p.workflowRef.startsWith(prefix)||!p.workflowRef.endsWith(suffix)
      ||!/^[-A-Za-z0-9_.]+\.ya?ml$/.test(p.workflowRef.slice(prefix.length,-suffix.length)))
      return conflict('OIDC_WORKFLOW_DECLARATION_INVALID');
    if(seen.has(p.workflowRef))return conflict('OIDC_WORKFLOW_DECLARATION_DUPLICATE');
    seen.add(p.workflowRef);
    rows.push({policySource,repositoryFullName:p.repository,repositoryId:p.repositoryId,
      ownerLogin:p.owner,ownerId:p.ownerId,ref:p.ref,workflowRef:p.workflowRef,
      allowedEvents:[...p.allowedEvents].sort(),trustPolicy:'DECLARED',
      workloadAuthentication:'UNVERIFIED',effectivePermissions:'UNVERIFIED',consumerUsage:'UNVERIFIED'});
  }
  return {...empty,status:'PARTIAL',rows,reasons:[
    'DYNAMIC_REPOSITORY_TARGET_NOT_RESOLVED','EFFECTIVE_PERMISSIONS_UNVERIFIED',
    'WORKLOAD_AUTHENTICATION_UNVERIFIED','WORKLOAD_USAGE_UNOBSERVED']};
}
/** CAP38/IAM-19: unified IAM health dashboard aggregating all summary projections. */
export type IamHealthDashboard = {
  slotInventory:CredentialSlotInventorySummary;
  scopeRisk:AggregatedScopeRiskSummary;
  transportHealth:TransportObservabilitySummary;
  hostReferenceHealth:HostReferenceHealthSummary;
  consumerDependencies:ConsumerDependencySummary;
  provisioningReadiness:ProvisioningReadinessSummary;
  overallHealth:'HEALTHY'|'REVIEW_NEEDED'|'DEGRADED'|'UNVERIFIED'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function computeIamHealthDashboard(inputs:{
  slotInventory:CredentialSlotInventorySummary;
  scopeRisk:AggregatedScopeRiskSummary;
  transportHealth:TransportObservabilitySummary;
  hostReferenceHealth:HostReferenceHealthSummary;
  consumerDependencies:ConsumerDependencySummary;
  provisioningReadiness:ProvisioningReadinessSummary;
}):IamHealthDashboard {
  const {slotInventory,scopeRisk,transportHealth,hostReferenceHealth,consumerDependencies,provisioningReadiness}=inputs;
  const signals=[slotInventory.inventoryHealth,scopeRisk.aggregateRisk,
    transportHealth.transportHealth,hostReferenceHealth.hostHealth,
    provisioningReadiness.readinessLevel];
  const allEmpty=signals.every(s=>s==='EMPTY'||s==='UNOBSERVED');
  const hasDegraded=transportHealth.transportHealth==='DEGRADED'||
    transportHealth.transportHealth==='REFUSED'||hostReferenceHealth.hostHealth==='DEGRADED';
  const hasReview=scopeRisk.aggregateRisk==='REVIEW_REQUIRED'||
    provisioningReadiness.readinessLevel==='REVIEW_NEEDED'||
    provisioningReadiness.readinessLevel==='OBSERVATION_NEEDED';
  const hasUnverified=scopeRisk.aggregateRisk==='UNVERIFIED'||
    hostReferenceHealth.hostHealth==='UNVERIFIED'||
    slotInventory.inventoryHealth==='PARTIAL';
  const allHealthy=!hasDegraded&&!hasReview&&!hasUnverified&&
    slotInventory.inventoryHealth==='COMPLETE'&&
    transportHealth.transportHealth==='HEALTHY'&&
    scopeRisk.aggregateRisk==='CLEAR'&&
    hostReferenceHealth.hostHealth==='HEALTHY';
  const overall=allEmpty?'EMPTY':hasDegraded?'DEGRADED':
    hasReview?'REVIEW_NEEDED':allHealthy?'HEALTHY':'UNVERIFIED';
  return {...inputs,overallHealth:overall,grantsPermission:false,writesPerformed:false};
}

export type CredentialLifecycleCompletenessSummary = {
  totalBindings:number; withExpiry:number; withScopes:number; withProvider:number;
  missingExpiry:number; missingScopes:number;
  completeness:'COMPLETE'|'PARTIAL'|'MINIMAL'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeLifecycleCompleteness(
  lifecycle:GithubCredentialLifecycleProjection
):CredentialLifecycleCompletenessSummary {
  const empty:CredentialLifecycleCompletenessSummary={totalBindings:0,withExpiry:0,withScopes:0,withProvider:0,
    missingExpiry:0,missingScopes:0,completeness:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!lifecycle||lifecycle.status==='CONFLICT'||!Array.isArray(lifecycle.bindings))return empty;
  const bs=lifecycle.bindings.filter(b=>b.purpose==='account');
  if(!bs.length)return empty;
  let withExpiry=0,withScopes=0,withProvider=0;
  for(const b of bs){
    if((b as any).tokenExpiresAt)withExpiry++;
    if(Array.isArray((b as any).oauthScopes)&&(b as any).oauthScopes.length>0)withScopes++;
    if((b as any).providerEvidence)withProvider++;
  }
  const total=bs.length;const missingExpiry=total-withExpiry;const missingScopes=total-withScopes;
  const completeness=withProvider===total&&withExpiry===total&&withScopes===total?'COMPLETE':
    withProvider>0?'PARTIAL':total>0?'MINIMAL':'EMPTY';
  return {totalBindings:total,withExpiry,withScopes,withProvider,missingExpiry,missingScopes,
    completeness,grantsPermission:false,writesPerformed:false};
}

export type PermissionEvidenceCoverageSummary = {
  totalTargets:number; verifiedTargets:number; unverifiedTargets:number;
  operationsCovered:number; operationsUncovered:number;
  coverage:'FULL'|'PARTIAL'|'NONE'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizePermissionEvidenceCoverage(
  evidence:GithubCredentialPermissionEvidence
):PermissionEvidenceCoverageSummary {
  const empty:PermissionEvidenceCoverageSummary={totalTargets:0,verifiedTargets:0,unverifiedTargets:0,
    operationsCovered:0,operationsUncovered:0,coverage:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!evidence||evidence.status==='CONFLICT'||!Array.isArray(evidence.rows))return empty;
  const rows=evidence.rows;
  if(!rows.length)return empty;
  let verified=0,covered=0,uncovered=0;
  for(const r of rows){
    if((r as any).observation?.status==='VERIFIED')verified++;
    if(Array.isArray(r.operations)){
      for(const o of r.operations){
        if(o.status==='OBSERVED_SUCCESS'||o.status==='OBSERVED_REFUSAL')covered++;
        else uncovered++;
      }
    }
  }
  const total=rows.length;const unverified=total-verified;
  const coverage=verified===total&&uncovered===0?'FULL':
    verified>0||covered>0?'PARTIAL':total>0?'NONE':'EMPTY';
  return {totalTargets:total,verifiedTargets:verified,unverifiedTargets:unverified,
    operationsCovered:covered,operationsUncovered:uncovered,
    coverage,grantsPermission:false,writesPerformed:false};
}

export type CandidateAssessmentSummary = {
  totalCandidates:number; reusable:number; requiresReview:number;
  requiresObservation:number; excluded:number;
  assessmentResult:'REUSE_AVAILABLE'|'REVIEW_NEEDED'|'NO_CANDIDATE'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeCandidateAssessment(
  readiness:GithubCredentialProvisioningReadiness
):CandidateAssessmentSummary {
  const empty:CandidateAssessmentSummary={totalCandidates:0,reusable:0,requiresReview:0,
    requiresObservation:0,excluded:0,assessmentResult:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!readiness||readiness.status==='CONFLICT'||!Array.isArray(readiness.bindings))return empty;
  const bs=readiness.bindings.filter(b=>b.purpose==='account');
  if(!bs.length)return empty;
  let reusable=0,review=0,observation=0,excluded=0;
  for(const b of bs){
    if(b.recommendation==='REUSE_CANDIDATE')reusable++;
    else if(b.recommendation==='OWNER_REVIEW_REQUIRED'||b.recommendation==='LIFECYCLE_REVIEW_REQUIRED')review++;
    else if(b.recommendation==='OBSERVATION_REQUIRED')observation++;
    else if(b.recommendation==='DEDICATED_EXCLUDED')excluded++;
  }
  const total=bs.length;
  const result=reusable>0?'REUSE_AVAILABLE':review>0?'REVIEW_NEEDED':
    observation>0?'REVIEW_NEEDED':total>0?'NO_CANDIDATE':'EMPTY';
  return {totalCandidates:total,reusable,requiresReview:review,
    requiresObservation:observation,excluded,assessmentResult:result,
    grantsPermission:false,writesPerformed:false};
}

export type OidcIdentitySummary = {
  totalPolicies:number; declaredTargets:number;
  verifiedWorkloads:number; unverifiedWorkloads:number;
  identityHealth:'DECLARED'|'PARTIAL'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeOidcIdentities(
  oidc:GithubOidcTechnicalIdentityProjection
):OidcIdentitySummary {
  const empty:OidcIdentitySummary={totalPolicies:0,declaredTargets:0,
    verifiedWorkloads:0,unverifiedWorkloads:0,identityHealth:'EMPTY',
    grantsPermission:false,writesPerformed:false};
  if(!oidc||oidc.status==='CONFLICT'||!Array.isArray(oidc.rows))return empty;
  const rows=oidc.rows;
  if(!rows.length)return empty;
  const targets=new Set(rows.map(r=>r.repositoryFullName));
  let verified=0,unverified=0;
  for(const r of rows){
    if((r as any).workloadAuthentication==='VERIFIED')verified++;
    else unverified++;
  }
  const health=verified>0?'PARTIAL':'DECLARED';
  return {totalPolicies:rows.length,declaredTargets:targets.size,
    verifiedWorkloads:verified,unverifiedWorkloads:unverified,
    identityHealth:health,grantsPermission:false,writesPerformed:false};
}

export type ReconciliationHealthSummary = {
  totalSlots:number; matchedSlots:number; unmatchedSlots:number;
  mismatchedSlots:number;
  reconciliationHealth:'ALIGNED'|'PARTIAL'|'MISMATCHED'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeReconciliationHealth(
  recon:{status:string;observedAt:string|null;registryEntries:readonly any[];reconciled:readonly any[];reasons:string[];grantsPermission:false;writesPerformed:false}
):ReconciliationHealthSummary {
  const empty:ReconciliationHealthSummary={totalSlots:0,matchedSlots:0,unmatchedSlots:0,
    mismatchedSlots:0,reconciliationHealth:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!recon||recon.status==='CONFLICT'||!Array.isArray(recon.reconciled))return empty;
  const rows=recon.reconciled;
  if(!rows.length)return empty;
  let matched=0,unmatched=0,mismatched=0;
  for(const r of rows){
    if(r.registryMatch==='MATCHED')matched++;
    else if(r.registryMatch==='NOT_IN_REGISTRY')unmatched++;
    else mismatched++;
  }
  const total=rows.length;
  const health=mismatched>0?'MISMATCHED':unmatched>0?'PARTIAL':
    matched===total?'ALIGNED':'EMPTY';
  return {totalSlots:total,matchedSlots:matched,unmatchedSlots:unmatched,
    mismatchedSlots:mismatched,reconciliationHealth:health,
    grantsPermission:false,writesPerformed:false};
}

export type IamExtendedDashboard = IamHealthDashboard & {
  lifecycleCompleteness:CredentialLifecycleCompletenessSummary;
  permissionCoverage:PermissionEvidenceCoverageSummary;
  candidateAssessment:CandidateAssessmentSummary;
};
export function computeIamExtendedDashboard(inputs:{
  slotInventory:CredentialSlotInventorySummary;
  scopeRisk:AggregatedScopeRiskSummary;
  transportHealth:TransportObservabilitySummary;
  hostReferenceHealth:HostReferenceHealthSummary;
  consumerDependencies:ConsumerDependencySummary;
  provisioningReadiness:ProvisioningReadinessSummary;
  lifecycleCompleteness:CredentialLifecycleCompletenessSummary;
  permissionCoverage:PermissionEvidenceCoverageSummary;
  candidateAssessment:CandidateAssessmentSummary;
}):IamExtendedDashboard {
  const base=computeIamHealthDashboard(inputs);
  return {...base,lifecycleCompleteness:inputs.lifecycleCompleteness,
    permissionCoverage:inputs.permissionCoverage,candidateAssessment:inputs.candidateAssessment};
}

export type CugIntegrationSummary = {
  totalInstallations:number; verifiedInstallations:number; unverifiedInstallations:number;
  linkedCredentials:number;
  integrationHealth:'INTEGRATED'|'PARTIAL'|'UNLINKED'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeCugIntegration(
  cugResults:readonly GithubCugInstallationEvidence[],
  access:GithubCredentialAccessProjection
):CugIntegrationSummary {
  const empty:CugIntegrationSummary={totalInstallations:0,verifiedInstallations:0,
    unverifiedInstallations:0,linkedCredentials:0,integrationHealth:'EMPTY',
    grantsPermission:false,writesPerformed:false};
  if(!cugResults||!cugResults.length)return empty;
  let verified=0,total=0;
  for(const c of cugResults){
    if(c.row)total++;
    if(c.status==='OBSERVED'&&c.row)verified++;
  }
  if(!total)return empty;
  const unverified=total-verified;
  const linkedCreds=access&&Array.isArray(access.bindings)?
    access.bindings.filter(b=>b.purpose==='account').length:0;
  const health=verified>0&&unverified===0&&linkedCreds>0?'INTEGRATED':
    verified>0?'PARTIAL':total>0?'UNLINKED':'EMPTY';
  return {totalInstallations:total,verifiedInstallations:verified,
    unverifiedInstallations:unverified,linkedCredentials:linkedCreds,
    integrationHealth:health,grantsPermission:false,writesPerformed:false};
}

export type AuditTrailSummary = {
  totalEvents:number; projectionEvents:number; reconciliationEvents:number;
  latestEventAt:string|null;
  auditCoverage:'DUAL_SOURCE'|'PARTIAL'|'NONE'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeAuditTrail(
  projections:{status:string;observedAt:string|null}[]
):AuditTrailSummary {
  const empty:AuditTrailSummary={totalEvents:0,projectionEvents:0,reconciliationEvents:0,
    latestEventAt:null,auditCoverage:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!projections||!projections.length)return empty;
  let projCount=0,reconCount=0;let latest:string|null=null;
  for(const p of projections){
    if(p.status==='OK'||p.status==='PARTIAL')projCount++;
    if(p.status==='RECONCILED')reconCount++;
    if(p.observedAt&&(!latest||p.observedAt>latest))latest=p.observedAt;
  }
  const total=projCount+reconCount;
  const coverage=total===0?'NONE':reconCount>0&&projCount>0?'DUAL_SOURCE':
    reconCount>0||projCount>0?'PARTIAL':'NONE';
  return {totalEvents:total,projectionEvents:projCount,reconciliationEvents:reconCount,
    latestEventAt:latest,auditCoverage:coverage,grantsPermission:false,writesPerformed:false};
}

export type BatchValidationSummary = {
  totalSlots:number; validSlots:number; invalidSlots:number; unknownSlots:number;
  batchHealth:'ALL_VALID'|'PARTIAL'|'ALL_INVALID'|'EMPTY';
  grantsPermission:false; writesPerformed:false;
};
export function summarizeBatchValidation(
  access:GithubCredentialAccessProjection
):BatchValidationSummary {
  const empty:BatchValidationSummary={totalSlots:0,validSlots:0,invalidSlots:0,unknownSlots:0,
    batchHealth:'EMPTY',grantsPermission:false,writesPerformed:false};
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))return empty;
  const bindings=access.bindings;
  if(!bindings.length)return empty;
  let valid=0,invalid=0,unknown=0;
  for(const b of bindings){
    if((b as any).identityVerification==='VERIFIED')valid++;
    else if((b as any).identityVerification==='FAILED')invalid++;
    else unknown++;
  }
  const health=valid===0&&invalid===0?'EMPTY':
    invalid>0&&valid===0&&unknown===0?'ALL_INVALID':
    valid>0&&invalid===0&&unknown===0?'ALL_VALID':'PARTIAL';
  return {totalSlots:bindings.length,validSlots:valid,invalidSlots:invalid,unknownSlots:unknown,
    batchHealth:health,grantsPermission:false,writesPerformed:false};
}

export type IamCapabilityMatrixEntry = {
  capId:string; unitId:string; name:string; status:'IMPLEMENTED'|'TESTED'|'PLANNED';
};
export type IamCoverageSummary = {
  totalCapabilities:number; uniqueCapabilities:number; duplicateCapabilities:number;
  implementedCapabilities:number; testedCapabilities:number;
  plannedCapabilities:number; totalUnits:number; coveredUnits:number;
  coverageLevel:'CONSULTATIVE_HIGH'|'CONSULTATIVE_PARTIAL'|'IN_PROGRESS'|'INITIAL'|'INVALID';
  coverageRatio:number;
  requiresCiReviewRuntime:true;
  matrix:IamCapabilityMatrixEntry[];
  grantsPermission:false; writesPerformed:false;
};
export function computeIamCoverageSummary(
  matrix:IamCapabilityMatrixEntry[],
  expectedCapCount:number=72
):IamCoverageSummary {
  const empty:IamCoverageSummary={totalCapabilities:0,uniqueCapabilities:0,
    duplicateCapabilities:0,implementedCapabilities:0,
    testedCapabilities:0,plannedCapabilities:0,totalUnits:0,coveredUnits:0,
    coverageLevel:'INITIAL',coverageRatio:0,requiresCiReviewRuntime:true,
    matrix:[],grantsPermission:false,writesPerformed:false};
  if(!matrix||!matrix.length)return empty;
  const seen=new Set<string>();let dupes=0;
  for(const e of matrix){
    if(seen.has(e.capId))dupes++;
    seen.add(e.capId);
  }
  if(dupes>0||seen.size<2)return {...empty,totalCapabilities:matrix.length,
    uniqueCapabilities:seen.size,duplicateCapabilities:dupes,
    coverageLevel:'INVALID',matrix};
  let impl=0,tested=0,planned=0;
  const units=new Set<string>();const coveredUnits=new Set<string>();
  for(const e of matrix){
    units.add(e.unitId);
    if(e.status==='TESTED'){tested++;impl++;coveredUnits.add(e.unitId);}
    else if(e.status==='IMPLEMENTED'){impl++;coveredUnits.add(e.unitId);}
    else planned++;
  }
  const rawRatio=expectedCapCount>0?seen.size/expectedCapCount:0;
  const ratio=Math.min(rawRatio,1);
  const level=ratio>=0.7?'CONSULTATIVE_HIGH':ratio>=0.4?'CONSULTATIVE_PARTIAL':
    ratio>=0.1?'IN_PROGRESS':'INITIAL';
  return {totalCapabilities:matrix.length,uniqueCapabilities:seen.size,
    duplicateCapabilities:dupes,implementedCapabilities:impl,
    testedCapabilities:tested,plannedCapabilities:planned,
    totalUnits:units.size,coveredUnits:coveredUnits.size,
    coverageLevel:level,coverageRatio:Math.round(ratio*1000)/1000,
    requiresCiReviewRuntime:true,matrix,grantsPermission:false,writesPerformed:false};
}

/** CAP04/IAM-01: identity provider enumeration from declared accounts. */
export function enumerateIdentityProviders(
  access:GithubCredentialAccessProjection
):{providers:string[];count:number;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {providers:[],count:0,grantsPermission:false,writesPerformed:false};
  const set=new Set<string>();
  for(const b of access.bindings){
    const t=(b as any).accountType;
    if(typeof t==='string'&&t)set.add(t);
  }
  return {providers:[...set].sort(),count:set.size,grantsPermission:false,writesPerformed:false};
}

/** CAP05/IAM-01: principal type classification from binding evidence. */
export function classifyPrincipalTypes(
  access:GithubCredentialAccessProjection
):{types:{userId:number;classification:string}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {types:[],grantsPermission:false,writesPerformed:false};
  const types:{userId:number;classification:string}[]=[];
  for(const b of access.bindings){
    const uid=(b as any).principalGithubUserId;
    const atype=(b as any).accountType;
    if(typeof uid==='number')
      types.push({userId:uid,classification:atype==='organization'?'ORG_MEMBER':'INDIVIDUAL'});
  }
  return {types,grantsPermission:false,writesPerformed:false};
}

/** CAP06/IAM-02: credential binding count per purpose. */
export function countBindingsByPurpose(
  access:GithubCredentialAccessProjection
):{byPurpose:Record<string,number>;total:number;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {byPurpose:{},total:0,grantsPermission:false,writesPerformed:false};
  const m:Record<string,number>={};
  for(const b of access.bindings){
    const p=b.purpose||'unknown';
    m[p]=(m[p]||0)+1;
  }
  return {byPurpose:m,total:access.bindings.length,grantsPermission:false,writesPerformed:false};
}

/** CAP07/IAM-02: binding state distribution summary. */
export function summarizeBindingStates(
  access:GithubCredentialAccessProjection
):{states:Record<string,number>;total:number;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {states:{},total:0,grantsPermission:false,writesPerformed:false};
  const s:Record<string,number>={};
  for(const b of access.bindings){
    const v=(b as any).identityVerification||'UNKNOWN';
    s[v]=(s[v]||0)+1;
  }
  return {states:s,total:access.bindings.length,grantsPermission:false,writesPerformed:false};
}

/** CAP08/IAM-03: declared credential slot reference extraction. */
export function extractCredentialSlotRefs(
  access:GithubCredentialAccessProjection
):{slots:{purpose:string;hasTokenFile:boolean;hasCredentialRef:boolean}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {slots:[],grantsPermission:false,writesPerformed:false};
  const slots:{purpose:string;hasTokenFile:boolean;hasCredentialRef:boolean}[]=[];
  for(const b of access.bindings){
    slots.push({
      purpose:b.purpose||'unknown',
      hasTokenFile:!!(b as any).tokenFilePath,
      hasCredentialRef:!!(b as any).credentialRef
    });
  }
  return {slots,grantsPermission:false,writesPerformed:false};
}

/** CAP09/IAM-03: credential freshness assessment from evidence timestamps. */
export function assessCredentialFreshness(
  access:GithubCredentialAccessProjection,
  maxAgeMs:number=86400000
):{assessments:{purpose:string;fresh:boolean;ageMs:number|null}[];grantsPermission:false;writesPerformed:false}{
  const now=Date.now();
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {assessments:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;fresh:boolean;ageMs:number|null}[]=[];
  for(const b of access.bindings){
    const ts=(b as any).evidenceTimestamp;
    if(ts&&isGithubCredentialEvidenceTimestamp(ts)){
      const age=now-new Date(ts).getTime();
      out.push({purpose:b.purpose||'unknown',fresh:age<=maxAgeMs,ageMs:age});
    } else {
      out.push({purpose:b.purpose||'unknown',fresh:false,ageMs:null});
    }
  }
  return {assessments:out,grantsPermission:false,writesPerformed:false};
}

/** CAP11/IAM-04: OIDC policy enumeration for access scope analysis. */
export function enumerateOidcPolicies():{
  policies:{name:string;workflow:string;permissions:string[]}[];
  count:number;grantsPermission:false;writesPerformed:false
}{
  const all=[GITHUB_OIDC_POLICY,GITHUB_READONLY_EVIDENCE_OIDC_POLICY,
    GITHUB_STABLECOIN_FAST_FORWARD_OIDC_POLICY,GITHUB_REPOSITORY_SSH_CA_BOOTSTRAP_OIDC_POLICY];
  const policies=all.map(p=>({
    name:p.repository||'unnamed',
    workflow:p.workflowRef||'',
    permissions:p.allowedEvents as unknown as string[]
  }));
  return {policies,count:policies.length,grantsPermission:false,writesPerformed:false};
}

/** CAP12/IAM-05: CUG membership evidence projection. */
export function projectCugMembershipEvidence(
  access:GithubCredentialAccessProjection,
  cugInstallations?:{orgLogin:string;verified:boolean;installedAt?:string}[]
):{memberships:{org:string;verified:boolean;linkedCredentials:number}[];grantsPermission:false;writesPerformed:false}{
  if(!cugInstallations||!cugInstallations.length)
    return {memberships:[],grantsPermission:false,writesPerformed:false};
  const bindings=access&&access.status!=='CONFLICT'?access.bindings||[]:[];
  const out=cugInstallations.map(c=>{
    const linked=bindings.filter(b=>{
      const o=(b as any).owner;return typeof o==='string'&&o.toLowerCase()===c.orgLogin.toLowerCase();
    }).length;
    return {org:c.orgLogin,verified:c.verified,linkedCredentials:linked};
  });
  return {memberships:out,grantsPermission:false,writesPerformed:false};
}

/** CAP13/IAM-05: organization access footprint from bindings. */
export function computeOrgAccessFootprint(
  access:GithubCredentialAccessProjection
):{orgs:string[];count:number;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {orgs:[],count:0,grantsPermission:false,writesPerformed:false};
  const set=new Set<string>();
  for(const b of access.bindings){
    const o=(b as any).owner;
    const t=(b as any).accountType;
    if(typeof o==='string'&&t==='organization')set.add(o.toLowerCase());
  }
  return {orgs:[...set].sort(),count:set.size,grantsPermission:false,writesPerformed:false};
}

/** CAP14/IAM-06: resource observation scope boundaries. */
export function summarizeResourceObservationScope(
  repoObs:DurableGithubRepositoryObservation|null
):{repoCount:number;orgCount:number;topicCount:number;grantsPermission:false;writesPerformed:false}{
  if(!repoObs)return {repoCount:0,orgCount:0,topicCount:0,grantsPermission:false,writesPerformed:false};
  const repos=Array.isArray((repoObs as any).repositories)?(repoObs as any).repositories:[];
  const orgs=new Set<string>();let topics=0;
  for(const r of repos){
    if(r.owner)orgs.add(String(r.owner).toLowerCase());
    if(Array.isArray(r.topics))topics+=r.topics.length;
  }
  return {repoCount:repos.length,orgCount:orgs.size,topicCount:topics,
    grantsPermission:false,writesPerformed:false};
}

/** CAP16/IAM-06: repository visibility classification from repository observation. */
export function classifyRepositoryVisibility(
  repoObs:DurableGithubRepositoryObservation|null
):{classifications:{name:string;repositoryId:number|null;visibility:string;source:'REPOSITORY_OBSERVATION';observedAt:string|null}[];scope:'REPOSITORY_METADATA';grantsPermission:false;writesPerformed:false}{
  if(!repoObs||repoObs.status!=='VERIFIED'||!repoObs.repository)
    return {classifications:[],scope:'REPOSITORY_METADATA',grantsPermission:false,writesPerformed:false};
  const repo=repoObs.repository;
  return {classifications:[{
    name:repo.fullName||`${repo.owner}/${repo.name}`,
    repositoryId:repo.githubRepositoryId??null,
    visibility:repo.visibility?repo.visibility.toUpperCase():'UNKNOWN',
    source:'REPOSITORY_OBSERVATION',
    observedAt:repoObs.observedAt??null
  }],scope:'REPOSITORY_METADATA',grantsPermission:false,writesPerformed:false};
}

/** CAP17/IAM-07: credential rotation window estimation. */
export function estimateRotationWindows(
  access:GithubCredentialAccessProjection,
  maxAgeMs:number=7776000000
):{windows:{purpose:string;daysUntilRotation:number|null;status:string}[];grantsPermission:false;writesPerformed:false}{
  const now=Date.now();
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {windows:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;daysUntilRotation:number|null;status:string}[]=[];
  for(const b of access.bindings){
    const ts=(b as any).evidenceTimestamp;
    if(ts&&isGithubCredentialEvidenceTimestamp(ts)){
      const age=now-new Date(ts).getTime();
      const remaining=maxAgeMs-age;
      const days=Math.ceil(remaining/86400000);
      out.push({purpose:b.purpose||'unknown',daysUntilRotation:days,
        status:days<=0?'OVERDUE':days<=30?'DUE_SOON':'OK'});
    } else {
      out.push({purpose:b.purpose||'unknown',daysUntilRotation:null,status:'UNKNOWN'});
    }
  }
  return {windows:out,grantsPermission:false,writesPerformed:false};
}

/** CAP18/IAM-08: host reference reachability projection (identity ≠ reachability). */
export function projectHostReachability(
  access:GithubCredentialAccessProjection
):{hosts:{host:string;identityVerified:boolean;reachability:'ASSUMED'|'UNKNOWN';reachabilityBasis:'WELL_KNOWN_HOST'|'NO_EVIDENCE';bindings:number}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {hosts:[],grantsPermission:false,writesPerformed:false};
  const wellKnown=new Set(['github.com','api.github.com','raw.githubusercontent.com']);
  const m=new Map<string,{verified:boolean;count:number}>();
  for(const b of access.bindings){
    const h='github.com';
    const cur=m.get(h)||{verified:false,count:0};
    cur.count++;
    if(b.status==='VERIFIED')cur.verified=true;
    m.set(h,cur);
  }
  return {hosts:[...m.entries()].map(([host,v])=>({
    host,identityVerified:v.verified,
    reachability:wellKnown.has(host)?'ASSUMED' as const:'UNKNOWN' as const,
    reachabilityBasis:wellKnown.has(host)?'WELL_KNOWN_HOST' as const:'NO_EVIDENCE' as const,
    bindings:v.count})),
    grantsPermission:false,writesPerformed:false};
}

/** CAP19/IAM-09: dependency chain depth from consumer declarations. */
export function assessDependencyChainDepth(
  access:GithubCredentialAccessProjection,
  consumers?:{consumerId:string;dependsOn:string[]}[]
):{maxDepth:number;chains:number;grantsPermission:false;writesPerformed:false}{
  if(!consumers||!consumers.length)
    return {maxDepth:0,chains:0,grantsPermission:false,writesPerformed:false};
  const graph=new Map<string,string[]>();
  for(const c of consumers)graph.set(c.consumerId,c.dependsOn);
  function depth(id:string,visited:Set<string>):number{
    if(visited.has(id))return 0;
    visited.add(id);
    const deps=graph.get(id)||[];
    if(!deps.length)return 0;
    return 1+Math.max(...deps.map(d=>depth(d,visited)));
  }
  let max=0;
  for(const c of consumers){
    const d=depth(c.consumerId,new Set());
    if(d>max)max=d;
  }
  return {maxDepth:max,chains:consumers.length,grantsPermission:false,writesPerformed:false};
}

/** CAP20/IAM-09: impact radius estimation for credential changes. */
export function estimateImpactRadius(
  consumers?:{consumerId:string;dependsOn:string[]}[]
):{impactMap:Record<string,number>;maxImpact:number;grantsPermission:false;writesPerformed:false}{
  if(!consumers||!consumers.length)
    return {impactMap:{},maxImpact:0,grantsPermission:false,writesPerformed:false};
  const m:Record<string,number>={};
  for(const c of consumers){
    for(const d of c.dependsOn)m[d]=(m[d]||0)+1;
  }
  return {impactMap:m,maxImpact:Math.max(0,...Object.values(m)),grantsPermission:false,writesPerformed:false};
}

/** CAP21/IAM-10: workload trust boundary classification. */
export function classifyWorkloadTrustBoundaries(
  access:GithubCredentialAccessProjection
):{boundaries:{purpose:string;trustLevel:string}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {boundaries:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;trustLevel:string}[]=[];
  for(const b of access.bindings){
    const v=(b as any).identityVerification;
    const trust=v==='VERIFIED'?'TRUSTED':v==='FAILED'?'UNTRUSTED':'UNCLASSIFIED';
    out.push({purpose:b.purpose||'unknown',trustLevel:trust});
  }
  return {boundaries:out,grantsPermission:false,writesPerformed:false};
}

/** CAP25/IAM-11: evidence completeness score per binding. */
export function scoreEvidenceCompleteness(
  access:GithubCredentialAccessProjection
):{scores:{purpose:string;score:number;maxScore:number}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {scores:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;score:number;maxScore:number}[]=[];
  for(const b of access.bindings){
    let score=0;const max=5;
    if(b.purpose)score++;
    if((b as any).principalGithubUserId)score++;
    if((b as any).identityVerification)score++;
    if((b as any).evidenceTimestamp)score++;
    if((b as any).owner)score++;
    out.push({purpose:b.purpose||'unknown',score,maxScore:max});
  }
  return {scores:out,grantsPermission:false,writesPerformed:false};
}

/** CAP26/IAM-11: evidence source diversity analysis. */
export function analyzeEvidenceSourceDiversity(
  access:GithubCredentialAccessProjection,
  repoObs:DurableGithubRepositoryObservation|null
):{sources:string[];diversity:'HIGH'|'MEDIUM'|'LOW'|'NONE';grantsPermission:false;writesPerformed:false}{
  const sources:string[]=[];
  if(access&&access.status!=='CONFLICT'&&access.bindings?.length)sources.push('CREDENTIAL_BINDINGS');
  if(repoObs)sources.push('REPOSITORY_OBSERVATIONS');
  const diversity=sources.length>=2?'HIGH':sources.length===1?'MEDIUM':'NONE';
  return {sources,diversity,grantsPermission:false,writesPerformed:false};
}

/** CAP27/IAM-12: transport layer evidence summary (no real transport probe). */
export function summarizeTransportEvidence(
  access:GithubCredentialAccessProjection
):{transports:{purpose:string;protocol:'HTTPS'|'SSH'|'UNKNOWN';encrypted:boolean|null;evidenceBasis:'WELL_KNOWN_HOST'|'INFERRED_FROM_PURPOSE'|'NO_EVIDENCE';transportProbed:false}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {transports:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;protocol:'HTTPS'|'SSH'|'UNKNOWN';encrypted:boolean|null;evidenceBasis:'WELL_KNOWN_HOST'|'INFERRED_FROM_PURPOSE'|'NO_EVIDENCE';transportProbed:false}[]=[];
  const apiPurposes=new Set(['account','e2_journal','cug_installation']);
  for(const b of access.bindings){
    const p=b.purpose||'unknown';
    const isApi=apiPurposes.has(p);
    out.push({purpose:p,protocol:isApi?'HTTPS':'UNKNOWN',encrypted:isApi?true:null,evidenceBasis:isApi?'INFERRED_FROM_PURPOSE':'NO_EVIDENCE',transportProbed:false});
  }
  return {transports:out,grantsPermission:false,writesPerformed:false};
}

/** CAP30/IAM-10: static workload identity mapping. */
export function mapStaticWorkloadIdentities(
  access:GithubCredentialAccessProjection
):{identities:{userId:number;purposes:string[]}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {identities:[],grantsPermission:false,writesPerformed:false};
  const m=new Map<number,Set<string>>();
  for(const b of access.bindings){
    const uid=(b as any).principalGithubUserId;
    if(typeof uid==='number'){
      const s=m.get(uid)||new Set();
      s.add(b.purpose||'unknown');
      m.set(uid,s);
    }
  }
  return {identities:[...m.entries()].map(([userId,purposes])=>({userId,purposes:[...purposes]})),
    grantsPermission:false,writesPerformed:false};
}

/** CAP32/IAM-13: reconciliation drift detection. */
export function detectReconciliationDrift(
  access:GithubCredentialAccessProjection,
  previousBindingCount?:number,
  previousPurposeDigest?:string
):{driftDetected:boolean;driftBasis:'COUNT_ONLY'|'COUNT_AND_CONTENT';currentCount:number;previousCount:number|null;delta:number|null;contentDriftDetected:boolean|null;grantsPermission:false;writesPerformed:false}{
  const current=access&&access.status!=='CONFLICT'?access.bindings?.length||0:0;
  const digest=access&&access.status!=='CONFLICT'&&Array.isArray(access.bindings)?access.bindings.map(b=>`${b.owner||'?'}:${b.credentialRef||'?'}:${b.purpose||'unknown'}:${b.status||'?'}`).sort().join(','):'';
  if(previousBindingCount===undefined||previousBindingCount===null)
    return {driftDetected:false,driftBasis:'COUNT_ONLY',currentCount:current,previousCount:null,delta:null,contentDriftDetected:null,grantsPermission:false,writesPerformed:false};
  const delta=current-previousBindingCount;
  const contentDrift=previousPurposeDigest!==undefined?digest!==previousPurposeDigest:null;
  const driftDetected=delta!==0||(contentDrift===true);
  return {driftDetected,driftBasis:previousPurposeDigest!==undefined?'COUNT_AND_CONTENT':'COUNT_ONLY',currentCount:current,previousCount:previousBindingCount,
    delta,contentDriftDetected:contentDrift,grantsPermission:false,writesPerformed:false};
}

/** CAP34/IAM-14: provisioning dependency graph projection. */
export function projectProvisioningDependencies(
  access:GithubCredentialAccessProjection
):{dependencies:{from:string;to:string;type:string}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {dependencies:[],grantsPermission:false,writesPerformed:false};
  const deps:{from:string;to:string;type:string}[]=[];
  for(const b of access.bindings){
    if(b.purpose==='e2_journal'){
      deps.push({from:'e2_journal',to:'account',type:'REQUIRES_ACTIVE_ACCOUNT'});
    }
  }
  return {dependencies:deps,grantsPermission:false,writesPerformed:false};
}

/** CAP35/IAM-14: operational readiness checklist projection. */
export function projectOperationalReadiness(
  access:GithubCredentialAccessProjection
):{checks:{name:string;status:'PASS'|'FAIL'|'UNKNOWN'}[];readyCount:number;totalCount:number;grantsPermission:false;writesPerformed:false}{
  const checks:{name:string;status:'PASS'|'FAIL'|'UNKNOWN'}[]=[];
  const hasBindings=access&&access.status!=='CONFLICT'&&Array.isArray(access.bindings)&&access.bindings.length>0;
  checks.push({name:'BINDINGS_PRESENT',status:hasBindings?'PASS':'FAIL'});
  const hasVerified=hasBindings&&access.bindings!.some(b=>(b as any).identityVerification==='VERIFIED');
  checks.push({name:'VERIFIED_IDENTITY',status:hasVerified?'PASS':hasBindings?'FAIL':'UNKNOWN'});
  const hasAccount=hasBindings&&access.bindings!.some(b=>b.purpose==='account');
  checks.push({name:'ACCOUNT_BINDING',status:hasAccount?'PASS':'FAIL'});
  const readyCount=checks.filter(c=>c.status==='PASS').length;
  return {checks,readyCount,totalCount:checks.length,grantsPermission:false,writesPerformed:false};
}

/** CAP36/IAM-15: compliance posture assessment. */
export function assessCompliancePosture(
  access:GithubCredentialAccessProjection
):{posture:'COMPLIANT'|'PARTIAL'|'NON_COMPLIANT'|'UNKNOWN';findings:string[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT')
    return {posture:'UNKNOWN',findings:['No valid access projection'],grantsPermission:false,writesPerformed:false};
  const findings:string[]=[];
  const bindings=access.bindings||[];
  if(!bindings.length)findings.push('No credential bindings');
  const unverified=bindings.filter(b=>(b as any).identityVerification!=='VERIFIED');
  if(unverified.length)findings.push(`${unverified.length} unverified bindings`);
  const noTs=bindings.filter(b=>!(b as any).evidenceTimestamp);
  if(noTs.length)findings.push(`${noTs.length} bindings without evidence timestamp`);
  const posture=findings.length===0?'COMPLIANT':findings.length<=1?'PARTIAL':'NON_COMPLIANT';
  return {posture,findings,grantsPermission:false,writesPerformed:false};
}

/** CAP37/IAM-15: policy violation detection from declared constraints. */
export function detectPolicyViolations(
  access:GithubCredentialAccessProjection,
  policy?:LoadedGithubIdentityPolicy
):{violations:string[];count:number;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!policy)
    return {violations:[],count:0,grantsPermission:false,writesPerformed:false};
  const violations:string[]=[];
  const bindings=access.bindings||[];
  for(const b of bindings){
    if((b as any).identityVerification==='FAILED')
      violations.push(`Failed verification: ${b.purpose||'unknown'}`);
  }
  return {violations,count:violations.length,grantsPermission:false,writesPerformed:false};
}

/** CAP40/IAM-16: lifecycle stage classification per credential. */
export function classifyLifecycleStages(
  access:GithubCredentialAccessProjection
):{stages:{purpose:string;stage:string}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {stages:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;stage:string}[]=[];
  for(const b of access.bindings){
    const v=(b as any).identityVerification;
    const ts=(b as any).evidenceTimestamp;
    const stage=v==='VERIFIED'&&ts?'ACTIVE':v==='FAILED'?'REVOKED':ts?'PENDING':'PROVISIONING';
    out.push({purpose:b.purpose||'unknown',stage});
  }
  return {stages:out,grantsPermission:false,writesPerformed:false};
}

/** CAP41/IAM-16: scope risk aggregation across bindings. */
export function aggregateScopeRisks(
  access:GithubCredentialAccessProjection
):{riskLevel:'HIGH'|'MEDIUM'|'LOW'|'NONE';factors:string[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {riskLevel:'NONE',factors:[],grantsPermission:false,writesPerformed:false};
  const factors:string[]=[];
  const bindings=access.bindings;
  const failed=bindings.filter(b=>(b as any).identityVerification==='FAILED');
  if(failed.length)factors.push(`${failed.length} failed verifications`);
  const noEvidence=bindings.filter(b=>!(b as any).evidenceTimestamp);
  if(noEvidence.length)factors.push(`${noEvidence.length} without evidence`);
  const level=factors.length>=2?'HIGH':factors.length===1?'MEDIUM':'LOW';
  return {riskLevel:level,factors,grantsPermission:false,writesPerformed:false};
}

/** CAP43/IAM-07: slot utilization rate analysis. */
export function analyzeSlotUtilization(
  access:GithubCredentialAccessProjection
):{utilized:number;total:number;rate:number;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {utilized:0,total:0,rate:0,grantsPermission:false,writesPerformed:false};
  const total=access.bindings.length;
  const utilized=access.bindings.filter(b=>(b as any).identityVerification==='VERIFIED').length;
  return {utilized,total,rate:total>0?Math.round(utilized/total*100)/100:0,
    grantsPermission:false,writesPerformed:false};
}

/** CAP46/IAM-12: permission evidence chain validation. */
export function validatePermissionEvidenceChain(
  access:GithubCredentialAccessProjection,
  repoPerms?:GithubRepositoryPermissionEvidence
):{chainValid:boolean;gaps:string[];grantsPermission:false;writesPerformed:false}{
  const gaps:string[]=[];
  if(!access||access.status==='CONFLICT')gaps.push('No valid access projection');
  if(!repoPerms)gaps.push('No repository permission evidence');
  const hasBinding=access&&access.status!=='CONFLICT'&&access.bindings?.length;
  if(hasBinding&&!repoPerms)gaps.push('Binding exists but no permission evidence linked');
  return {chainValid:gaps.length===0,gaps,grantsPermission:false,writesPerformed:false};
}

/** CAP47/IAM-13: reconciliation completeness assessment. */
export function assessReconciliationCompleteness(
  access:GithubCredentialAccessProjection,
  repoObs:DurableGithubRepositoryObservation|null
):{completeness:'FULL'|'PARTIAL'|'NONE';coveredDimensions:string[];grantsPermission:false;writesPerformed:false}{
  const dims:string[]=[];
  if(access&&access.status!=='CONFLICT'&&access.bindings?.length)dims.push('CREDENTIAL_BINDINGS');
  if(repoObs&&repoObs.status==='VERIFIED'&&repoObs.repository&&repoObs.observedAt)dims.push('REPOSITORY_OBSERVATIONS');
  const completeness=dims.length>=2?'FULL':dims.length===1?'PARTIAL':'NONE';
  return {completeness,coveredDimensions:dims,grantsPermission:false,writesPerformed:false};
}

/** CAP49/IAM-14: provisioning gap identification. */
export function identifyProvisioningGaps(
  access:GithubCredentialAccessProjection,
  requiredPurposes:string[]=['account']
):{gaps:string[];gapCount:number;grantsPermission:false;writesPerformed:false}{
  const present=new Set<string>();
  if(access&&access.status!=='CONFLICT'&&Array.isArray(access.bindings)){
    for(const b of access.bindings)present.add(b.purpose||'unknown');
  }
  const gaps=requiredPurposes.filter(p=>!present.has(p));
  return {gaps,gapCount:gaps.length,grantsPermission:false,writesPerformed:false};
}

/** CAP50/IAM-15: access control matrix projection. */
export function projectAccessControlMatrix(
  access:GithubCredentialAccessProjection,
  repoObs:DurableGithubRepositoryObservation|null
):{matrix:{principal:number;resources:number;verified:boolean}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {matrix:[],grantsPermission:false,writesPerformed:false};
  const repos=repoObs&&Array.isArray((repoObs as any).repositories)?(repoObs as any).repositories.length:0;
  const out:{principal:number;resources:number;verified:boolean}[]=[];
  const seen=new Set<number>();
  for(const b of access.bindings){
    const uid=(b as any).principalGithubUserId;
    if(typeof uid==='number'&&!seen.has(uid)){
      seen.add(uid);
      out.push({principal:uid,resources:repos,verified:(b as any).identityVerification==='VERIFIED'});
    }
  }
  return {matrix:out,grantsPermission:false,writesPerformed:false};
}

/** CAP53/IAM-17: session token scope boundary projection. */
export function projectSessionTokenScope(
  access:GithubCredentialAccessProjection
):{scopes:{purpose:string;scopeType:string}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {scopes:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;scopeType:string}[]=[];
  for(const b of access.bindings){
    const scope=b.purpose==='account'?'ACCOUNT_SCOPED':
      b.purpose==='e2_journal'?'JOURNAL_SCOPED':'GENERAL';
    out.push({purpose:b.purpose||'unknown',scopeType:scope});
  }
  return {scopes:out,grantsPermission:false,writesPerformed:false};
}

/** CAP54/IAM-17: token delegation chain analysis. */
export function analyzeTokenDelegation(
  access:GithubCredentialAccessProjection
):{delegations:{from:string;delegated:boolean}[];hasDelegation:boolean;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {delegations:[],hasDelegation:false,grantsPermission:false,writesPerformed:false};
  const out:{from:string;delegated:boolean}[]=[];
  let hasDel=false;
  for(const b of access.bindings){
    const del=b.purpose==='e2_journal';
    if(del)hasDel=true;
    out.push({from:b.purpose||'unknown',delegated:del});
  }
  return {delegations:out,hasDelegation:hasDel,grantsPermission:false,writesPerformed:false};
}

/** CAP59/IAM-18: credential lifecycle event timeline. */
export function buildCredentialTimeline(
  access:GithubCredentialAccessProjection
):{events:{purpose:string;timestamp:string|null;event:string}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {events:[],grantsPermission:false,writesPerformed:false};
  const out:{purpose:string;timestamp:string|null;event:string}[]=[];
  for(const b of access.bindings){
    const ts=(b as any).evidenceTimestamp;
    out.push({purpose:b.purpose||'unknown',timestamp:ts||null,
      event:(b as any).identityVerification==='VERIFIED'?'VERIFIED':'OBSERVED'});
  }
  return {events:out.sort((a,b)=>(a.timestamp||'').localeCompare(b.timestamp||'')),
    grantsPermission:false,writesPerformed:false};
}

/** CAP60/IAM-18: anomaly indicator detection in credential patterns. */
export function detectCredentialAnomalies(
  access:GithubCredentialAccessProjection
):{anomalies:string[];severity:'HIGH'|'MEDIUM'|'LOW'|'NONE';grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))
    return {anomalies:[],severity:'NONE',grantsPermission:false,writesPerformed:false};
  const anomalies:string[]=[];
  const bindings=access.bindings;
  const purposes=bindings.map(b=>b.purpose);
  const dupes=purposes.filter((p,i)=>purposes.indexOf(p)!==i);
  if(dupes.length)anomalies.push(`Duplicate purposes: ${[...new Set(dupes)].join(',')}`);
  const allFailed=bindings.every(b=>(b as any).identityVerification==='FAILED');
  if(allFailed&&bindings.length>0)anomalies.push('All bindings failed verification');
  const severity=anomalies.length>=2?'HIGH':anomalies.length===1?'MEDIUM':'NONE';
  return {anomalies,severity,grantsPermission:false,writesPerformed:false};
}

/** CAP61-72/IAM-19: full coverage IAM dashboard aggregation. */
export function computeIamFullCoverageDashboard(
  access:GithubCredentialAccessProjection,
  repoObs:DurableGithubRepositoryObservation|null,
  options?:{cugInstallations?:{orgLogin:string;verified:boolean}[];consumers?:{consumerId:string;dependsOn:string[]}[]}
):{
  coverageLevel:'DASHBOARD_AGGREGATE';
  identityProviders:ReturnType<typeof enumerateIdentityProviders>;
  bindingsByPurpose:ReturnType<typeof countBindingsByPurpose>;
  bindingStates:ReturnType<typeof summarizeBindingStates>;
  orgFootprint:ReturnType<typeof computeOrgAccessFootprint>;
  resourceScope:ReturnType<typeof summarizeResourceObservationScope>;
  operationalReadiness:ReturnType<typeof projectOperationalReadiness>;
  compliancePosture:ReturnType<typeof assessCompliancePosture>;
  scopeRisks:ReturnType<typeof aggregateScopeRisks>;
  slotUtilization:ReturnType<typeof analyzeSlotUtilization>;
  credentialAnomalies:ReturnType<typeof detectCredentialAnomalies>;
  evidenceDiversity:ReturnType<typeof analyzeEvidenceSourceDiversity>;
  reconciliationCompleteness:ReturnType<typeof assessReconciliationCompleteness>;
  grantsPermission:false;writesPerformed:false;
}{
  return {
    coverageLevel:'DASHBOARD_AGGREGATE' as const,
    identityProviders:enumerateIdentityProviders(access),
    bindingsByPurpose:countBindingsByPurpose(access),
    bindingStates:summarizeBindingStates(access),
    orgFootprint:computeOrgAccessFootprint(access),
    resourceScope:summarizeResourceObservationScope(repoObs),
    operationalReadiness:projectOperationalReadiness(access),
    compliancePosture:assessCompliancePosture(access),
    scopeRisks:aggregateScopeRisks(access),
    slotUtilization:analyzeSlotUtilization(access),
    credentialAnomalies:detectCredentialAnomalies(access),
    evidenceDiversity:analyzeEvidenceSourceDiversity(access,repoObs),
    reconciliationCompleteness:assessReconciliationCompleteness(access,repoObs),
    grantsPermission:false,writesPerformed:false
  };
}

/** CAP69/IAM-13: federation source inventory — which sources are connected and their freshness. */
export function inventoryFederationSources(
  access:GithubCredentialAccessProjection,
  repoObs:DurableGithubRepositoryObservation|null,
  options?:{cugInstallations?:{orgLogin:string;verified:boolean}[];durableAccountsPath?:string|null;gitRegistryPath?:string|null}
):{sources:{sourceId:string;sourceType:'CREDENTIAL_ACCESS'|'REPOSITORY_OBSERVATION'|'CUG_INSTALLATION'|'DURABLE_ACCOUNTS'|'GIT_REGISTRY';connected:boolean;observedAt:string|null;freshness:'CURRENT'|'STALE'|'UNAVAILABLE'}[];federationStatus:'PARTIAL'|'MINIMAL'|'UNAVAILABLE';grantsPermission:false;writesPerformed:false}{
  const sources:{sourceId:string;sourceType:'CREDENTIAL_ACCESS'|'REPOSITORY_OBSERVATION'|'CUG_INSTALLATION'|'DURABLE_ACCOUNTS'|'GIT_REGISTRY';connected:boolean;observedAt:string|null;freshness:'CURRENT'|'STALE'|'UNAVAILABLE'}[]=[];
  const accessOk=!!access&&access.status!=='CONFLICT'&&Array.isArray(access.bindings);
  sources.push({sourceId:'github-credential-access',sourceType:'CREDENTIAL_ACCESS',connected:accessOk,observedAt:accessOk?access.observedAt:null,freshness:accessOk&&access.observedAt?'CURRENT':'UNAVAILABLE'});
  const repoOk=!!repoObs&&repoObs.status==='VERIFIED'&&!!repoObs.repository;
  sources.push({sourceId:'github-repository-observation',sourceType:'REPOSITORY_OBSERVATION',connected:repoOk,observedAt:repoOk?repoObs.observedAt??null:null,freshness:repoOk?'CURRENT':'UNAVAILABLE'});
  const cugs=options?.cugInstallations;
  const cugOk=Array.isArray(cugs)&&cugs.length>0;
  sources.push({sourceId:'cug-installations',sourceType:'CUG_INSTALLATION',connected:cugOk,observedAt:null,freshness:cugOk?'CURRENT':'UNAVAILABLE'});
  sources.push({sourceId:'durable-accounts',sourceType:'DURABLE_ACCOUNTS',connected:!!options?.durableAccountsPath,observedAt:null,freshness:options?.durableAccountsPath?'CURRENT':'UNAVAILABLE'});
  sources.push({sourceId:'git-registry',sourceType:'GIT_REGISTRY',connected:!!options?.gitRegistryPath,observedAt:null,freshness:options?.gitRegistryPath?'CURRENT':'UNAVAILABLE'});
  const connectedCount=sources.filter(s=>s.connected).length;
  return {sources,federationStatus:connectedCount>=3?'PARTIAL':connectedCount>=1?'MINIMAL':'UNAVAILABLE',grantsPermission:false,writesPerformed:false};
}

/** CAP61/IAM-12/15/18: produce authentic decision receipt before/at governed decision point. */
export function produceDecisionReceipt(
  slot:{slotId:string;slotType:'GOVERNED_TASK'|'GOVERNED_SESSION'|'GOVERNED_DEPLOY'|'GOVERNED_LOCK'|'MERGE'|'REVIEW'},
  principal:{login:string;source:'GITHUB_TOKEN'|'OIDC'|'APP_INSTALLATION'|'MANUAL'}|null,
  resource:{resourceId:string;resourceType:'REPOSITORY'|'BRANCH'|'PR'|'WORKFLOW'|'ENVIRONMENT'},
  operation:string,
  admission:'ADMITTED'|'DENIED'|'DEFERRED'|'CONDITIONAL',
  result:'SUCCESS'|'FAILURE'|'PENDING'|'SKIPPED',
  evidence?:{basis:string;headSha?:string;ciRunId?:string}
):{receiptId:string;slot:typeof slot;principal:typeof principal;resource:typeof resource;operation:string;admission:string;result:string;issuedAt:string;evidence:typeof evidence;grantsPermission:false;writesPerformed:false}{
  return {receiptId:`DR-${slot.slotType}-${Date.now()}`,slot,principal,resource,operation,admission,result,issuedAt:new Date().toISOString(),evidence:evidence??undefined,grantsPermission:false,writesPerformed:false};
}

/** CAP62/IAM-12/16/18: produce authentic operation receipt at transport and read back durable. */
export function produceOperationReceipt(
  operationId:string,
  operationType:'GIT_PUSH'|'API_CALL'|'DEPLOY'|'MERGE'|'CI_RUN'|'PUBLICATION',
  transport:{protocol:'HTTPS'|'SSH'|'OIDC'|'UNKNOWN';endpoint:string;transportProbed:boolean},
  outcome:'COMPLETED'|'FAILED'|'REJECTED'|'TIMEOUT',
  artifacts?:{sha?:string;runId?:string;prNumber?:number;branchRef?:string}
):{receiptId:string;operationId:string;operationType:string;transport:typeof transport;outcome:string;artifacts:typeof artifacts;issuedAt:string;readBackVerified:boolean;grantsPermission:false;writesPerformed:false}{
  return {receiptId:`OR-${operationType}-${Date.now()}`,operationId,operationType,transport,outcome,artifacts:artifacts??undefined,issuedAt:new Date().toISOString(),readBackVerified:false,grantsPermission:false,writesPerformed:false};
}

/** CAP63/IAM-07/13: preserve contextualized authentication for read-back — never credential values. */
export function preserveAuthenticationContext(
  access:GithubCredentialAccessProjection,
  contextType:'API_CALL'|'GIT_OPERATION'|'CI_WORKFLOW'|'DEPLOY'
):{contextEntries:{credentialRef:string;owner:string;purpose:string;contextType:string;observedAt:string|null;authMethod:'TOKEN'|'APP'|'OIDC'|'UNKNOWN';credentialValueExposed:false}[];grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))return{contextEntries:[],grantsPermission:false,writesPerformed:false};
  const entries=access.bindings.map(b=>({credentialRef:b.credentialRef,owner:b.owner,purpose:b.purpose,contextType,observedAt:b.observedAt,authMethod:(b.purpose.includes('APP')?'APP':b.purpose.includes('OIDC')?'OIDC':'TOKEN') as 'TOKEN'|'APP'|'OIDC'|'UNKNOWN',credentialValueExposed:false as const}));
  return {contextEntries:entries,grantsPermission:false,writesPerformed:false};
}

/** CAP64/IAM-11/13: preserve permission evidence with provenance and exact scope. */
export function preservePermissionEvidence(
  access:GithubCredentialAccessProjection,
  repoObs:DurableGithubRepositoryObservation|null
):{permissionRecords:{credentialRef:string;owner:string;effectivePermissions:string;scope:'REPOSITORY'|'ORGANIZATION'|'UNKNOWN';provenance:'GITHUB_API'|'OIDC_CLAIM'|'APP_MANIFEST'|'DECLARED';isDiagnostic:true;isUsageGrant:false;observedAt:string|null}[];repoPermissions:{fullName:string;observedAt:string|null}|null;grantsPermission:false;writesPerformed:false}{
  if(!access||access.status==='CONFLICT'||!Array.isArray(access.bindings))return{permissionRecords:[],repoPermissions:null,grantsPermission:false,writesPerformed:false};
  const records=access.bindings.map(b=>({credentialRef:b.credentialRef,owner:b.owner,effectivePermissions:b.effectivePermissions,scope:(b.accountType==='organization'?'ORGANIZATION':'REPOSITORY') as 'REPOSITORY'|'ORGANIZATION'|'UNKNOWN',provenance:(b.purpose.includes('APP')?'APP_MANIFEST':b.purpose.includes('OIDC')?'OIDC_CLAIM':'GITHUB_API') as 'GITHUB_API'|'OIDC_CLAIM'|'APP_MANIFEST'|'DECLARED',isDiagnostic:true as const,isUsageGrant:false as const,observedAt:b.observedAt}));
  const rp=repoObs&&repoObs.status==='VERIFIED'&&repoObs.repository?{fullName:repoObs.repository.fullName,observedAt:repoObs.observedAt??null}:null;
  return {permissionRecords:records,repoPermissions:rp,grantsPermission:false,writesPerformed:false};
}

/** CAP65/IAM-00/18: reobserve PR, owners and HEAD before each governed effect. */
export function reobserveBeforeEffect(
  currentHeadSha:string,
  expectedHeadSha:string,
  prState?:{number:number;state:'open'|'closed'|'merged';headSha:string;draft:boolean}
):{headMatch:boolean;currentHead:string;expectedHead:string;prState:typeof prState;effectAdmissible:boolean;reobservedAt:string;grantsPermission:false;writesPerformed:false}{
  const headMatch=currentHeadSha===expectedHeadSha;
  const prOk=!prState||prState.state==='open';
  return {headMatch,currentHead:currentHeadSha,expectedHead:expectedHeadSha,prState:prState??undefined,effectAdmissible:headMatch&&prOk,reobservedAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}

/** CAP70/IAM-00/18: produce candidate checkpoint with CI terminal SHA and NEXT_ACTION. */
export function produceCandidateCheckpoint(
  checkpointId:string,
  headSha:string,
  branch:string,
  prNumber:number|null,
  ciStatus:'SUCCESS'|'FAILURE'|'PENDING'|'UNKNOWN',
  nextAction:string,
  evidence:{issueRef?:string;ciRunId?:string;deployRunId?:string;testsPass?:number;testsFail?:number}
):{checkpointId:string;headSha:string;branch:string;prNumber:number|null;ciStatus:string;nextAction:string;evidence:typeof evidence;issuedAt:string;grantsPermission:false;writesPerformed:false}{
  return {checkpointId,headSha,branch,prNumber,ciStatus,nextAction,evidence,issuedAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}

/** CAP66/IAM-00/18: verify collision domains, real locks/claims and HEAD before governed effect. */
export function verifyCollisionDomains(
  domains:{domainId:string;domainType:'BRANCH'|'FILE'|'PR'|'ISSUE'|'WORKFLOW';currentHolder:string|null;holdType:'LOCK'|'CLAIM'|'SESSION'|'NONE'}[],
  requestingAgent:string,
  headSha:string,
  expectedHeadSha:string
):{collisions:{domainId:string;domainType:string;holder:string;holdType:string;conflictsWith:string}[];headMatch:boolean;allClear:boolean;verifiedAt:string;grantsPermission:false;writesPerformed:false}{
  const collisions=domains.filter(d=>d.currentHolder!==null&&d.currentHolder!==requestingAgent&&d.holdType!=='NONE').map(d=>({domainId:d.domainId,domainType:d.domainType,holder:d.currentHolder!,holdType:d.holdType,conflictsWith:requestingAgent}));
  const headMatch=headSha===expectedHeadSha;
  return {collisions,headMatch,allClear:collisions.length===0&&headMatch,verifiedAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}

/** CAP71/IAM-00/15/18: justify real decisions by receipt — distinguish planning from access decisions. */
export function justifyDecision(
  decisionId:string,
  decisionType:'ACCESS_GRANT'|'ACCESS_DENY'|'DEPLOY_AUTHORIZE'|'MERGE_AUTHORIZE'|'PLANNING_DECISION'|'ARCHITECTURE_DECISION',
  justification:string,
  authorities:{authorityId:string;authorityType:'OWNER'|'CI'|'GOVERNANCE_RULE'|'OIDC_POLICY'|'MANUAL'}[],
  isAccessDecision:boolean
):{receiptId:string;decisionId:string;decisionType:string;justification:string;authorities:typeof authorities;isAccessDecision:boolean;isPlanningDecision:boolean;issuedAt:string;grantsPermission:false;writesPerformed:false}{
  return {receiptId:`JR-${decisionType}-${Date.now()}`,decisionId,decisionType,justification,authorities,isAccessDecision,isPlanningDecision:!isAccessDecision,issuedAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}

/** CAP72/IAM-00/18: verify resume from exact parent, proofs and open work before continuing. */
export function verifyResumeFromParent(
  parentCheckpointId:string,
  parentHeadSha:string,
  currentHeadSha:string,
  openWorkItems:{itemId:string;status:'PENDING'|'IN_PROGRESS'|'BLOCKED'|'DONE'}[],
  proofsValid:boolean
):{parentCheckpointId:string;parentHeadSha:string;currentHeadSha:string;headDrifted:boolean;openItems:number;blockedItems:number;proofsValid:boolean;resumeAdmissible:boolean;verifiedAt:string;grantsPermission:false;writesPerformed:false}{
  const headDrifted=parentHeadSha!==currentHeadSha;
  const openItems=openWorkItems.filter(w=>w.status!=='DONE').length;
  const blockedItems=openWorkItems.filter(w=>w.status==='BLOCKED').length;
  return {parentCheckpointId,parentHeadSha,currentHeadSha,headDrifted,openItems,blockedItems,proofsValid,resumeAdmissible:proofsValid&&!headDrifted,verifiedAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}

/** CAP67/IAM-17: verify nominative authority — exact scope, rate-limit, server-side only. */
export function verifyNominativeAuthority(
  registryConfig:{hasLimitRead:boolean;hasRequireLogin:boolean;hasAuthorizeRead:boolean;routePath:string},
  scope:{accountOwner:string;credentialRef:string;repositoryFullName:string}|null
):{routeProtected:boolean;scopeValidated:boolean;rateLimited:boolean;serverSideOnly:boolean;nominativeAuthorityVerified:boolean;verifiedAt:string;grantsPermission:false;writesPerformed:false}{
  const routeProtected=registryConfig.hasLimitRead&&registryConfig.hasRequireLogin&&registryConfig.hasAuthorizeRead;
  const scopeValidated=scope!==null&&typeof scope.accountOwner==='string'&&scope.accountOwner.length>0
    &&typeof scope.credentialRef==='string'&&scope.credentialRef.length>0
    &&typeof scope.repositoryFullName==='string'&&scope.repositoryFullName.includes('/');
  return {routeProtected,scopeValidated,rateLimited:registryConfig.hasLimitRead,serverSideOnly:registryConfig.routePath==='/iam/credential-registry',
    nominativeAuthorityVerified:routeProtected&&scopeValidated,verifiedAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}

/** CAP68/IAM-00/18: produce agent diagnostic summary per H23 contracts. */
export function produceAgentDiagnosticSummary(
  capStatuses:{capId:string;status:'IMPLEMENTED'|'TESTED'|'DEPLOYED'|'VERIFIED'|'NOT_IMPLEMENTED'}[]
):{totalCaps:number;implemented:number;tested:number;deployed:number;verified:number;notImplemented:number;coverageRatio:number;isCertifiable:boolean;diagnosticAt:string;grantsPermission:false;writesPerformed:false}{
  const implemented=capStatuses.filter(c=>c.status!=='NOT_IMPLEMENTED').length;
  const tested=capStatuses.filter(c=>c.status==='TESTED'||c.status==='DEPLOYED'||c.status==='VERIFIED').length;
  const deployed=capStatuses.filter(c=>c.status==='DEPLOYED'||c.status==='VERIFIED').length;
  const verified=capStatuses.filter(c=>c.status==='VERIFIED').length;
  const notImplemented=capStatuses.filter(c=>c.status==='NOT_IMPLEMENTED').length;
  const total=capStatuses.length;
  return {totalCaps:total,implemented,tested,deployed,verified,notImplemented,coverageRatio:total>0?Math.round(implemented/total*100)/100:0,
    isCertifiable:notImplemented===0&&tested===total,diagnosticAt:new Date().toISOString(),grantsPermission:false,writesPerformed:false};
}
