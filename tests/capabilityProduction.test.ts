import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateDefinition, projectCapability, projectActionAvailability } from '../src/capabilityProduction/model.ts';

const make = () => ({
  stages: [{ id: '00', fieldCount: 1, actionCount: 1 }],
  fields: [{ id: '00.01', label: 'Identity' }],
  actions: [{ id: 'ACT-00-Z01', stage: '00', fields: ['00.01'], direct: ['MCP-NATIVE-0001'], support: [], targets: ['MCP-CAP-0001'], next: ['00'] }],
  producers: [{ id: 'MCP-NATIVE-0001', name: 'ping' }],
  targets: [{ id: 'MCP-CAP-0001', name: 'candidate' }],
  lots: [{ lot: 'CAT', capabilityIds: ['MCP-CAP-0001'], actionIds: ['ACT-00-Z01'] }],
});
const index = [{ id: 'MCP-NATIVE-0001', name: 'ping' }, { id: 'MCP-CAP-0001', name: 'candidate' }];
const counts = { stages: 1, fields: 1, actions: 1, producers: 1, targets: 1, lots: 1, native: 1, candidates: 1 };
test('validates identities, field coverage, action counts and lot partition', () => { assert.deepEqual(validateDefinition(make(), index, counts), []); });
test('fails closed on duplicate or foreign field and producer references', () => { const d = make(); d.fields.push(d.fields[0]!); d.actions[0]!.fields = ['00.99']; d.actions[0]!.direct = ['MCP-NATIVE-9999']; const errors = validateDefinition(d, index, counts); assert.ok(errors.includes('DUPLICATE_FIELD')); assert.ok(errors.includes('UNKNOWN_ACTION_FIELD')); assert.ok(errors.includes('UNKNOWN_DIRECT_PRODUCER')); });
test('rejects uncovered fields and lot partition gaps', () => { const d = make(); d.actions[0]!.fields = []; d.lots[0]!.capabilityIds = []; const errors = validateDefinition(d, index, counts); assert.ok(errors.includes('UNCOVERED_FIELD')); assert.ok(errors.includes('UNASSIGNED_CANDIDATE')); });
test('projects every capability without declaring absence or certification', () => { const d = make(); const p = projectCapability(d, index, 'MCP-CAP-0001', ['ping']); assert.equal(p?.registration, 'NOT_OBSERVED_EXACT_NAME'); assert.deepEqual(p?.lots, ['CAT']); assert.equal(p?.certification, 'UNVERIFIED'); assert.equal(projectCapability(d, index, 'missing', []), null); });
test('distinguishes registered producers and unregistered targets without authorizing execution', () => { const r = projectActionAvailability(make(), index, 'ACT-00-Z01', ['ping']); assert.equal(r?.direct[0]?.registered, true); assert.equal(r?.targets[0]?.registered, false); assert.equal(r?.executionAuthorized, false); assert.equal(r?.readiness, 'NOT_EVALUATED'); });
test('does not silently use missing or duplicate identity mappings', () => { assert.equal(projectCapability(make(), [...index, index[0]!], 'MCP-NATIVE-0001', ['ping']), null); assert.equal(projectActionAvailability(make(), index, 'missing', ['ping']), null); });
