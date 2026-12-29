import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { mkdtemp, rm, readFile, writeFile, symlink, rename, copyFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTransportHistory, createTransportHistorySink } from '../src/transports/history.js';
import { backupTransportHistory, inspectTransportHistory, restoreTransportHistory } from '../src/transports/historySnapshot.js';

const event = (i: number) => ({
  fingerprint: String(i).repeat(64), type: 'streamable-http' as const,
  observedAt: '2026-12-29T05:10:00.000Z', observation: 'OPENED' as const
});
const name = 'mcp-transport-history.json';
async function fixture(t: TestContext, n = 5) {
  const dir = await mkdtemp(join(tmpdir(), 'transport-copy-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const path = join(dir, name);
  const history = createTransportHistory(path, { segmentCapacity: 2 });
  for (let i = 0; i < n; i++) await history.append(event(i));
  return { dir, path, history, backup: join(dir, 'backup'), restore: join(dir, 'restore') };
}

test('history sink accounts for saturation, failures, invalid and closed admissions and recovers', async () => {
  let calls = 0;
  const sink = createTransportHistorySink(async () => { if (!calls++) throw new Error('test failure'); }, 1);
  await assert.rejects(sink.enqueue({ ...event(1), fingerprint: 'invalid' }), /INVALID_EVENT/);
  const a = assert.rejects(sink.enqueue(event(1)), /test failure/);
  await assert.rejects(sink.enqueue(event(2)), /QUEUE_FULL/);
  await a;
  await sink.enqueue(event(3));
  await sink.close();
  await assert.rejects(sink.enqueue(event(4)), /QUEUE_CLOSED/);
  const result = sink.snapshot();
  assert.deepEqual(result, { accepted: 2, persisted: 1, queueFull: 1, invalid: 1, closed: 1, writeFailed: 1,
    capacity: 1, accepting: false, pending: 0, highWater: 1, unconfirmed: 4 });
  result.accepted = 99;
  assert.equal(sink.snapshot().accepted, 2);
});

test('history backup restores v1 and v2 into new storage and remains independent of subsequent writes', async t => {
  for (const n of [1, 5]) {
    const { path, history, backup, restore } = await fixture(t, n);
    const before = await inspectTransportHistory(path);
    const copy = await backupTransportHistory(path, backup);
    await history.append(event(8));
    assert.equal(copy.digest, before.digest);
    assert.equal(copy.observations, n);
    assert.equal(copy.authoritative, false);
    assert.deepEqual(await restoreTransportHistory(backup, restore, copy.digest), copy);
    const restored = createTransportHistory(join(restore, name), { segmentCapacity: 2 });
    assert.equal((await inspectTransportHistory(join(restore, name))).digest, before.digest);
    await restored.append(event(9));
    assert.equal((await inspectTransportHistory(join(restore, name))).observations, n + 1);
    assert.notEqual((await inspectTransportHistory(path)).digest, (await inspectTransportHistory(join(restore, name))).digest);
    await assert.rejects(restoreTransportHistory(backup, restore, copy.digest), { code: 'EEXIST' });
    await assert.rejects(backupTransportHistory(path, backup), { code: 'EEXIST' });
  }
});

test('history restore rejects a changed active state and a corrupted older segment before publication', async t => {
  const { backup, restore, path } = await fixture(t);
  const copy = await backupTransportHistory(path, backup);
  const active = join(backup, name);
  const original = await readFile(active, 'utf8');
  const state = JSON.parse(original);
  await writeFile(active, JSON.stringify({ ...state, observations: [event(7)] }));
  await assert.rejects(restoreTransportHistory(backup, restore, copy.digest), /ROOT_MISMATCH/);
  await writeFile(active, original);
  const page = JSON.parse(await readFile(join(active + '.segments', state.archiveHead + '.json'), 'utf8'));
  const older = join(active + '.segments', page.previous + '.json');
  await writeFile(older, JSON.stringify({ ...page, previous: null, observations: [event(7)] }));
  await assert.rejects(restoreTransportHistory(backup, restore, copy.digest), /SEGMENT_MISMATCH/);
  await assert.rejects(readFile(join(restore, name)), { code: 'ENOENT' });
  assert.equal((await inspectTransportHistory(path)).digest, copy.digest);
});

test('history inspection distinguishes referenced bytes from extra files and refuses symlinks or missing pages', async t => {
  const { dir, path, history, backup } = await fixture(t);
  const state = await history.read();
  assert.equal(state.schemaVersion, 2);
  if (state.schemaVersion !== 2) throw Error();
  const head = join(path + '.segments', state.archiveHead + '.json');
  const extra = join(path + '.segments', 'f'.repeat(64) + '.json');
  await copyFile(head, extra);
  const report = await inspectTransportHistory(path);
  assert.equal(report.segments, 2);
  assert.equal(report.segmentFiles, 3);
  assert.ok(report.directoryBytes > report.archiveBytes && report.activeBytes > 0);
  assert.match(report.availableBytes, /^\d+$/);
  await rename(head, join(dir, 'moved'));
  await assert.rejects(inspectTransportHistory(path), { code: 'ENOENT' });
  await symlink(join(dir, 'moved'), head);
  await assert.rejects(inspectTransportHistory(path), { code: 'ELOOP' });
  await assert.rejects(backupTransportHistory(join(dir, 'missing'), backup), { code: 'ENOENT' });
});

test('history inspection rejects declared chain lengths in either direction', async t => {
  const { path } = await fixture(t);
  const state = JSON.parse(await readFile(path, 'utf8'));
  for (const count of [1, 3]) {
    await writeFile(path, JSON.stringify({ ...state, archivedSegmentCount: count }));
    await assert.rejects(inspectTransportHistory(path), /HISTORY_CHAIN_TOO_/);
  }
});
