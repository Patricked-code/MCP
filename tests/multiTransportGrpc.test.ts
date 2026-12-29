import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { admittedGrpcChannel, type GrpcJsonEnvelope } from '../src/transports/grpc.js';

test('gRPC envelope channel validates bounds and closes once', async () => {
  const sent: GrpcJsonEnvelope[] = [];
  let ended = 0;
  class Stream extends EventEmitter {
    write(value: GrpcJsonEnvelope, callback: (error?: Error | null) => void) { sent.push(value); callback(); }
    end() { ended++; this.emit('end'); }
  }
  const stream = new Stream();
  const channel = admittedGrpcChannel(stream, 128);
  const messages: unknown[] = [];
  let errors = 0;
  const unsubscribe = channel.subscribe({ message: value => messages.push(value), error: () => { errors++; }, close: () => {} });
  const ping = { jsonrpc: '2.0' as const, id: 1, method: 'ping' };
  stream.emit('data', { json: Buffer.from(JSON.stringify(ping)) });
  stream.emit('data', { json: Buffer.from('bad') });
  stream.emit('data', { json: Buffer.alloc(129) });
  assert.deepEqual(messages, [ping]);
  assert.equal(errors, 2);
  await channel.send(ping);
  assert.deepEqual(sent, [{ json: Buffer.from(JSON.stringify(ping)) }]);
  await channel.close();
  await channel.close();
  assert.equal(ended, 1);
  await assert.rejects(channel.send(ping), /GRPC_STREAM_ENDED/);
  unsubscribe();
  assert.equal(stream.listenerCount('data'), 0);
});
