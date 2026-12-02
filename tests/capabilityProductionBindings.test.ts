import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindCapabilityObservation } from '../src/capabilityProduction/bindings.ts';

const revision = 'a'.repeat(40);
const digest = 'b'.repeat(64);
const catalogueDigest = 'c'.repeat(64);
const observedAt = '2026-12-02T06:47:59.507Z';
const now = '2026-12-02T06:48:00.000Z';
const contract = { name: 'mcp_search_capabilities', title: 'Search', description: 'Search', surface: 'read', annotations: { readOnlyHint: true, destructiveHint: false }, inputSchema: { type: 'object', required: ['query'] }, contractDigest: digest };
const reference = { capabilityId: 'MCP-CAP-0154', name: contract.name, revision, profile: 'HTTP' as const, indexBlob: 'd'.repeat(40), cartographyBlob: 'e'.repeat(40), definitionBlob: 'f'.repeat(40), index: [{ id: 'MCP-CAP-0154', name: contract.name }], contract };
const make = () => ({ schemaVersion: 1, generatedAt: observedAt, contradictions: [] as string[], catalogue: { catalogueDigest, registeredToolCount: 1, tools: [structuredClone(contract)] }, liveState: { stateVersion: 1723, freshness: 'CURRENT', maxAgeSeconds: 60, lastReconciledAt: '2026-12-02T06:47:43.385Z', github: { status: 'CURRENT', head: revision }, s1: { status: 'CURRENT', head: revision, originMain: revision, workingTreeClean: true }, runtime: { status: 'CURRENT', revision, health: 'healthy', containerStatus: 'running' }, alignment: { global: 'FULLY_ALIGNED' }, contradictions: [] as string[], capabilities: { status: 'CURRENT', catalogueDigest, registeredToolCount: 1, contradictions: [] as string[] } } });

test('binds exact fresh observation with traceable outputs and no authority', () => {
  const r = bindCapabilityObservation(make(), reference, now);
  assert.equal(r.status, 'OBSERVED_MATCH');
  assert.equal(r.outputs.find(o => o.fieldId === '00.17')?.value !== undefined, true);
  assert.equal(r.outputs.find(o => o.fieldId === '00.23')?.value, digest);
  assert.equal(r.executionAuthorized, false);
  assert.equal(r.certification, 'UNVERIFIED');
  assert.equal(r.evidence?.revision, revision);
  assert.deepEqual(bindCapabilityObservation(make(), reference, now), r);
});
test('rejects stale observation and future timestamps', () => {
  assert.ok(bindCapabilityObservation(make(), reference, '2026-12-02T06:50:00.000Z').reasons.includes('OBSERVATION_STALE'));
  assert.ok(bindCapabilityObservation(make(), reference, '2026-12-02T06:47:00.000Z').reasons.includes('OBSERVATION_STALE'));
});
test('rejects revision drift and contradictory evidence', () => {
  const i = make(); i.liveState.runtime.revision = '1'.repeat(40); i.contradictions.push('drift');
  const r = bindCapabilityObservation(i, reference, now);
  assert.equal(r.status, 'UNVERIFIED'); assert.ok(r.reasons.includes('REVISION_MISMATCH')); assert.ok(r.reasons.includes('CONTRADICTORY_OBSERVATION')); assert.equal(r.outputs.length, 0);
});
test('rejects incomplete and duplicate observations rather than asserting absence', () => {
  const i = make(); i.catalogue.tools = [];
  assert.ok(bindCapabilityObservation(i, reference, now).reasons.includes('CATALOGUE_INCOMPLETE'));
  const d = make(); d.catalogue.tools.push(structuredClone(contract)); d.catalogue.registeredToolCount = 2;
  assert.ok(bindCapabilityObservation(d, reference, now).reasons.includes('CATALOGUE_INCOMPLETE'));
});
test('distinguishes no exact observed name from functional absence', () => {
  const i = make(); i.catalogue.tools[0]!.name = 'other';
  const r = bindCapabilityObservation(i, reference, now);
  assert.equal(r.status, 'NOT_OBSERVED_EXACT_NAME'); assert.equal(r.functionalAbsenceAttested, false); assert.equal(r.outputs.length, 0);
});
test('rejects contract changes even when supplied digest is unchanged', () => {
  const i = make(); i.catalogue.tools[0]!.inputSchema.required = ['wrong'];
  assert.ok(bindCapabilityObservation(i, reference, now).reasons.includes('CONTRACT_MISMATCH'));
});
test('refuses mismatched profile and invalid source references', () => {
  assert.ok(bindCapabilityObservation(make(), { ...reference, profile: 'standalone' }, now).reasons.includes('REFERENCE_INVALID'));
  assert.ok(bindCapabilityObservation(make(), { ...reference, indexBlob: '' }, now).reasons.includes('REFERENCE_INVALID'));
  assert.ok(bindCapabilityObservation(make(), { ...reference, index: [{id: 'MCP-CAP-0154', name: 'wrong'}] }, now).reasons.includes('REFERENCE_INVALID'));
});
test('malformed input is non-authorizing and returns no output', () => {
  const r = bindCapabilityObservation(null, reference, now); assert.equal(r.status, 'UNVERIFIED'); assert.equal(r.outputs.length, 0); assert.equal(r.executionAuthorized, false);
});

