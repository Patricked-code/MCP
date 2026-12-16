import { createHash } from 'node:crypto';
import { bindCapabilityObservation } from './bindings.js';
import { resolveBindingReference } from './references.js';

// A candidate relational batch, not a persisted attempt, criterion verdict, receipt or authorization.
type Obj = Record<string, unknown>;
type ActionLink = { actionId: string; criterionId: string; role: 'DIRECT' | 'SUPPORT' | 'OBSERVATION_ONLY'; candidateConsumerStages: string[]; inputRequirementStatus: 'UNMAPPED' };
type OutputVersion = { outputId: string; fieldId: string; value: unknown; valueDigest: string; digestFormat: 'JSON_SERIALIZATION_V1'; evidenceId: string; producerId: string; actionLinks: ActionLink[] };
type CriterionProjection = { actionId: string; criterionId: string; availableFields: string[]; missingFields: string[]; verdict: 'NOT_EVALUATED'; executionAttested: false };
type Bound = ReturnType<typeof bindCapabilityObservation>;
type Batch = { status: Bound['status']; reasons: string[]; capabilityId: string | null; evidence: Bound['evidence']; definitionRevision: string | null; outputVersions: OutputVersion[]; criteria: CriterionProjection[]; closureReceipt: null; transitionReceipt: null; persisted: false; sourceAuthorityAttested: false; executionAuthorized: false; certification: 'UNVERIFIED' };
const obj = (x: unknown): Obj => x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Obj : {};
const strings = (x: unknown): x is string[] => Array.isArray(x) && x.every(y => typeof y === 'string') && new Set(x).size === x.length;
const hash = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const base = { closureReceipt: null, transitionReceipt: null, persisted: false, sourceAuthorityAttested: false, executionAuthorized: false, certification: 'UNVERIFIED' } as const;

export function buildObservationBatch(sources: Parameters<typeof resolveBindingReference>[0], expectation: unknown, inventory: unknown, asOf: string): Batch {
  const refuse = (reasons: string[], status: Bound['status'] = 'UNVERIFIED'): Batch => ({ ...base, status, reasons, capabilityId: null, evidence: null, definitionRevision: null, outputVersions: [], criteria: [] });
  const resolved = resolveBindingReference(sources, expectation);
  if (!resolved.reference) return refuse(resolved.reasons);
  const ref = resolved.reference;
  const bound = bindCapabilityObservation(inventory, ref, asOf);
  if (!bound.evidence || bound.status !== 'OBSERVED_MATCH') return refuse(bound.reasons, bound.status);
  const d = obj(JSON.parse(sources.definition.toString('utf8')));
  const producer = 'MCP-CAP-0721';
  const producers = Array.isArray(d.producers) ? d.producers.map(obj) : [];
  if (producers.filter(p => p.id === producer && p.name === 'mcp_get_current_state_inventory').length !== 1 || producers.filter(p => p.id === producer).length !== 1) return refuse(['PRODUCER_MAPPING_INVALID']);
  const stages = new Set((Array.isArray(d.stages) ? d.stages.map(obj) : []).map(s => s.id));
  const fields = new Set((Array.isArray(d.fields) ? d.fields.map(obj) : []).map(f => f.id));
  const candidates = (Array.isArray(d.actions) ? d.actions.map(obj) : []).filter(a => a.stage === '00');
  type Action = { id: string; criterion: string; fields: string[]; direct: string[]; support: string[]; next: string[] };
  const actions: Action[] = [];
  for (const a of candidates) {
    if (typeof a.id !== 'string' || typeof a.criterion !== 'string' || a.id !== 'ACT-00-' + a.criterion || !strings(a.fields) || !a.fields.every(f => f.startsWith('00.') && fields.has(f)) || !strings(a.direct) || !strings(a.support) || !strings(a.next) || !a.next.every(n => stages.has(n) || n === 'maintenance')) return refuse(['ACTION_MAPPING_INVALID']);
    actions.push({ id: a.id, criterion: a.criterion, fields: a.fields, direct: a.direct, support: a.support, next: a.next });
  }
  if (!stages.has('00') || new Set(actions.map(a => a.id)).size !== actions.length) return refuse(['ACTION_MAPPING_INVALID']);
  if (bound.outputs.some(o => !actions.some(a => a.fields.includes(o.fieldId)))) return refuse(['OBSERVED_FIELD_UNMAPPED']);
  const evidence = bound.evidence;
  const outputVersions: OutputVersion[] = bound.outputs.map(o => {
    const valueDigest = hash([o.fieldId, o.value]);
    return { outputId: hash([ref.definitionRevision, evidence.evidenceId, o.fieldId, valueDigest]), fieldId: o.fieldId, value: o.value, valueDigest, digestFormat: 'JSON_SERIALIZATION_V1', evidenceId: evidence.evidenceId, producerId: producer, actionLinks: actions.filter(a => a.fields.includes(o.fieldId)).map(a => ({ actionId: a.id, criterionId: a.criterion, role: a.direct.includes(producer) ? 'DIRECT' : a.support.includes(producer) ? 'SUPPORT' : 'OBSERVATION_ONLY', candidateConsumerStages: [...a.next], inputRequirementStatus: 'UNMAPPED' })) };
  });
  const available = new Set(outputVersions.map(o => o.fieldId));
  const criteria: CriterionProjection[] = actions.map(a => ({ actionId: a.id, criterionId: a.criterion, availableFields: a.fields.filter(f => available.has(f)), missingFields: a.fields.filter(f => !available.has(f)), verdict: 'NOT_EVALUATED', executionAttested: false }));
  return { ...base, status: 'OBSERVED_MATCH', reasons: [], capabilityId: ref.capabilityId, definitionRevision: ref.definitionRevision, evidence, outputVersions, criteria };
}
