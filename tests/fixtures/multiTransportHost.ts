import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { startHttpServer } from '../../src/server.js';

// Process-local fixture only. Hold the real read-only ping response until the
// parent has sent SIGTERM. Never start the live collector or any SSH traffic.
let release!: () => void;
const gate = new Promise<void>(resolve => { release = resolve; });
process.on('message', message => { if (message === 'release') release(); });
const register = McpServer.prototype.tool;
McpServer.prototype.tool = function (...args: unknown[]) {
  if (args[0] === 'ping') {
    const ping = args.at(-1) as Function;
    args[args.length - 1] = async function (this: unknown, ...input: unknown[]) {
      process.send?.('admitted');
      await gate;
      return Reflect.apply(ping, this, input);
    };
  }
  return Reflect.apply(register, this, args);
} as typeof register;

await startHttpServer({
  onLoopbackListening: port => process.send?.({ port }),
  stopBackground: () => { process.send?.('stopping'); }
});
