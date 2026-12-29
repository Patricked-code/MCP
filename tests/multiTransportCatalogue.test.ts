import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transportCatalogue } from '../src/transports/catalogue.js';
import { TRANSPORT_TYPES } from '../src/transports/registry.js';

test('catalogue covers each type without claiming planned transports are active', () => {
  const entries = transportCatalogue();
  assert.deepEqual(entries.map(entry => entry.type), [...TRANSPORT_TYPES]);
  assert.deepEqual(entries.filter(entry => entry.support === 'existing-host').map(entry => entry.type), ['streamable-http']);
  assert.deepEqual(entries.filter(entry => entry.support === 'planned').map(entry => entry.type), ['websocket', 'grpc']);
  assert.ok(entries.every(entry => entry.requiresHostAdmission));
});
