import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { admittedWebSocketChannel } from '../src/transports/websocket.js';

test('WebSocket channel bounds frames and removes subscriptions', async () => {
  const sent: string[] = [];
  class Peer extends EventEmitter {
    readyState = 1;
    send(data: string, callback: (error?: Error) => void) { sent.push(data); callback(); }
    close() { this.readyState = 3; this.emit('close'); }
  }
  const peer = new Peer();
  const channel = admittedWebSocketChannel(peer, 128);
  const messages: unknown[] = [];
  let errors = 0;
  const unsubscribe = channel.subscribe({ message: value => messages.push(value), error: () => { errors++; }, close: () => {} });
  const ping = { jsonrpc: '2.0' as const, id: 1, method: 'ping' };
  peer.emit('message', Buffer.from(JSON.stringify(ping)), false);
  peer.emit('message', Buffer.from('bad'), false);
  peer.emit('message', Buffer.alloc(129), false);
  peer.emit('message', Buffer.from('{}'), true);
  assert.deepEqual(messages, [ping]);
  assert.equal(errors, 3);
  await channel.send(ping);
  assert.deepEqual(sent, [JSON.stringify(ping)]);
  unsubscribe();
  assert.equal(peer.listenerCount('message'), 0);
  await channel.close();
  await assert.rejects(channel.send(ping), /WS_NOT_OPEN/);
});
