import assert from 'node:assert/strict';
import { chmod, lstat, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';
import { CUG_PILOT_REPOSITORY_ID, makeCugRegisterRecord } from '../src/cug/discoveryRegister.js';
import type { CugPilotInventory } from '../src/cug/pilotInventory.js';
import { readCugPilotReceiptInventory, configureCugPilotReceiptConsumer, createCugPilotReceiptConsumer, startCugPilotReceiptPolling } from '../src/cug/receiptConsumer.js';
import { createCugWebhookReceiptStore } from '../src/cug/webhook.js';
import { projectGithubCugInstallationEvidence } from '../src/github/credentialAccessProjection.js';

const installationId = 173915815;
const deliveryId = (prefix: string) => `${prefix}fa8dc2-e47f-11f1-92bf-fd9772b274a6`;
const observedAt = '2026-11-20T01:20:00.000Z';
const inventory: CugPilotInventory = {
  schemaVersion: 1, source: 'GITHUB_API_CUG_INSTALLATION', observedAt,
  repository: {
    githubRepositoryId: CUG_PILOT_REPOSITORY_ID, githubOwnerId: 299685687,
    ownerLogin: 'chainsolutions-wealthtech', name: 'universal-agent-engineering-system',
    htmlUrl: 'https://github.com/chainsolutions-wealthtech/universal-agent-engineering-system',
    defaultBranch: 'main', visibility: 'public', archived: false, fork: false
  },
  apps: { coverage: 'PARTIAL', confirmed: [{ name: 'CUG', appId: 5417646, installationId }], otherApps: 'UNVERIFIED' },
  registryCandidate: { status: 'NO_NAME_MATCH', observedRegistryDigest: 'b'.repeat(64), matchCount: 0,
    serverBinding: 'NOT_VERIFIED', provisioningAuthorized: false }
};

async function fixture(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), 'cug-consumer-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const receiptDirectory = join(root, 'receipts');
  const inventoryDirectory = join(root, 'inventory');
  const record = createCugWebhookReceiptStore(receiptDirectory);
  const put = async (id: string, installation = installationId) => record(makeCugRegisterRecord({
    deliveryId: id, event: 'repository', action: 'edited', installationId: installation,
    repositoryId: CUG_PILOT_REPOSITORY_ID, receivedAt: observedAt, payloadDigest: 'a'.repeat(64)
  }, { id: 1, name: 'not-a-trusted-repository' }));
  return { put, inventoryDirectory, receiptDirectory, installationId };
}

test('projects a receipt once and restarts without calling GitHub again', async (t) => {
  const fixtureData = await fixture(t);
  const id = deliveryId('aa');
  assert.equal(await fixtureData.put(id), 'stored');
  let calls = 0;
  const deps = { ...fixtureData, collect: async (id: number) => { assert.equal(id, installationId); calls++; return inventory; } };
  assert.equal((await createCugPilotReceiptConsumer(deps).run()).stored, 1);
  assert.equal((await createCugPilotReceiptConsumer(deps).run()).alreadyStored, 1);
  assert.equal(calls, 1);
  assert.equal(await fixtureData.put(id), 'duplicate');
  assert.deepEqual(await readdir(fixtureData.inventoryDirectory), [id + '.json']);
  assert.equal((await lstat(join(fixtureData.inventoryDirectory, id + '.json'))).mode & 0o777, 0o600);
});

test('wraps the scan for earlier arrivals, retries failures, and ignores other installations', async (t) => {
  const f = await fixture(t);
  await f.put(deliveryId('bb'));
  await f.put(deliveryId('ee'));
  await f.put(deliveryId('ff'), installationId + 1);
  let calls = 0;
  const consumer = createCugPilotReceiptConsumer({ ...f, maxRefreshes: 1, collect: async () => {
    if (++calls === 1) throw Error('unavailable');
    return inventory;
  } });
  assert.equal((await consumer.run()).failed, 1);
  await f.put(deliveryId('00'));
  assert.equal((await consumer.run()).stored, 1);
  assert.equal((await consumer.run()).outOfScope, 1);
  assert.equal((await consumer.run()).stored, 1);
  assert.equal((await consumer.run()).stored, 1);
  assert.deepEqual((await readdir(f.inventoryDirectory)).sort(), ['00', 'bb', 'ee'].map(x => deliveryId(x) + '.json'));
});

