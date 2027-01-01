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

import { createServer, createConnection } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';

test('local IPC initializes and pings over a Unix socket or Windows named pipe', { timeout: 15000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'mcp-ipc-'));
  const endpoint = process.platform === 'win32'
    ? '\\\\.\\pipe\\mcp-' + randomUUID()
    : join(dir, 'mcp.sock');
  let managed: ReturnType<typeof createLocalIpcTransport> | undefined;
  const host = createServer(socket => {
    managed = createLocalIpcTransport(() => new McpServer({ name: 'ipc-smoke', version: '1.0.0' }), socket);
    void managed.start().catch(() => socket.destroy());
  });
  let client: Socket | undefined;
  try {
    host.listen(endpoint);
    await once(host, 'listening');
    client = createConnection(endpoint);
    await once(client, 'connect');
    const socket = client;
    let buffer = '';
    const replies = new Map<number, (message: any) => void>();
    socket.setEncoding('utf8');
    socket.on('data', chunk => {
      buffer += chunk;
      let end: number;
      while ((end = buffer.indexOf('\n')) >= 0) {
        const message = JSON.parse(buffer.slice(0, end));
        buffer = buffer.slice(end + 1);
        replies.get(message.id)?.(message);
        replies.delete(message.id);
      }
    });
    const request = (id: number, method: string, params?: object) => new Promise<any>((resolve, reject) => {
      const timer = setTimeout(() => { replies.delete(id); reject(new Error('IPC_REPLY_TIMEOUT')); }, 3000);
      replies.set(id, message => { clearTimeout(timer); resolve(message); });
      socket.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
    });
    const init = await request(1, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0.0' } });
    assert.equal(init.result.serverInfo.name, 'ipc-smoke');
    socket.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    const ping = await request(2, 'ping');
    assert.deepEqual(ping.result, {});
  } finally {
    client?.destroy();
    try { await managed?.close(); } finally {
      await new Promise<void>(resolve => host.close(() => resolve()));
      await rm(dir, { recursive: true, force: true });
    }
  }
});
