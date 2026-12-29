import type { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createHash } from 'node:crypto';
import type { TransportObservation } from './history.js';
import { TransportRegistry } from './registry.js';

/** Bridge for the existing authenticated HTTP host. No session binding,
 * authentication, or listener changes. The host retains lifecycle ownership.
 */
export class HttpHostTransportRegistry {
  private readonly registry: TransportRegistry<StreamableHTTPServerTransport>;
  private pending = 0;
  constructor(private readonly capacity: number, private readonly observe?: (event: TransportObservation) => void) {
    this.registry = new TransportRegistry(capacity);
  }
  register(id: string, transport: StreamableHTTPServerTransport): void {
    this.registry.register(id, 'streamable-http', transport);
    this.record(id, 'OPENED');
  }
  hasCapacity(): boolean { return this.registry.size + this.pending < this.capacity; }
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
    const removed = this.registry.remove(id, transport);
    if (removed) this.record(id, 'CLOSED');
    return removed;
  }
  private record(id: string, observation: TransportObservation['observation']): void {
    this.observe?.({ fingerprint: createHash('sha256').update('mcp-transport-v1\0').update(id).digest('hex'), type: 'streamable-http', observedAt: new Date().toISOString(), observation });
  }
  inventory() { return this.registry.inventory(); }
}
