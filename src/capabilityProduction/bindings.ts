import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

// Read-only binding of caller-supplied observations. Source references are not authentication or permission.
type Obj = Record<string, unknown>;
type LegacyEvidence = { producer: 'mcp_get_current_state_inventory'; revision: string; observedAt: string; stateVersion: number; catalogueDigest: string; profile: 'HTTP'; referenceProfile: 'standalone'; indexBlob: string; cartographyBlob: string; definitionBlob: string; bindingVersion: 1; capabilityId: string; contractDigest: string };
type SourceLineage = { repository: string; inventoryDigest: string; taskStoreRevision: number; definitionRevision: string; definitionSourceRevision: string; sourceProvenance: 'CALLER_SUPPLIED_CONSISTENT'; sourceAuthorityAttested: false };
type Evidence = LegacyEvidence | (Omit<LegacyEvidence, 'bindingVersion'> & SourceLineage & { bindingVersion: 2 });
type Output = { fieldId: string; value: unknown; evidenceId: string; status: 'OBSERVED_MATCH' };
type Result = { status: 'UNVERIFIED' | 'NOT_OBSERVED_EXACT_NAME' | 'OBSERVED_MATCH'; reasons: string[]; outputs: Output[]; evidence: (Evidence & { evidenceId: string }) | null; certification: 'UNVERIFIED'; executionAuthorized: false; functionalAbsenceAttested: false; invocationAttested: false; independentRequirementVerified: false };
const obj = (x: unknown): Obj => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const str = (x: unknown): x is string => typeof x === 'string';
const sha = (x: unknown): x is string => str(x) && /^[a-f0-9]{40}$/.test(x);
const digest = (x: unknown): x is string => str(x) && /^[a-f0-9]{64}$/.test(x);
const empty = (x: unknown) => Array.isArray(x) && x.length === 0;
const timestamp = (x: unknown) => str(x) ? Date.parse(x) : NaN;
const integer = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
const base = { certification: 'UNVERIFIED', executionAuthorized: false, functionalAbsenceAttested: false, invocationAttested: false, independentRequirementVerified: false } as const;

