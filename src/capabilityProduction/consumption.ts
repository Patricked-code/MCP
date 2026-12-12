import { createHash } from 'node:crypto';

// Read-only consumer-input projection of a caller-supplied observation batch.
// A complete mapping is not a criterion verdict, closure, admission or authority.
type Obj = Record<string, unknown>;
type Binding = { bindingId: string; inputKey: string; fieldId: string; sourceOutputId: string; evidenceId: string; valueDigest: string; value: unknown; semantics: 'OBSERVED_ONLY' };
type ActionInputs = { actionId: string; bindings: Binding[]; missingInputs: string[]; dataStatus: 'COMPLETE_FOR_MAPPING' | 'PARTIAL' | 'MISSING'; unresolvedPrerequisites: string[]; admission: 'NOT_EVALUATED' };
type Projection = { status: 'PROJECTED' | 'UNVERIFIED'; reasons: string[]; capabilityId: string | null; evidenceId: string | null; observedAt: string | null; actions: ActionInputs[]; mappingVersion: 1; independentRequirementVerified: false; sourceAuthorityAttested: false; persisted: false; executionAuthorized: false; transitionReceipt: null };
const obj = (x: unknown): Obj => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const str = (x: unknown): x is string => typeof x === 'string';
const sha = (x: unknown): x is string => str(x) && /^[a-f0-9]{40}$/.test(x);
const digest = (x: unknown): x is string => str(x) && /^[a-f0-9]{64}$/.test(x);
const hash = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const base = { mappingVersion: 1, independentRequirementVerified: false, sourceAuthorityAttested: false, persisted: false, executionAuthorized: false, transitionReceipt: null } as const;
const mappings = [
  { actionId: 'ACT-01-I01', fields: [['00.01', 'canonicalIdentity'], ['00.02', 'observedToolName']], prerequisites: ['CANONICAL_SOURCE_AND_IDENTITY_REVIEW_REQUIRED'] },
  { actionId: 'ACT-01-I04', fields: [['00.17', 'observedInputSchema']], prerequisites: ['INDEPENDENT_EXPECTED_CONTRACT_REQUIRED', 'SOURCE_AND_AUTHORITY_REVIEW_REQUIRED'] },
  { actionId: 'ACT-01-I05', fields: [['00.01', 'canonicalIdentity'], ['00.02', 'observedToolName'], ['00.21', 'observedProfiles'], ['00.23', 'observedContractDigest']], prerequisites: ['IDENTIFICATION_INPUTS_REQUIRED', 'SOURCE_CODE_INVESTIGATION_REQUIRED'] },
  { actionId: 'ACT-02-Q01', fields: [['00.02', 'observedToolName'], ['00.09', 'observedRevision'], ['00.17', 'observedInputSchema'], ['00.21', 'observedProfiles'], ['00.23', 'observedContractDigest']], prerequisites: ['IDENTIFICATION_CLOSURE_REQUIRED', 'SOURCE_CODE_INVESTIGATION_REQUIRED'] }
] as const;

