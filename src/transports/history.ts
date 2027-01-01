import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { createAtomicJsonStore } from '../operationalMemory/atomicStore.js';
import { TRANSPORT_TYPES } from './registry.js';

const MAX_SEGMENT_OBSERVATIONS = 10000;
const digestSchema = z.string().regex(/^[a-f0-9]{64}$/);
const record = z.object({
  fingerprint: digestSchema,
  type: z.enum(TRANSPORT_TYPES),
  observedAt: z.string().datetime(),
  observation: z.enum(['OPENED', 'CLOSED', 'FAILED'])
}).strict();
const observations = z.array(record).max(MAX_SEGMENT_OBSERVATIONS);
export const historyStateSchema = z.discriminatedUnion('schemaVersion', [
  z.object({ schemaVersion: z.literal(1), observations }).strict(),
  z.object({
    schemaVersion: z.literal(2), observations,
    archiveHead: digestSchema,
    archivedSegmentCount: z.number().int().positive().max(Number.MAX_SAFE_INTEGER)
  }).strict()
]);
export const segmentSchema = z.object({
  schemaVersion: z.literal(1),
  previous: digestSchema.nullable(),
  observations: observations.min(1)
}).strict();
type HistoryState = z.infer<typeof historyStateSchema>;
type ArchiveSegment = z.infer<typeof segmentSchema>;
export type TransportObservation = z.infer<typeof record>;

export function segmentDigest(segment: ArchiveSegment): string {
  return createHash('sha256').update(JSON.stringify(segment)).digest('hex');
}

function missing(error: unknown): boolean {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === 'ENOENT';
}

/** Historical evidence only. Never restores a live transport or grants access.
 * The caller supplies an authorized storage path and sanitized fingerprint.
 * Active state and archival segments are persisted using the existing durable
 * atomic store. No implicit deletion or retention policy is applied.
 */
export function createTransportHistory(filePath: string, options: { segmentCapacity?: number } = {}) {
  const capacity = options.segmentCapacity ?? MAX_SEGMENT_OBSERVATIONS;
  if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > MAX_SEGMENT_OBSERVATIONS) {
    throw new Error('TRANSPORT_HISTORY_SEGMENT_CAPACITY_INVALID');
  }
  const store = createAtomicJsonStore<HistoryState>({
    filePath, schema: historyStateSchema, empty: () => ({ schemaVersion: 1, observations: [] }),
    interprocessLock: true, durableWrites: true
  });
  const segmentPath = (digest: string) => {
    if (!digestSchema.safeParse(digest).success) throw new Error('TRANSPORT_HISTORY_ARCHIVE_DIGEST_INVALID');
    return join(filePath + '.segments', digest + '.json');
  };

  async function readArchiveData(digest: string): Promise<ArchiveSegment> {
    const path = segmentPath(digest);
    const segment = segmentSchema.parse(JSON.parse(await readFile(path, 'utf8')));
    if (segmentDigest(segment) !== digest) throw new Error('TRANSPORT_HISTORY_ARCHIVE_DIGEST_MISMATCH');
    return segment;
  }

  // Called within the active store's interprocess transaction. Write and fsync
  // the segment before moving the active pointer. If the pointer commit fails,
  // the unreferenced segment is harmless; a retry verifies and reuses it.
  async function persistSegment(segment: ArchiveSegment): Promise<string> {
    const digest = segmentDigest(segment);
    const path = segmentPath(digest);
    try {
      await readArchiveData(digest);
      return digest;
    } catch (error) {
      if (!missing(error)) throw error;
    }
    const archive = createAtomicJsonStore<ArchiveSegment>({
      filePath: path, schema: segmentSchema, empty: () => segment,
      interprocessLock: true, durableWrites: true
    });
    await archive.update(current => {
      if (segmentDigest(current) !== digest) throw new Error('TRANSPORT_HISTORY_ARCHIVE_DIGEST_MISMATCH');
      return current;
    });
    return digest;
  }

  return {
    async append(input: TransportObservation): Promise<void> {
      const observation = record.parse(input);
      await store.update(async current => {
        if (current.observations.length < capacity) {
          return { ...current, observations: [...current.observations, observation] };
        }
        const previous = current.schemaVersion === 2 ? current.archiveHead : null;
        if (previous !== null) await readArchiveData(previous);
        const archivedSegmentCount = current.schemaVersion === 2 ? current.archivedSegmentCount + 1 : 1;
        if (!Number.isSafeInteger(archivedSegmentCount)) throw new Error('TRANSPORT_HISTORY_ARCHIVE_COUNT_INVALID');
        const archiveHead = await persistSegment({
          schemaVersion: 1, previous, observations: current.observations
        });
        return { schemaVersion: 2, archiveHead, archivedSegmentCount, observations: [observation] };
      });
    },
    async read() { return { authoritative: false as const, ...(await store.read()) }; },
    /** Bounded read of a single segment; follow previous from the active head.
     * An unreferenced segment alone does not establish historical completeness.
     */
    async readArchiveSegment(digest: string) {
      return { authoritative: false as const, ...(await readArchiveData(digest)) };
    }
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
  const counts = { accepted: 0, persisted: 0, writeFailed: 0, queueFull: 0, closed: 0, invalid: 0, highWater: 0 };
  function snapshot() {
    return { ...counts, capacity, accepting, pending,
      unconfirmed: counts.writeFailed + counts.queueFull + counts.closed + counts.invalid };
  }
  return {
    snapshot,
    enqueue(event: TransportObservation): Promise<void> {
      if (!accepting) {
        counts.closed++;
        return Promise.reject(new Error('TRANSPORT_HISTORY_QUEUE_CLOSED'));
      }
      if (pending >= capacity) {
        counts.queueFull++;
        return Promise.reject(new Error('TRANSPORT_HISTORY_QUEUE_FULL'));
      }
      const validated = record.safeParse(event);
      if (!validated.success) {
        counts.invalid++;
        return Promise.reject(new Error('TRANSPORT_HISTORY_INVALID_EVENT'));
      }
      counts.accepted++;
      pending++;
      counts.highWater = Math.max(counts.highWater, pending);
      const work = tail.then(async () => {
        try {
          await append(validated.data);
          counts.persisted++;
        } catch (error) {
          counts.writeFailed++;
          throw error;
        } finally { pending--; }
      });
      tail = work.catch(() => {});
      return work;
    },
    get pending() { return pending; },
    async drain(): Promise<void> { await tail; },
    async close(): Promise<void> { accepting = false; await tail; }
  };
}
