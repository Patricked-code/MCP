import type { LiveStateSnapshot } from '../liveState/types.js';
import { GITHUB_OIDC_POLICY } from './githubOidc.js';

export const G1_REPOSITORY = GITHUB_OIDC_POLICY.repository;
export const G1_MANIFEST = 'PRODUCTION_STATE.json';
const SHA = /^[0-9a-f]{40}$/;
const IMAGE = /^sha256:[0-9a-f]{64}$/;
// Read-only projection of existing authorities; no new store and no claim
// that the dynamic registries or Markdown semantics have been certified.
export type G1AuthorityEvidence = Readonly<{
  schemaVersion: 1;
  sha: string;
  observedAt: string;
  stateVersion: number;
  inventoryDigest: string;
  documentationDigest: string;
  governanceDigest: string;
  testSuiteDigest: string;
  catalogueDigest: string;
  toolCount: number;
  // Optional bounded diagnostic components for sourceDigest differences.
  architectureDigest?: string;
  sourceGeneratedAt?: string;
}>;
const DIGEST = /^[0-9a-f]{64}$/;
export function projectG1AuthorityEvidence(state: LiveStateSnapshot, sha: string): G1AuthorityEvidence | null {
  const i=state.inventory, g=state.governance, a=state.auditBaseline, c=state.capabilities;
  if (!i || !g || !a || !c || i.status!=='CURRENT' || g.status!=='CURRENT' || a.status!=='CURRENT' || c.status!=='CURRENT'
    || i.evidenceHead!==sha || a.evidenceHead!==sha || a.runtimeRevision!==sha || !a.valid || a.invalidReasons.length
    || i.contradictions.length || g.contradictions.length || c.contradictions.length
    || i.sourceDigest!==a.sourceDigest || i.governance.digest!==g.digest || g.digest!==a.governanceDigest
    || i.testSuiteDigest!==a.testSuiteDigest || c.catalogueDigest!==a.catalogueDigest
    || !Number.isSafeInteger(state.stateVersion) || state.stateVersion<1
    || !Number.isSafeInteger(c.registeredToolCount) || c.registeredToolCount<1) return null;
  const inventoryDigest=i.sourceDigest, documentationDigest=i.documentation.digest, governanceDigest=g.digest,
    testSuiteDigest=i.testSuiteDigest, catalogueDigest=c.catalogueDigest;
  if (!inventoryDigest || !documentationDigest || !governanceDigest || !testSuiteDigest || !catalogueDigest
    || ![inventoryDigest,documentationDigest,governanceDigest,testSuiteDigest,catalogueDigest].every(x=>DIGEST.test(x))) return null;
  return {schemaVersion:1,sha,observedAt:state.generatedAt,stateVersion:state.stateVersion,
    inventoryDigest,documentationDigest,governanceDigest,testSuiteDigest,catalogueDigest,toolCount:c.registeredToolCount,
    ...(typeof i.architecture?.digest==='string'&&DIGEST.test(i.architecture.digest)?{architectureDigest:i.architecture.digest}:{}),
    ...(typeof i.generatedAt==='string'&&i.generatedAt.length<=40&&Number.isFinite(Date.parse(i.generatedAt))?{sourceGeneratedAt:i.generatedAt}:{})};
}
export type G1Drift = {
  status: 'DRIFT'; sha: string; observedAt: string; stateVersion: number; imageId: string;
  declaredGithubSha: string; declaredS1Sha: string;
  authorityEvidence?: G1AuthorityEvidence;
};
export type G1Evidence = G1Drift | { status: 'ALIGNED'; authorityEvidence?: G1AuthorityEvidence } | { status: 'UNVERIFIED'; reasonCodes?: readonly string[] };

const G1_RECONCILE_BRANCH_PREFIX = 'mcp/docs-reconcile-';

