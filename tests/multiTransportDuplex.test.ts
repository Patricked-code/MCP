import assert from 'node:assert/strict';
import test from 'node:test';
import { DuplexMcpTransport, type AdmittedDuplexChannel } from '../src/transports/duplex.js';

test('admitted duplex validates inbound JSON-RPC and closes once', async () => {
  let handlers: Parameters<AdmittedDuplexChannel['subscribe']>[0] | undefined;
  let unsubscribed = 0, closed = 0, errors = 0, received = 0, notified = 0;
  const sent: unknown[] = [];
  const transport = new DuplexMcpTransport({
    subscribe(h) { handlers = h; return () => { unsubscribed++; }; },
    async send(message) { sent.push(message); },
    async close() { closed++; }
  });
  transport.onerror = () => { errors++; };
  transport.onmessage = () => { received++; };
  transport.onclose = () => { notified++; };
  const ping = { jsonrpc: '2.0' as const, id: 1, method: 'ping' };
  await assert.rejects(transport.send(ping), /NOT_OPEN/);
  await transport.start();
  handlers!.message(ping);
  handlers!.message({ invalid: true });
  assert.equal(received, 1);
  assert.equal(errors, 1);
  await transport.send(ping);
  assert.deepEqual(sent, [ping]);
  await transport.close();
  await transport.close();
  handlers!.message(ping);
  assert.equal(received, 1);
  assert.equal(closed, 1);
  assert.equal(unsubscribed, 1);
  assert.equal(notified, 1);
  await assert.rejects(transport.start(), /STATE/);
});
