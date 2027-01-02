import assert from 'node:assert/strict';
import test from 'node:test';
import { collectBackupCoverage,parseBackupCoverage } from '../src/infrastructureLifecycle/backupCoverage.js';
import { parseDataStores } from '../src/infrastructureLifecycle/dataStores.js';
import { parseBackupSchedule } from '../src/infrastructureLifecycle/backupSchedule.js';
import { createInfrastructureLifecycleService } from '../src/infrastructureLifecycle/service.js';
import { assertReadOnlyCommand } from '../src/ssh/safety.js';

const OFF='freebox-s2-offsite.service',VOL='freebox-s2-volumes.service';
const stores=(plesk:string|null='MYSQL\t8\t2\nEND\t8\n')=>parseDataStores('shop_db\tshop\nshop_files\tshop\nshop_cache\tshop\n',
  'shop\tpostgres:16\trunning\t5432/tcp,\tvolume:shop_db,\nshop\tapp:1\trunning\t\tvolume:shop_files,\n',plesk,1);
const schedule=(level='SERVER',active=1)=>parseBackupSchedule(`${level}\tEXTENSION\t${active}\t86400\t604800\t2\t1\t1798765200\nEND\t1\n`,1);
const names=`S\t${OFF}\t1\nD\t${OFF}\tshop_db\nS\t${VOL}\t1\nV\t${VOL}\tshop_files\nEND\n`;
const parse=(output=names,data=stores(),plan=schedule())=>parseBackupCoverage('s2',output,data,plan,5);
const volume=(result:ReturnType<typeof parse>,name:string)=>result.status==='OBSERVED'?result.volumes.find(x=>x.name===name):undefined;

