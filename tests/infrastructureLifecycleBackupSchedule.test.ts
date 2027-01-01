import assert from 'node:assert/strict';
import test from 'node:test';
import { collectBackupSchedule, parseBackupSchedule } from '../src/infrastructureLifecycle/backupSchedule.js';
import { createInfrastructureLifecycleService } from '../src/infrastructureLifecycle/service.js';
import { assertReadOnlyCommand } from '../src/ssh/safety.js';

const END=(tasks:number)=>`END\t${tasks}\n`;
test('Plesk schedules are reported with their period, retention limit, destination and last run',()=>{
  const result=parseBackupSchedule('SERVER\tLOCAL\t1\t86400\t604800\t1\t1\t1798765200\nDOMAIN\tFTP\t0\t604800\t0\t0\t3\t0\n'+END(4),5);
  assert.deepEqual(result,{status:'OBSERVED',observedAtMs:5,scheduledTasks:4,activeTasks:1,groups:[
    {level:'SERVER',destination:'LOCAL',active:true,periodSeconds:86_400,fullBackupPeriodSeconds:604_800,maxFullBackups:1,tasks:1,lastRunAt:'2027-01-01T01:00:00.000Z'},
    {level:'DOMAIN',destination:'FTP',active:false,periodSeconds:604_800,fullBackupPeriodSeconds:null,maxFullBackups:null,tasks:3,lastRunAt:null}
  ],successVerified:false,scheduleModified:false,writesPerformed:false});
});
test('A server without any scheduled backup is an observation, not a failed measure',()=>{
  const result=parseBackupSchedule(END(0),5);
  assert.equal(result.status,'OBSERVED');
  if(result.status==='OBSERVED')assert.deepEqual([result.scheduledTasks,result.activeTasks,result.groups],[0,0,[]]);
});
test('Truncated, repeated, unknown or inconsistent schedule rows are refused',()=>{
  const row='SERVER\tLOCAL\t1\t86400\t604800\t2\t1\t10\n';
  assert.equal(parseBackupSchedule(row+END(1),1).status,'OBSERVED');
  for(const value of ['',row,row+END(2),row+row+END(2),row+END(1)+row,row+END(1)+'x',
    'site.example\tLOCAL\t1\t86400\t0\t2\t1\t10\n'+END(1),'SERVER\tsecret-host\t1\t86400\t0\t2\t1\t10\n'+END(1),
    'SERVER\tLOCAL\t2\t86400\t0\t2\t1\t10\n'+END(1),'SERVER\tLOCAL\t1\t86400\t0\t-1\t1\t10\n'+END(1),
    'SERVER\tLOCAL\t1\t86400\t0\t2\t0\t10\n'+END(0),'SERVER\tLOCAL\t1\t86400\t0\t2\t1\n'+END(1),
    'SERVER\tLOCAL\t1\t86400\t0\t2\t1\tNULL\n'+END(1)])
    assert.deepEqual(parseBackupSchedule(value,1),{status:'UNVERIFIED',reason:'BACKUP_SCHEDULE_UNVERIFIED',writesPerformed:false},JSON.stringify(value));
});
test('The schedule is read with one fixed command, SELECT only, that returns no name, address or prefix',async()=>{
  const seen:unknown[]=[];
  await collectBackupSchedule('s1',async(...args)=>{seen.push(args);return {stdout:END(0),stderr:'',code:0};},()=>1);
  const [host,command]=seen[0] as [string,string];
  assert.equal(seen.length,1);assert.equal(host,'s1');
  assertReadOnlyCommand(command);
  assert.match(command,/^plesk db -Ne "SELECT [^"$`\\]+"$/);
  assert.doesNotMatch(command,/\b(insert|update|delete|replace|alter|drop|into|email|prefix|obj_id)\b/i);
});
test('A failed, noisy or slow schedule read is unavailable and never an empty schedule',async()=>{
  const unavailable={status:'UNVERIFIED',reason:'BACKUP_SCHEDULE_UNAVAILABLE',writesPerformed:false};
  const ok={stdout:END(0),stderr:'',code:0};
  assert.deepEqual(await collectBackupSchedule('s1',async()=>({...ok,code:1}),()=>1),unavailable);
  assert.deepEqual(await collectBackupSchedule('s1',async()=>({...ok,stderr:'ERROR 1146'}),()=>1),unavailable);
  assert.deepEqual(await collectBackupSchedule('s1',async()=>{throw Error('private');},()=>1),unavailable);
  let clock=0;
  assert.deepEqual(await collectBackupSchedule('s1',async()=>ok,()=>(clock+=60_000)),unavailable);
});
test('AILM reports the schedule per host for audit only and hides probe errors',async()=>{
  const seen:string[]=[];
  const run=createInfrastructureLifecycleService(
    async(host,target,kind)=>({host,target,kind,status:'UNVERIFIED',reason:'PROBE_UNAVAILABLE',writesPerformed:false}),
    async()=>null,()=>1000,undefined,undefined,undefined,undefined,undefined,undefined,undefined,async host=>{
      seen.push(host);if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_83');
      return parseBackupSchedule(END(0),1);
    });
  await run('all','status');assert.deepEqual(seen,[]);
  const result=await run('all','audit');
  assert.deepEqual(result.observations.map(x=>x.backupSchedule?.status),['OBSERVED','UNVERIFIED']);
  assert.ok(!JSON.stringify(result).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_83'));
});
