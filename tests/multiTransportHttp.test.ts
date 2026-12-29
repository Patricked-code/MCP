import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createHttpAdapter } from '../src/transports/http.js';

test('HTTP adapter initializes and pings through a loopback host', { timeout: 20000 }, async () => {
  const instance = createHttpAdapter(
    () => new McpServer({ name: 'http-smoke', version: '1.0.0' }),
    { sessionIdGenerator: randomUUID }
  ).create();
  const host = createServer((req, res) => {
    void instance.transport.handleRequest(req, res).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });
  const client = new Client({ name: 'test', version: '1.0.0' });
  try {
    await instance.start();
    await new Promise<void>(resolve => host.listen(0, '127.0.0.1', resolve));
    const address = host.address();
    assert.ok(address && typeof address !== 'string');
    await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:' + address.port + '/mcp')));
    assert.equal(client.getServerVersion()?.name, 'http-smoke');
    await client.ping();
  } finally {
    try { await client.close(); } finally {
      try { await instance.close(); } finally {
        host.closeAllConnections();
        await new Promise<void>(resolve => host.close(() => resolve()));
      }
    }
  }
});
