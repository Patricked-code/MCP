import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { buildObservationBatch } from '../src/capabilityProduction/observationBatch.js';
import { projectObservationConsumption } from '../src/capabilityProduction/consumption.js';
import { prepareObservationCheckpoint, inspectObservationCheckpoint } from '../src/capabilityProduction/checkpointProjection.js';
import { projectIdentificationResume } from '../src/capabilityProduction/resumeProjection.js';

test('historical real MCP inventory replay through exact source bytes, consumer mappings and checkpoint preparation', async t => {
  const fixture = JSON.parse(readFileSync(new URL('./fixtures/mcpworkInventoryReplay20261203.json', import.meta.url), 'utf8'));
  const r = fixture.capture;
  const sources = {
    index: readFileSync(new URL('../docs/governance/mcp-capability-requirements-index-20261202.json', import.meta.url)),
    cartography: readFileSync(new URL('../.mcp/function-cartography.json', import.meta.url)),
    definition: readFileSync(new URL('../src/capabilityProduction/definition.json', import.meta.url))
  };
  const gitBlob = (bytes: Buffer) => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  // Historical replay deliberately uses its own exact Git objects, not the current
  // cartography. Full-history CI can therefore replay the receipt after main evolves.
  // Current-source tests remain independent and never compare new baselines to old counts.
  const historicalBlobs = { index: r.indexBlob, cartography: r.cartographyBlob, definition: r.definitionBlob };
  for (const key of ['index', 'cartography', 'definition'] as const) {
    const expected = historicalBlobs[key];
    assert.match(expected, /^[a-f0-9]{40}$/);
    if (gitBlob(sources[key]) === expected) continue;
    try {
      // Fixed Git object ID; no shell, network, checkout, or new copy of the historical registry.
      sources[key] = execFileSync('git', ['cat-file', 'blob', expected], {
        cwd: new URL('../', import.meta.url), maxBuffer: 16 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe']
      });
    } catch (error) {
      // A shallow local checkout may not possess the historical object; full CI must.
      if (process.env.CI === 'true') throw new Error('MCPWORK_HISTORICAL_GIT_OBJECT_UNAVAILABLE:' + key, { cause: error });
      t.skip('Historical Git object unavailable in local checkout: ' + key);
      return;
    }
    assert.equal(gitBlob(sources[key]), expected, 'historical source blob: ' + key);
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

  const persisted = JSON.parse(readFileSync(new URL('./fixtures/mcpworkIdentificationReadback20261203.json', import.meta.url), 'utf8'));
  assert.equal(persisted.kind, 'HISTORICAL_GITHUB_COMMENT_REPLAY_ONLY');
  assert.equal(persisted.matchingManifestCountAtCapture, 1);
  const resume = (comments = persisted.comments, anchors = persisted.anchors, revision = r.sourceRevision, complete = true, definition = sources.definition) =>
    projectIdentificationResume(batch, r.asOf, definition, comments, complete, anchors, revision);
  await t.test('MCPWork reads persisted manifest and receipt 01 and derives historical transition 02', () => {
    const decision = resume();
    assert.equal(decision.status, 'HISTORICAL_HANDOFF_READY', decision.reasons.join(','));
    assert.equal(decision.nextAction, 'ACT-02-Q01');
    assert.equal(decision.documentaryClosureMatched, true);
    assert.deepEqual(decision.reportedCriteria, ['I01','I02','I03','I04','I05','I06']);
    assert.equal(decision.historicalHandoff?.manifestCommentId, 7385565194);
    assert.equal(decision.historicalHandoff?.closureCommentId, 7335916707);
    assert.equal(decision.historicalHandoff?.ficheCommentId, 7335915912);
    assert.equal(decision.historicalHandoff?.admission, 'NOT_EVALUATED');
    assert.equal(decision.independentRequirementVerified, false);
    assert.equal(decision.nativeClosureAttested, false);
    assert.equal(decision.executionAuthorized, false);
    assert.equal(decision.sourceAuthorityAttested, false);
    assert.equal(decision.transitionReceipt, null);
  });
  await t.test('MCPWork does not promote historical handoff when current revision has changed', () => {
    const changed = resume(persisted.comments, persisted.anchors, 'e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35');
    assert.equal(changed.status, 'REVALIDATION_REQUIRED');
    assert.equal(changed.nextAction, 'REOBSERVE_AFFECTED_SOURCES');
    assert.equal(changed.historicalHandoff?.actionId, 'ACT-02-Q01');
    assert.equal(changed.executionAuthorized, false);
  });
  await t.test('MCPWork refuses missing, duplicated, tampered or foreign persisted records', () => {
    const mutate = (id: number, patch: object) => persisted.comments.map((c: any) => c.id === id ? { ...c, ...patch } : c);
    const receipt = persisted.comments.find((c: any) => c.id === 7335916707);
    for (const comments of [
      persisted.comments.filter((c: any) => c.id !== receipt.id),
      [...persisted.comments, receipt],
      mutate(receipt.id, { body: receipt.body + '\n' }),
      mutate(receipt.id, { issue_url: 'https://api.github.com/repos/other/example/issues/235' }),
      [...persisted.comments, { ...persisted.comments[0], id: 987654321 }]
    ]) {
      const result = resume(comments);
      assert.equal(result.status, 'UNVERIFIED');
      assert.equal(result.nextAction, null);
      assert.equal(result.executionAuthorized, false);
    }
    assert.equal(resume(persisted.comments, persisted.anchors, r.sourceRevision, false).status, 'UNVERIFIED');
  });
  await t.test('MCPWork rejects nonpassing criterion even with a matching supplied receipt digest', () => {
    const modified = persisted.comments.map((c: any) => c.id === 7335916707 ? { ...c, body: c.body.replace('I06 PASS', 'I06 FAIL') } : c);
    const receipt = modified.find((c: any) => c.id === 7335916707);
    const anchors = { ...persisted.anchors, receipt: { ...persisted.anchors.receipt, bodySha256: createHash('sha256').update(receipt.body).digest('hex') } };
    const rejected = resume(modified, anchors);
    assert.equal(rejected.status, 'UNVERIFIED');
    assert.equal(rejected.reasons[0], 'IDENTIFICATION_CRITERIA_NOT_ALL_REPORTED_PASS');
  });
  await t.test('MCPWork rejects changed definition bytes and stale observation evaluation', () => {
    assert.equal(resume(persisted.comments, persisted.anchors, r.sourceRevision, true, Buffer.concat([sources.definition, Buffer.from('\n')])).status, 'UNVERIFIED');
    assert.equal(projectIdentificationResume(batch, '2026-12-16T19:58:00Z', sources.definition, persisted.comments, true, persisted.anchors, r.sourceRevision).status, 'UNVERIFIED');
  });
  // Reference-only evidence for external, separately authorized issue publication. Never raw inventory or secrets.
  console.log('MCPWORK_HISTORICAL_REPLAY_RECEIPT=' + JSON.stringify({ checkpointKey: prepared.checkpointKey, evidenceId: batch.evidence?.evidenceId, observedAt: r.asOf, outputs: batch.outputVersions.length, inputs: projected.actions.flatMap(a => a.bindings).length, body: prepared.body }));
});
