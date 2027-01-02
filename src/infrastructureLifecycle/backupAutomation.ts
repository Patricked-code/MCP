import type { ReadOnlyTransport } from './capacityProbe.js';
import { SERVICE_SCRIPTS } from './backupCoverage.js';
const UNITS=['freebox-s2-offsite.timer','freebox-s2-volumes.timer'] as const;
type Unit=typeof UNITS[number];
/** How the service behind a timer last ended, as systemd reports it since the last boot.
 * EXITED_WITHOUT_ERROR is not a verified backup: a run may also end cleanly after postponing its work. */
export type BackupRun={outcome:'EXITED_WITHOUT_ERROR'|'FAILED'|'RUNNING'|'NOT_RUN_SINCE_BOOT';exitStatus:number|null;finishedAt:string|null};
/** Receipts that the backup script leaves on the server after its own checks. They are its claim:
 * nothing here reads the copy again or restores it.
 * `familyLatestAt` gives the latest receipt of each kind of data, without naming it, most recent first. A date that
 * lags behind may mean that this copy stopped, that it was retired, or that it had nothing new to copy.
 * null when the receipt names do not separate the kinds of data. */
export type CopyReceipts={count:number;distinctDays:number;latestAt:string;familyLatestAt:string[]|null;writtenBy:'BACKUP_SCRIPT';restoreVerified:false};
type TimerObservation={unit:Unit;loadState:string;activeState:string;unitFileState:string;
  lastTrigger:string|null;nextTrigger:string|null;
  /** null when it could not be read: unknown, never a success. */
  lastRun:BackupRun|null;
  /** null when none was found or readable: unknown, never zero. */
  copyReceipts:CopyReceipts|null;automaticBackupCertified:false};
export type BackupAutomationObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;timers:TimerObservation[];writesPerformed:false;automationModified:false};
const fail=(reason:string):BackupAutomationObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
const TIMER_KEYS=['Id','LoadState','ActiveState','UnitFileState','LastTriggerUSec','NextElapseUSecRealtime'];
const RUN_KEYS=['Id','LoadState','ActiveState','Result','ExecMainStatus','ExecMainExitTimestamp'];
const show=(keys:string[],units:string[])=>`LC_ALL=C systemctl show --no-pager --property=${keys.join(',')} ${units.join(' ')}`;
const states=/^[a-z][a-z-]{0,39}$/;
function timestamp(value:string|undefined):string|null {
  return value&&value!=='n/a'&&value.length<=80&&/^[A-Za-z0-9 :+.-]+$/.test(value)?value:null;
}
/** One `Key=value` block per unit; an unknown or repeated key refuses the whole output. */
function parseBlocks(stdout:string,keys:string[]):Map<string,string>[]|null {
  if(typeof stdout!=='string'||stdout.length>12000||stdout.includes('sortie plafonnée')||stdout.includes('\0'))return null;
  const blocks=stdout.trim().split(/\r?\n\s*\r?\n/),maps:Map<string,string>[]=[];
  if(blocks.length!==UNITS.length)return null;
  for(const block of blocks){
    const map=new Map<string,string>();
    for(const line of block.split(/\r?\n/)){
      const i=line.indexOf('='),key=line.slice(0,i);
      if(i<1||!keys.includes(key)||map.has(key))return null;
      map.set(key,line.slice(i+1));
    }
    maps.push(map);
  }
  return maps;
}
/** Last run of each service, by timer. null when the output cannot be trusted as a whole. */
function parseBackupRuns(stdout:string):Map<string,BackupRun|null>|null {
  const blocks=parseBlocks(stdout,RUN_KEYS),runs=new Map<string,BackupRun|null>();
  if(!blocks)return null;
  for(const map of blocks){
    const timer=(map.get('Id')??'').replace(/\.service$/,'.timer');
    const load=map.get('LoadState')??'',active=map.get('ActiveState')??'',result=map.get('Result')??'',status=map.get('ExecMainStatus')??'';
    const ended=map.get('ExecMainExitTimestamp'),finishedAt=timestamp(ended);
    if(!map.get('Id')?.endsWith('.service')||!(UNITS as readonly string[]).includes(timer)||runs.has(timer)||
      ![load,active,result].every(x=>states.test(x))||!/^\d{1,3}$/.test(status)||ended===undefined||(finishedAt===null&&ended!==''&&ended!=='n/a'))return null;
    const exitStatus=finishedAt===null?null:Number(status);
    const outcome=result!=='success'?'FAILED':finishedAt!==null?'EXITED_WITHOUT_ERROR':active==='inactive'?'NOT_RUN_SINCE_BOOT':'RUNNING';
    runs.set(timer,load==='loaded'?{outcome,exitStatus,finishedAt}:null);
  }
  return runs;
}
/** Observes the existing producer timers only; enabled/active is not proof of
 * a successful backup and missing timer output never becomes a new schedule. */