export function projectObservationConsumption(batch: unknown, asOf: string): Projection {
  const refuse = (reason: string): Projection => ({ ...base, status: 'UNVERIFIED', reasons: [reason], capabilityId: null, evidenceId: null, observedAt: null, actions: [] });
  try {
    const b = obj(batch), e = obj(b.evidence);
    if (b.status !== 'OBSERVED_MATCH' || b.persisted !== false || b.executionAuthorized !== false || b.sourceAuthorityAttested !== false || e.bindingVersion !== 2 || e.producer !== 'mcp_get_current_state_inventory' || e.sourceAuthorityAttested !== false || !str(b.capabilityId) || !/^MCP-(NATIVE|CAP)-\d{4}$/.test(b.capabilityId) || b.capabilityId !== e.capabilityId || !sha(e.revision) || !sha(e.definitionRevision) || b.definitionRevision !== e.definitionRevision || !digest(e.evidenceId) || !str(e.observedAt)) return refuse('OBSERVATION_UNVERIFIED');
    const { evidenceId, ...body } = e;
    if (hash(body) !== evidenceId) return refuse('EVIDENCE_DIGEST_MISMATCH');
    const observed = Date.parse(e.observedAt), now = Date.parse(asOf);
    if (!Number.isFinite(observed) || !Number.isFinite(now) || now < observed || now - observed > 60_000) return refuse('OBSERVATION_STALE');
    if (!Array.isArray(b.outputVersions) || b.outputVersions.length > 38) return refuse('OUTPUTS_INVALID');
    const outputs = new Map<string, { outputId: string; valueDigest: string; value: unknown }>();
    for (const raw of b.outputVersions) {
      const o = obj(raw), field = o.fieldId;
      if (!str(field) || !/^00\.(0[1-9]|[12][0-9]|3[0-8])$/.test(field) || outputs.has(field) || o.evidenceId !== evidenceId || o.producerId !== 'MCP-CAP-0721' || o.digestFormat !== 'JSON_SERIALIZATION_V1' || !digest(o.outputId) || !digest(o.valueDigest) || o.value === undefined || hash([field, o.value]) !== o.valueDigest || hash([e.definitionRevision, evidenceId, field, o.valueDigest]) !== o.outputId) return refuse('OUTPUT_INTEGRITY_MISMATCH');
      if ((field === '00.01' && o.value !== b.capabilityId) || (field === '00.02' && (!str(o.value) || !o.value)) || (field === '00.09' && o.value !== e.revision) || (field === '00.17' && (o.value === null || typeof o.value !== 'object' || Array.isArray(o.value))) || (field === '00.21' && (obj(o.value).observedProfile !== 'HTTP' || obj(o.value).referenceProfile !== 'standalone')) || (field === '00.23' && (!digest(o.value) || (e.contractDigest !== undefined && o.value !== e.contractDigest)))) return refuse('OUTPUT_SEMANTICS_MISMATCH');
      outputs.set(field, { outputId: o.outputId, valueDigest: o.valueDigest, value: o.value });
    }
    const actions: ActionInputs[] = mappings.map(m => {
      const bindings: Binding[] = [], missingInputs: string[] = [];
      for (const [fieldId, inputKey] of m.fields) {
        const source = outputs.get(fieldId);
        if (!source) { missingInputs.push(inputKey); continue; }
        bindings.push({ bindingId: hash([1, b.capabilityId, m.actionId, inputKey, source.outputId]), inputKey, fieldId, sourceOutputId: source.outputId, evidenceId, valueDigest: source.valueDigest, value: structuredClone(source.value), semantics: 'OBSERVED_ONLY' });
      }
      return { actionId: m.actionId, bindings, missingInputs, dataStatus: missingInputs.length === 0 ? 'COMPLETE_FOR_MAPPING' : bindings.length ? 'PARTIAL' : 'MISSING', unresolvedPrerequisites: [...m.prerequisites], admission: 'NOT_EVALUATED' };
    });
    return { ...base, status: 'PROJECTED', reasons: [], capabilityId: b.capabilityId, evidenceId, observedAt: e.observedAt, actions };
  } catch { return refuse('OBSERVATION_INVALID'); }
}

type Revalidation = { actionId: string; inputKey: string; previousBindingId: string | null; currentBindingId: string | null };
export function compareObservationConsumption(previous: Projection, current: Projection) {
  const base = { historyDeletionAuthorized: false, invalidationAttested: false, executionAuthorized: false } as const;
  const result = (status: 'UNVERIFIED' | 'SCOPE_MISMATCH' | 'UNCHANGED' | 'CHANGED', revalidationCandidates: Revalidation[] = []) => ({ ...base, status, revalidationCandidates });
  if (previous.status !== 'PROJECTED' || current.status !== 'PROJECTED' || !previous.observedAt || !current.observedAt || Date.parse(current.observedAt) < Date.parse(previous.observedAt)) return result('UNVERIFIED');
  if (previous.capabilityId !== current.capabilityId || previous.mappingVersion !== current.mappingVersion) return result('SCOPE_MISMATCH');
  const revalidationCandidates: Revalidation[] = [];
  for (const m of mappings) {
    const old = previous.actions.find(a => a.actionId === m.actionId), next = current.actions.find(a => a.actionId === m.actionId);
    if (!old || !next) return result('UNVERIFIED');
    for (const [, inputKey] of m.fields) {
      const previousBindingId = old.bindings.find(b => b.inputKey === inputKey)?.bindingId ?? null;
      const currentBindingId = next.bindings.find(b => b.inputKey === inputKey)?.bindingId ?? null;
      if (previousBindingId !== currentBindingId) revalidationCandidates.push({ actionId: m.actionId, inputKey, previousBindingId, currentBindingId });
    }
  }
  return result(revalidationCandidates.length ? 'CHANGED' : 'UNCHANGED', revalidationCandidates);
}
