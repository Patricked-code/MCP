import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTransportHistory, createTransportHistorySink } from '../src/transports/history.js';

test('transport history survives reconstruction without restoring live authority', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'mcp-transport-history-'));
  try {
    const path = join(dir, 'history.json');
    const history = createTransportHistory(path);
    const opened = { fingerprint: 'a'.repeat(64), type: 'streamable-http' as const,
      observedAt: new Date().toISOString(), observation: 'OPENED' as const };
    await history.append(opened);
    await assert.rejects(history.append({ ...opened, fingerprint: 'raw-session-id' }));
    await assert.rejects(history.append({ ...opened, token: 'not-allowed' } as typeof opened));
    const reconstructed = createTransportHistory(path);
    assert.deepEqual(await reconstructed.read(), { authoritative: false, schemaVersion: 1, observations: [opened] });
    await reconstructed.append({ ...opened, observation: 'CLOSED' });
    assert.equal((await history.read()).observations.length, 2);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('history sink bounds pending work and drains accepted observations in order', async () => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const seen: string[] = [];
  const sink = createTransportHistorySink(async event => { await gate; seen.push(event.observation); }, 2);
  const event = { fingerprint: 'a'.repeat(64), type: 'streamable-http' as const, observedAt: new Date().toISOString(), observation: 'OPENED' as const };
  const first = sink.enqueue(event);
  const second = sink.enqueue({ ...event, observation: 'CLOSED' });
  assert.equal(sink.pending, 2);
  await assert.rejects(sink.enqueue(event), /QUEUE_FULL/);
  const closing = sink.close();
  await assert.rejects(sink.enqueue(event), /QUEUE_CLOSED/);
  release();
  await Promise.all([first, second, closing]);
  assert.deepEqual(seen, ['OPENED', 'CLOSED']);
  assert.equal(sink.pending, 0);
});

test('history rolls over into verified, linked segments without dropping observations', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'mcp-transport-archive-'));
  try {
    const path = join(dir, 'history.json');
    const history = createTransportHistory(path, { segmentCapacity: 2 });
    const base = { type: 'streamable-http' as const, observedAt: new Date().toISOString(), observation: 'OPENED' as const };
    const events = Array.from({ length: 5 }, (_, i) => ({ ...base, fingerprint: String(i).repeat(64) }));
    for (const event of events) await history.append(event);
    const reconstructed = createTransportHistory(path, { segmentCapacity: 2 });
    const state = await reconstructed.read();
    assert.equal(state.authoritative, false);
    assert.equal(state.schemaVersion, 2);
    if (state.schemaVersion !== 2) throw new Error('archive head missing');
    assert.equal(state.archivedSegmentCount, 2);
    assert.deepEqual(state.observations, [events[4]]);
    const recent = await reconstructed.readArchiveSegment(state.archiveHead);
    assert.equal(recent.authoritative, false);
    assert.deepEqual(recent.observations, events.slice(2, 4));
    assert.ok(recent.previous);
    const older = await reconstructed.readArchiveSegment(recent.previous);
    assert.equal(older.previous, null);
    assert.deepEqual(older.observations, events.slice(0, 2));
    await assert.rejects(reconstructed.readArchiveSegment('../escape'), /ARCHIVE_DIGEST_INVALID/);
    await writeFile(join(path + '.segments', state.archiveHead + '.json'), JSON.stringify({ ...recent, authoritative: undefined, observations: [events[0]] }));
    await assert.rejects(reconstructed.readArchiveSegment(state.archiveHead), /ARCHIVE_DIGEST_MISMATCH/);
    await reconstructed.append(events[0]);
    await assert.rejects(reconstructed.append(events[1]), /ARCHIVE_DIGEST_MISMATCH/);
    assert.deepEqual((await reconstructed.read()).observations, [events[4], events[0]]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('two history instances share rollover exclusion and preserve all accepted events', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'mcp-transport-archive-concurrent-'));
  try {
    const path = join(dir, 'history.json');
    const a = createTransportHistory(path, { segmentCapacity: 2 });
    const b = createTransportHistory(path, { segmentCapacity: 2 });
    const events = Array.from({ length: 7 }, (_, i) => ({
      fingerprint: String(i).repeat(64), type: 'streamable-http' as const,
      observedAt: new Date().toISOString(), observation: 'OPENED' as const
    }));
    await Promise.all(events.map((event, i) => (i % 2 ? a : b).append(event)));
    const state = await a.read();
    if (state.schemaVersion !== 2) throw new Error('archive head missing');
    const observed = [...state.observations];
    let head: string | null = state.archiveHead;
    for (let i = 0; i < state.archivedSegmentCount; i++) {
      assert.ok(head);
      const segment = await b.readArchiveSegment(head);
      observed.push(...segment.observations);
      head = segment.previous;
    }
    assert.equal(head, null);
    assert.equal(observed.length, events.length);
    assert.deepEqual(observed.map(e => e.fingerprint).sort(), events.map(e => e.fingerprint).sort());
  } finally { await rm(dir, { recursive: true, force: true }); }
});
