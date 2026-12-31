import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDockerStorage,collectDockerStorage } from '../src/infrastructureLifecycle/dockerStorage.js';
// Row shape captured from `docker system df` (Docker 29.10.2).
const rows=(images='Images\t812\t1\t41.5GB\t40.9GB (98%)')=>[images,'Containers\t1\t1\t12.3kB\t0B (0%)',
  'Local Volumes\t2\t1\t1.05MB\t0B (0%)','Build Cache\t6\t0\t2GB\t1.5GB'].join('\n')+'\n';
test('Docker storage is measured by Docker itself, shared layers counted once',()=>{
  assert.deepEqual(parseDockerStorage(rows(),5),{status:'OBSERVED',observedAtMs:5,precision:'ROUNDED_BY_DOCKER',
    images:{total:812,active:1,sizeBytes:41_500_000_000,unusedBytes:40_900_000_000},
    containers:{total:1,active:1,sizeBytes:12_300,unusedBytes:0},
    volumes:{total:2,active:1,sizeBytes:1_050_000,unusedBytes:0},
    buildCache:{total:6,active:0,sizeBytes:2_000_000_000,unusedBytes:1_500_000_000},
    unusedMeaning:'NOT_USED_BY_A_CONTAINER_NOT_A_DELETION_PERMISSION',deletionAllowed:false,writesPerformed:false});
});
test('Docker storage fails closed on missing, repeated, inconsistent or truncated rows',()=>{
  for(const value of ['',rows().split('\n').slice(0,3).join('\n'),rows()+'Images\t1\t1\t1B\t0B\n',
    rows('Images\t1\t2\t1GB\t0B'),rows('Images\t1\t1\t1GB\t2GB'),rows('Images\tx\t1\t1GB\t0B'),
    rows('Images\t1\t1\t1 GB\t0B'),rows('Unknown\t1\t1\t1GB\t0B'),rows()+'...[sortie plafonnée par le MCP]'])
    assert.equal(parseDockerStorage(value,1).status,'UNVERIFIED');
});
test('Docker storage uses one fixed read-only command and reports transport failures',async()=>{
  const seen:string[]=[];
  const result=await collectDockerStorage('s2',async(host,command)=>{
    seen.push(host+' '+command);return {stdout:rows(),stderr:'',code:0};
  },()=>1);
  assert.equal(result.status,'OBSERVED');
  assert.equal(seen.length,1);assert.match(seen[0]!,/^s2 docker system df --format /);
  for(const read of [async()=>({stdout:rows(),stderr:'',code:1}),async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_79');}])
    assert.deepEqual(await collectDockerStorage('s1',read,()=>1),{status:'UNVERIFIED',reason:'DOCKER_STORAGE_UNAVAILABLE',writesPerformed:false});
});
test('Docker storage command passes the shared read-only policy',async()=>{
  const {assertReadOnlyCommand}=await import('../src/ssh/safety.js');
  await collectDockerStorage('s1',async(_host,command)=>{assertReadOnlyCommand(command);return {stdout:rows(),stderr:'',code:0};},()=>1);
});
