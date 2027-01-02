import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDeletedFiles,collectDeletedFiles } from '../src/infrastructureLifecycle/deletedFiles.js';
const row=(...fields:(string|number)[])=>fields.join('\t')+'\n';
const end=(code:number,notAssessed=0,unread=0,folders=40)=>row('END',code,notAssessed,unread,folders);
const END=end(0);
const db=row('P','mysqld',5,40960),node=row('P','node',1,2_700_000_000);
test('deleted files still held open are totalled by process, largest first',()=>{
  assert.deepEqual(parseDeletedFiles(db+node+end(1,2),7),{status:'OBSERVED',observedAtMs:7,
    processes:[{name:'node',files:1,allocatedBytes:2_700_000_000},{name:'mysqld',files:5,allocatedBytes:40960}],
    files:6,allocatedBytes:2_700_040_960,notAssessed:2,
    deletionAllowed:false,restartAllowed:false,writesPerformed:false});
  const none=parseDeletedFiles(END,1);
  assert.equal(none.status==='OBSERVED'&&none.allocatedBytes,0);
});
test('a process with an odd name keeps its figures, without its name',()=>{
  const x=parseDeletedFiles(row('P','',1,512)+node+END,1);
  assert.deepEqual(x.status==='OBSERVED'&&x.processes.map(p=>[p.name,p.allocatedBytes]),[['node',2_700_000_000],[null,512]]);
});
test('a cut, interrupted or malformed answer is refused',()=>{
  for(const value of ['',node,node.trimEnd(),node+END+'...[sortie plafonnée par le MCP]',node+end(124),node+row('END',0,0),node+node+END,
    row('P','node',0,512)+END,row('P','node',1)+END,row('P','/srv/x',1,512)+END,row('P','node',1,-1)+END])
    assert.equal(parseDeletedFiles(value,1).status,'UNVERIFIED',JSON.stringify(value));
});
test('files that could not be read are never reported as zero',()=>{
  assert.deepEqual(parseDeletedFiles(node+end(1,0,3),1),{status:'UNVERIFIED',reason:'DELETED_FILES_ACCESS_REFUSED',writesPerformed:false});
  assert.equal(parseDeletedFiles(end(1,0,0,0),1).status,'UNVERIFIED','no process folder seen at all');
  assert.equal(parseDeletedFiles(end(1),1).status,'OBSERVED','a process that ended during the scan');
});
test('one fixed read-only command, and a transport failure stays unknown',async()=>{
  const {assertReadOnlyCommand}=await import('../src/ssh/safety.js');
  const seen:string[]=[];
  const ok=await collectDeletedFiles('s2',async(host,command)=>{seen.push(host);assertReadOnlyCommand(command);return {stdout:node+END,stderr:'',code:0};},()=>1);
  assert.equal(ok.status,'OBSERVED');assert.deepEqual(seen,['s2']);
  const failed={status:'UNVERIFIED',reason:'DELETED_FILES_UNAVAILABLE',writesPerformed:false};
  for(const read of [async()=>({stdout:node+END,stderr:'',code:3}),async()=>({stdout:END,stderr:'permission denied',code:0}),
    async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_85');}])
    assert.deepEqual(await collectDeletedFiles('s1',read,()=>1),failed);
  let clock=0;
  assert.deepEqual(await collectDeletedFiles('s1',async()=>{clock+=20_000;return {stdout:END,stderr:'',code:0};},()=>clock),failed);
});
