import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ServerResponse } from 'node:http';

/** Count response completion and SDK callbacks separately. A broken socket may
 * close before a callback finishes its write. Long-lived GET streams are
 * closed by the registry and must never be awaited as tool responses. */
export class HttpActivity {
  private pending = 0;
  private waiting?: Promise<void>;
  private wake?: () => void;

  private enter() {
    this.pending++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      if (--this.pending === 0) {
        this.wake?.();
        this.wake = undefined;
        this.waiting = undefined;
      }
    };
  }

  trackResponse(response: ServerResponse) {
    const leave = this.enter();
    const done = () => {
      response.off('finish', done);
      response.off('close', done);
      leave();
    };
    response.once('finish', done);
    response.once('close', done);
  }

  async drain(): Promise<void> {
    while (this.pending > 0) {
      this.waiting ??= new Promise<void>(resolve => { this.wake = resolve; });
      await this.waiting;
    }
  }

  /** Decorate registration only. The original SDK instance owns connect/close.
   * Keep the existing tool metadata, scope decorators and arguments intact. */
  registrations(server: McpServer): McpServer {
    const activity = this;
    return new Proxy(server, {
      get(target, key) {
        const method = Reflect.get(target, key, target);
        if (typeof method !== 'function') return method;
        if (key !== 'tool' && key !== 'registerTool' && key !== 'resource' && key !== 'registerResource') {
          return method.bind(target);
        }
        return (...args: unknown[]) => {
          const callback = args.at(-1);
          if (typeof callback === 'function') {
            args[args.length - 1] = async function (this: unknown, ...input: unknown[]) {
              const leave = activity.enter();
              try { return await Reflect.apply(callback, this, input); }
              finally { leave(); }
            };
          }
          return Reflect.apply(method, target, args);
        };
      }
    });
  }
}
