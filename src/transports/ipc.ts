import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { Socket } from 'node:net';
import type { ManagedTransport } from './manager.js';

/** Custom newline-delimited MCP JSON-RPC over an already admitted local socket.
 * The host owns listener permissions, peer authentication and socket admission.
 * This adapter never opens a listener or infers an OAuth principal.
 */
export function createLocalIpcTransport(
  createAuthorizedServer: () => McpServer,
  socket: Socket
): ManagedTransport {
  let server: McpServer | undefined;
  let closed = false;
  return {
    async start() {
      if (closed || socket.destroyed) throw new Error('IPC_SOCKET_CLOSED');
      if (server) throw new Error('IPC_ALREADY_STARTED');
      server = createAuthorizedServer();
      await server.connect(new StdioServerTransport(socket, socket));
    },
    async close() {
      closed = true;
      try {
        if (server) await server.close();
      } finally {
        socket.destroy();
      }
      server = undefined;
    }
  };
}