export function parseBackupTimerOutput(stdout:string,observedAtMs:number):BackupAutomationObservation {
  const blocks=parseBlocks(stdout,TIMER_KEYS),timers:TimerObservation[]=[];
  if(!blocks||!Number.isSafeInteger(observedAtMs)||observedAtMs<0)return fail('TIMER_OUTPUT_UNVERIFIED');
  for(const map of blocks){
    const unit=map.get('Id') as Unit,load=map.get('LoadState')??'',active=map.get('ActiveState')??'',file=map.get('UnitFileState')??'';
    if(!UNITS.includes(unit)||timers.some(x=>x.unit===unit)||!states.test(load)||!states.test(active)||!states.test(file))
      return fail('TIMER_OUTPUT_UNVERIFIED');
    timers.push({unit,loadState:load,activeState:active,unitFileState:file,lastTrigger:timestamp(map.get('LastTriggerUSec')),
      nextTrigger:timestamp(map.get('NextElapseUSecRealtime')),lastRun:null,copyReceipts:null,automaticBackupCertified:false});
  }
  return {status:'OBSERVED',observedAtMs,timers,writesPerformed:false,automationModified:false};
}
/** Never throws: an unreadable run must not hide the timers already observed. */
async function readRuns(read:ReadOnlyTransport){
  try{
    const result=await read('s2',show(RUN_KEYS,UNITS.map(x=>x.replace(/\.timer$/,'.service'))),15_000,12_000);
    return result.code===0&&result.stderr.trim()===''?parseBackupRuns(result.stdout):null;
  }catch{return null;}
}
/** Receipts are counted only in the folder that bears the service's name, and only if its script names it:
 * another folder may hold the receipts of another backup. Only counts and dates leave the server: no path,
 * no file name, no content. A family is what remains of a name without its dates and its last digest; the
 * families are unknown (-) as soon as one name has neither, has nothing else, or holds unexpected characters.
 * R: unit, receipts, distinct days, latest, latest of each family (epoch seconds). */
