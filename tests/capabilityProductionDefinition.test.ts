import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { productionDefinition as d } from '../src/capabilityProduction/definition.js';
import { validateDefinition, projectCapability, projectActionAvailability } from '../src/capabilityProduction/model.js';
const index = JSON.parse(readFileSync(new URL('../docs/governance/mcp-capability-requirements-index-20261202.json', import.meta.url), 'utf8')).entries;
const cartography = JSON.parse(readFileSync(new URL('../.mcp/function-cartography.json', import.meta.url), 'utf8'));
const names = cartography.tools.map((t: {name: string}) => t.name);
test('real definition covers all 357 fields and 61 actions, without duplicating the canonical index', () => {
  assert.deepEqual(validateDefinition(d, index, d.expectedCounts), []);
  assert.equal(d.sublots.length, 159);
  assert.equal(new Set(d.sublots.flatMap(s => s.capabilityIds)).size, 967);
  for (const s of d.sublots) assert.ok(s.capabilityIds.every(id => d.lots.find(l => l.lot === s.lot)?.capabilityIds.includes(id)));
});
test('historical observations preserve 161 initial tools plus 11 additions', () => {
  assert.equal(d.historical.length, 172);
  assert.equal(d.historical.filter(r => r.origin === 'INITIAL_161').length, 161);
  assert.equal(d.historical.filter(r => r.origin === 'PR504').length, 3);
  assert.equal(d.historical.filter(r => r.origin === 'PR511').length, 8);
});
test('all canonical capabilities have a dossier and no implied certification', () => {
  for (const e of index) { const p = projectCapability(d, index, e.id, names); assert.equal(p?.stages.length, 11); assert.equal(p?.certification, 'UNVERIFIED'); assert.equal(p?.executionAuthorized, false); }
});
test('CAT action links resolve by exact ID without claiming invocation or permission', () => {
  const p = projectCapability(d, index, 'MCP-CAP-0154', names);
  assert.equal(p?.registration, 'OBSERVED_EXACT_NAME');
  assert.deepEqual(p?.lots, ['CAT']);
  const a = projectActionAvailability(d, index, 'ACT-00-Z02', names);
  assert.ok(a?.direct.some(x => x.name === 'mcp_get_capability_catalogue' && x.registered));
  assert.equal(a?.invocationAttested, false);
  assert.equal(a?.executionAuthorized, false);
});

import { createHash } from 'node:crypto';
import { buildObservationBatch } from '../src/capabilityProduction/observationBatch.js';

test('canonical repository bytes and declared actions compose through the observation batch', () => {
  // Real repository definitions, synthetic observation only. This test never attests a deployed revision.
  const sources = {
    index: readFileSync(new URL('../docs/governance/mcp-capability-requirements-index-20261202.json', import.meta.url)),
    cartography: readFileSync(new URL('../.mcp/function-cartography.json', import.meta.url)),
    definition: readFileSync(new URL('../src/capabilityProduction/definition.json', import.meta.url))
  };
  const gitBlob = (bytes: Buffer) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  const revision = 'a'.repeat(40), definitionRevision = 'b'.repeat(40), catalogueDigest = 'c'.repeat(64);
  const observedAt = '2026-12-02T06:47:59.507Z', asOf = '2026-12-02T06:48:00.000Z';
  const tools = cartography.tools;
  const expectation = { capabilityId: 'MCP-CAP-0154', profile: 'HTTP', revision, definitionRevision, indexBlob: gitBlob(sources.index), cartographyBlob: gitBlob(sources.cartography), definitionBlob: gitBlob(sources.definition) };
  const fixture = {
    schemaVersion: 1, generatedAt: observedAt, contradictions: [],
    catalogue: { catalogueDigest, registeredToolCount: tools.length, tools },
    liveState: { stateVersion: 1, freshness: 'CURRENT', maxAgeSeconds: 60, lastReconciledAt: '2026-12-02T06:47:43.385Z', github: { status: 'CURRENT', head: revision }, s1: { status: 'CURRENT', head: revision, originMain: revision, workingTreeClean: true }, runtime: { status: 'CURRENT', revision, health: 'healthy', containerStatus: 'running' }, alignment: { global: 'FULLY_ALIGNED' }, contradictions: [], capabilities: { status: 'CURRENT', catalogueDigest, registeredToolCount: tools.length, contradictions: [] } }
  };
  const r = buildObservationBatch(sources, expectation, fixture, asOf);
  assert.equal(r.status, 'OBSERVED_MATCH', r.reasons.join(','));
  assert.equal(r.capabilityId, 'MCP-CAP-0154');
  assert.equal(r.outputVersions.length, 9);
  assert.equal(r.criteria.length, 6);
  assert.equal(r.outputVersions.find(x => x.fieldId === '00.17')?.actionLinks[0]?.role, 'OBSERVATION_ONLY');
  assert.ok(r.criteria.every(x => x.verdict === 'NOT_EVALUATED'));
  assert.equal(r.executionAuthorized, false); assert.equal(r.sourceAuthorityAttested, false);
  assert.equal(r.persisted, false); assert.equal(r.transitionReceipt, null);
});

