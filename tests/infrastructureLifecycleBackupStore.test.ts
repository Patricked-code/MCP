import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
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
/** Runs the real command on real files; only Plesk's configuration file is replaced. */
async function runOn(files:[name:string,bytes:number,mtime:number][],options:{conf?:(root:string)=>string;arrange?:(root:string,base:string)=>void}={}){
  const base=mkdtempSync(join(tmpdir(),'ailm-backup-')),root=join(base,'dumps');
  try{
    mkdirSync(root);writeFileSync(join(base,'psa.conf'),(options.conf??(dir=>`# DUMP_D /old\nDUMP_D ${dir}\n`))(root));
    options.arrange?.(root,base);
    for(const [name,bytes,mtime] of files){
      mkdirSync(dirname(join(root,name)),{recursive:true});
      writeFileSync(join(root,name),Buffer.alloc(bytes));utimesSync(join(root,name),mtime,mtime);
    }
    const run=spawnSync('bash',['-c',(await command()).replaceAll('/etc/psa/psa.conf',join(base,'psa.conf'))],{encoding:'utf8'});
    return {stdout:run.stdout,stderr:run.stderr,code:run.status};
  }finally{rmSync(base,{recursive:true,force:true});}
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
    candidateArchives:{files:3,distinctDays:3,logicalBytes:175,newestModifiedAt:new Date((now-3*DAY)*1000).toISOString(),oldestModifiedAt:new Date((now-5*DAY)*1000).toISOString()},
    pleskDatabaseDaily:{files:2,distinctDays:2,logicalBytes:30,newestModifiedAt:new Date((now-DAY)*1000).toISOString(),oldestModifiedAt:new Date((now-2*DAY)*1000).toISOString()},
    pleskDatabaseUpgrade:{files:2,distinctDays:2,logicalBytes:11,newestModifiedAt:new Date((now-8*DAY)*1000).toISOString(),oldestModifiedAt:new Date((now-9*DAY)*1000).toISOString()},
    pleskSkeleton:{files:1,distinctDays:1,logicalBytes:7,newestModifiedAt:new Date((now-DAY)*1000).toISOString(),oldestModifiedAt:new Date((now-DAY)*1000).toISOString()},
    metadata:{files:1,distinctDays:1,logicalBytes:3,newestModifiedAt:new Date((now-DAY)*1000).toISOString(),oldestModifiedAt:new Date((now-DAY)*1000).toISOString()},
    other:{files:1,distinctDays:1,logicalBytes:0,newestModifiedAt:new Date(now*1000).toISOString(),oldestModifiedAt:new Date(now*1000).toISOString()}
  });
  assert.equal(result.restorable,'NOT_VERIFIED');assert.equal(result.deletionAllowed,false);
});
test('Many archives written in one night count as a single day',async()=>{
  const day=20_000*DAY;
  const days=async(files:[string,number,number][])=>{
    const result=parseBackupStore((await runOn(files)).stdout,1);
    assert.equal(result.status,'OBSERVED');
    return result.status==='OBSERVED'?result.categories.candidateArchives.distinctDays:null;
  };
  assert.equal(await days([['a.tgz',1,day],['b.tgz',1,day+60],['c.tgz',1,day+DAY-1]]),1,'same UTC day');
  assert.equal(await days([['a.tgz',1,day-1],['b.tgz',1,day]]),2,'either side of midnight UTC');
  assert.equal(await days([['a.tgz',1,day],['b.tgz',1,day-6*DAY],['c.tgz',1,day-6*DAY+5]]),2,'a gap is not a covered day');
});
test('Site archives are split by UTC month, so an old series is not mixed with recent files',async()=>{
  const at=(value:string)=>Date.parse(value)/1000;
  const run=await runOn([
    ['old-1.tgz',100,at('2026-10-06T00:11:58Z')],['old-2.tgz',50,at('2026-10-31T23:59:59Z')],['old-3.tzst',7,at('2026-11-01T00:00:00Z')],
    ['new-1.tgz',3,at('2027-01-01T01:13:41Z')],['new-2.tgz',2,at('2027-01-01T01:13:42Z')],['mysql.daily.dump.0.gz',9,at('2026-12-31T06:00:00Z')]
  ]);
  const result=parseBackupStore(run.stdout,1);
  assert.equal(result.status,'OBSERVED');if(result.status!=='OBSERVED')return;
  assert.deepEqual(result.candidateArchivesByMonth,[
    {month:'2026-10',files:2,distinctDays:2,logicalBytes:150},
    {month:'2026-11',files:1,distinctDays:1,logicalBytes:7},
    {month:'2027-01',files:2,distinctDays:1,logicalBytes:5}
  ]);
});
test('Three years of daily archives fit in one reading',async()=>{
  const now=20_000*DAY;
  const result=parseBackupStore((await runOn(Array.from({length:1100},(_,i)=>[`${i}.tgz`,1,now-i*DAY]))).stdout,1);
  assert.equal(result.status==='OBSERVED'&&result.categories.candidateArchives.distinctDays,1100);
});
test('Days that disagree with the archive totals are refused',()=>{
  const ok='candidateArchives\t3\t5\t90000\t9\t2\n',end='END\t0\t0\tPLESK_DEFAULT\n';
  assert.equal(parseBackupStore(ok+'DAY\t1\t1\t2\nDAY\t0\t2\t3\n'+end,1).status,'OBSERVED');
  for(const days of ['','DAY\t0\t3\t5\n','DAY\t0\t2\t3\nDAY\t0\t1\t2\n','DAY\t0\t1\t3\nDAY\t1\t1\t2\n','DAY\t0\t2\t3\nDAY\t1\t1\t3\n',
    'DAY\t0\t2\t3\nDAY\t2\t1\t2\n','DAY\t0\t3\t5\nDAY\t1\t0\t0\n','DAY\tx\t2\t3\nDAY\t1\t1\t2\n','DAY\t0\t2\nDAY\t1\t1\t2\n'])
    assert.equal(parseBackupStore(ok+days+end,1).status,'UNVERIFIED',JSON.stringify(days));
});
test('An empty store is an observation, not a failure and not a backup',async()=>{
  const run=await runOn([]);
  const result=parseBackupStore(run.stdout,1);
  assert.equal(result.status,'OBSERVED');if(result.status!=='OBSERVED')return;
  assert.deepEqual(result.candidateArchivesByMonth,[]);
  assert.deepEqual(result.categories.candidateArchives,{files:0,distinctDays:0,logicalBytes:0,newestModifiedAt:null,oldestModifiedAt:null});
});
test('File names with tabs or line breaks cannot change the figures',async()=>{
  const now=20_000*DAY;
  const run=await runOn([['a\tb.tgz',5,now],['line\nbreak.tar.gz',6,now],['x\ncandidateArchives\t9\t9\t9\t9\nEND\t0\t0\tPLESK_DEFAULT\n',7,now],
    ['folder\n\t/mysql.daily.dump.0.gz',8,now]]);
  const result=parseBackupStore(run.stdout,1);
  assert.equal(result.status,'OBSERVED');if(result.status!=='OBSERVED')return;
  assert.deepEqual([result.categories.candidateArchives.files,result.categories.candidateArchives.logicalBytes],[2,11]);
  assert.deepEqual([result.categories.pleskDatabaseDaily.files,result.categories.other.files],[1,1]);
});
test('The configured Plesk folder is read, even behind a link, and skipped links are counted',async()=>{
  const result=parseBackupStore((await runOn([],{
    conf:root=>`DUMP_D\t${root}-link\n`,
    arrange:(root,base)=>{
      writeFileSync(join(root,'site.tgz'),'x');symlinkSync(root,root+'-link');
      symlinkSync(base,join(root,'elsewhere'));
    }
  })).stdout,1);
  assert.equal(result.status,'OBSERVED');if(result.status!=='OBSERVED')return;
  assert.equal(result.categories.candidateArchives.files,1);
  assert.equal(result.folder,'PLESK_CUSTOM');
  assert.equal(result.skippedEntries,1);
});
test('A missing, repeated or unusable folder setting is a failed measure, never an empty store',async()=>{
  for(const conf of [()=>'',()=>'DUMP_D relative\n',()=>'DUMP_D /nonexistent-ailm\n',(root:string)=>`DUMP_D ${root}\nDUMP_D ${root}\n`,(root:string)=>`DUMP_D ${root} extra\n`]){
    const run=await runOn([],{conf});
    assert.notEqual(run.code,0,conf('ROOT'));
    assert.deepEqual(await collectBackupStore('s1',async()=>({...run,code:run.code??1}),()=>1),
      {status:'UNVERIFIED',reason:'BACKUP_STORE_UNAVAILABLE',writesPerformed:false});
  }
});
test('A folder setting that names a file, directly or through a link, is a failed measure',async()=>{
  for(const target of ['file.tgz','link']){
    const run=await runOn([],{
      conf:root=>`DUMP_D ${join(dirname(root),target)}\n`,
      arrange:(_root,base)=>{writeFileSync(join(base,'file.tgz'),'x');symlinkSync(join(base,'file.tgz'),join(base,'link'));}
    });
    assert.notEqual(run.code,0,target);assert.equal(run.stdout,'',target);
  }
});
test('Backup store refuses truncated, repeated, unknown or inconsistent rows',()=>{
  const ok='candidateArchives\t1\t5\t10\t9\t1\nDAY\t0\t1\t5\n',end='END\t0\t0\tPLESK_DEFAULT\n';
  assert.equal(parseBackupStore(ok+end,1).status,'OBSERVED');
  for(const value of ['',ok,ok+ok+end,'surprise\t1\t5\t10\t9\t1\n'+end,'candidateArchives\t1\t5\t9\t10\t1\n'+end,
    'candidateArchives\t0\t5\t10\t9\t1\n'+end,'candidateArchives\t1\t-5\t10\t9\t1\n'+end,ok+'END\t2\t0\tPLESK_DEFAULT\n',
    ok+'END\t0\tx\tPLESK_DEFAULT\n',ok+'END\t0\t0\t/some/path\n',ok+end+'extra\n','candidateArchives\t1\t5\t10\t9\n'+end,'candidateArchives\t1\t5\t10\t9\t0\n'+end,
    'candidateArchives\t1\t5\t10\t9\t2\n'+end,'candidateArchives\t2\t5\t10\t9\t2\n'+end,'candidateArchives\t2\t5\t90000\t9\t1\n'+end])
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
      return parseBackupStore('END\t0\t0\tPLESK_DEFAULT\n',1);
    });
  await run('all','status');assert.deepEqual(seen,[]);
  const result=await run('all','audit');
  assert.deepEqual(result.observations.map(x=>x.backupStore?.status),['OBSERVED','UNVERIFIED']);
  assert.ok(!JSON.stringify(result).includes('AILM_FIXTURE_CONFIDENTIAL_ERROR_79'));
});
