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
