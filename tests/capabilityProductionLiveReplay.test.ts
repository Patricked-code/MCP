import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { buildObservationBatch } from '../src/capabilityProduction/observationBatch.js';
import { projectObservationConsumption } from '../src/capabilityProduction/consumption.js';
import { prepareObservationCheckpoint, inspectObservationCheckpoint } from '../src/capabilityProduction/checkpointProjection.js';

test('historical real MCP inventory replay through exact source bytes, consumer mappings and checkpoint preparation', t => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/mcpworkInventoryReplay20261203.json', import.meta.url), 'utf8'));
  const r = fixture.capture;
  const sources = {
    index: readFileSync(new URL('../docs/governance/mcp-capability-requirements-index-20261202.json', import.meta.url)),
    cartography: readFileSync(new URL('../.mcp/function-cartography.json', import.meta.url)),
    definition: readFileSync(new URL('../src/capabilityProduction/definition.json', import.meta.url))
  };
  const gitBlob = (bytes: Buffer) => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  // Historical exact-source replay must not become a regression gate against legitimate future baselines.
  // The independent synthetic and canonical-current-source integration tests continue to run on all revisions.
  if (gitBlob(sources.index) !== r.indexBlob || gitBlob(sources.cartography) !== r.cartographyBlob || gitBlob(sources.definition) !== r.definitionBlob) {
    t.skip('Historical capture requires its three exact source blobs; current-source tests cover evolved baselines.');
    return;
  }
  type Tool = { name: string; contractDigest: string };
  const cartography = JSON.parse(sources.cartography.toString('utf8'));
  const byName = new Map<string, Tool>([...cartography.tools, ...fixture.inventory.catalogue.httpOnlyTools].map((x: Tool) => [x.name, x]));
  const toolOrder: Tool[] = fixture.inventory.catalogue.toolOrder;
  assert.equal(byName.size, 172); assert.equal(toolOrder.length, 172);
  assert.equal(new Set(toolOrder.map(x => x.name)).size, 172);
  const tools = toolOrder.map(ref => {
    const tool = byName.get(ref.name);
    assert.ok(tool); assert.equal(tool.contractDigest, ref.contractDigest); return tool;
  });
  const inventory = { ...fixture.inventory, catalogue: {
    catalogueDigest: fixture.inventory.catalogue.catalogueDigest, catalogDigest: fixture.inventory.catalogue.catalogDigest,
    registeredToolCount: fixture.inventory.catalogue.registeredToolCount, tools
  } };
  const expectation = { capabilityId: r.capabilityId, profile: r.profile, revision: r.sourceRevision, definitionRevision: r.definitionRevision, indexBlob: r.indexBlob, cartographyBlob: r.cartographyBlob, definitionBlob: r.definitionBlob };
  const batch = buildObservationBatch(sources, expectation, inventory, r.asOf);
  assert.equal(batch.status, 'OBSERVED_MATCH', batch.reasons.join(','));
  assert.equal(batch.evidence?.bindingVersion, 2);
  assert.equal(batch.outputVersions.length, 9);
  assert.equal(batch.sourceAuthorityAttested, false);
  const projected = projectObservationConsumption(batch, r.asOf);
  assert.equal(projected.status, 'PROJECTED', projected.reasons.join(','));
  assert.equal(projected.actions.length, 4);
  assert.equal(projected.actions.flatMap(a => a.bindings).length, 12);
  assert.ok(projected.actions.every(a => a.admission === 'NOT_EVALUATED'));
  const prepared = prepareObservationCheckpoint(batch, r.asOf);
  assert.equal(prepared.status, 'PREPARED', prepared.reasons.join(','));
  assert.ok(prepared.body); assert.ok(prepared.checkpointKey);
  const replay = inspectObservationCheckpoint(batch, r.asOf, [{ id: 1, issue_url: prepared.issueUrl, body: prepared.body }], true);
  assert.equal(replay.status, 'MATCHED'); // Simulated readback only; actual publication is separate.
  assert.equal(replay.sourceAuthorityAttested, false);
  assert.equal(projected.transitionReceipt, null);
  // Reference-only evidence for external, separately authorized issue publication. Never raw inventory or secrets.
  console.log('MCPWORK_HISTORICAL_REPLAY_RECEIPT=' + JSON.stringify({ checkpointKey: prepared.checkpointKey, evidenceId: batch.evidence?.evidenceId, observedAt: r.asOf, outputs: batch.outputVersions.length, inputs: projected.actions.flatMap(a => a.bindings).length, body: prepared.body }));
});
