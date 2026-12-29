import type { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { TransportRegistry } from './registry.js';

/** Bridge for the existing authenticated HTTP host. No session binding,
 * authentication, or listener changes. The host retains lifecycle ownership.
 */
export class HttpHostTransportRegistry {
  private readonly registry: TransportRegistry<StreamableHTTPServerTransport>;
  private pending = 0;
  constructor(private readonly capacity: number) {
    this.registry = new TransportRegistry(capacity);
  }
  register(id: string, transport: StreamableHTTPServerTransport): void {
    this.registry.register(id, 'streamable-http', transport);
  }
  hasCapacity(): boolean { return this.registry.inventory().length + this.pending < this.capacity; }
  reserve(): (() => void) | undefined {
    if (!this.hasCapacity()) return undefined;
    this.pending++;
    let released = false;
    return () => {
      if (!released) { released = true; this.pending--; }
    };
  }
  get(id: string): StreamableHTTPServerTransport | undefined {
    return this.registry.get(id);
  }
  remove(id: string, transport: StreamableHTTPServerTransport): boolean {
    return this.registry.remove(id, transport);
  }
  inventory() { return this.registry.inventory(); }
}