// Close stale documentary reconciliation PRs whose branch targets a SHA
// that is no longer the deployed HEAD, so they cannot block the creation
// of a new correction PR for the current SHA. GitHub's `head` filter only
// matches a complete branch name, so the open PRs are listed and filtered here.
// Only the robot's own PRs are closed; any other one still blocks for review.
export async function closeStaleG1Corrections(
  get: (path: string) => Promise<unknown>,
  patch: (path: string, body: unknown) => Promise<unknown>,
  currentSha: string
): Promise<number[]> {
  if (!SHA.test(currentSha)) throw Error('g1_invalid_current_sha');
  const root = '/repos/' + G1_REPOSITORY + '/pulls';
  const stale: Array<{ number: number; branchSha: string; body: string }> = [];
  for (let page = 1; page <= 5; page++) {
    const prs = await get(root + '?state=open&base=main&sort=created&direction=asc&per_page=100&page=' + page);
    if (!Array.isArray(prs) || prs.length > 100) throw Error('g1_invalid_pr_list');
    for (const pr of prs) {
      const number = pr?.number, headRef = pr?.head?.ref;
      if (!Number.isSafeInteger(number) || number < 1 || typeof headRef !== 'string' || !headRef.startsWith(G1_RECONCILE_BRANCH_PREFIX)
        || pr.head.repo?.full_name !== G1_REPOSITORY || pr.user?.type !== 'Bot') continue;
      const branchSha = headRef.slice(G1_RECONCILE_BRANCH_PREFIX.length);
      if (SHA.test(branchSha) && branchSha !== currentSha) stale.push({ number, branchSha, body: typeof pr.body === 'string' ? pr.body + '\n\n' : '' });
    }
    if (prs.length < 100) break;
  }
  for (const { number, branchSha, body } of stale) {
    await patch(root + '/' + number, { state: 'closed', body: body
      + 'Closed automatically: stale documentary reconciliation for ' + branchSha.slice(0, 12)
      + ', superseded by deployed SHA ' + currentSha.slice(0, 12) + '.' });
  }
  return stale.map(pr => pr.number);
}

// Use the base repository's file list so manually named and fork PRs are visible.
// Never interpret unavailable or truncated file data as absence of a collision.
export async function findG1OpenCorrection(get: (path: string) => Promise<unknown>, excludedNumber?: number): Promise<number | null> {
  if (excludedNumber !== undefined && (!Number.isSafeInteger(excludedNumber) || excludedNumber < 1)) throw Error('g1_invalid_excluded_pr');
  const pageSize = 100;
  const seen = new Set<number>();
  const query = (page: number) => 'per_page=' + pageSize + '&page=' + page;
  const root = '/repos/' + G1_REPOSITORY + '/pulls';
  for (let page = 1; page <= 5; page++) {
    const prs = await get(root + '?state=open&base=main&sort=created&direction=asc&' + query(page));
    if (!Array.isArray(prs) || prs.length > pageSize) throw new Error('g1_invalid_pr_list');
    for (const pr of prs) {
      const number = pr?.number;
      if (!Number.isSafeInteger(number) || number < 1 || seen.has(number)) throw new Error('g1_invalid_pr_number');
      seen.add(number);
      if (number === excludedNumber) continue;
      for (let filePage = 1; filePage <= 10; filePage++) {
        const files = await get(root + '/' + number + '/files?' + query(filePage));
        if (!Array.isArray(files) || files.length > pageSize || (filePage === 1 && files.length === 0)) {
          throw new Error('g1_invalid_pr_file_list');
        }
        for (const file of files) {
          if (typeof file?.filename !== 'string' || !file.filename || typeof file.status !== 'string'
            || (file.status === 'renamed' && (typeof file.previous_filename !== 'string' || !file.previous_filename))
            || (file.previous_filename !== undefined && typeof file.previous_filename !== 'string')) {
            throw new Error('g1_invalid_pr_filename');
          }
          if (file.filename === G1_MANIFEST || file.previous_filename === G1_MANIFEST) return number;
        }
        if (files.length < pageSize) break;
        if (filePage === 10) throw new Error('g1_pr_file_scan_limit');
      }
    }
    if (prs.length < pageSize) return null;
  }
  throw new Error('g1_pr_scan_limit');
}

export function projectG1Evidence(state: LiveStateSnapshot, sha: string, now = Date.now()): G1Evidence {
  const age = now - Date.parse(state.generatedAt);
  if (!SHA.test(sha) || state.repository !== G1_REPOSITORY || state.schemaVersion !== 1
    || state.freshness !== 'CURRENT' || !Number.isFinite(age) || age < 0 || age > 60_000
    || ![state.github, state.s1, state.runtime, state.documentation].every((source) => source.status === 'CURRENT')
    || state.github.branch !== 'main' || state.s1.branch !== 'main'
    || ![state.github.head, state.s1.head, state.s1.originMain, state.runtime.revision].every((head) => head === sha)
    || state.s1.workingTreeClean !== true || state.s1.diffEmpty !== true
    || state.runtime.containerStatus !== 'running' || state.runtime.health !== 'healthy'
    || state.alignment.githubVsS1 !== 'ALIGNED' || state.alignment.runtime !== 'ALIGNED') return { status: 'UNVERIFIED' };
  const authorityEvidence=projectG1AuthorityEvidence(state,sha);
  const projection=authorityEvidence ? {authorityEvidence} : {};
  if (state.alignment.global === 'FULLY_ALIGNED' && state.alignment.documentation === 'ALIGNED'
    && !state.documentation.drift && !state.contradictions.length) return { status: 'ALIGNED', ...projection };
  const { declaredGithubSha, declaredS1Sha } = state.documentation;
  if (state.alignment.global !== 'RECONCILIATION_REQUIRED' || state.alignment.documentation !== 'DOCUMENTATION_DRIFT'
    || state.nextAction !== 'reconcile_canonical_documentation' || state.documentation.drift !== true
    || state.contradictions.length !== 1 || state.contradictions[0] !== 'DOCUMENTATION_DRIFT'
    || !declaredGithubSha || !SHA.test(declaredGithubSha) || !declaredS1Sha || !SHA.test(declaredS1Sha)
    || !state.runtime.imageId || !IMAGE.test(state.runtime.imageId)
    || !Number.isSafeInteger(state.stateVersion) || state.stateVersion < 1) return { status: 'UNVERIFIED' };
  return { status: 'DRIFT', sha, observedAt: state.generatedAt, stateVersion: state.stateVersion,
    imageId: state.runtime.imageId, declaredGithubSha, declaredS1Sha, ...projection };
}

