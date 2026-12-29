/** Runtime-only registry. Transport IDs are not work-session IDs or credentials. */
export const TRANSPORT_TYPES = ['streamable-http', 'stdio', 'http-sse', 'websocket', 'unix-socket', 'named-pipe', 'grpc'] as const;
export type TransportType = typeof TRANSPORT_TYPES[number];
export type TransportMetadata = Readonly<{ id: string; type: TransportType }>;

export class TransportRegistry<T extends object> {
  private readonly entries = new Map<string, { type: TransportType; instance: T }>();
  constructor(private readonly capacity: number) {
    if (!Number.isSafeInteger(capacity) || capacity < 1) throw new Error('TRANSPORT_CAPACITY_INVALID');
  }
  register(id: string, type: string, instance: T): void {
    if (!/^[A-Za-z0-9._:-]{1,128}$/.test(id)) throw new Error('TRANSPORT_ID_INVALID');
    if (!TRANSPORT_TYPES.some(candidate => candidate === type)) throw new Error('TRANSPORT_TYPE_INVALID');
    if (this.entries.has(id)) throw new Error('TRANSPORT_DUPLICATE');
    if (this.entries.size >= this.capacity) throw new Error('TRANSPORT_CAPACITY');
    this.entries.set(id, { type: type as TransportType, instance });
  }
  get size(): number { return this.entries.size; }
  hasCapacity(): boolean { return this.entries.size < this.capacity; }
  get(id: string): T | undefined {
    return this.entries.get(id)?.instance;
  }
  remove(id: string, expected: T): boolean {
    if (this.entries.get(id)?.instance !== expected) return false;
    return this.entries.delete(id);
  }
  inventory(): TransportMetadata[] {
    return Array.from(this.entries, ([id, entry]) => ({ id, type: entry.type }));
  }
}
