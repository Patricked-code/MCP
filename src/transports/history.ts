import { z } from 'zod';
import { createAtomicJsonStore } from '../operationalMemory/atomicStore.js';
import { TRANSPORT_TYPES } from './registry.js';

const record = z.object({
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
  type: z.enum(TRANSPORT_TYPES),
  observedAt: z.string().datetime(),
  observation: z.enum(['OPENED', 'CLOSED', 'FAILED'])
}).strict();
const schema = z.object({ schemaVersion: z.literal(1), observations: z.array(record).max(10000) }).strict();
export type TransportObservation = z.infer<typeof record>;

/** Historical evidence only. Never restores a live transport or grants access.
 * The caller supplies an authorized storage path and sanitized fingerprint.
 * Capacity exhaustion fails closed rather than silently deleting history.
 */
export function createTransportHistory(filePath: string) {
  const store = createAtomicJsonStore({
    filePath, schema, empty: () => ({ schemaVersion: 1 as const, observations: [] }),
    interprocessLock: true, durableWrites: true
  });
  return {
    async append(input: TransportObservation): Promise<void> {
      const observation = record.parse(input);
      await store.update(current => {
        if (current.observations.length >= 10000) throw new Error('TRANSPORT_HISTORY_CAPACITY');
        return { ...current, observations: [...current.observations, observation] };
      });
    },
    async read() { return { authoritative: false as const, ...(await store.read()) }; }
  };
}

/** Bounded asynchronous observation sink; never blocks transport admission.
 * Rejections are reported to the caller, including overload. */
export function createTransportHistorySink(
  append: (event: TransportObservation) => Promise<void>,
  capacity = 256
) {
  if (!Number.isSafeInteger(capacity) || capacity < 1) throw new Error('TRANSPORT_HISTORY_QUEUE_CAPACITY_INVALID');
  let pending = 0;
  let accepting = true;
  let tail: Promise<void> = Promise.resolve();
  return {
    enqueue(event: TransportObservation): Promise<void> {
      if (!accepting) return Promise.reject(new Error('TRANSPORT_HISTORY_QUEUE_CLOSED'));
      if (pending >= capacity) return Promise.reject(new Error('TRANSPORT_HISTORY_QUEUE_FULL'));
      const validated = record.safeParse(event);
      if (!validated.success) return Promise.reject(new Error('TRANSPORT_HISTORY_INVALID_EVENT'));
      pending++;
      const work = tail.then(() => append(validated.data)).finally(() => { pending--; });
      tail = work.catch(() => {});
      return work;
    },
    get pending() { return pending; },
    async drain(): Promise<void> { await tail; },
    async close(): Promise<void> { accepting = false; await tail; }
  };
}
