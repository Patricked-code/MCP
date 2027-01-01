import type { Host, ReadOnlyTransport } from './capacityProbe.js';

const LEVELS=['SERVER','RESELLER','CLIENT','DOMAIN','OTHER'] as const;
const DESTINATIONS=['LOCAL','FTP','EXTENSION','OTHER'] as const;
export type BackupScheduleGroup={level:typeof LEVELS[number];destination:typeof DESTINATIONS[number];active:boolean;
  periodSeconds:number;fullBackupPeriodSeconds:number|null;
  /** Plesk's "maximum number of full backups to store", for each scheduled task of the group; null when Plesk sets no limit. */
  maxFullBackups:number|null;tasks:number;lastRunAt:string|null};
export type BackupScheduleObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;scheduledTasks:number;activeTasks:number;groups:BackupScheduleGroup[];
      successVerified:false;scheduleModified:false;writesPerformed:false};
const TIMEOUT_MS=15_000, MAX_BYTES=16_384;
const label=(column:string,known:readonly string[])=>
  `CASE ${column} ${known.map(x=>`WHEN '${x==='EXTENSION'?'ext':x.toLowerCase()}' THEN '${x}'`).join(' ')} ELSE 'OTHER' END`;
/** Plesk's own schedule table, grouped. An unexpected value is printed as OTHER, so no site,
 * address, file prefix or storage name leaves the host. END carries the independent row count. */
const COMMAND=`plesk db -Ne "SELECT ${label('obj_type',LEVELS.slice(0,-1))}, ${label('repository',DESTINATIONS.slice(0,-1))}, IF(active = 'true', 1, 0), period, COALESCE(full_backup_period, 0), rotation, COUNT(*), COALESCE(MAX(UNIX_TIMESTAMP(last)), 0) FROM BackupsScheduled GROUP BY 1, 2, 3, 4, 5, 6 ORDER BY 1, 2, 3, 4, 5, 6; SELECT 'END', COUNT(*) FROM BackupsScheduled"`;
const unknown=(reason:string):BackupScheduleObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});

/** What Plesk is configured to do. It proves neither that a backup succeeded nor that it restores. */
export function parseBackupSchedule(stdout:string,observedAtMs:number):BackupScheduleObservation{
  const invalid=unknown('BACKUP_SCHEDULE_UNVERIFIED');
  if(typeof stdout!=='string'||Buffer.byteLength(stdout,'utf8')>MAX_BYTES||
     !Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=stdout.split('\n');
  if(rows.pop()!=='')return invalid;
  const end=/^END\t(\d{1,9})$/.exec(rows.pop()??'');
  if(!end)return invalid;
  const groups:BackupScheduleGroup[]=[],keys=new Set<string>();
  for(const row of rows){
    const [levelName,destinationName,...values]=row.split('\t');
    const level=LEVELS.find(x=>x===levelName),destination=DESTINATIONS.find(x=>x===destinationName);
    if(!level||!destination||values.length!==6||!values.every(x=>/^\d{1,10}$/.test(x)))return invalid;
    const [active,period,fullPeriod,rotation,tasks,last]=values.map(Number) as [number,number,number,number,number,number];
    const key=row.split('\t').slice(0,6).join('\t');
    if(active>1||tasks<1||keys.has(key))return invalid;
    keys.add(key);
    groups.push({level,destination,active:active===1,periodSeconds:period,fullBackupPeriodSeconds:fullPeriod||null,
      maxFullBackups:rotation||null,tasks,lastRunAt:last?new Date(last*1000).toISOString():null});
  }
  const count=(items:BackupScheduleGroup[])=>items.reduce((sum,x)=>sum+x.tasks,0);
  if(count(groups)!==Number(end[1]))return invalid;
  return {status:'OBSERVED',observedAtMs,scheduledTasks:count(groups),activeTasks:count(groups.filter(x=>x.active)),groups,
    successVerified:false,scheduleModified:false,writesPerformed:false};
}
export async function collectBackupSchedule(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<BackupScheduleObservation>{
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  try{
    const started=now();
    const result=await read(host,COMMAND,TIMEOUT_MS,MAX_BYTES);
    const ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)
      return unknown('BACKUP_SCHEDULE_UNAVAILABLE');
    return parseBackupSchedule(result.stdout,started);
  }catch{return unknown('BACKUP_SCHEDULE_UNAVAILABLE');}
}
export async function observeBackupSchedule(host:Host):Promise<BackupScheduleObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectBackupSchedule(host,runReadOnlyCommand);}
  catch{return unknown('BACKUP_SCHEDULE_UNAVAILABLE');}
}
