import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { TransportAdapter } from './manager.js';

/** The caller must supply an explicitly authorized local server profile.
 * No HTTP OAuth identity is inferred from local process access.
 * One STDIO instance per adapter; never attach two readers to process.stdin.
 */
export function createStdioAdapter(createAuthorizedServer: () => McpServer): TransportAdapter {
  let active = false;
  return {
    type: 'stdio',
    create() {
      let server: McpServer | undefined;
      let ownsStdio = false;
      return {
        async start() {
          if (active) throw new Error('STDIO_ALREADY_ACTIVE');
          active = true;
          ownsStdio = true;
          server = createAuthorizedServer();
          await server.connect(new StdioServerTransport());
        },
        async close() {
          if (!ownsStdio) return;
          if (server) await server.close();
          server = undefined;
          ownsStdio = false;
          active = false;
        }
      };
    }
  };
}
