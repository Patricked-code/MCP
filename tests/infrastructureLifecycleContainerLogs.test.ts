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
    {project:'brvm',service:'db',state:'running',driver:'json-file',rotation:'LIMITED',limitBytes:52_428_800,allocatedBytes:4_194_304}],
    unlimited:1,measuredBytes:10_807_881_728,notMeasured:0,rotationModified:false,deletionAllowed:false,writesPerformed:false});
});
test('limits follow Docker: one file by default, -1 means none, other drivers are not judged',()=>{
  const read=(...fields:string[])=>{const x=parseContainerLogs(row('','','exited',...fields)+END,1);
    return x.status==='OBSERVED'?x.containers[0]:x.status;};
  const base={project:null,service:null,state:'exited'};
  assert.deepEqual(read('json-file','1g','','512'),{...base,driver:'json-file',rotation:'LIMITED',limitBytes:1_073_741_824,allocatedBytes:512});
  assert.deepEqual(read('json-file','-1','5','512'),{...base,driver:'json-file',rotation:'UNLIMITED',limitBytes:null,allocatedBytes:512});
  assert.deepEqual(read('local','','','-'),{...base,driver:'local',rotation:'LIMITED',limitBytes:104_857_600,allocatedBytes:null});
  assert.deepEqual(read('journald','','','-'),{...base,driver:'journald',rotation:'NOT_ASSESSED',limitBytes:null,allocatedBytes:null});
});
test('an unknown size is counted as not measured, never as zero',()=>{
  const x=parseContainerLogs(row('a','b','created','json-file','','','-')+END,1);
  assert.equal(x.status==='OBSERVED'&&x.notMeasured,1);
  assert.equal(x.status==='OBSERVED'&&x.measuredBytes,0);
});
test('a cut, malformed or unexpected answer is refused',()=>{
  for(const value of ['',relayer,relayer.trimEnd(),relayer+'...[sortie plafonnée par le MCP]',row('a','b','running','json-file','','')+END,
    row('a','b','sleeping','json-file','','','1')+END,row('a','b','running','json-file','ten','','1')+END,
    row('a','b','running','json-file','10m','0','1')+END,row('a','b','running','json-file','','','/var/lib/x')+END,
    row('/root/a','b','running','json-file','','','1')+END,row('a','b','running','JSON FILE','','','1')+END])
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