import { projectObservationConsumption } from '../src/capabilityProduction/consumption.js';
test('native inventory batch composes with versioned consumer mappings against the canonical definition', () => {
  const sources = {
    index: readFileSync(new URL('../docs/governance/mcp-capability-requirements-index-20261202.json', import.meta.url)),
    cartography: readFileSync(new URL('../.mcp/function-cartography.json', import.meta.url)),
    definition: readFileSync(new URL('../src/capabilityProduction/definition.json', import.meta.url))
  };
  const gitBlob = (bytes: Buffer) => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  const revision = 'a'.repeat(40), definitionRevision = 'b'.repeat(40), catalogueDigest = 'c'.repeat(64), inventoryDigest = 'd'.repeat(64);
  const generatedAt = '2026-12-03T16:36:11.000Z', asOf = '2026-12-03T16:36:12.000Z';
  const tools = cartography.tools;
  const expectation = { capabilityId: 'MCP-CAP-0154', profile: 'HTTP', revision, definitionRevision, indexBlob: gitBlob(sources.index), cartographyBlob: gitBlob(sources.cartography), definitionBlob: gitBlob(sources.definition) };
  // Actual repository bytes; simulated native envelope, not a live attestation.
  const repository = 'fixture';
  const fixture = {
    schemaVersion: 1, repository, generatedAt, contradictions: [],
    source: { liveStateVersion: 1, githubHead: revision, runtimeRevision: revision, inventoryDigest, catalogueDigest, taskStoreRevision: 250 },
    workQueue: { storeRevision: 250 },
    catalogue: { catalogueDigest, catalogDigest: catalogueDigest, registeredToolCount: tools.length, tools },
    liveState: { repository, stateVersion: 1, freshness: 'CURRENT', maxAgeSeconds: 60, lastReconciledAt: generatedAt, inventory: { status: 'CURRENT', evidenceHead: revision, sourceDigest: inventoryDigest }, github: { status: 'CURRENT', head: revision }, s1: { status: 'CURRENT', head: revision, originMain: revision, workingTreeClean: true }, runtime: { status: 'CURRENT', revision, health: 'healthy', containerStatus: 'running' }, alignment: { global: 'FULLY_ALIGNED' }, contradictions: [], capabilities: { status: 'CURRENT', catalogueDigest, registeredToolCount: tools.length, contradictions: [] } }
  };
  const batch = buildObservationBatch(sources, expectation, fixture, asOf);
  assert.equal(batch.status, 'OBSERVED_MATCH', batch.reasons.join(','));
  assert.equal(batch.evidence?.bindingVersion, 2);
  const projected = projectObservationConsumption(batch, asOf);
  assert.equal(projected.status, 'PROJECTED', projected.reasons.join(','));
  assert.equal(projected.actions.length, 4);
  assert.equal(projected.actions.flatMap(a => a.bindings).length, 12);
  for (const a of projected.actions) {
    assert.ok(d.actions.some(x => x.id === a.actionId));
    assert.equal(a.admission, 'NOT_EVALUATED');
    for (const input of a.bindings) {
      assert.ok(d.fields.some(f => f.id === input.fieldId));
      assert.ok(batch.outputVersions.some(o => o.outputId === input.sourceOutputId));
    }
  }
  assert.equal(projected.transitionReceipt, null);
  assert.equal(projected.persisted, false);
});
