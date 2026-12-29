import { TransportRegistry, type TransportType } from './registry.js';

export interface ManagedTransport {
  start(): Promise<void>;
  close(): Promise<void>;
}
export interface TransportAdapter {
  readonly type: TransportType;
  create(): ManagedTransport;
}

/** Owns adapter lifecycle, not authentication or governed work sessions. */
export class TransportManager {
  private readonly adapters = new Map<TransportType, TransportAdapter>();
  private readonly registry: TransportRegistry<ManagedTransport>;
  private readonly closing = new Set<string>();
  private readonly starting = new Set<string>();
  constructor(capacity: number) {
    this.registry = new TransportRegistry(capacity);
  }
  addAdapter(adapter: TransportAdapter): void {
    if (this.adapters.has(adapter.type)) throw new Error('TRANSPORT_ADAPTER_DUPLICATE');
    this.adapters.set(adapter.type, adapter);
  }
  async open(id: string, type: TransportType): Promise<void> {
    const adapter = this.adapters.get(type);
    if (!adapter) throw new Error('TRANSPORT_ADAPTER_UNAVAILABLE');
    const instance = adapter.create();
    this.registry.register(id, type, instance);
    this.starting.add(id);
    try {
      await instance.start();
    } catch (error) {
      // Retain the instance if cleanup fails; capacity remains reserved for retry.
      await instance.close();
      this.registry.remove(id, instance);
      throw error;
    } finally {
      this.starting.delete(id);
    }
  }
  async close(id: string): Promise<boolean> {
    const instance = this.registry.get(id);
    if (!instance) return false;
    if (this.starting.has(id) || this.closing.has(id)) throw new Error('TRANSPORT_TRANSITION_BUSY');
    this.closing.add(id);
    try {
      await instance.close();
      return this.registry.remove(id, instance);
    } finally {
      this.closing.delete(id);
    }
  }
  inventory() { return this.registry.inventory(); }
  supportedTypes(): TransportType[] { return [...this.adapters.keys()]; }
}
