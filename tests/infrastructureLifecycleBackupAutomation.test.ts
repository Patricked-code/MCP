import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync,mkdtempSync,rmSync,utimesSync,writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { collectBackupAutomation,parseBackupTimerOutput } from '../src/infrastructureLifecycle/backupAutomation.js';
import { assertReadOnlyCommand } from '../src/ssh/safety.js';
const unit=(name:string)=>'Id='+name+'\nLoadState=loaded\nActiveState=active\nUnitFileState=enabled\nLastTriggerUSec=Fri 2026-11-27 05:44:00 UTC\nNextElapseUSecRealtime=Sat 2026-11-28 05:44:00 UTC';
const output=unit('freebox-s2-offsite.timer')+'\n\n'+unit('freebox-s2-volumes.timer')+'\n';
test('observes two existing producer timers without claiming backup success or changing schedules',async()=>{
  const result=await collectBackupAutomation(async(host,command,timeout,max)=>{
    assert.equal(host,'s2');if(!command.includes('.verified'))assert.match(command,/^LC_ALL=C systemctl show /);assert.equal(timeout,15000);assert.equal(max,12000);
    return {stdout:output,stderr:'',code:0};
  },()=>1);
  assert.equal(result.status,'OBSERVED');if(result.status==='OBSERVED'){
    assert.equal(result.timers.length,2);assert.ok(result.timers.every(x=>!x.automaticBackupCertified));assert.equal(result.automationModified,false);
  }
});
test('timer projection refuses incomplete, duplicate, foreign or truncated records',()=>{
  for(const x of [unit('freebox-s2-offsite.timer'),unit('freebox-s2-offsite.timer')+'\n\n'+unit('freebox-s2-offsite.timer'),output.replace('freebox-s2-volumes.timer','unknown.timer'),output+'sortie plafonnée'])
    assert.equal(parseBackupTimerOutput(x,1).status,'UNVERIFIED');
});
const run=(name:string)=>'Id='+name+'\nLoadState=loaded\nActiveState=inactive\nResult=success\nExecMainStatus=0\nExecMainExitTimestamp=Fri 2026-11-27 05:59:00 UTC\n';
async function lastRuns(services:string|Error,code=0){
  const result=await collectBackupAutomation(async(_host,command)=>{
    if(command.includes('.timer'))return {stdout:output,stderr:'',code:0};
    if(command.includes('.verified'))return {stdout:'',stderr:'',code:1};
    assert.match(command,/^LC_ALL=C systemctl show /);
    if(services instanceof Error)throw services;
    return {stdout:services,stderr:'',code};
  },()=>1);
  assert.equal(result.status,'OBSERVED','the timers stay observed whatever the runs say');
  return result.status==='OBSERVED'?result.timers.map(x=>x.lastRun):[];
}
const services=(change:(value:string)=>string)=>change(run('freebox-s2-offsite.service'))+'\n'+run('freebox-s2-volumes.service');
test('each timer reports how its last run ended, without calling it a verified backup',async()=>{
  const ended={outcome:'EXITED_WITHOUT_ERROR',exitStatus:0,finishedAt:'Fri 2026-11-27 05:59:00 UTC'};
  assert.deepEqual(await lastRuns(services(x=>x)),[ended,ended]);
  const outcome=async(change:(value:string)=>string)=>(await lastRuns(services(change)))[0];
  assert.deepEqual(await outcome(x=>x.replace('inactive','failed').replace('Result=success','Result=exit-code').replace('Status=0','Status=75')),
    {outcome:'FAILED',exitStatus:75,finishedAt:'Fri 2026-11-27 05:59:00 UTC'});
  assert.equal((await outcome(x=>x.replace('inactive','failed').replace('Result=success','Result=resources').replace(/Timestamp=.*/,'Timestamp=')))?.outcome,'FAILED');
  assert.deepEqual(await outcome(x=>x.replace('inactive','activating').replace(/Timestamp=.*/,'Timestamp=')),{outcome:'RUNNING',exitStatus:null,finishedAt:null});
  assert.deepEqual(await outcome(x=>x.replace(/Timestamp=.*/,'Timestamp=')),{outcome:'NOT_RUN_SINCE_BOOT',exitStatus:null,finishedAt:null});
  assert.equal(await outcome(x=>x.replace('LoadState=loaded','LoadState=not-found')),null,'an absent service proves nothing');
});
test('an unreadable run is unknown, never a success, and hides nothing of the timers',async()=>{
  const good=services(x=>x);
  for(const value of ['',run('freebox-s2-offsite.service'),good.replace('freebox-s2-volumes.service','other.service'),good+'sortie plafonnée',
    good.replace('ExecMainStatus=0','ExecMainStatus=zero'),good.replace('Result=success\n',''),good.replace('Result=success','Result=Odd value'),
    good.replace('Fri 2026-11-27 05:59:00 UTC','$(x)'),good.replace('ExecMainStatus=0','Environment=SECRET')])
    assert.deepEqual(await lastRuns(value),[null,null],JSON.stringify(value));
  assert.deepEqual(await lastRuns(good,1),[null,null]);
  assert.deepEqual(await lastRuns(Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_81')),[null,null]);
});
test('the probes are fixed commands accepted by the shared read-only policy',async()=>{
  const seen:string[]=[];
  await collectBackupAutomation(async(_host,command)=>{seen.push(command);return {stdout:output,stderr:'',code:0};},()=>1);
  assert.equal(seen.length,3);seen.forEach(assertReadOnlyCommand);
});

const NOW=Date.parse('2026-11-27T12:00:00Z');
async function receipts(value:string|Error,stderr='',code=0){
  const result=await collectBackupAutomation(async(_host,command)=>{
    if(command.includes('.timer'))return {stdout:output,stderr:'',code:0};
    if(!command.includes('.verified'))return {stdout:services(x=>x),stderr:'',code:0};
    if(value instanceof Error)throw value;
    return {stdout:value,stderr,code};
  },()=>NOW);
  assert.ok(result.status==='OBSERVED');
  assert.ok(result.timers.every(x=>x.lastRun?.outcome==='EXITED_WITHOUT_ERROR'),'the runs stay observed whatever the receipts say');
  return result.timers.map(x=>x.copyReceipts);
}
const receipt=(unit:string,...fields:(string|number)[])=>['R',unit+'.service',...fields].join('\t')+'\n';
const offsite=receipt('freebox-s2-offsite',40,38,1795758900,'1795672500,1795758900'),volumes=receipt('freebox-s2-volumes',9,3,1795680000,'-');
test('each timer reports the receipts its script left, as a claim of that script and not a proof',async()=>{
  const claim={restoreVerified:false,writtenBy:'BACKUP_SCRIPT'};
  assert.deepEqual(await receipts(offsite+volumes+'END\n'),[
    {count:40,distinctDays:38,latestAt:'2026-11-27T05:55:00.000Z',familyLatestAt:['2026-11-27T05:55:00.000Z','2026-11-26T05:55:00.000Z'],...claim},
    {count:9,distinctDays:3,latestAt:'2026-11-26T08:00:00.000Z',familyLatestAt:null,...claim}]);
  assert.deepEqual((await receipts(offsite+receipt('freebox-s2-volumes',0,0,0,'-')+'END\n'))[1],null,'no receipt found proves nothing');
  assert.deepEqual((await receipts(receipt('freebox-s2-offsite',1,1,0,'0')+volumes+'END\n'))[0]?.familyLatestAt,['1970-01-01T00:00:00.000Z'],'an odd date hides neither timer');
});
test('unreadable, cut or inconsistent receipts are unknown, never zero',async()=>{
  const main=(...fields:(string|number)[])=>receipt('freebox-s2-offsite',...fields)+volumes+'END\n',last=1795758900;
  for(const value of ['',offsite+volumes,offsite+'END\n',offsite+offsite+'END\n',offsite+receipt('other',1,1,1,'1')+'END\n',offsite+volumes+'END\nsortie plafonnée',
    main(1,2,last,last),main(3,1,1795999999,1795999999),main('/var/lib/x',1,1,1),main(2,1,last),main(2,1,last,'alpha'),
    main(2,1,last,`${last},${last},${last}`),main(2,1,1795672500,last),main(2,1,last,1795672500),main(0,0,0,'0')])
    assert.deepEqual(await receipts(value),[null,null],JSON.stringify(value));
  assert.deepEqual(await receipts(offsite+volumes+'END\n','permission denied'),[null,null]);
  assert.deepEqual(await receipts(Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_84')),[null,null]);
});
test('the real command gives one date per family, and no family when a name is ambiguous',async()=>{
  const root=mkdtempSync(join(tmpdir(),'ailm-receipts-')),script=join(root,'backup.sh'),bin=join(root,'bin');
  try{
    const last=1795758900,sha=(n:number)=>n.toString(16).padStart(64,'a'),iso=(age:number)=>new Date((last-age*86_400)*1000).toISOString();
    const dir=join(root,'freebox-s2-offsite');
    mkdirSync(bin);mkdirSync(join(root,'freebox-s2-volumes'));
    writeFileSync(script,`#!/bin/bash\n# ${dir} ${root}/freebox-s2-volumes\n`);
    writeFileSync(join(bin,'systemctl'),`#!/bin/sh\necho 'ExecStart={ path=${script} ; argv[]=${script} ; ignore_errors=no }'\n`,{mode:0o755});
    let command='';
    await collectBackupAutomation(async(_host,value)=>{if(value.includes('.verified'))command=value;return {stdout:value.includes('.timer')?output:'',stderr:'',code:0};},()=>1);
    const local=command.replaceAll('/var/lib/',root+'/');
    /** Each file is [name, age in days]. */
    const observe=async(files:[string,number][])=>{
      rmSync(dir,{recursive:true,force:true});mkdirSync(dir);
      for(const [name,age] of files){const file=join(dir,name);writeFileSync(file,'x');utimesSync(file,last-age*86_400,last-age*86_400);}
      const run=spawnSync('bash',['-c',local],{encoding:'utf8',env:{...process.env,PATH:`${bin}:${process.env.PATH}`}});
      assert.equal(run.stderr,'');assert.ok(!/alpha|beta/.test(run.stdout),'no receipt name leaves the server');
      const [main,other]=await receipts(run.stdout);assert.equal(other,null);
      return [main?.count,main?.distinctDays,main?.familyLatestAt];
    };
    const ages=[0,1,2],daily=(name:(i:number)=>string,from=0)=>ages.map(i=>[name(i)+'.verified',i+from] as [string,number]);
    const day=(i:number)=>new Date((last-i*86_400)*1000).toISOString().slice(0,10),compact=(i:number)=>day(i).replaceAll('-','');
    const two=[6,5,[iso(0),iso(2)]];
    for(const name of [(k:string,i:number)=>`${k}-${sha(i)}`,(k:string,i:number)=>`${sha(i)}-${k}`,(k:string,i:number)=>`${k}-${day(i)}`,(k:string,i:number)=>`${day(i)}_${k}`,
      (k:string,i:number)=>`${k}.${compact(i)}`,(k:string,i:number)=>`${k}-${compact(i)}T055500Z-${sha(i).slice(-12)}`,(k:string,i:number)=>`${k}-${sha(i).toUpperCase()}`])
      assert.deepEqual(await observe([...daily(i=>name('alpha',i)),...daily(i=>name('beta-db',i+2),2)]),two,name('alpha',0));
    const volume=(k:string,i:number)=>`${k.repeat(64)}-${sha(i)}`;
    assert.deepEqual(await observe([...daily(i=>volume('b',i)),...daily(i=>volume('c',i+2),2)]),two,'volumes named by an identifier stay apart');
    assert.deepEqual(await observe([...daily(i=>`alpha-${sha(i)}`),['last-success',0],[`old-${sha(9)}.verified`,90],[`beta-${sha(9)}.verified`,4]]),
      [5,5,[iso(0),iso(4),iso(90)]],'a retired family does not hide another one that stops');
    for(const odd of [sha(7)+'.verified',compact(0)+'.verified','alpha-abcdef1.verified','alpha-2026-11.verified','strange name.verified','a\nb.verified'])
      assert.deepEqual(await observe([...daily(i=>`alpha-${sha(i)}`),[odd,0]]),[4,3,null],JSON.stringify(odd));
  }finally{rmSync(root,{recursive:true,force:true});}
});
