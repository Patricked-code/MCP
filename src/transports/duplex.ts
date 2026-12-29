import type { Transport } from '@modelcontextprotocol/sdk/shared/transport.js';
import type { JSONRPCMessage } from '@modelcontextprotocol/sdk/types.js';
import { JSONRPCMessageSchema } from '@modelcontextprotocol/sdk/types.js';

/** Host-owned authenticated duplex channel. No listener or admission is implied. */
export interface AdmittedDuplexChannel {
  subscribe(handlers: { message(value: unknown): void; error(error: Error): void; close(): void }): () => void;
  send(message: JSONRPCMessage): Promise<void>;
  close(): Promise<void>;
}

/** Shared framing boundary for custom WebSocket and gRPC host adapters. */
export class DuplexMcpTransport implements Transport {
  onclose?: () => void;
  onerror?: (error: Error) => void;
  onmessage?: (message: JSONRPCMessage) => void;
  private state: 'new' | 'open' | 'closed' = 'new';
  private unsubscribe?: () => void;
  constructor(private readonly channel: AdmittedDuplexChannel) {}
  async start(): Promise<void> {
    if (this.state !== 'new') throw new Error('DUPLEX_TRANSPORT_STATE');
    this.state = 'open';
    try {
      const unsubscribe = this.channel.subscribe({
        message: value => {
          if (this.state !== 'open') return;
          const parsed = JSONRPCMessageSchema.safeParse(value);
          if (!parsed.success) { this.onerror?.(new Error('DUPLEX_INVALID_MESSAGE')); return; }
          this.onmessage?.(parsed.data);
        },
        error: error => { if (this.state === 'open') this.onerror?.(error); },
        close: () => this.finish()
      });
      if (this.state === 'open') this.unsubscribe = unsubscribe;
      else unsubscribe();
    } catch (error) { this.finish(); throw error; }
  }
  async send(message: JSONRPCMessage): Promise<void> {
    if (this.state !== 'open') throw new Error('DUPLEX_TRANSPORT_NOT_OPEN');
    await this.channel.send(JSONRPCMessageSchema.parse(message));
  }
  private finish(): void {
    if (this.state === 'closed') return;
    this.state = 'closed';
    try { this.unsubscribe?.(); } finally { this.unsubscribe = undefined; this.onclose?.(); }
  }
  async close(): Promise<void> {
    if (this.state === 'closed') return;
    try { this.finish(); } finally { await this.channel.close(); }
  }
}
