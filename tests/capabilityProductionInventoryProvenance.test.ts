import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindCapabilityObservation } from '../src/capabilityProduction/bindings.ts';

// Synthetic fixture following the observed CurrentStateInventory v1 envelope.
const revision = 'a'.repeat(40);
const catalogueDigest = 'b'.repeat(64);
const inventoryDigest = 'c'.repeat(64);
const observedAt = '2026-12-02T07:36:08.472Z';
const asOf = '2026-12-02T07:36:09.000Z';
const contract = { name: 'mcp_search_capabilities', surface: 'read', inputSchema: { type: 'object' }, contractDigest: 'd'.repeat(64) };
const reference = { capabilityId: 'MCP-CAP-0154', name: contract.name, revision, profile: 'HTTP', indexBlob: 'e'.repeat(40), cartographyBlob: 'f'.repeat(40), definitionBlob: '1'.repeat(40), definitionRevision: '2'.repeat(40), definitionSourceRevision: revision, index: [{ id: 'MCP-CAP-0154', name: contract.name }], contract };
const legacy = () => ({ schemaVersion: 1, generatedAt: observedAt, contradictions: [], catalogue: { catalogueDigest, registeredToolCount: 1, tools: [structuredClone(contract)] }, liveState: { stateVersion: 1723, freshness: 'CURRENT', maxAgeSeconds: 60, lastReconciledAt: '2026-12-02T07:35:43.745Z', github: { status: 'CURRENT', head: revision }, s1: { status: 'CURRENT', head: revision, originMain: revision, workingTreeClean: true }, runtime: { status: 'CURRENT', revision, health: 'healthy', containerStatus: 'running' }, alignment: { global: 'FULLY_ALIGNED' }, contradictions: [], capabilities: { status: 'CURRENT', catalogueDigest, registeredToolCount: 1, contradictions: [] } } });
const native = () => { const i = legacy(); return { ...i, repository: 'Patricked-code/MCP', source: { liveStateVersion: 1723, githubHead: revision, runtimeRevision: revision, inventoryDigest, catalogueDigest, taskStoreRevision: 250 }, catalogue: { ...i.catalogue, catalogDigest: catalogueDigest }, liveState: { ...i.liveState, repository: 'Patricked-code/MCP', inventory: { status: 'CURRENT', evidenceHead: revision, sourceDigest: inventoryDigest } }, workQueue: { storeRevision: 250 } }; };

test('native evidence v2 binds actual source lineage to all outputs without promoting authority', () => {
  const r = bindCapabilityObservation(native(), reference, asOf);
  assert.equal(r.status, 'OBSERVED_MATCH');
  assert.equal(r.evidence?.bindingVersion, 2);
  if (r.evidence?.bindingVersion !== 2) throw new Error('Expected native evidence v2');
  assert.equal(r.evidence?.inventoryDigest, inventoryDigest);
  assert.equal(r.evidence?.taskStoreRevision, 250);
  assert.equal(r.evidence?.definitionRevision, reference.definitionRevision);
  assert.equal(r.evidence?.sourceAuthorityAttested, false);
  assert.equal(r.outputs.length, 9);
  assert.ok(r.outputs.every(x => x.evidenceId === r.evidence?.evidenceId));
  assert.deepEqual(r.outputs.find(x => x.fieldId === '00.36')?.value, r.evidence);
  assert.equal(r.executionAuthorized, false);
  assert.deepEqual(r, bindCapabilityObservation(native(), reference, asOf));
});
test('refuses inconsistent native producer versions and inventory digest', () => {
  for (const change of [
    (i: ReturnType<typeof native>) => { i.source.liveStateVersion++; },
    (i: ReturnType<typeof native>) => { i.source.githubHead = '0'.repeat(40); },
    (i: ReturnType<typeof native>) => { i.source.runtimeRevision = '0'.repeat(40); },
    (i: ReturnType<typeof native>) => { i.source.inventoryDigest = '0'.repeat(64); },
    (i: ReturnType<typeof native>) => { i.source.catalogueDigest = '0'.repeat(64); },
    (i: ReturnType<typeof native>) => { i.source.taskStoreRevision++; },
    (i: ReturnType<typeof native>) => { i.liveState.inventory.evidenceHead = '0'.repeat(40); },
    (i: ReturnType<typeof native>) => { i.catalogue.catalogDigest = '0'.repeat(64); },
    (i: ReturnType<typeof native>) => { i.liveState.repository = 'other/repo'; },
  ]) {
    const i = native(); change(i); const r = bindCapabilityObservation(i, reference, asOf);
    assert.equal(r.status, 'UNVERIFIED'); assert.ok(r.reasons.includes('SOURCE_PROVENANCE_MISMATCH')); assert.equal(r.outputs.length, 0); assert.equal(r.evidence, null);
  }
});
test('refuses missing source on the native envelope or in explicit strict mode', () => {
  const { source: _source, ...i } = native();
  const r = bindCapabilityObservation(i, reference, asOf);
  assert.ok(r.reasons.includes('SOURCE_PROVENANCE_MISMATCH'));
  assert.ok(bindCapabilityObservation(legacy(), reference, asOf, { requireSource: true }).reasons.includes('SOURCE_PROVENANCE_MISMATCH'));
});
test('valid changes of inventory or task revision create distinct evidence identities', () => {
  const a = native(); const b = native(); b.source.inventoryDigest = b.liveState.inventory.sourceDigest = '0'.repeat(64);
  const c = native(); c.source.taskStoreRevision = c.workQueue.storeRevision = 251;
  const d = { ...reference, definitionRevision: '3'.repeat(40) };
  const ids = [bindCapabilityObservation(a, reference, asOf), bindCapabilityObservation(b, reference, asOf), bindCapabilityObservation(c, reference, asOf), bindCapabilityObservation(a, d, asOf)].map(x => x.evidence?.evidenceId);
  assert.equal(new Set(ids).size, 4);
});
test('legacy v1 caller observations retain existing behavior and identity', () => {
  const a = bindCapabilityObservation(legacy(), reference, asOf);
  assert.equal(a.status, 'OBSERVED_MATCH'); assert.equal(a.evidence?.bindingVersion, 1);
  assert.equal(a.outputs.length, 9); assert.equal(a.executionAuthorized, false);
  assert.deepEqual(a, bindCapabilityObservation(legacy(), reference, asOf));
});
test('refuses native source without a versioned definition reference', () => {
  const { definitionRevision: _def, ...r } = reference;
  assert.ok(bindCapabilityObservation(native(), r, asOf).reasons.includes('SOURCE_PROVENANCE_MISMATCH'));
});
