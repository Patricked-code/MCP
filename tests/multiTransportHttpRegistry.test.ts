import { test } from 'node:test';
import assert from 'node:assert/strict';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { randomUUID } from 'node:crypto';
import { HttpHostTransportRegistry } from '../src/transports/httpRegistry.js';

test('HTTP host registry rejects stale close and retains replacement', async () => {
  const registry = new HttpHostTransportRegistry(1);
  const a = new StreamableHTTPServerTransport({ sessionIdGenerator: randomUUID });
  const b = new StreamableHTTPServerTransport({ sessionIdGenerator: randomUUID });
  try {
    assert.equal(registry.hasCapacity(), true);
    registry.register('session-a', a);
    assert.equal(registry.hasCapacity(), false);
    assert.throws(() => registry.register('session-b', b), /TRANSPORT_CAPACITY/);
    assert.equal(registry.get('session-a'), a);
    assert.equal(registry.remove('session-a', a), true);
    assert.equal(registry.hasCapacity(), true);
    registry.register('session-a', b);
    assert.equal(registry.remove('session-a', a), false);
    assert.equal(registry.get('session-a'), b);
    assert.deepEqual(registry.inventory(), [{ id: 'session-a', type: 'streamable-http' }]);
  } finally {
    await a.close();
    await b.close();
  }
});

test('pending HTTP initialization reserves capacity and releases exactly once', () => {
  const registry = new HttpHostTransportRegistry(1);
  const release = registry.reserve();
  assert.ok(release);
  assert.equal(registry.hasCapacity(), false);
  assert.equal(registry.reserve(), undefined);
  release();
  release();
  const next = registry.reserve();
  assert.ok(next);
  assert.equal(registry.reserve(), undefined);
  next();
  assert.equal(registry.hasCapacity(), true);
});

test('HTTP history observes only successful transitions without raw transport ID', async () => {
  const events: import('../src/transports/history.js').TransportObservation[] = [];
  const registry = new HttpHostTransportRegistry(1, event => events.push(event));
  const a = new StreamableHTTPServerTransport({ sessionIdGenerator: randomUUID });
  const b = new StreamableHTTPServerTransport({ sessionIdGenerator: randomUUID });
  try {
    registry.register('private-session', a);
    assert.equal(registry.remove('private-session', b), false);
    assert.equal(registry.remove('private-session', a), true);
    assert.deepEqual(events.map(event => event.observation), ['OPENED', 'CLOSED']);
    assert.equal(events[0].fingerprint, events[1].fingerprint);
    assert.match(events[0].fingerprint, /^[a-f0-9]{64}$/);
    assert.ok(!JSON.stringify(events).includes('private-session'));
  } finally { await a.close(); await b.close(); }
});

test('HTTP shutdown closes registered transports and rejects late admission', async () => {
  const events: string[] = [];
  const registry = new HttpHostTransportRegistry(2, event => events.push(event.observation));
  const a = new StreamableHTTPServerTransport({ sessionIdGenerator: randomUUID });
  const b = new StreamableHTTPServerTransport({ sessionIdGenerator: randomUUID });
  registry.register('a', a);
  registry.register('b', b);
  await registry.closeAll();
  assert.equal(registry.inventory().length, 0);
  assert.equal(registry.reserve(), undefined);
  assert.throws(() => registry.register('late', a), /REGISTRY_CLOSED/);
  assert.deepEqual(events, ['OPENED', 'OPENED', 'CLOSED', 'CLOSED']);
  await registry.closeAll();
  assert.equal(events.length, 4);
});
