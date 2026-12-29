import assert from 'node:assert/strict';
import test from 'node:test';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createAdmittedDuplexAdapter } from '../src/transports/duplexAdapter.js';
import type { AdmittedDuplexChannel } from '../src/transports/duplex.js';

test('admitted duplex adapter connects MCP and rejects restart', async () => {
  let handlers: Parameters<AdmittedDuplexChannel['subscribe']>[0] | undefined;
  let closed = 0;
  const adapter = createAdmittedDuplexAdapter(
    () => new McpServer({ name: 'duplex-smoke', version: '1.0.0' }),
    { subscribe(h) { handlers = h; return () => { handlers = undefined; }; },
      async send() {}, async close() { closed++; } }
  );
  try {
    await adapter.start();
    assert.ok(handlers);
    await assert.rejects(adapter.start(), /DUPLEX_ADAPTER_STATE/);
  } finally { await adapter.close(); }
  await adapter.close();
  assert.equal(closed, 1);
  assert.equal(handlers, undefined);
});