test('concurrent publication cannot duplicate a result and an invalid checkpoint fails closed', async (t) => {
  const f = await fixture(t);
  const id = deliveryId('ab');
  await f.put(id);
  const deps = { ...f, collect: async () => inventory };
  const results = await Promise.all([createCugPilotReceiptConsumer(deps).run(), createCugPilotReceiptConsumer(deps).run()]);
  assert.equal(results.reduce((sum, result) => sum + result.stored, 0), 1);
  assert.deepEqual(await readdir(f.inventoryDirectory), [id + '.json']);
  const path = join(f.inventoryDirectory, id + '.json');
  await writeFile(path, '{}\n');
  assert.equal((await createCugPilotReceiptConsumer(deps).run()).failed, 1);
  await chmod(path, 0o644);
  assert.equal((await createCugPilotReceiptConsumer(deps).run()).failed, 1);
});

test('distinguishes missing coverage from other failures without publishing an inventory', async (t) => {
  const f = await fixture(t);
  await f.put(deliveryId('aa'));
  const consumer = createCugPilotReceiptConsumer({ ...f, collect: async () => {
    throw Error('CUG_PILOT_INSTALLATION_NOT_ATTESTED');
  } });
  assert.deepEqual(await consumer.run(), { stored: 0, alreadyStored: 0, outOfScope: 0, coverageUnverified: 1, failed: 0 });
  assert.deepEqual(await readdir(f.inventoryDirectory), []);
  assert.equal((await consumer.run()).coverageUnverified, 1);
});

test('starts polling without manual action only when both flags and an installation are configured', async (t) => {
  const f = await fixture(t);
  await f.put(deliveryId('aa'));
  const scope = { enabled: true, webhookEnabled: true, rawInstallationId: String(installationId) };
  let starts = 0;
  let stop: (() => void) | undefined;
  t.after(() => stop?.());
  let resolveCycle!: () => void;
  let rejectCycle!: (error: Error) => void;
  const cycle = new Promise<void>((resolve, reject) => { resolveCycle = resolve; rejectCycle = reject; });
  const start = (id: number) => {
    starts++;
    const consumer = createCugPilotReceiptConsumer({ ...f, installationId: id, collect: async () => inventory });
    stop = startCugPilotReceiptPolling({ run: consumer.run, onSummary: (summary) => {
      if (summary.stored === 1) resolveCycle();
      else rejectCycle(Error('expected automatic publication'));
    }, onError: () => rejectCycle(Error('unexpected polling error')) });
  };
  assert.equal(configureCugPilotReceiptConsumer({ ...scope, enabled: false }, start), 'disabled');
  assert.equal(configureCugPilotReceiptConsumer({ ...scope, webhookEnabled: false }, start), 'invalid');
  assert.equal(configureCugPilotReceiptConsumer({ ...scope, rawInstallationId: '0' }, start), 'invalid');
  assert.equal(starts, 0);
  assert.equal(configureCugPilotReceiptConsumer(scope, start), 'started');
  await cycle;
  assert.equal(starts, 1);
});

// Exercise the real existing receipt writer/reader with temporary synthetic data.
const iamTarget={appId:5417646,installationId,githubRepositoryId:CUG_PILOT_REPOSITORY_ID,
  githubOwnerId:299685687,ownerLogin:'chainsolutions-wealthtech',name:'universal-agent-engineering-system'};