export function bindCapabilityObservation(inventory: unknown, reference: unknown, asOf: string, options: { requireSource?: boolean } = {}): Result {
  const r = obj(reference), i = obj(inventory), l = obj(i.liveState), c = obj(i.catalogue), expected = obj(r.contract);
  const reasons = new Set<string>();
  const refuse = (status: Result['status'] = 'UNVERIFIED'): Result => ({ ...base, status, reasons: [...reasons].sort(), outputs: [], evidence: null });
  const index = Array.isArray(r.index) ? r.index.map(obj) : [];
  if (!str(r.capabilityId) || !/^MCP-(NATIVE|CAP)-\d{4}$/.test(r.capabilityId) || !str(r.name) || !r.name || !sha(r.revision) || r.profile !== 'HTTP' || !sha(r.indexBlob) || !sha(r.cartographyBlob) || !sha(r.definitionBlob) || expected.name !== r.name || !digest(expected.contractDigest) || index.some(x => !str(x.id) || !str(x.name)) || new Set(index.map(x => x.id)).size !== index.length || new Set(index.map(x => x.name)).size !== index.length || index.find(x => x.id === r.capabilityId)?.name !== r.name) {
    reasons.add('REFERENCE_INVALID'); return refuse();
  }
  const g = obj(l.github), s = obj(l.s1), runtime = obj(l.runtime), capabilities = obj(l.capabilities);
  const observed = timestamp(i.generatedAt), reconciled = timestamp(l.lastReconciledAt), now = timestamp(asOf);
  const maxAge = integer(l.maxAgeSeconds) ? Math.min(l.maxAgeSeconds, 60) * 1000 : 0;
  if (!maxAge || l.freshness !== 'CURRENT' || ![observed, reconciled, now].every(Number.isFinite) || now < observed || observed < reconciled || now - reconciled > maxAge) reasons.add('OBSERVATION_STALE');
  if (i.schemaVersion !== 1 || !integer(l.stateVersion) || g.head !== r.revision || s.head !== r.revision || s.originMain !== r.revision || runtime.revision !== r.revision) reasons.add('REVISION_MISMATCH');
  if (g.status !== 'CURRENT' || s.status !== 'CURRENT' || runtime.status !== 'CURRENT' || s.workingTreeClean !== true || runtime.health !== 'healthy' || runtime.containerStatus !== 'running' || obj(l.alignment).global !== 'FULLY_ALIGNED') reasons.add('ALIGNMENT_UNVERIFIED');
  if (!empty(i.contradictions) || !empty(l.contradictions) || !empty(capabilities.contradictions)) reasons.add('CONTRADICTORY_OBSERVATION');
  const tools = Array.isArray(c.tools) ? c.tools.map(obj) : [];
  if (!Array.isArray(c.tools) || !integer(c.registeredToolCount) || c.registeredToolCount !== tools.length || capabilities.registeredToolCount !== tools.length || capabilities.status !== 'CURRENT' || !digest(c.catalogueDigest) || capabilities.catalogueDigest !== c.catalogueDigest || tools.some(t => !str(t.name) || !t.name || !digest(t.contractDigest)) || new Set(tools.map(t => t.name)).size !== tools.length) reasons.add('CATALOGUE_INCOMPLETE');
  // A native envelope must never silently downgrade to the legacy, caller-only binding.
  const nativeEnvelope = options.requireSource === true || ['source', 'repository', 'workQueue'].some(key => Object.prototype.hasOwnProperty.call(i, key));
  let lineage: SourceLineage | null = null;
  if (nativeEnvelope) {
    const source = obj(i.source), inventoryState = obj(l.inventory), queue = obj(i.workQueue);
    if (!str(i.repository) || !i.repository || i.repository !== l.repository || source.liveStateVersion !== l.stateVersion || source.githubHead !== r.revision || source.runtimeRevision !== r.revision || inventoryState.status !== 'CURRENT' || inventoryState.evidenceHead !== r.revision || !digest(source.inventoryDigest) || source.inventoryDigest !== inventoryState.sourceDigest || source.catalogueDigest !== c.catalogueDigest || source.catalogueDigest !== c.catalogDigest || !integer(source.taskStoreRevision) || source.taskStoreRevision !== queue.storeRevision || !sha(r.definitionRevision) || !sha(r.definitionSourceRevision)) {
      reasons.add('SOURCE_PROVENANCE_MISMATCH');
    } else {
      // Compare native metadata only; this does not authenticate the transport or recompute source digests.
      lineage = { repository: i.repository, inventoryDigest: source.inventoryDigest, taskStoreRevision: source.taskStoreRevision, definitionRevision: r.definitionRevision, definitionSourceRevision: r.definitionSourceRevision, sourceProvenance: 'CALLER_SUPPLIED_CONSISTENT', sourceAuthorityAttested: false };
    }
  }
  if (reasons.size) return refuse();
  const actual = tools.find(t => t.name === r.name);
  if (!actual) { reasons.add('EXACT_NAME_NOT_OBSERVED'); return refuse('NOT_OBSERVED_EXACT_NAME'); }
  if (!isDeepStrictEqual(actual, expected) || !str(actual.surface) || !actual.inputSchema || typeof actual.inputSchema !== 'object' || Array.isArray(actual.inputSchema)) { reasons.add('CONTRACT_MISMATCH'); return refuse(); }
  // Fixed property order for a versioned evidence fingerprint; contract digest is compared, not recomputed.
  const legacyEvidence: LegacyEvidence = { producer: 'mcp_get_current_state_inventory', revision: r.revision, observedAt: i.generatedAt as string, stateVersion: l.stateVersion as number, catalogueDigest: c.catalogueDigest as string, profile: 'HTTP', referenceProfile: 'standalone', indexBlob: r.indexBlob, cartographyBlob: r.cartographyBlob, definitionBlob: r.definitionBlob, bindingVersion: 1, capabilityId: r.capabilityId, contractDigest: expected.contractDigest };
  const evidence: Evidence = lineage ? { ...legacyEvidence, bindingVersion: 2, ...lineage } : legacyEvidence;
  const evidenceId = createHash('sha256').update(JSON.stringify(evidence)).digest('hex');
  const outputs: Output[] = [
    ['00.01', r.capabilityId], ['00.02', r.name], ['00.09', r.revision], ['00.17', actual.inputSchema],
    ['00.21', { observedProfile: 'HTTP', referenceProfile: 'standalone', profileOrigin: 'CALLER_CONTEXT' }],
    ['00.22', { surface: actual.surface, annotations: actual.annotations }], ['00.23', actual.contractDigest],
    ['00.32', { runtimeRevision: runtime.revision, alignment: 'FULLY_ALIGNED' }], ['00.36', { ...evidence, evidenceId }]
  ].map(([fieldId, value]) => ({ fieldId: fieldId as string, value: structuredClone(value), evidenceId, status: 'OBSERVED_MATCH' }));
  return { ...base, status: 'OBSERVED_MATCH', reasons: [], outputs, evidence: { ...evidence, evidenceId } };
}
