import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { collectBackupStore, parseBackupStore } from '../src/infrastructureLifecycle/backupStore.js';
import { createInfrastructureLifecycleService } from '../src/infrastructureLifecycle/service.js';
import { assertReadOnlyCommand } from '../src/ssh/safety.js';

const DAY=86_400;
async function command():Promise<string>{
  let seen='';
  await collectBackupStore('s1',async(_host,value)=>{seen=value;return {stdout:'',stderr:'',code:1};},()=>1);
  return seen;
}
/** Runs the real command on real files; only the root folder is replaced. */
async function runOn(files:[name:string,bytes:number,mtime:number][]){
  const root=mkdtempSync(join(tmpdir(),'ailm-backup-'));
  try{
    for(const [name,bytes,mtime] of files){
      mkdirSync(dirname(join(root,name)),{recursive:true});
      writeFileSync(join(root,name),Buffer.alloc(bytes));utimesSync(join(root,name),mtime,mtime);
    }
    const run=spawnSync('bash',['-c',(await command()).replaceAll('/var/lib/psa/dumps',root)],{encoding:'utf8'});
    return {stdout:run.stdout,stderr:run.stderr,code:run.status};
  }finally{rmSync(root,{recursive:true,force:true});}
}
test('Backup store separates site archives from Plesk housekeeping, including zstd archives',async()=>{
  const now=20_000*DAY;
  const run=await runOn([
    ['mysql.daily.dump.0.gz',10,now-DAY],['mysql.daily.dump.1.gz',20,now-2*DAY],
    ['mysql.preupgrade.18.0.83.dump.gz',5,now-9*DAY],['mysql.plesk.apsc.prerm.dump.gz',6,now-8*DAY],
    ['backup_skel_2612300113.tgz',7,now-DAY],['backup_info_2612300113.xml',3,now-DAY],
    ['domains/private-site.example/backup_user-data_2612300113.tzst',100,now-3*DAY],
    ['domains/private-site.example/my file.tgz',50,now-4*DAY],
    ['databases/db_1/backup_db_2612300113.tgz.1',25,now-5*DAY],['.lock',0,now]
  ]);
  assert.equal(run.stderr,'');assert.equal(run.code,0);
  assert.ok(!run.stdout.includes('private-site'),'file and site names must stay on the host');
  const result=parseBackupStore(run.stdout,now*1000);
  assert.equal(result.status,'OBSERVED');if(result.status!=='OBSERVED')return;
  assert.deepEqual(result.categories,{
    contentArchives:{files:3,bytes:175,newestAt:new Date((now-3*DAY)*1000).toISOString(),oldestAt:new Date((now-5*DAY)*1000).toISOString()},
    pleskDatabaseDaily:{files:2,bytes:30,newestAt:new Date((now-DAY)*1000).toISOString(),oldestAt:new Date((now-2*DAY)*1000).toISOString()},
    pleskDatabaseUpgrade:{files:2,bytes:11,newestAt:new Date((now-8*DAY)*1000).toISOString(),oldestAt:new Date((now-9*DAY)*1000).toISOString()},
    pleskSkeleton:{files:1,bytes:7,newestAt:new Date((now-DAY)*1000).toISOString(),oldestAt:new Date((now-DAY)*1000).toISOString()},
    metadata:{files:1,bytes:3,newestAt:new Date((now-DAY)*1000).toISOString(),oldestAt:new Date((now-DAY)*1000).toISOString()},
    other:{files:1,bytes:0,newestAt:new Date(now*1000).toISOString(),oldestAt:new Date(now*1000).toISOString()}
  });
  assert.equal(result.restorable,'NOT_VERIFIED');assert.equal(result.deletionAllowed,false);
});
test('An empty store is an observation, not a failure and not a backup',async()=>{
  const run=await runOn([]);
  const result=parseBackupStore(run.stdout,1);
  assert.equal(result.status,'OBSERVED');if(result.status!=='OBSERVED')return;
  assert.deepEqual(result.categories.contentArchives,{files:0,bytes:0,newestAt:null,oldestAt:null});
});
test('A missing folder is a failed measure, never an empty store',async()=>{
  const real=await command();
  const run=spawnSync('bash',['-c',real.replaceAll('/var/lib/psa/dumps','/nonexistent-ailm')],{encoding:'utf8'});
  assert.notEqual(run.status,0);
  const result=await collectBackupStore('s1',async()=>({stdout:run.stdout,stderr:run.stderr,code:run.status??1}),()=>1);
  assert.deepEqual(result,{status:'UNVERIFIED',reason:'BACKUP_STORE_UNAVAILABLE',writesPerformed:false});
});
test('Backup store refuses truncated, repeated, unknown or inconsistent rows',()=>{
  const ok='contentArchives\t1\t5\t10\t9\n';
  assert.equal(parseBackupStore(ok+'END\t0\n',1).status,'OBSERVED');
  for(const value of ['',ok,ok+ok+'END\t0\n','surprise\t1\t5\t10\t9\nEND\t0\n','contentArchives\t1\t5\t9\t10\nEND\t0\n',
    'contentArchives\t0\t5\t10\t9\nEND\t0\n','contentArchives\t1\t-5\t10\t9\nEND\t0\n',ok+'END\t2\n',ok+'END\t0\nextra\n'])
    assert.equal(parseBackupStore(value,1).status,'UNVERIFIED',JSON.stringify(value));
});
test('Backup store uses one fixed command accepted by the shared read-only policy',async()=>{
  const value=await command();
  assertReadOnlyCommand(value);
  assert.doesNotMatch(value,/-exec|-delete|>/);
});
test('AILM reports the backup store per host for audit only and hides probe errors',async()=>{
  const seen:string[]=[];
  const run=createInfrastructureLifecycleService(
    async(host,target,kind)=>({host,target,kind,status:'UNVERIFIED',reason:'PROBE_UNAVAILABLE',writesPerformed:false}),
    async()=>null,()=>1000,undefined,undefined,undefined,undefined,undefined,undefined,async host=>{
      seen.push(host);if(host==='s2')throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_79');
      return parseBackupStore('END\t0\n',1);
    });
  await run('all','status');assert.deepEqual(seen,[]);
  const result=await run('all','audit');
  assert.deepEqual(result.observations.map(x=>x.backupStore?.status),['OBSERVED','UNVERIFIED']);
  assert.ok(!JSON.stringify(result).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_79'));
});
