import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TransportManager } from '../src/transports/manager.js';

test('only registered adapters can open; close releases capacity', async () => {
  const manager = new TransportManager(1);
  let starts = 0, closes = 0;
  manager.addAdapter({ type: 'stdio', create: () => ({
    async start() { starts++; }, async close() { closes++; }
  }) });
  await assert.rejects(manager.open('http', 'streamable-http'), /TRANSPORT_ADAPTER_UNAVAILABLE/);
  await manager.open('a', 'stdio');
  assert.deepEqual(manager.supportedTypes(), ['stdio']);
  await assert.rejects(manager.open('b', 'stdio'), /TRANSPORT_CAPACITY/);
  assert.equal(await manager.close('a'), true);
  assert.equal(await manager.close('a'), false);
  assert.equal(starts, 1);
  assert.equal(closes, 1);
  assert.deepEqual(manager.inventory(), []);
});
test('failed start is cleaned up', async () => {
  const manager = new TransportManager(1);
  let closed = false;
  manager.addAdapter({ type: 'stdio', create: () => ({
    async start() { throw new Error('start failed'); },
    async close() { closed = true; }
  }) });
  await assert.rejects(manager.open('a', 'stdio'), /start failed/);
  assert.equal(closed, true);
  assert.deepEqual(manager.inventory(), []);
});
test('rejects concurrent close during start', async () => {
  const manager = new TransportManager(1);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  manager.addAdapter({ type: 'stdio', create: () => ({
    start: () => pending, async close() {}
  }) });
  const opening = manager.open('a', 'stdio');
  await assert.rejects(manager.close('a'), /TRANSPORT_TRANSITION_BUSY/);
  release();
  await opening;
  assert.equal(await manager.close('a'), true);
});

test('failed cleanup reserves capacity until explicit close succeeds', async () => {
  const manager = new TransportManager(1);
  let attempts = 0;
  manager.addAdapter({ type: 'stdio', create: () => ({
    async start() { throw new Error('start failed'); },
    async close() { if (++attempts === 1) throw new Error('cleanup failed'); }
  }) });
  await assert.rejects(manager.open('a', 'stdio'), /cleanup failed/);
  assert.deepEqual(manager.inventory(), [{ id: 'a', type: 'stdio' }]);
  assert.equal(await manager.close('a'), true);
  assert.deepEqual(manager.inventory(), []);
});
