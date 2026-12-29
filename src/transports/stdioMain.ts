import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TransportManager } from './manager.js';
import { createStdioAdapter } from './stdio.js';

/** Standalone local protocol smoke profile. No privileged tools are exposed.
 * Invoke explicitly with node dist/src/transports/stdioMain.js after build.
 */
const manager = new TransportManager(1);
manager.addAdapter(createStdioAdapter(() => new McpServer({
  name: 'wealthtech-mcp-stdio-restricted',
  version: '0.1.0'
})));
async function main(): Promise<void> {
  await manager.open('local-stdio', 'stdio');
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => {
      void manager.close('local-stdio').catch(() => { process.exitCode = 1; });
    });
  }
}
void main().catch(() => {
  process.stderr.write('STDIO_START_FAILED\n');
  process.exitCode = 1;
});
