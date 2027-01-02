import type { Host, ReadOnlyTransport } from './capacityProbe.js';
import type { DataStoreObservation } from './dataStores.js';
import type { BackupScheduleObservation } from './backupSchedule.js';

/** The existing backup services of each host, the same ones backupAutomation observes. */
const SERVICES:Record<Host,readonly string[]>={s1:[],s2:['freebox-s2-offsite.service','freebox-s2-volumes.service']};
export type CoverageLink={unit:string;
  /** VOLUME: the script names the volume. DATABASE_CONTAINER: it names the database container that mounts it. */
  by:'VOLUME'|'DATABASE_CONTAINER'};
export type VolumeCoverage={name:string;mechanism:'NAMED_IN_BACKUP_SCRIPT'|'UNKNOWN';links:CoverageLink[]};
export type BackupCoverageObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;
      /** `read` is false when the script behind the service could not be read: its stores stay UNKNOWN. */
      scripts:{unit:string;read:boolean}[];volumes:VolumeCoverage[];
      /** null when Plesk could not be read. A schedule may exclude databases, so this is a candidate too. */
      pleskDatabases:{engine:string;databases:number;mechanism:'PLESK_SERVER_SCHEDULE'|'UNKNOWN'}[]|null;
      copyVerified:false;restoreVerified:false;writesPerformed:false};
const TIMEOUT_MS=15_000, MAX_BYTES=200_000;
/** Shell: lists in $files the scripts behind the service $unit, and counts them in $n. Needs `set -f`. */
export const SERVICE_SCRIPTS=`files=''; n=0
for f in $(systemctl show --no-pager --property=ExecStart "$unit" | sed -n 's/.*argv\\[\\]=\\([^;]*\\) ;.*/\\1/p'); do case "$f" in /*) ;; *) continue ;; esac
if [ -f "$f" ] && [ -r "$f" ] && head -c 2 "$f" | grep -q '^#!'; then files="$files $f"; n=$((n+1)); fi; done`;
/** Each script path comes from systemd on the host. Only the names of existing volumes leave it: no path,
 * no script line, no container name. Comments are dropped and a name must match a whole word.
 * S: scripts read for a service; V: volume named; D: volume mounted by a named container. */
const command=(units:readonly string[])=>`set -f; export LC_ALL=C; vols=$(docker volume ls -q) && names=$(docker ps --all --format '{{.Names}}') || exit 3
for unit in ${units.join(' ')}; do ${SERVICE_SCRIPTS}
printf 'S\\t%s\\t%s\\n' "$unit" "$n"; [ "$n" -gt 0 ] || continue
found=$({ printf 'V %s\\n' $vols; printf 'C %s\\n' $names; } | awk 'NR==FNR{if($2!="")kind[$2]=kind[$2] $1;next} {sub(/(^|[ \\t])#.*/,"");gsub(/[^A-Za-z0-9_.-]+/," ");n=split($0,w," ");for(i=1;i<=n;i++)if((w[i] in kind)&&!seen[w[i]]++)print kind[w[i]],w[i]}' - $files) || exit 4
printf '%s\\n' "$found" | while read -r kind name; do case "$kind" in *V*) printf 'V\\t%s\\t%s\\n' "$unit" "$name" ;; esac
case "$kind" in *C*) docker container inspect --format '{{range .Mounts}}{{if eq .Type "volume"}}{{println .Name}}{{end}}{{end}}' "$name" ;; esac | sed -n "s/^..*$/D\\t$unit\\t&/p"; done | sort -u
done; printf 'END\\n'`;
const unknown=(reason:string):BackupCoverageObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
/** Links each store to the mechanism that refers to it. A name in a script may also be an exclusion:
 * NAMED_IN_BACKUP_SCRIPT is a lead to verify, never a proof that a copy exists or restores. */
export function parseBackupCoverage(host:Host,output:string,stores:DataStoreObservation|null,schedule:BackupScheduleObservation|null,observedAtMs:number):BackupCoverageObservation{
  if(stores?.status!=='OBSERVED')return unknown('DATA_STORES_REQUIRED');
  const invalid=unknown('BACKUP_COVERAGE_UNVERIFIED');
  if(typeof output!=='string'||Buffer.byteLength(output,'utf8')>MAX_BYTES||!Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=output.split('\n');
  if(rows.pop()!==''||rows.pop()!=='END'||new Set(rows).size!==rows.length)return invalid;
  const scripts=new Map<string,boolean>(),links=new Map<string,CoverageLink[]>(stores.volumes.map(x=>[x.name,[]]));
  const databases=new Set(stores.volumes.filter(x=>x.mountedBy==='DATABASE_ENGINE').map(x=>x.name));
  for(const row of rows){
    const [kind,unit,value,...rest]=row.split('\t');
    if(!unit||!value||rest.length||!SERVICES[host].includes(unit))return invalid;
    if(kind==='S'){
      if(scripts.has(unit)||!/^\d{1,2}$/.test(value))return invalid;
      scripts.set(unit,Number(value)>0);
      continue;
    }
    const found=links.get(value);
    if((kind!=='V'&&kind!=='D')||!found||!scripts.get(unit))return invalid;
    if(kind==='V')found.push({unit,by:'VOLUME'});
    else if(databases.has(value))found.push({unit,by:'DATABASE_CONTAINER'});
  }
  if(scripts.size!==SERVICES[host].length)return invalid;
  const scheduled=schedule?.status==='OBSERVED'&&schedule.groups.some(x=>x.active&&x.level==='SERVER');
  return {status:'OBSERVED',observedAtMs,scripts:[...scripts].map(([unit,read])=>({unit,read})),
    volumes:[...links].map(([name,x])=>({name,mechanism:x.length?'NAMED_IN_BACKUP_SCRIPT' as const:'UNKNOWN' as const,links:x})),
    pleskDatabases:stores.pleskDatabases?.map(x=>({engine:x.engine,databases:x.databases,
      mechanism:scheduled?'PLESK_SERVER_SCHEDULE' as const:'UNKNOWN' as const}))??null,
    copyVerified:false,restoreVerified:false,writesPerformed:false};
}
export async function collectBackupCoverage(host:Host,stores:DataStoreObservation|null,schedule:BackupScheduleObservation|null,
  read:ReadOnlyTransport,now:()=>number=Date.now):Promise<BackupCoverageObservation>{
  const units=SERVICES[host],started=now();
  if(!units.length||stores?.status!=='OBSERVED')return parseBackupCoverage(host,'END\n',stores,schedule,started);
  try{
    const result=await read(host,command(units),TIMEOUT_MS,MAX_BYTES),ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)
      return unknown('BACKUP_COVERAGE_UNAVAILABLE');
    return parseBackupCoverage(host,result.stdout,stores,schedule,started);
  }catch{return unknown('BACKUP_COVERAGE_UNAVAILABLE');}
}
export async function observeBackupCoverage(host:Host,stores:DataStoreObservation|null,schedule:BackupScheduleObservation|null):Promise<BackupCoverageObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectBackupCoverage(host,stores,schedule,runReadOnlyCommand);}
  catch{return unknown('BACKUP_COVERAGE_UNAVAILABLE');}
}
