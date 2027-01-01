import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { resolve } from 'node:path';

test('restricted STDIO profile initializes, pings and exposes no privileged tools', { timeout: 20000 }, async () => {
  const client = new Client({ name: 'stdio-smoke', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ['--import', 'tsx', resolve('src/transports/stdioMain.ts')],
    stderr: 'pipe'
  });
  try {
    await client.connect(transport);
    assert.equal(client.getServerVersion()?.name, 'wealthtech-mcp-stdio-restricted');
    await client.ping();
    assert.equal(client.getServerCapabilities()?.tools, undefined);
  } finally {
    await client.close();
  }
});
