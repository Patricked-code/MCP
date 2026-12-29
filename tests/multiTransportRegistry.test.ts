import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TransportRegistry } from '../src/transports/registry.js';

test('registers independent transport instances without conflating types', () => {
  const registry = new TransportRegistry<object>(2);
  const a = {}, b = {};
  registry.register('a', 'streamable-http', a);
  registry.register('b', 'stdio', b);
  assert.equal(registry.get('a'), a);
  assert.equal(registry.get('b'), b);
  assert.deepEqual(registry.inventory(), [
    { id: 'a', type: 'streamable-http' },
    { id: 'b', type: 'stdio' }
  ]);
});
test('rejects duplicate IDs, unknown types and capacity overflow', () => {
  const registry = new TransportRegistry<object>(1);
  registry.register('a', 'streamable-http', {});
  assert.throws(() => registry.register('a', 'stdio', {}), /TRANSPORT_DUPLICATE/);
  assert.throws(() => registry.register('b', 'stdio', {}), /TRANSPORT_CAPACITY/);
  assert.throws(() => registry.register('c', 'unknown', {}), /TRANSPORT_TYPE_INVALID/);
});
test('stale close cannot remove a replacement instance', () => {
  const registry = new TransportRegistry<object>(1);
  const old = {}, replacement = {};
  registry.register('a', 'stdio', old);
  assert.equal(registry.remove('a', old), true);
  registry.register('a', 'stdio', replacement);
  assert.equal(registry.remove('a', old), false);
  assert.equal(registry.get('a'), replacement);
});
test('rejects invalid IDs and avoids prototype lookup', () => {
  const registry = new TransportRegistry<object>(1);
  assert.equal(registry.get('__proto__'), undefined);
  assert.throws(() => registry.register('', 'stdio', {}), /TRANSPORT_ID_INVALID/);
  assert.throws(() => new TransportRegistry(0), /TRANSPORT_CAPACITY_INVALID/);
});
