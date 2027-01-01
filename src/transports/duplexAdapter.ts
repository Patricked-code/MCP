import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { DuplexMcpTransport, type AdmittedDuplexChannel } from './duplex.js';
import type { ManagedTransport } from './manager.js';

/** The caller must admit the peer before constructing this adapter.
 * No authentication or governed-session selection is inferred from the channel.
 */
export function createAdmittedDuplexAdapter(
  createAuthorizedServer: () => McpServer,
  channel: AdmittedDuplexChannel
): ManagedTransport {
  const transport = new DuplexMcpTransport(channel);
  let server: McpServer | undefined;
  let state: 'new' | 'started' | 'closed' = 'new';
  return {
    async start() {
      if (state !== 'new') throw new Error('DUPLEX_ADAPTER_STATE');
      state = 'started';
      try {
        server = createAuthorizedServer();
        await server.connect(transport);
      } catch (error) {
        state = 'closed';
        try { await transport.close(); } finally { server = undefined; }
        throw error;
      }
    },
    async close() {
      if (state === 'closed') return;
      state = 'closed';
      try { if (server) await server.close(); }
      finally { server = undefined; await transport.close(); }
    }
  };
}
