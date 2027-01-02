import type { Host, ReadOnlyTransport } from './capacityProbe.js';

/** Where each family of logs lives. A file counts once, in the first family that reaches it. */
const FOLDERS={
  // Before SYSTEM: only MySQL may purge its binary logs, a log rotation must never count them as its own.
  MYSQL_BINLOG:'/var/lib/mysql /var/log/mysql',
  // Not /run/log/journal: that one is held in memory.
  SYSTEM_JOURNAL:'/var/log/journal',
  PLESK:'/var/log/plesk',
  SYSTEM:'/var/log',
  WEBSITES:'/var/www/vhosts/system/*/logs /var/www/vhosts/*/logs',
  PM2:'/root/.pm2/logs /home/*/.pm2/logs /var/www/vhosts/*/.pm2/logs'
} as const;
export type HostLogFamily=keyof typeof FOLDERS;
const FAMILIES=Object.keys(FOLDERS) as HostLogFamily[];
export type HostLogUsage={family:HostLogFamily;files:number;
  /** Blocks on disk, rotated files included. */
  allocatedBytes:number;largestFileBytes:number};
export type HostLogObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;families:HostLogUsage[];
      /** Families with none of their usual folders on this host: their logs may live elsewhere. */
      notFound:HostLogFamily[];allocatedBytes:number;rotationModified:false;deletionAllowed:false;writesPerformed:false};
const TIMEOUT_MS=30_000, MAX_BYTES=10_000;
/** Needs root, or other users' logs would be missing. A linked system folder is followed: it was moved to another
 * disk. A linked site or PM2 folder is skipped: its user could point it anywhere. A file rotated away during the scan is normal; any other message or a timeout is counted, and
 * the answer is then refused. Only families, counts and sizes leave the host: no path, site name or content.
 * END: scan finished, errors. */
const COMMAND=`export LC_ALL=C; [ "$(id -u)" = 0 ] || exit 3
scan() { family=$1; shift; for d in "$@"; do [ -d "$d" ] || continue
case $family in WEBSITES|PM2) [ -L "$d" ] && continue;; esac
printf '%s\\n' "$family" >&3; names='*'; [ "$family" = MYSQL_BINLOG ] && names='*bin*.[0-9]*'
timeout 10 find -H "$d" -xdev -type f -name "$names" -printf "$family\\t%D:%i\\t%b\\n" >&3 || [ "$?" = 1 ] || printf 'timeout\\n'; done; }
{ { ${FAMILIES.map(x=>`scan ${x} ${FOLDERS[x]}`).join('; ')}; printf 'done\\n'; } 2>&1 | awk '
$0=="done"{done=1;next}
/No such file or directory$/{next}
{errors++}
END{printf "END\\t%d\\t%d\\n",done,errors}' >&3; } 3>&1 | awk -F '\\t' '
$1=="END"{last=$0;next}
NF==1{found[$1];next}
seen[$2]++{next}
{files[$1]++;blocks[$1]+=$3;if($3>top[$1])top[$1]=$3}
END{for(f in found)printf "%s\\t%d\\t%.0f\\t%.0f\\n",f,files[f],blocks[f]*512,top[f]*512;print last}'`;
const unknown=(reason:string):HostLogObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
export function parseHostLogs(output:string,observedAtMs:number):HostLogObservation{
  const invalid=unknown('HOST_LOGS_UNVERIFIED');
  if(typeof output!=='string'||Buffer.byteLength(output,'utf8')>MAX_BYTES||!Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=output.split('\n');
  // No family at all would mean no /var/log: not a host this command can describe.
  if(rows.pop()!==''||rows.pop()!=='END\t1\t0'||rows.length===0)return invalid;
  const families:HostLogUsage[]=[];
  for(const row of rows){
    const match=/^([A-Z0-9_]+)\t(\d{1,8})\t(\d{1,15})\t(\d{1,15})$/.exec(row),family=FAMILIES.find(x=>x===match?.[1]);
    if(!match||!family||families.some(x=>x.family===family))return invalid;
    const files=Number(match[2]),allocatedBytes=Number(match[3]),largestFileBytes=Number(match[4]);
    if(largestFileBytes>allocatedBytes||(files===0&&allocatedBytes>0))return invalid;
    families.push({family,files,allocatedBytes,largestFileBytes});
  }
  families.sort((a,b)=>b.allocatedBytes-a.allocatedBytes);
  return {status:'OBSERVED',observedAtMs,families,notFound:FAMILIES.filter(x=>!families.some(y=>y.family===x)),
    allocatedBytes:families.reduce((sum,x)=>sum+x.allocatedBytes,0),rotationModified:false,deletionAllowed:false,writesPerformed:false};
}
export async function collectHostLogs(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<HostLogObservation>{
  const failed=unknown('HOST_LOGS_UNAVAILABLE');
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  try{
    const started=now(),result=await read(host,COMMAND,TIMEOUT_MS,MAX_BYTES),ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)return failed;
    return parseHostLogs(result.stdout,started);
  }catch{return failed;}
}
export async function observeHostLogs(host:Host):Promise<HostLogObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectHostLogs(host,runReadOnlyCommand);}
  catch{return unknown('HOST_LOGS_UNAVAILABLE');}
}
