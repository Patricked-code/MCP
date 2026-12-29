import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createTransportHistory } from '../src/transports/history.js';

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
