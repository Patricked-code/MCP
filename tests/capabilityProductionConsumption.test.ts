import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { projectObservationConsumption, compareObservationConsumption } from '../src/capabilityProduction/consumption.ts';

const hash = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const asOf = '2026-12-03T16:36:12.000Z';
const capabilityId = 'MCP-CAP-0154';
const make = (observedAt = '2026-12-03T16:36:11.000Z', id = capabilityId) => {
  const evidence = { bindingVersion: 2, producer: 'mcp_get_current_state_inventory', capabilityId: id, observedAt, revision: 'a'.repeat(40), definitionRevision: 'b'.repeat(40), sourceAuthorityAttested: false };
  const evidenceId = hash(evidence);
  const values: Record<string, unknown> = { '00.01': id, '00.02': 'mcp_search_capabilities', '00.09': evidence.revision, '00.17': { type: 'object', required: ['query'] }, '00.21': { observedProfile: 'HTTP', referenceProfile: 'standalone', profileOrigin: 'CALLER_CONTEXT' }, '00.23': 'c'.repeat(64) };
  const outputVersions = Object.entries(values).map(([fieldId, value]) => { const valueDigest = hash([fieldId, value]); return { outputId: hash([evidence.definitionRevision, evidenceId, fieldId, valueDigest]), fieldId, value, valueDigest, evidenceId, producerId: 'MCP-CAP-0721', digestFormat: 'JSON_SERIALIZATION_V1' }; });
  return { status: 'OBSERVED_MATCH', capabilityId: id, definitionRevision: evidence.definitionRevision, evidence: { ...evidence, evidenceId }, outputVersions, sourceAuthorityAttested: false, persisted: false, executionAuthorized: false };
};
test('maps observed values to scoped consumer inputs, never to an independent requirement or admission', () => {
  const r = projectObservationConsumption(make(), asOf);
  assert.equal(r.status, 'PROJECTED');
  assert.equal(r.actions.length, 4);
  assert.equal(r.actions.find(a => a.actionId === 'ACT-01-I01')?.dataStatus, 'COMPLETE_FOR_MAPPING');
  assert.equal(r.actions.find(a => a.actionId === 'ACT-01-I04')?.bindings[0]?.inputKey, 'observedInputSchema');
  assert.ok(r.actions.every(a => a.admission === 'NOT_EVALUATED'));
  assert.equal(r.independentRequirementVerified, false);
  assert.equal(r.executionAuthorized, false);
  assert.equal(r.transitionReceipt, null);
});
test('partial outputs retain valid inputs and explicit missing requirements', () => {
  const b = make(); b.outputVersions = b.outputVersions.filter(o => o.fieldId !== '00.17');
  const r = projectObservationConsumption(b, asOf);
  assert.equal(r.actions.find(a => a.actionId === 'ACT-01-I01')?.dataStatus, 'COMPLETE_FOR_MAPPING');
  const q = r.actions.find(a => a.actionId === 'ACT-02-Q01');
  assert.equal(q?.dataStatus, 'PARTIAL');
  assert.ok(q?.missingInputs.includes('observedInputSchema'));
  assert.ok(q?.unresolvedPrerequisites.includes('IDENTIFICATION_CLOSURE_REQUIRED'));
});
test('refuses tampered output or identity, duplicates and stale observation', () => {
  for (const change of [
    (b: ReturnType<typeof make>) => { b.outputVersions[0]!.value = 'forged'; },
    (b: ReturnType<typeof make>) => { b.outputVersions.push(b.outputVersions[0]!); },
    (b: ReturnType<typeof make>) => { b.capabilityId = 'MCP-CAP-0001'; },
    (b: ReturnType<typeof make>) => { b.evidence.observedAt = '2026-12-03T16:36:10.000Z'; },
  ]) { const b = make(); change(b); const r = projectObservationConsumption(b, asOf); assert.equal(r.status, 'UNVERIFIED'); assert.equal(r.actions.length, 0); }
  assert.equal(projectObservationConsumption(make('2026-12-03T16:34:00.000Z'), asOf).status, 'UNVERIFIED');
  assert.equal(projectObservationConsumption(make('2026-12-03T16:37:00.000Z'), asOf).status, 'UNVERIFIED');
});
test('idempotent replay and changed version report candidates for revalidation, preserving history', () => {
  const a = projectObservationConsumption(make(), asOf);
  assert.deepEqual(a, projectObservationConsumption(make(), asOf));
  const same = compareObservationConsumption(a, a);
  assert.equal(same.status, 'UNCHANGED'); assert.equal(same.revalidationCandidates.length, 0);
  const b = projectObservationConsumption(make('2026-12-03T16:36:12.000Z'), asOf);
  const changed = compareObservationConsumption(a, b);
  assert.equal(changed.status, 'CHANGED');
  assert.ok(changed.revalidationCandidates.length > 0);
  assert.ok(changed.revalidationCandidates.every(x => x.previousBindingId !== x.currentBindingId));
  assert.equal(changed.historyDeletionAuthorized, false);
});
test('comparison is isolated by capability and does not invalidate history on failed observation', () => {
  const a = projectObservationConsumption(make(), asOf);
  const other = projectObservationConsumption(make('2026-12-03T16:36:11.000Z', 'MCP-CAP-0001'), asOf);
  assert.equal(compareObservationConsumption(a, other).status, 'SCOPE_MISMATCH');
  const failed = projectObservationConsumption(null, asOf);
  assert.equal(compareObservationConsumption(a, failed).status, 'UNVERIFIED');
  assert.deepEqual(compareObservationConsumption(a, failed).revalidationCandidates, []);
});
