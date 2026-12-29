import { createHash } from 'node:crypto';
import { constants } from 'node:fs';
import { lstat, mkdir, open, opendir, statfs } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { historyStateSchema, segmentDigest, segmentSchema } from './history.js';

const name = 'mcp-transport-history.json';
const maxBytes = 8 * 1024 * 1024;
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

// Only operator-supplied local paths under trusted parent directories.
// Do not follow symlinks or read pipes. Bound memory to one page and active state.
async function readPage(path: string) {
  const handle = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.size > maxBytes) throw new Error('HISTORY_PAGE_INVALID');
    const data = Buffer.alloc(stat.size);
    let offset = 0;
    while (offset < stat.size) {
      const { bytesRead } = await handle.read(data, offset, stat.size - offset, offset);
      if (!bytesRead) throw new Error('HISTORY_PAGE_TRUNCATED');
      offset += bytesRead;
    }
    return { value: JSON.parse(data.toString('utf8')) as unknown, bytes: stat.size };
  } finally { await handle.close(); }
}

async function syncDirectory(path: string) {
  const dir = await open(path, constants.O_DIRECTORY | constants.O_RDONLY | constants.O_NOFOLLOW);
  try { await dir.sync(); } finally { await dir.close(); }
}

async function publish(path: string, value: unknown) {
  const handle = await open(path, 'wx', 0o600);
  try {
    await handle.writeFile(JSON.stringify(value, null, 2) + '\n', 'utf8');
    await handle.sync();
  } finally { await handle.close(); }
}

// The atomically replaced active state pins the entire immutable chain.
// Always fail on a missing active file; the normal empty-store fallback would
// otherwise turn a mistaken source path into a successful empty backup.
async function walk(source: string, destination?: string, expectedDigest?: string) {
  const active = await readPage(source);
  const state = historyStateSchema.parse(active.value);
  const digest = hash(JSON.stringify(state));
  if (expectedDigest !== undefined && digest !== expectedDigest) throw new Error('HISTORY_ROOT_MISMATCH');
  const count = state.schemaVersion === 2 ? state.archivedSegmentCount : 0;
  let cursor: string | null = state.schemaVersion === 2 ? state.archiveHead : null;
  let observations = state.observations.length;
  let archiveBytes = 0;
  const segments = source + '.segments';
  if (count && !(await lstat(segments)).isDirectory()) throw new Error('HISTORY_DIRECTORY_INVALID');
  if (destination) {
    // Exclusive new directory. A failed operation never removes existing files.
    await mkdir(dirname(destination), { mode: 0o700 });
    if (count) await mkdir(destination + '.segments', { mode: 0o700 });
  }
  for (let index = 0; index < count; index++) {
    if (!cursor) throw new Error('HISTORY_CHAIN_TOO_SHORT');
    const filename: string = cursor + '.json';
    const page = await readPage(join(segments, filename));
    const segment = segmentSchema.parse(page.value);
    if (segmentDigest(segment) !== cursor) throw new Error('HISTORY_SEGMENT_MISMATCH');
    if (destination) await publish(join(destination + '.segments', filename), segment);
    observations += segment.observations.length;
    archiveBytes += page.bytes;
    cursor = segment.previous;
  }
  if (cursor !== null) throw new Error('HISTORY_CHAIN_TOO_LONG');
  if (destination) {
    if (count) await syncDirectory(destination + '.segments');
    await publish(destination, state);
    await syncDirectory(dirname(destination));
    await syncDirectory(dirname(dirname(destination)));
  }
  return { authoritative: false as const, digest, observations, segments: count, activeBytes: active.bytes, archiveBytes };
}

export async function inspectTransportHistory(source: string) {
  const result = await walk(source);
  const directory = source + '.segments';
  let directoryBytes = 0;
  let segmentFiles = 0;
  try {
    if (!(await lstat(directory)).isDirectory()) throw new Error('HISTORY_DIRECTORY_INVALID');
    const dir = await opendir(directory);
    for await (const entry of dir) {
      if (!/^[a-f0-9]{64}\.json$/.test(entry.name)) continue;
      const stat = await lstat(join(directory, entry.name));
      if (!stat.isFile()) throw new Error('HISTORY_PAGE_INVALID');
      directoryBytes += stat.size;
      segmentFiles++;
    }
  } catch (error) {
    if (result.segments || (error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const disk = await statfs(dirname(source), { bigint: true });
  return { ...result, segmentFiles, directoryBytes, availableBytes: String(disk.bavail * disk.bsize) };
}

async function copyVerified(source: string, directory: string, expected?: string) {
  const destination = join(directory, name);
  const result = await walk(source, destination, expected);
  // A second pass reads the actual destination, one verified segment at a time.
  return walk(destination, undefined, result.digest);
}

export function backupTransportHistory(source: string, newDirectory: string) {
  return copyVerified(source, newDirectory);
}

export function restoreTransportHistory(backupDirectory: string, newDirectory: string, expectedDigest: string) {
  if (!/^[a-f0-9]{64}$/.test(expectedDigest)) throw new Error('HISTORY_ROOT_REQUIRED');
  return copyVerified(join(backupDirectory, name), newDirectory, expectedDigest);
}
