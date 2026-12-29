import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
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
