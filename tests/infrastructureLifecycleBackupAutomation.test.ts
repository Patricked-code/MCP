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
const offsite=receipt('freebox-s2-offsite',40,38,1795758900,2,1795672500),volumes=receipt('freebox-s2-volumes',9,3,1795680000,3,1795680000);
test('each timer reports the receipts its script left, as a claim of that script and not a proof',async()=>{
  const claim={restoreVerified:false,writtenBy:'BACKUP_SCRIPT'};
  assert.deepEqual(await receipts(offsite+volumes+'END\n'),[
    {count:40,distinctDays:38,latestAt:'2026-11-27T05:55:00.000Z',families:{count:2,leastRecentAt:'2026-11-26T05:55:00.000Z'},...claim},{count:9,distinctDays:3,latestAt:'2026-11-26T08:00:00.000Z',families:{count:3,leastRecentAt:'2026-11-26T08:00:00.000Z'},...claim}]);
  assert.deepEqual((await receipts(offsite+receipt('freebox-s2-volumes',0,0,0,0,0)+'END\n'))[1],null,'no receipt found proves nothing');
});
test('unreadable, cut or inconsistent receipts are unknown, never zero',async()=>{
  for(const value of ['',offsite+volumes,offsite+'END\n',offsite+offsite+'END\n',offsite+receipt('other',1,1,1,1,1)+'END\n',
    receipt('freebox-s2-offsite',1,2,1795758900,1,1795758900)+volumes+'END\n',receipt('freebox-s2-offsite',3,1,1795999999,1,1795999999)+volumes+'END\n',
    receipt('freebox-s2-offsite','/var/lib/x',1,1,1,1)+volumes+'END\n',offsite+volumes+'END\nsortie plafonnée',
    receipt('freebox-s2-offsite',2,1,1795758900,3,1795758900)+volumes+'END\n',receipt('freebox-s2-offsite',2,1,1795672500,1,1795758900)+volumes+'END\n',
    receipt('freebox-s2-offsite',2,1,1795758900,0,9)+volumes+'END\n',receipt('freebox-s2-offsite',0,0,0,1,0)+volumes+'END\n',receipt('freebox-s2-offsite',2,1,1795758900)+volumes+'END\n'])
    assert.deepEqual(await receipts(value),[null,null],JSON.stringify(value));
  assert.deepEqual(await receipts(offsite+volumes+'END\n','permission denied'),[null,null]);
  assert.deepEqual(await receipts(Error('AILM_FIXTURE_CONFIDENTIAL_ERROR_84')),[null,null]);
});
test('the real command shows a family that stopped while the others go on',async()=>{
  const root=mkdtempSync(join(tmpdir(),'ailm-receipts-')),script=join(root,'backup.sh'),bin=join(root,'bin');
  try{
    const sha=(n:number)=>n.toString(16).padStart(64,'a'),day=86_400,last=1795758900;
    const write=(unit:string,name:string,at:number)=>{const file=join(root,unit,name);writeFileSync(file,'x');utimesSync(file,at,at);};
    for(const unit of ['freebox-s2-offsite','freebox-s2-volumes'])mkdirSync(join(root,unit),{recursive:true});
    mkdirSync(bin);
    writeFileSync(script,`#!/bin/bash\n# ${root}/freebox-s2-offsite ${root}/freebox-s2-volumes\n`);
    writeFileSync(join(bin,'systemctl'),`#!/bin/sh\necho 'ExecStart={ path=${script} ; argv[]=${script} ; ignore_errors=no }'\n`,{mode:0o755});
    for(let i=0;i<5;i++){
      write('freebox-s2-offsite',`alpha-${sha(i)}.verified`,last-i*day);
      if(i>=3)write('freebox-s2-offsite',`beta-db-${sha(i)}.verified`,last-i*day);
      write('freebox-s2-volumes',`2026112${7-i}.verified`,last-i*day);
      write('freebox-s2-volumes',`files-2026-11-2${7-i}.verified`,last-i*day);
    }
    write('freebox-s2-offsite','last-success',last);
    let command='';
    await collectBackupAutomation(async(_host,value)=>{if(value.includes('.verified'))command=value;return {stdout:value.includes('.timer')?output:'',stderr:'',code:0};},()=>1);
    const local=command.replaceAll('/var/lib/',root+'/');
    const run=()=>spawnSync('bash',['-c',local],{encoding:'utf8',env:{...process.env,PATH:`${bin}:${process.env.PATH}`}});
    const first=run();
    assert.equal(first.stderr,'');
    const [main,volume]=await receipts(first.stdout);
    assert.deepEqual([main?.count,main?.distinctDays,main?.latestAt,main?.families],[7,5,'2026-11-27T05:55:00.000Z',{count:2,leastRecentAt:'2026-11-24T05:55:00.000Z'}]);
    assert.deepEqual(volume?.families,{count:2,leastRecentAt:'2026-11-27T05:55:00.000Z'},'a date, with or without hyphens, is not part of the family');
    assert.ok(!/alpha|beta/.test(first.stdout),'no receipt name leaves the server');
    write('freebox-s2-offsite','strange name.verified',last);
    const [odd,same]=await receipts(run().stdout);
    assert.deepEqual([odd?.count,odd?.families],[8,null],'with an unexpected name the families are unknown, the count stays');
    assert.deepEqual(same,volume);
  }finally{rmSync(root,{recursive:true,force:true});}
});
