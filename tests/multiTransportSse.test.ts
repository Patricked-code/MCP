import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import { createLegacySseTransport } from '../src/transports/sse.js';

test('legacy SSE adapter supports initialize and ping on isolated loopback', { timeout: 20000 }, async () => {
  let instance: ReturnType<typeof createLegacySseTransport> | undefined;
  const host = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/sse' && !instance) {
      instance = createLegacySseTransport(
        () => new McpServer({ name: 'sse-smoke', version: '1.0.0' }), '/messages', res);
      void instance.start().catch(() => res.end());
    } else if (req.method === 'POST' && url.pathname === '/messages' &&
      instance && url.searchParams.get('sessionId') === instance.transport.sessionId) {
      void instance.transport.handlePostMessage(req, res).catch(() => res.end());
    } else {
      res.writeHead(404).end();
    }
  });
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await new Promise<void>(resolve => host.listen(0, '127.0.0.1', resolve));
    const address = host.address();
    assert.ok(address && typeof address !== 'string');
    await client.connect(new SSEClientTransport(new URL('http://127.0.0.1:' + address.port + '/sse')));
    assert.equal(client.getServerVersion()?.name, 'sse-smoke');
    await client.ping();
  } finally {
    try { await client.close(); } finally {
      try { await instance?.close(); } finally {
        host.closeAllConnections();
        await new Promise<void>(resolve => host.close(() => resolve()));
      }
    }
  }
});
