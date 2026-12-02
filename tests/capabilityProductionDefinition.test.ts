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