const RECEIPTS=`set -f; export LC_ALL=C TZ=UTC
for unit in ${UNITS.map(x=>x.replace(/\.timer$/,'.service')).join(' ')}; do ${SERVICE_SCRIPTS}
d="/var/lib/\${unit%.service}"
{ if [ "$n" -gt 0 ] && grep -qE "$d([^A-Za-z0-9_.-]|$)" $files && [ -d "$d" ] && [ ! -L "$d" ]; then find "$d" -maxdepth 1 -type f -name '*.verified' '(' -name '*[!A-Za-z0-9_.-]*' -printf '%TY-%Tm-%Td %Ts ?\\n' -o -printf '%TY-%Tm-%Td %Ts %f\\n' ')'; fi; } | awk -v unit="$unit" '
function family(name, w,c,i,cut,key){sub(/[.]verified$/,"",name);c=split(name,w,/[._-]+/);cut=0
for(i=c;i>0;i--)if(length(w[i])>11&&w[i]~/^[0-9A-Fa-f]+$/){w[i]="";cut=1;break}
for(i=1;i<=c;i++)if(w[i]~/^20[0-9][0-9][01][0-9][0-3][0-9](T[0-9]+Z?)?$/){w[i]="";cut=1}else if(i+1<c&&w[i]~/^20[0-9][0-9]$/&&w[i+1]~/^[01][0-9]$/&&w[i+2]~/^[0-3][0-9](T[0-9]+Z?)?$/){w[i]=w[i+1]=w[i+2]="";cut=1}
key="";for(i=1;i<=c;i++)if(w[i]!="")key=key "-" w[i];return cut?key:""}
{n++;t=int($2);if(!seen[$1]++)d++;if(t>m)m=t;k=$3=="?"?"":family($3);if(k=="")bad=1;else if(!(k in last)){last[k]=t;c++}else if(t>last[k])last[k]=t}
END{if(!bad&&c<=20)for(k in last)list=list (list==""?"":",") last[k];printf "R\\t%s\\t%d\\t%d\\t%d\\t%s\\n",unit,n,d,m,list==""?"-":list}'
done; printf 'END\\n'`;
function parseReceipts(stdout:string,observedAtMs:number):Map<string,CopyReceipts|null>|null{
  const rows=typeof stdout==='string'?stdout.split('\n'):[],receipts=new Map<string,CopyReceipts|null>();
  if(rows.pop()!==''||rows.pop()!=='END'||rows.length!==UNITS.length)return null;
  for(const row of rows){
    const match=/^R\t([a-z0-9-]+)\.service\t(\d{1,7})\t(\d{1,7})\t(\d{1,10})\t(-|\d{1,10}(?:,\d{1,10}){0,19})$/.exec(row),timer=`${match?.[1]}.timer`;
    if(!match||!(UNITS as readonly string[]).includes(timer)||receipts.has(timer))return null;
    const count=Number(match[2]),distinctDays=Number(match[3]),latest=Number(match[4])*1000;
    const families=match[5]==='-'?null:match[5]!.split(',').map(x=>Number(x)*1000).sort((a,b)=>b-a);
    if(distinctDays>count||(count>0)!==(distinctDays>0)||latest>observedAtMs+300_000||(families&&(families.length>count||families[0]!==latest)))return null;
    receipts.set(timer,count?{count,distinctDays,latestAt:new Date(latest).toISOString(),
      familyLatestAt:families?.map(x=>new Date(x).toISOString())??null,writtenBy:'BACKUP_SCRIPT',restoreVerified:false}:null);
  }
  return receipts;
}
/** Never throws, for the same reason as readRuns. */
async function readReceipts(read:ReadOnlyTransport,observedAtMs:number){
  try{
    const result=await read('s2',RECEIPTS,15_000,12_000);
    return result.code===0&&result.stderr.trim()===''?parseReceipts(result.stdout,observedAtMs):null;
  }catch{return null;}
}
export async function collectBackupAutomation(read:ReadOnlyTransport,now:()=>number=Date.now):Promise<BackupAutomationObservation>{
  try{
    const started=now();
    const result=await read('s2',show(TIMER_KEYS,[...UNITS]),15_000,12_000);
    const ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>15_000)
      return fail('TIMER_PROBE_UNAVAILABLE');
    const observed=parseBackupTimerOutput(result.stdout,started);
    if(observed.status!=='OBSERVED')return observed;
    const runs=await readRuns(read),receipts=await readReceipts(read,now());
    return {...observed,timers:observed.timers.map(x=>({...x,lastRun:runs?.get(x.unit)??null,copyReceipts:receipts?.get(x.unit)??null}))};
  }catch{return fail('TIMER_PROBE_UNAVAILABLE');}
}
export async function observeBackupAutomation():Promise<BackupAutomationObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectBackupAutomation(runReadOnlyCommand);}
  catch{return fail('TIMER_PROBE_UNAVAILABLE');}
}
