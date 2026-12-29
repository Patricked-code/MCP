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