export function prepareG1Candidate(raw: string, evidence: G1Drift, expectedSha: string, now = Date.now()): string {
  const age = now - Date.parse(evidence.observedAt);
  if (evidence.status !== 'DRIFT' || !SHA.test(expectedSha) || evidence.sha !== expectedSha
    || !IMAGE.test(evidence.imageId) || !Number.isFinite(age) || age < -5_000 || age > 60_000
    || !Number.isSafeInteger(evidence.stateVersion) || evidence.stateVersion < 1) throw new Error('g1_invalid_evidence');
  const manifest = JSON.parse(raw);
  if (manifest.repository !== G1_REPOSITORY || manifest.branch !== 'main'
    || manifest.githubCommitFull !== evidence.declaredGithubSha
    || manifest.serverGitState?.lastDirectlyVerifiedCommitFull !== evidence.declaredS1Sha) {
    throw new Error('g1_manifest_baseline_mismatch');
  }
  // Do not treat requires_revalidation as drift that can be cleared by changing a SHA.
  const github = evidence.declaredGithubSha, s1 = evidence.declaredS1Sha;
  if (!SHA.test(github) || !SHA.test(s1) || github === expectedSha || github !== s1
    || manifest.githubState?.currentMainCommit !== github || manifest.serverCommitFull !== s1
    || manifest.serverGitState?.originMain !== s1 || manifest.runtimeState?.currentRuntimeRevision !== s1
    || manifest.serverStateFreshness === 'requires_revalidation'
    || manifest.runtimeStateFreshness === 'requires_revalidation') throw new Error('g1_manifest_baseline_not_simple_sha_drift');
  const stamp = new Date(evidence.observedAt).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const basis = `G1_GOVERNED_DEPLOY_EXACT_SHA_LIVESTATE_V${evidence.stateVersion}_${stamp}`;
  const fields: Array<[unknown, string, string]> = [
    [manifest, 'githubObservedAt', evidence.observedAt],
    [manifest, 'githubObservationBasis', basis],
    [manifest, 'serverStateFreshness', 'current_exact_sha_readonly_attested_' + stamp],
    [manifest, 'runtimeStateFreshness', 'current_exact_sha_runtime_observed_' + stamp],
    [manifest, 'githubCommitFull', expectedSha],
    [manifest.githubState, 'currentMainCommit', expectedSha],
    [manifest.serverGitState, 'lastDirectlyVerifiedCommitAbbrev', expectedSha.slice(0, 7)],
    [manifest.serverGitState, 'lastDirectlyVerifiedCommitFull', expectedSha],
    [manifest.serverGitState, 'originMain', expectedSha],
    [manifest.serverGitState, 'lastDirectlyVerifiedAt', evidence.observedAt],
    [manifest.serverGitState, 'originMainObservationBasis', basis],
    [manifest.runtimeState, 'imageId', evidence.imageId],
    [manifest.runtimeState, 'currentRuntimeRevision', expectedSha],
    [manifest.runtimeState, 'imageIdFreshness', 'current_live_state_observed_' + stamp],
    [manifest, 'serverCommitFull', expectedSha]
  ];
  if (raw !== JSON.stringify(manifest, null, 2) + '\n') throw new Error('g1_manifest_format_not_canonical');
  for (const [obj, field, value] of fields) {
    const record = obj as Record<string, unknown> | undefined;
    if (!record || typeof record[field] !== 'string') throw new Error('g1_manifest_field_missing');
    record[field] = value;
  }
  return JSON.stringify(manifest, null, 2) + '\n';
}
