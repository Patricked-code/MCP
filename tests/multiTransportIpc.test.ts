import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Socket } from 'node:net';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createLocalIpcTransport } from '../src/transports/ipc.js';

test('closed IPC socket cannot instantiate a server', async () => {
  const socket = new Socket();
  socket.destroy();
  let created = 0;
  const adapter = createLocalIpcTransport(() => {
    created++;
    return new McpServer({ name: 'ipc-test', version: '1.0.0' });
  }, socket);
  await assert.rejects(adapter.start(), /IPC_SOCKET_CLOSED/);
  assert.equal(created, 0);
  await adapter.close();
});
test('closing unstarted IPC transport destroys socket and prevents restart', async () => {
  const socket = new Socket();
  const adapter = createLocalIpcTransport(
    () => new McpServer({ name: 'ipc-test', version: '1.0.0' }), socket);
  await adapter.close();
  await adapter.close();
  assert.equal(socket.destroyed, true);
  await assert.rejects(adapter.start(), /IPC_SOCKET_CLOSED/);
});
