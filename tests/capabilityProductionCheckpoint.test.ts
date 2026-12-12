import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { prepareObservationCheckpoint, inspectObservationCheckpoint } from '../src/capabilityProduction/checkpointProjection.ts';
const hash = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const asOf = '2026-12-03T16:42:00.000Z';
const repository = 'fixture/example';
const make = () => {
  const evidence = { bindingVersion: 2, producer: 'mcp_get_current_state_inventory', capabilityId: 'MCP-CAP-0154', observedAt: asOf, revision: 'a'.repeat(40), definitionRevision: 'b'.repeat(40), repository, sourceAuthorityAttested: false };
  const evidenceId = hash(evidence);
  const fieldId = '00.17', value = { type: 'object', description: 'not persisted in checkpoint' }, valueDigest = hash([fieldId, value]);
  return { status: 'OBSERVED_MATCH', capabilityId: evidence.capabilityId, definitionRevision: evidence.definitionRevision, evidence: { ...evidence, evidenceId }, outputVersions: [{ outputId: hash([evidence.definitionRevision, evidenceId, fieldId, valueDigest]), fieldId, value, valueDigest, evidenceId, producerId: 'MCP-CAP-0721', digestFormat: 'JSON_SERIALIZATION_V1' }], sourceAuthorityAttested: false, persisted: false, executionAuthorized: false };
};
const comment = (body: string, id = 42, issue_url = 'https://api.github.com/repos/' + repository + '/issues/235') => ({ id, body, issue_url });
test('prepares deterministic checkpoint references without raw values, closure or authority', () => {
  const p = prepareObservationCheckpoint(make(), asOf);
  assert.equal(p.status, 'PREPARED'); assert.ok(p.body); assert.ok(p.checkpointKey);
  assert.equal(p.executionAuthorized, false); assert.equal(p.persisted, false);
  assert.ok(!p.body.includes('not persisted in checkpoint'));
  assert.deepEqual(p, prepareObservationCheckpoint(make(), asOf));
});
test('exact persisted-comment readback is reusable after interruption, with no authority promotion', () => {
  const b = make(), p = prepareObservationCheckpoint(b, asOf);
  const result = inspectObservationCheckpoint(b, asOf, [comment(p.body!)], true);
  assert.equal(result.status, 'MATCHED'); assert.deepEqual(result.commentIds, [42]);
  assert.equal(result.executionAuthorized, false); assert.equal(result.sourceAuthorityAttested, false);
  assert.equal(result.transitionReceipt, null);
});
test('missing checkpoint is only concluded after complete listing', () => {
  const b = make();
  assert.equal(inspectObservationCheckpoint(b, asOf, [], true).status, 'MISSING');
  assert.equal(inspectObservationCheckpoint(b, asOf, [], false).status, 'UNVERIFIED');
});
test('refuses altered matching checkpoint, duplicates or foreign issue scope', () => {
  const b = make(), p = prepareObservationCheckpoint(b, asOf);
  assert.equal(inspectObservationCheckpoint(b, asOf, [comment(p.body! + '\n')], true).status, 'CONFLICT');
  assert.equal(inspectObservationCheckpoint(b, asOf, [comment(p.body!), comment(p.body!, 43)], true).status, 'DUPLICATE');
  assert.equal(inspectObservationCheckpoint(b, asOf, [comment(p.body!, 42, 'https://api.github.com/repos/other/example/issues/235')], true).status, 'CONFLICT');
});
test('does not prepare a checkpoint for stale or invalid evidence', () => {
  assert.equal(prepareObservationCheckpoint(make(), '2026-12-03T16:45:00.000Z').status, 'UNVERIFIED');
  assert.equal(prepareObservationCheckpoint(null, asOf).status, 'UNVERIFIED');
});
