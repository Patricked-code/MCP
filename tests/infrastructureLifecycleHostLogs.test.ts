import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync,mkdtempSync,rmSync,symlinkSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname,join } from 'node:path';
import { parseHostLogs,collectHostLogs } from '../src/infrastructureLifecycle/hostLogs.js';
const row=(...fields:(string|number)[])=>fields.join('\t')+'\n';
const end=(finished=1,errors=0)=>row('END',finished,errors);
const journal=row('SYSTEM_JOURNAL',12,4_000_000_000,134_217_728),sites=row('WEBSITES',40,900_000_000,700_000_000);
test('host logs are totalled by family, largest first, with their largest file',()=>{
  assert.deepEqual(parseHostLogs(sites+journal+row('PM2',0,0,0)+end(),7),{status:'OBSERVED',observedAtMs:7,families:[
    {family:'SYSTEM_JOURNAL',files:12,allocatedBytes:4_000_000_000,largestFileBytes:134_217_728},
    {family:'WEBSITES',files:40,allocatedBytes:900_000_000,largestFileBytes:700_000_000},
    {family:'PM2',files:0,allocatedBytes:0,largestFileBytes:0}],
    notFound:['MYSQL_BINLOG','PLESK','SYSTEM'],allocatedBytes:4_900_000_000,
    rotationModified:false,deletionAllowed:false,writesPerformed:false});
});
test('an incomplete, cut or malformed answer is refused, never read as small',()=>{
  for(const value of ['',journal,journal+end(0),journal+end(1,1),journal+end()+'...[sortie plafonnée par le MCP]',journal+journal+end(),
    row('/var/log/x',1,1,1)+end(),row('PM2',1,1)+end(),row('PM2',1,10,20)+end(),row('PM2',0,10,10)+end(),end()])
    assert.equal(parseHostLogs(value,1).status,'UNVERIFIED',JSON.stringify(value));
});
test('one fixed read-only command, and a transport failure stays unknown',async()=>{
  const {assertReadOnlyCommand}=await import('../src/ssh/safety.js');
  const seen:string[]=[];
  const ok=await collectHostLogs('s2',async(host,command)=>{seen.push(host);assertReadOnlyCommand(command);return {stdout:journal+end(),stderr:'',code:0};},()=>1);
  assert.equal(ok.status,'OBSERVED');assert.deepEqual(seen,['s2']);
  const failed={status:'UNVERIFIED',reason:'HOST_LOGS_UNAVAILABLE',writesPerformed:false};
  for(const read of [async()=>({stdout:journal+end(),stderr:'',code:3}),async()=>({stdout:journal+end(),stderr:'x',code:0}),
    async()=>{throw Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_87');}])
    assert.deepEqual(await collectHostLogs('s1',read,()=>1),failed);
});
test('binary logs are claimed before the system logs, and a journal held in memory is not read',async()=>{
  let sent='';
  await collectHostLogs('s1',async(_host,command)=>{sent=command;return {stdout:journal+end(),stderr:'',code:0};},()=>1);
  const scans=[...sent.matchAll(/scan ([A-Z0-9_]+) ([^;]+);/g)].map(x=>[x[1],x[2]!.trim().split(' ')] as const);
  const order=scans.map(x=>x[0]);
  assert.ok(order.indexOf('MYSQL_BINLOG')>=0&&order.indexOf('MYSQL_BINLOG')<order.indexOf('SYSTEM'));
  assert.deepEqual(new Map(scans).get('MYSQL_BINLOG'),['/var/lib/mysql','/var/log/mysql']);
  assert.ok(!sent.includes('/run/'));
});
test('the real command follows a moved system folder but never a link placed by a site',async()=>{
  const root=mkdtempSync(join(tmpdir(),'ailm-host-logs-'));
  const file=(path:string)=>{mkdirSync(dirname(join(root,path)),{recursive:true});writeFileSync(join(root,path),Buffer.alloc(4096,1));};
  try{
    file('/data/mysql/binlog.000001');file('/data/mysql/ibdata1');file('/var/log/mysql/error.log');file('/var/log/syslog');
    file('/var/www/vhosts/a/logs/access_log');file('/data/other/private');
    mkdirSync(join(root,'/var/lib'));symlinkSync(join(root,'/data/mysql'),join(root,'/var/lib/mysql'));
    mkdirSync(join(root,'/var/www/vhosts/b'));symlinkSync(join(root,'/data/other'),join(root,'/var/www/vhosts/b/logs'));
    const result=await collectHostLogs('s2',async(_host,command)=>{
      // Same command, moved under a temporary root and without its root-user check.
      const local=command.replace('[ "$(id -u)" = 0 ] || exit 3','').replaceAll(' /var/',` ${root}/var/`).replaceAll(' /root/',` ${root}/root/`).replaceAll(' /home/',` ${root}/home/`);
      const run=spawnSync('bash',['-c',local],{encoding:'utf8'});
      return {stdout:run.stdout,stderr:run.stderr,code:run.status};
    },()=>1);
    assert.equal(result.status,'OBSERVED');
    assert.ok(result.status==='OBSERVED');
    assert.deepEqual(Object.fromEntries(result.families.map(x=>[x.family,x.files])),{MYSQL_BINLOG:1,SYSTEM:2,WEBSITES:1});
    assert.deepEqual(result.notFound,['SYSTEM_JOURNAL','PLESK','PM2']);
  }finally{rmSync(root,{recursive:true,force:true});}
});