import { createHash } from 'node:crypto';
import { resolveBindingReference } from '../src/capabilityProduction/references.ts';
const gitBlob = (bytes: Buffer) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
const json = (value: unknown) => Buffer.from(JSON.stringify(value));
const sources = () => ({ index: json({ schemaVersion: 1, entries: [{ id: 'MCP-CAP-0154', name: contract.name }] }), cartography: json({ schemaVersion: 2, generatedFrom: 'runtime-registration', registeredToolCount: 1, tools: [contract] }), definition: json({ schemaVersion: 1, sourceRevision: revision, sourceIndexPath: 'docs/governance/mcp-capability-requirements-index-20261202.json', expectedCounts: { native: 0, candidates: 1 }, fields: ['00.01','00.02','00.09','00.17','00.21','00.22','00.23','00.32','00.36'].map(id => ({ id })) }) });
const expectation = (s: ReturnType<typeof sources>) => ({ revision, definitionRevision: '2'.repeat(40), capabilityId: 'MCP-CAP-0154', profile: 'HTTP' as const, indexBlob: gitBlob(s.index), cartographyBlob: gitBlob(s.cartography), definitionBlob: gitBlob(s.definition) });
test('resolves exact source bytes and composes the existing observation binding', () => {
  const s = sources(); const e = expectation(s); const r = resolveBindingReference(s, e);
  assert.equal(r.status, 'REFERENCE_MATCH'); assert.equal(r.executionAuthorized, false);
  assert.equal(r.reference?.definitionRevision, e.definitionRevision);
  assert.equal(bindCapabilityObservation(make(), r.reference, now).status, 'OBSERVED_MATCH');
});
test('rejects altered bytes even if parsed JSON is unchanged', () => {
  const s = sources(); const e = expectation(s); s.index = Buffer.concat([s.index, Buffer.from('\n')]);
  assert.ok(resolveBindingReference(s, e).reasons.includes('SOURCE_BLOB_MISMATCH'));
});
test('rejects foreign identities and absent mapping fields', () => {
  const s = sources(); s.index = json({ schemaVersion: 1, entries: [{ id: 'MCP-CAP-9999', name: contract.name }] });
  assert.ok(resolveBindingReference(s, expectation(s)).reasons.includes('IDENTITY_UNVERIFIED'));
  const d = sources(); d.definition = json({ schemaVersion: 1, sourceRevision: revision, sourceIndexPath: 'docs/governance/mcp-capability-requirements-index-20261202.json', expectedCounts: { native: 0, candidates: 1 }, fields: [] });
  assert.ok(resolveBindingReference(d, expectation(d)).reasons.includes('DEFINITION_UNVERIFIED'));
});
test('refuses incomplete cartography and unknown profile without claiming absence', () => {
  const s = sources(); s.cartography = json({ schemaVersion: 2, generatedFrom: 'runtime-registration', registeredToolCount: 2, tools: [contract] });
  assert.ok(resolveBindingReference(s, expectation(s)).reasons.includes('CARTOGRAPHY_UNVERIFIED'));
  assert.ok(resolveBindingReference(s, { ...expectation(s), profile: 'UNKNOWN' }).reasons.includes('EXPECTATION_INVALID'));
});
test('invalid JSON cannot produce a resolved source reference', () => {
  const s = sources(); s.index = Buffer.from('{'); const r = resolveBindingReference(s, expectation(s));
  assert.equal(r.status, 'UNVERIFIED'); assert.equal(r.reference, null); assert.equal(r.executionAuthorized, false);
});

