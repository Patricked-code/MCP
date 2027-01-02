import assert from 'node:assert/strict';
import test from 'node:test';
import { createInfrastructureLifecycleService } from '../src/infrastructureLifecycle/service.js';
import type { CapacityObservation, Host, CapacityTarget, CapacityKind } from '../src/infrastructureLifecycle/capacityProbe.js';
const observed=async(host:Host,target:CapacityTarget,kind:CapacityKind):Promise<CapacityObservation>=>({
  status:'OBSERVED',host,target,kind,observedAtMs:1000,measurement:{filesystem:'/dev/test',mount:'/',total:100,used:80,available:20,usedPercent:80},writesPerformed:false
});
test('AILM status and Freebox do not fabricate measurements or authorize effects',async()=>{
  let calls=0;
  const run=createInfrastructureLifecycleService(async(...args)=>{calls++;return observed(...args)},async()=>{calls++;return {};},()=>1000);
  const a=await run('all','status'),b=await run('freebox','audit');
  assert.equal(calls,0);assert.equal(a.effectAuthorized,false);
  assert.equal(b.freebox.status,'UNVERIFIED');assert.equal(b.observations.length,0);
});
test('AILM reads exact scoped capacity and reuses cleanup projection only for plan',async()=>{
  const seen:string[]=[];
  const run=createInfrastructureLifecycleService(async(h,t,k)=>{seen.push(h+':'+t+':'+k);return observed(h,t,k);},async h=>({host:h,deletionAllowed:false}),()=>1000);
  const x=await run('s1','plan');
  assert.equal(seen.length,4);assert.ok(seen.every(s=>s.startsWith('s1:')));
  assert.equal(x.observations[0]?.aliases.length,2);
  assert.deepEqual(x.observations[0]?.cleanup,{host:'s1',deletionAllowed:false});
  assert.equal(x.prc17.nextStep,'WAIT');assert.equal(x.writesPerformed,false);
});
test('AILM rejects destructive operations, arbitrary targets and overlapping reads',async()=>{
  let release!:()=>void; const gate=new Promise<void>(r=>{release=r;});
  let calls=0;
  const run=createInfrastructureLifecycleService(async(...args)=>{calls++;await gate;return observed(...args);},async()=>null,()=>1000);
  await assert.rejects(run('s1','execute'),/AILM_INVALID_REQUEST/);
  await assert.rejects(run('/etc','audit'),/AILM_INVALID_REQUEST/);
  const first=run('s1','audit');const second=await run('s1','audit');
  assert.equal(second.observations[0]?.status,'BUSY');assert.equal(calls,1);
  release();await first;assert.equal(calls,4);
});
test('AILM probe failures are partial and never authorize cleanup',async()=>{
  const run=createInfrastructureLifecycleService(async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_79');},async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_79');},()=>1000);
  const x=await run('s2','plan');
  assert.equal(x.observations[0]?.status,'PARTIAL');assert.equal(x.effectAuthorized,false);
  assert.ok(!JSON.stringify(x).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_79'));
});

test('AILM scopes private receipt observations to S2 and never turns historical structure into authority',async()=>{
  let reads=0;
  const run=createInfrastructureLifecycleService(observed,async()=>null,()=>1000,undefined,undefined,async()=>{
    reads++;return {status:'OBSERVED',observedAtMs:1000,stage:'RESTORE_VERIFIED',receiptStructure:'PAIR_STRUCTURE_VERIFIED',
      independentlyVerified:false,completionCertified:false,effectAuthorized:false,writesPerformed:false};
  });
  await run('s1','audit');await run('all','status');assert.equal(reads,0);
  const x=await run('s2','plan');assert.equal(reads,1);
  assert.equal(x.observations[0]?.privateReceipts?.status,'OBSERVED');
  assert.equal(x.prc17.nextStep,'WAIT');assert.equal(x.effectAuthorized,false);
});

test('AILM scopes destination capacity observation and never derives effect permission',async()=>{
  let reads=0;
  const run=createInfrastructureLifecycleService(observed,async()=>null,()=>1000,undefined,undefined,undefined,async()=>{
    reads++;return {status:'OBSERVED',observedAtMs:1000,totalBytes:1000,usedBytes:600,availableBytes:300,
      destinationIdentity:'CONFIGURED_PARTITION',writesPerformed:false};
  });
  await run('s1','audit');await run('s2','audit');await run('all','status');assert.equal(reads,0);
  const result=await run('freebox','audit');assert.equal(reads,1);assert.equal(result.freebox.status,'OBSERVED');
  assert.equal(result.prc17.nextStep,'WAIT');assert.equal(result.effectAuthorized,false);
});

test('AILM reports container logs per host for audit and survives their failure',async()=>{
  const run=createInfrastructureLifecycleService(observed,async()=>null,()=>1000,...Array<undefined>(10),async host=>{
    if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_83');
    return {status:'OBSERVED',observedAtMs:1,containers:[],unlimited:0,measuredBytes:0,notMeasured:0,rotationModified:false,deletionAllowed:false,writesPerformed:false};
  });
  const x=await run('all','audit');
  assert.deepEqual(x.observations.map(o=>[o.host,o.containerLogs?.status]),[['s1','OBSERVED'],['s2','UNVERIFIED']]);
  assert.ok(!JSON.stringify(x).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_83'));
});

test('AILM reports deleted files still open per host for audit and survives their failure',async()=>{
  const run=createInfrastructureLifecycleService(observed,async()=>null,()=>1000,...Array<undefined>(11),async host=>{
    if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_86');
    return {status:'OBSERVED',observedAtMs:1,processes:[],files:0,allocatedBytes:0,notAssessed:0,deletionAllowed:false,restartAllowed:false,writesPerformed:false};
  });
  const x=await run('all','audit');
  assert.deepEqual(x.observations.map(o=>[o.host,o.deletedFiles?.status]),[['s1','OBSERVED'],['s2','UNVERIFIED']]);
  assert.ok(!JSON.stringify(x).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_86'));
});

test('AILM reports host logs per host for audit and survives their failure',async()=>{
  const run=createInfrastructureLifecycleService(observed,async()=>null,()=>1000,...Array<undefined>(12),async host=>{
    if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_88');
    return {status:'OBSERVED',observedAtMs:1,families:[],notFound:[],allocatedBytes:0,rotationModified:false,deletionAllowed:false,writesPerformed:false};
  });
  const x=await run('all','audit');
  assert.deepEqual(x.observations.map(o=>[o.host,o.hostLogs?.status]),[['s1','OBSERVED'],['s2','UNVERIFIED']]);
  assert.ok(!JSON.stringify(x).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_88'));
});

test('AILM reports Docker storage per host for audit and survives its failure',async()=>{
  const seen:string[]=[];
  const run=createInfrastructureLifecycleService(observed,async()=>null,()=>1000,undefined,undefined,undefined,undefined,undefined,async host=>{
    seen.push(host);if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_79');
    return {status:'UNVERIFIED',reason:'DOCKER_STORAGE_UNAVAILABLE',writesPerformed:false};
  });
  await run('all','status');assert.deepEqual(seen,[]);
  const x=await run('all','audit');assert.deepEqual([...seen].sort(),['s1','s2']);
  assert.ok(x.observations.every(o=>o.dockerStorage?.status==='UNVERIFIED'));
  assert.ok(!JSON.stringify(x).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_79'));
  assert.equal(x.effectAuthorized,false);
});
