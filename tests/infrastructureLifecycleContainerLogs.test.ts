import assert from 'node:assert/strict';
import test from 'node:test';
import { parseContainerLogs,collectContainerLogs } from '../src/infrastructureLifecycle/containerLogs.js';
const row=(...fields:string[])=>fields.join('\t')+'\n';
const END='END\n';
const relayer=row('relayer','api','running','json-file','','','10803687424');
const capped=row('brvm','db','running','json-file','10m','5','4194304');
test('a log without a limit comes first, with its real size on disk',()=>{
  assert.deepEqual(parseContainerLogs(capped+relayer+END,7),{status:'OBSERVED',observedAtMs:7,containers:[
    {project:'relayer',service:'api',state:'running',driver:'json-file',rotation:'UNLIMITED',limitBytes:null,allocatedBytes:10_803_687_424},
    {project:'brvm',service:'db',state:'running',driver:'json-file',rotation:'LIMITED',limitBytes:50_000_000,allocatedBytes:4_194_304}],
    unlimited:1,measuredBytes:10_807_881_728,notMeasured:0,rotationModified:false,deletionAllowed:false,writesPerformed:false});
});
test('limits follow Docker: decimal units, one file by default, other drivers are not judged',()=>{
  const read=(...fields:string[])=>{const x=parseContainerLogs(row('','','exited',...fields)+END,1);
    return x.status==='OBSERVED'?x.containers[0]:x.status;};
  const base={project:null,service:null,state:'exited'};
  assert.deepEqual(read('json-file','1g','','512'),{...base,driver:'json-file',rotation:'LIMITED',limitBytes:1_000_000_000,allocatedBytes:512});
  for(const [size,bytes] of [['1.5m',1_500_000],['1t',1e12],['1 MB',1_000_000],['1MiB',1_000_000],['500',500]] as const)
    assert.deepEqual(read('json-file',size,'','512'),{...base,driver:'json-file',rotation:'LIMITED',limitBytes:bytes,allocatedBytes:512},size);
  assert.deepEqual(read('local','','','-'),{...base,driver:'local',rotation:'LIMITED',limitBytes:104_857_600,allocatedBytes:null});
  assert.deepEqual(read('journald','','','-'),{...base,driver:'journald',rotation:'NOT_ASSESSED',limitBytes:null,allocatedBytes:null});
});
test('an unknown size is counted as not measured, never as zero',()=>{
  const x=parseContainerLogs(row('a','b','created','json-file','','','-')+END,1);
  assert.equal(x.status==='OBSERVED'&&x.notMeasured,1);
  assert.equal(x.status==='OBSERVED'&&x.measuredBytes,0);
});
test('one odd container never hides the others',()=>{
  const x=parseContainerLogs(row('a b','svc','running','json-file','ten','','8192')+row('ok','api','running','json-file','10m','0','4096')+relayer+END,1);
  assert.ok(x.status==='OBSERVED');
  assert.deepEqual(x.containers.map(c=>[c.project,c.service,c.rotation,c.limitBytes,c.allocatedBytes]),[
    ['relayer','api','UNLIMITED',null,10_803_687_424],[null,'svc','NOT_ASSESSED',null,8192],['ok','api','NOT_ASSESSED',null,4096]]);
});
test('a container removed during the reading is read again once, a lost connection is not',async()=>{
  let reads=0;
  const again=await collectContainerLogs('s1',async()=>++reads===1?{stdout:END,stderr:'No such container',code:0}:{stdout:relayer+END,stderr:'',code:0},()=>1);
  assert.equal(again.status,'OBSERVED');assert.equal(reads,2);
  reads=0;await collectContainerLogs('s1',async()=>{reads++;throw Error('lost');},()=>1);assert.equal(reads,1);
  reads=0;let clock=0;await collectContainerLogs('s1',async()=>{reads++;clock+=20_000;return {stdout:END,stderr:'',code:0};},()=>clock);assert.equal(reads,1);
});
test('a cut, malformed or unexpected answer is refused',()=>{
  for(const value of ['',relayer,relayer.trimEnd(),relayer+'...[sortie plafonnée par le MCP]',row('a','b','running','json-file','','')+END,
    row('a','b','sleeping','json-file','','','1')+END,
    row('a','b','running','json-file','','','/var/lib/x')+END,
    row('a','b','running','JSON FILE','','','1')+END])
    assert.equal(parseContainerLogs(value,1).status,'UNVERIFIED',JSON.stringify(value));
  assert.equal(parseContainerLogs(END,1).status,'OBSERVED');
});
test('one fixed read-only command, and a transport failure stays unknown',async()=>{
  const {assertReadOnlyCommand}=await import('../src/ssh/safety.js');
  const seen:string[]=[];
  const ok=await collectContainerLogs('s2',async(host,command)=>{seen.push(host);assertReadOnlyCommand(command);return {stdout:relayer+END,stderr:'',code:0};},()=>1);
  assert.equal(ok.status,'OBSERVED');assert.deepEqual(seen,['s2']);
  const failed={status:'UNVERIFIED',reason:'CONTAINER_LOGS_UNAVAILABLE',writesPerformed:false};
  for(const read of [async()=>({stdout:relayer+END,stderr:'',code:1}),async()=>({stdout:END,stderr:'permission denied',code:0}),
    async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_82');}])
    assert.deepEqual(await collectContainerLogs('s1',read,()=>1),failed);
});