import { buildObservationBatch } from '../src/capabilityProduction/observationBatch.ts';
const batchSources = () => {
  const s = sources(); const d = JSON.parse(s.definition.toString('utf8'));
  d.stages = [{ id: '00' }, { id: '01' }, { id: '02' }];
  d.producers = [{ id: 'MCP-CAP-0721', name: 'mcp_get_current_state_inventory' }];
  d.actions = [
    { id: 'ACT-00-Z01', stage: '00', criterion: 'Z01', fields: ['00.09','00.21','00.32','00.36','00.08'], direct: ['MCP-CAP-0721'], support: [], next: ['01','02'] },
    { id: 'ACT-00-Z02', stage: '00', criterion: 'Z02', fields: ['00.01','00.02','00.22','00.23'], direct: ['MCP-CAP-0721'], support: [], next: ['01','02'] },
    { id: 'ACT-00-Z04', stage: '00', criterion: 'Z04', fields: ['00.17'], direct: [], support: [], next: ['02'] }
  ];
  d.fields.push({ id: '00.08' }); s.definition = json(d); return s;
};
test('creates deterministic output versions and explicit candidate action links without closing a stage', () => {
  const s = batchSources(); const e = expectation(s); const r = buildObservationBatch(s, e, make(), now);
  assert.equal(r.status, 'OBSERVED_MATCH'); assert.equal(r.outputVersions.length, 9);
  assert.equal(new Set(r.outputVersions.map(x => x.outputId)).size, 9);
  assert.ok(r.outputVersions.every(x => x.evidenceId === r.evidence?.evidenceId && /^[a-f0-9]{64}$/.test(x.valueDigest)));
  assert.equal(r.outputVersions.find(x => x.fieldId === '00.17')?.actionLinks[0]?.role, 'OBSERVATION_ONLY');
  assert.equal(r.outputVersions.find(x => x.fieldId === '00.01')?.actionLinks[0]?.role, 'DIRECT');
  assert.deepEqual(r.criteria.find(x => x.criterionId === 'Z01')?.missingFields, ['00.08']);
  assert.ok(r.criteria.every(x => x.verdict === 'NOT_EVALUATED'));
  assert.equal(r.closureReceipt, null); assert.equal(r.transitionReceipt, null); assert.equal(r.persisted, false); assert.equal(r.executionAuthorized, false);
  assert.deepEqual(buildObservationBatch(s, e, make(), now), r);
});
test('refuses unmapped observed fields and invalid action destinations', () => {
  const s = batchSources(); const d = JSON.parse(s.definition.toString('utf8')); d.actions[2].fields = []; s.definition = json(d);
  const r = buildObservationBatch(s, expectation(s), make(), now); assert.equal(r.status, 'UNVERIFIED'); assert.ok(r.reasons.includes('OBSERVED_FIELD_UNMAPPED')); assert.equal(r.outputVersions.length, 0);
  const b = batchSources(); const f = JSON.parse(b.definition.toString('utf8')); f.actions[0].next = ['99']; b.definition = json(f);
  assert.ok(buildObservationBatch(b, expectation(b), make(), now).reasons.includes('ACTION_MAPPING_INVALID'));
});
test('propagates stale observations and never creates records for failed bindings', () => {
  const s = batchSources(); const r = buildObservationBatch(s, expectation(s), make(), '2026-12-02T06:50:00.000Z');
  assert.ok(r.reasons.includes('OBSERVATION_STALE')); assert.equal(r.outputVersions.length, 0); assert.equal(r.evidence, null);
});
test('different observed versions retain distinct output identities', () => {
  const s = batchSources(); const e = expectation(s); const first = buildObservationBatch(s, e, make(), now);
  const i = make(); i.generatedAt = '2026-12-02T06:48:00.000Z'; const second = buildObservationBatch(s, e, i, now);
  assert.notEqual(first.evidence?.evidenceId, second.evidence?.evidenceId);
  assert.notEqual(first.outputVersions[0]?.outputId, second.outputVersions[0]?.outputId);
});
