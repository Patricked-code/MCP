import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ServerResponse } from 'node:http';
import type { ManagedTransport } from './manager.js';

/** Legacy compatibility only. Host must authenticate both SSE and POST
 * requests, bind the principal to the transport, and enforce origin policy.
 * This adapter does not register routes or grant permissions.
 */
export function createLegacySseTransport(
  createAuthorizedServer: () => McpServer,
  messageEndpoint: string,
  response: ServerResponse
): ManagedTransport & { readonly transport: SSEServerTransport } {
  if (!/^\/[A-Za-z0-9/_-]+$/.test(messageEndpoint) || messageEndpoint.startsWith('//')) {
    throw new Error('SSE_ENDPOINT_INVALID');
  }
  const transport = new SSEServerTransport(messageEndpoint, response);
  let server: McpServer | undefined;
  return {
    transport,
    async start() {
      if (server) throw new Error('SSE_ALREADY_STARTED');
      server = createAuthorizedServer();
      await server.connect(transport);
    },
    async close() {
      if (server) await server.close();
      else await transport.close();
      server = undefined;
    }
  };
}
