import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { TransportAdapter, ManagedTransport } from './manager.js';

export interface ManagedHttpTransport extends ManagedTransport {
  readonly transport: StreamableHTTPServerTransport;
}

/** HTTP request authentication and routing remain with the existing HTTP host.
 * No listener is opened and no authorization is granted by this factory.
 */
export function createHttpAdapter(
  createAuthorizedServer: () => McpServer,
  options: ConstructorParameters<typeof StreamableHTTPServerTransport>[0]
): TransportAdapter & { create(): ManagedHttpTransport } {
  return {
    type: 'streamable-http',
    create() {
      const transport = new StreamableHTTPServerTransport(options);
      let server: McpServer | undefined;
      return {
        transport,
        async start() {
          if (server) throw new Error('HTTP_ALREADY_STARTED');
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
  };
}