test('IAM-10 CUG explicit receipt reader reuses persisted outcome without collecting or rewriting',async(t)=>{
  const f=await fixture(t);const id=deliveryId('ac');await f.put(id);
  let calls=0;
  assert.equal((await createCugPilotReceiptConsumer({...f,collect:async()=>{calls++;return inventory;}}).run()).stored,1);
  const path=join(f.inventoryDirectory,id+'.json');const before=await readFile(path);
  const receipt=await readCugPilotReceiptInventory({...f,deliveryId:id});
  assert.equal(receipt?.deliveryId,id);assert.match(receipt?.inventoryDigest??'',/^[0-9a-f]{64}$/);
  assert.deepEqual(receipt?.inventory,inventory);
  const r=projectGithubCugInstallationEvidence(iamTarget,receipt?.inventory,observedAt);
  assert.equal(r.status,'OBSERVED');assert.equal(r.grantsPermission,false);assert.equal(r.selectedCredentialRef,null);
  assert.deepEqual(await readFile(path),before);assert.equal(calls,1);
});
test('IAM-10 CUG missing receipt or outcome does not create a directory or trigger collection',async(t)=>{
  const f=await fixture(t);const id=deliveryId('ad');
  assert.equal(await readCugPilotReceiptInventory({...f,deliveryId:id}),null);
  await f.put(id);
  assert.equal(await readCugPilotReceiptInventory({...f,deliveryId:id}),null);
  await assert.rejects(lstat(f.inventoryDirectory),{code:'ENOENT'});
});
test('IAM-10 CUG reader rejects wrong installation and malformed delivery identity',async(t)=>{
  const f=await fixture(t);const id=deliveryId('ae');await f.put(id);
  await createCugPilotReceiptConsumer({...f,collect:async()=>inventory}).run();
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:id,installationId:installationId+1}),/IDENTITY_MISMATCH/);
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:'../wrong'}),/SCOPE_INVALID/);
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:id.toUpperCase()}),/SCOPE_INVALID/);
});
test('IAM-10 CUG receipt reader fails closed on tampered digest and insecure file mode',async(t)=>{
  const f=await fixture(t);const id=deliveryId('af');await f.put(id);
  await createCugPilotReceiptConsumer({...f,collect:async()=>inventory}).run();
  const path=join(f.inventoryDirectory,id+'.json');const original=await readFile(path,'utf8');
  const changed=JSON.parse(original);changed.inventory.observedAt='2026-11-20T01:20:01.000Z';
  await writeFile(path,JSON.stringify(changed)+'\n');
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:id}),/INVENTORY_CONFLICT/);
  await writeFile(path,original);await chmod(path,0o644);
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:id}),/INVENTORY_UNAVAILABLE/);
});
test('IAM-10 CUG reader refuses symlink outcome and invalid directory protection',async(t)=>{
  const f=await fixture(t);const id=deliveryId('ba');await f.put(id);
  await createCugPilotReceiptConsumer({...f,collect:async()=>inventory}).run();
  const path=join(f.inventoryDirectory,id+'.json');const other=join(f.inventoryDirectory,'other.json');
  await writeFile(other,await readFile(path),{mode:0o600});await rm(path);await symlink(other,path);
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:id}));
  await chmod(f.inventoryDirectory,0o755);
  await assert.rejects(readCugPilotReceiptInventory({...f,deliveryId:id}),/DIRECTORY_UNAVAILABLE/);
});
test('IAM-10 CUG aggregate only reads explicit scoped evidence and never promotes stale or conflicting data',async(t)=>{
  process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
  process.env.S1_HOST ??= '127.0.0.1';
  process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
  process.env.S2_HOST ??= '127.0.0.1';
  process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';
  const {collectDurableGithubCredentialRegistryProjection}=await import('../src/tools/durableAccounts.js');
  const f=await fixture(t);const id=deliveryId('bc');await f.put(id);let calls=0;
  await createCugPilotReceiptConsumer({...f,collect:async()=>{calls++;return inventory;}}).run();
  const lookup={...f,target:iamTarget,deliveryId:id};
  const deps={now:()=>new Date(observedAt),readToken:async()=>{throw Error('unexpected token read');}};
  const absent=await collectDurableGithubCredentialRegistryProjection([],null,deps);
  assert.equal(absent.cugReceiptEvidence.receiptStatus,'NOT_REQUESTED');
  const result=await collectDurableGithubCredentialRegistryProjection([],null,deps,lookup);
  assert.equal(result.cugReceiptEvidence.receiptStatus,'VERIFIED_RECEIPT');
  assert.equal(result.cugReceiptEvidence.installation?.status,'OBSERVED');
  assert.equal(result.cugReceiptEvidence.grantsPermission,false);
  const stale=await collectDurableGithubCredentialRegistryProjection([],null,{...deps,now:()=>new Date('2026-11-20T01:30:00.000Z')},lookup);
  assert.equal(stale.cugReceiptEvidence.receiptStatus,'VERIFIED_RECEIPT');
  assert.equal(stale.cugReceiptEvidence.installation?.reason,'STALE_OR_INVALID_OBSERVATION');
  const conflict=await collectDurableGithubCredentialRegistryProjection([],null,deps,{...lookup,target:{...iamTarget,githubOwnerId:1}});
  assert.equal(conflict.cugReceiptEvidence.installation?.status,'CONFLICT');
  assert.equal(conflict.cugReceiptEvidence.installation?.row,null);
  const wrong=await collectDurableGithubCredentialRegistryProjection([],null,deps,{...lookup,target:{...iamTarget,appId:1}});
  assert.equal(wrong.cugReceiptEvidence.reason,'SCOPE_UNAVAILABLE');
  assert.equal(wrong.cugReceiptEvidence.evidenceRef,null);
  const malformed=await collectDurableGithubCredentialRegistryProjection([],null,deps,{...lookup,deliveryId:'invalid'});
  assert.equal(malformed.cugReceiptEvidence.reason,'RECEIPT_UNAVAILABLE_OR_CONFLICT');
  assert.equal(calls,1);
  assert.doesNotMatch(JSON.stringify(result.cugReceiptEvidence),/receiptDirectory|inventoryDirectory|registryCandidate|provisioningAuthorized|htmlUrl/);
});
