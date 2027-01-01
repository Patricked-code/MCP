import assert from 'node:assert/strict';
import test from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createGracefulShutdown } from '../src/transports/shutdown.js';
import { createLiveStateEngine } from '../src/liveState/engine.js';
import { startOperationalMemoryMaintenance } from '../src/operationalMemory/maintenance.js';
import { startCugPilotReceiptPolling } from '../src/cug/receiptConsumer.js';

function gate() {
  let release!: () => void;
  const promise = new Promise<void>(resolve => { release = resolve; });
  return { promise, release };
}
const turn = () => new Promise<void>(resolve => setImmediate(resolve));

test('shutdown is idempotent and final drains wait for all quiesce steps, even on failure', async () => {
  const blocked = gate();
  const events: string[] = [];
  const shutdown = createGracefulShutdown({
    timeoutMs: 2000,
    quiesce: [
      () => { events.push('failed'); throw new Error('component'); },
      async () => { events.push('started'); await blocked.promise; events.push('settled'); }
    ],
    drain: [() => { events.push('drained'); }]
  });
  const first = shutdown();
  assert.equal(first, shutdown());
  await turn();
  assert.deepEqual(events, ['failed', 'started']);
  blocked.release();
  assert.equal(await first, 'failed');
  assert.deepEqual(events, ['failed', 'started', 'settled', 'drained']);
});

test('shutdown deadline returns timeout without pretending unfinished work has drained', async () => {
  const blocked = gate();
  let drained = false;
  const shutdown = createGracefulShutdown({
    timeoutMs: 20,
    quiesce: [() => blocked.promise],
    drain: [() => { drained = true; }]
  });
  assert.equal(await shutdown(), 'timeout');
  assert.equal(drained, false);
  blocked.release();
  await turn();
  assert.equal(drained, false);
});

test('Live State stops scheduled reconciliation and drains the current persistence', async () => {
  const blocked = gate();
  let tick!: () => void;
  let cancelled = 0;
  let collects = 0;
  let writes = 0;
  const engine = createLiveStateEngine({
    collect: async () => { collects++; await blocked.promise; throw new Error('synthetic unavailable observation'); },
    read: async () => null,
    write: async () => { writes++; },
    schedule: cb => { tick = cb; return { unref() {} } as unknown as NodeJS.Timeout; },
    cancelSchedule: () => { cancelled++; }
  });
  engine.start();
  await turn();
  engine.stopPolling();
  engine.stopPolling();
  let settled = false;
  const drained = engine.drain().then(() => { settled = true; });
  tick();
  engine.start();
  await turn();
  assert.equal(settled, false);
  assert.equal(cancelled, 1);
  assert.equal(collects, 1);
  blocked.release();
  await drained;
  assert.equal(writes, 1);
  await engine.reconcileNow(); // already-admitted request path remains available
  assert.equal(collects, 2);
  assert.equal(writes, 2);
});

test('maintenance stop awaits the sibling write after a parallel expiry fails and suppresses late ticks', async () => {
  const blocked = gate();
  let tick!: () => void;
  let cleared = 0;
  let locks = 0;
  let sessions = 0;
  const maintenance = startOperationalMemoryMaintenance({
    expireSessions: async () => { sessions++; throw new Error('session expiry failed'); },
    expireLocks: async () => { locks++; await blocked.promise; return 0; },
    setInterval: cb => { tick = cb; return { unref() {} }; },
    clearInterval: () => { cleared++; }
  });
  tick();
  await turn();
  let settled = false;
  const stopping = maintenance.stop().then(() => { settled = true; }, () => { settled = true; });
  const stopped = assert.rejects(maintenance.stop(), /session expiry failed/);
  tick();
  await turn();
  assert.equal(settled, false);
  assert.equal(cleared, 1);
  assert.equal(sessions, 1);
  assert.equal(locks, 1);
  blocked.release();
  await Promise.all([stopping, stopped]);
  assert.equal(settled, true);
});

test('CUG polling stop waits for the admitted receipt and its summary', async () => {
  const blocked = gate();
  let runs = 0;
  let summaries = 0;
  const stop = startCugPilotReceiptPolling({
    run: async () => { runs++; await blocked.promise; return { stored: 1, alreadyStored: 0, outOfScope: 0, coverageUnverified: 0, failed: 0 }; },
    onSummary: () => { summaries++; },
    onError: () => { assert.fail('unexpected receipt error'); }
  });
  let settled = false;
  const stopped = stop().then(() => { settled = true; });
  await turn();
  assert.equal(runs, 1);
  assert.equal(settled, false);
  blocked.release();
  await stopped;
  await stop();
  assert.equal(summaries, 1);
});

test('real child SIGTERM drains admitted work before exiting successfully', { timeout: 10000 }, async t => {
  const moduleUrl = new URL('../src/transports/shutdown.ts', import.meta.url).href;
  const script = `
    import { createGracefulShutdown } from ${JSON.stringify(moduleUrl)};
    const shutdown = createGracefulShutdown({
      timeoutMs: 1500,
      quiesce: [async () => { await new Promise(resolve => setTimeout(resolve, 30)); process.stdout.write('background-settled\\n'); }],
      drain: [() => { process.stdout.write('history-drained\\n'); }]
    });
    let started = false;
    const keepAlive = setInterval(() => {}, 1000);
    process.on('SIGTERM', () => {
      if (started) return;
      started = true;
      void shutdown().then(result => { clearInterval(keepAlive); process.exitCode = result === 'closed' ? 0 : 1; });
    });
    process.stdout.write('ready\\n');
  `;
  const child = spawn(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', script], { stdio: ['ignore', 'pipe', 'pipe'] });
  t.after(() => { if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL'); });
  let output = '';
  let errors = '';
  child.stderr.setEncoding('utf8').on('data', chunk => { errors += chunk; });
  child.stdout.setEncoding('utf8').on('data', chunk => {
    output += chunk;
    if (output.includes('ready\n') && !output.includes('background-settled\n')) child.kill('SIGTERM');
  });
  const [code, signal] = await once(child, 'close');
  assert.equal(signal, null, errors);
  assert.equal(code, 0, errors);
  assert.match(output, /ready\nbackground-settled\nhistory-drained\n/);
});