test('each volume is linked to the backup script that names it, and stays unknown otherwise',()=>{
  assert.deepEqual(parse(),{status:'OBSERVED',observedAtMs:5,
    scripts:[{unit:OFF,read:true},{unit:VOL,read:true}],
    volumes:[
      {name:'shop_cache',mechanism:'UNKNOWN',links:[]},
      {name:'shop_db',mechanism:'NAMED_IN_BACKUP_SCRIPT',links:[{unit:OFF,by:'DATABASE_CONTAINER'}]},
      {name:'shop_files',mechanism:'NAMED_IN_BACKUP_SCRIPT',links:[{unit:VOL,by:'VOLUME'}]}
    ],
    pleskDatabases:[{engine:'MYSQL',databases:8,mechanism:'PLESK_SERVER_SCHEDULE'}],
    copyVerified:false,restoreVerified:false,writesPerformed:false});
});
test('a named container only links the volume of a database engine',()=>{
  const result=parse(`S\t${OFF}\t1\nD\t${OFF}\tshop_files\nS\t${VOL}\t1\nEND\n`);
  assert.equal(volume(result,'shop_files')?.mechanism,'UNKNOWN');
});
test('a script that could not be read is declared and links nothing',()=>{
  const result=parse(`S\t${OFF}\t0\nS\t${VOL}\t0\nEND\n`);
  assert.ok(result.status==='OBSERVED'&&result.scripts.every(x=>!x.read)&&result.volumes.every(x=>x.mechanism==='UNKNOWN'));
  assert.equal(parse(`S\t${OFF}\t0\nV\t${OFF}\tshop_db\nS\t${VOL}\t1\nEND\n`).status,'UNVERIFIED','a link needs a script that was read');
});
test('Plesk databases are linked only to an active server-wide schedule',()=>{
  const plesk=(data=stores(),plan=schedule())=>{const x=parse(names,data,plan);return x.status==='OBSERVED'?x.pleskDatabases:undefined;};
  for(const plan of [schedule('SERVER',0),schedule('DOMAIN'),{status:'UNVERIFIED',reason:'X',writesPerformed:false} as const])
    assert.equal(plesk(stores(),plan)?.[0]?.mechanism,'UNKNOWN');
  assert.equal(plesk(stores(null)),null,'unread databases are unknown, never none');
});
test('an incomplete, foreign, repeated or cut answer is refused as a whole',()=>{
  for(const output of ['',names.replace('END\n',''),names+'x\n',names.replace('END\n','END'),names.replace(VOL,'other.service'),
    names.replace('shop_files','unlisted'),names.replace(`V\t${VOL}\tshop_files\n`,x=>x+x),names.replace(`S\t${OFF}\t1\n`,x=>x+x),
    names.replace(`S\t${VOL}\t1\n`,''),names.replace('\t1\n','\tone\n'),names.replace('V\t','W\t'),names.replace('END','sortie plafonnée\nEND')])
    assert.equal(parse(output).status,'UNVERIFIED',JSON.stringify(output));
  const missing={status:'UNVERIFIED',reason:'DATA_STORES_UNAVAILABLE',writesPerformed:false} as const;
  assert.deepEqual(parse(names,missing),{status:'UNVERIFIED',reason:'DATA_STORES_REQUIRED',writesPerformed:false});
});
test('the probe is one fixed read-only command, sent only where known backup scripts run',async()=>{
  const sent:string[]=[];
  const read=async(host:string,command:string)=>{assert.equal(host,'s2');sent.push(command);return {code:0,stdout:names,stderr:''};};
  assert.equal((await collectBackupCoverage('s2',stores(),schedule(),read,()=>1)).status,'OBSERVED');
  assert.equal(sent.length,1);sent.forEach(assertReadOnlyCommand);
  const s1=await collectBackupCoverage('s1',stores(),schedule(),async()=>assert.fail('no script is known on S1'),()=>1);
  assert.ok(s1.status==='OBSERVED'&&s1.scripts.length===0&&s1.volumes.every(x=>x.mechanism==='UNKNOWN')&&
    s1.pleskDatabases?.[0]?.mechanism==='PLESK_SERVER_SCHEDULE');
  for(const answer of [{code:1,stdout:names,stderr:''},{code:0,stdout:names,stderr:'warning'}])
    assert.equal((await collectBackupCoverage('s2',stores(),schedule(),async()=>answer,()=>1)).status,'UNVERIFIED');
  const thrown=await collectBackupCoverage('s2',stores(),schedule(),async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_91');},()=>1);
  assert.equal(thrown.status,'UNVERIFIED');assert.ok(!JSON.stringify(thrown).includes('CONFIDENTIAL'));
  let time=0;
  assert.equal((await collectBackupCoverage('s2',stores(),schedule(),read,()=>(time+=16_000))).status,'UNVERIFIED','a late answer is refused');
});
test('the audit carries the coverage of each host, and a failure stays local to it',async()=>{
  const capacity=(async(host:string,target:string,kind:string)=>({host,target,kind,status:'UNVERIFIED',reason:'X',writesPerformed:false})) as never;
  const service=(coverage:never)=>createInfrastructureLifecycleService(capacity,async()=>null,()=>1,undefined,undefined,undefined,undefined,undefined,
    undefined,undefined,async()=>schedule(),async()=>stores(),coverage);
  const seen:unknown[]=[];
  const good=await service((async(...args:unknown[])=>{seen.push(args);return parse();}) as never)('s2','audit');
  assert.deepEqual(seen,[['s2',stores(),schedule()]]);
  assert.equal((good.observations[0] as {backupCoverage:{status:string}}).backupCoverage.status,'OBSERVED');
  const bad=await service((async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_92');}) as never)('s2','audit');
  const observation=bad.observations[0] as {backupCoverage:{status:string};dataStores:{status:string}};
  assert.equal(observation.backupCoverage.status,'UNVERIFIED');assert.equal(observation.dataStores.status,'OBSERVED');
  assert.ok(!JSON.stringify(bad).includes('CONFIDENTIAL'));
});
