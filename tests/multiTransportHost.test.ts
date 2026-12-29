import assert from 'node:assert/strict';
import { fork } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { HttpActivity } from '../src/transports/httpActivity.js';

test('CP-037 active SDK callback stays tracked independently of the connection and releases after rejection', async () => {
  const activity = new HttpActivity();
  let callback!: () => Promise<unknown>;
  const target = { registerTool: (_name: string, _schema: object, f: () => Promise<unknown>) => { callback = f; } };
  const tracked = activity.registrations(target as never);
  let release!: () => void;
  const wait = new Promise<void>(resolve => { release = resolve; });
  tracked.registerTool('read', {}, async () => { await wait; throw Error('controlled'); });
  const reply = assert.rejects(callback(), /controlled/);
  let settled = false;
  const drain = activity.drain().then(() => { settled = true; });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(settled, false);
  release();
  await Promise.all([reply, drain]);
  assert.equal(settled, true);
});

test('CP-037 authenticated HTTP host drains a real MCP tool on SIGTERM with two clients', { timeout: 35000 }, async t => {
  const bearer = randomBytes(32).toString('hex');
  const child = fork(new URL('./fixtures/multiTransportHost.ts', import.meta.url), [], {
    execArgv: ['--import', 'tsx'], silent: true,
    env: { PATH: process.env.PATH, NODE_ENV: 'test', LOG_LEVEL: 'silent', MCP_AUTH_TOKEN: bearer,
      S1_HOST: '127.0.0.1', S2_HOST: '127.0.0.1', S1_KEY_PATH: '/unused', S2_KEY_PATH: '/unused',
      MCP_GOVERNED_SESSIONS_ENABLED: 'false', ENABLE_WRITE_TOOLS: 'false' }
  });
  const clients = [0, 1].map(i => new Client({ name: 'loopback-' + i, version: '1.0.0' }));
  const exited = once(child, 'exit');
  let error = '';
  child.stderr?.setEncoding('utf8').on('data', chunk => { error = (error + chunk).slice(-1800); });
  child.stdout?.resume();
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await Promise.allSettled(clients.map(client => client.close()));
  });
  const message = () => Promise.race([
    once(child, 'message').then(([value]) => value),
    exited.then(([code]) => { throw Error('early host exit ' + code + ' ' + error.replaceAll(bearer, '[test]')); })
  ]);
  const { port } = await message();
  assert.ok(Number.isInteger(port) && port > 0);
  const url = new URL('http://127.0.0.1:' + port + '/mcp');
  const denied = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  assert.equal(denied.status, 401);
  await denied.text();
  const transports = clients.map(() => new StreamableHTTPClientTransport(url, {
    requestInit: { headers: { authorization: 'Bearer ' + bearer } }
  }));
  await Promise.all(clients.map((client, i) => client.connect(transports[i]!)));
  assert.ok(transports.every(transport => transport.sessionId));
  assert.notEqual(transports[0]?.sessionId, transports[1]?.sessionId);
  await clients[1]!.ping();
  const admitted = message();
  const response = clients[0]!.callTool({ name: 'ping', arguments: {} });
  void response.catch(() => undefined);
  assert.equal(await admitted, 'admitted');
  const stopping = message();
  child.kill('SIGTERM');
  assert.equal(await stopping, 'stopping');
  assert.equal(child.exitCode, null);
  child.send('release');
  const result = await response;
  assert.notEqual(result.isError, true);
  assert.match(JSON.stringify(result.content), /wealthtech_ssh_bridge_ok/);
  assert.deepEqual(await exited, [0, null]);
});

test('CP-037 restricted STDIO process initializes and pings via the SDK client', { timeout: 15000 }, async () => {
  const client = new Client({ name: 'local-recipe', version: '1.0.0' });
  const transport = new StdioClientTransport({ command: process.execPath,
    args: ['--import', 'tsx', 'src/transports/stdioMain.ts'], stderr: 'ignore' });
  try {
    await client.connect(transport);
    await client.ping();
    assert.equal(client.getServerVersion()?.name, 'wealthtech-mcp-stdio-restricted');
    assert.equal(client.getServerCapabilities()?.tools, undefined);
  } finally { await client.close(); }
});
