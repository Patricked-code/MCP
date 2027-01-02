import type { Host, ReadOnlyTransport } from './capacityProbe.js';

/** name: the first process found holding the files, null when it has no readable name. */
export type DeletedFileHolder={name:string|null;files:number;allocatedBytes:number};
export type DeletedFileObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;processes:DeletedFileHolder[];files:number;allocatedBytes:number;
      /** Deleted files whose filesystem could not be named, often held in memory: in no total. */
      notAssessed:number;deletionAllowed:false;restartAllowed:false;writesPerformed:false};
const TIMEOUT_MS=15_000, MAX_BYTES=50_000;
/** A deleted file keeps its disk space while a process holds it open, and no folder listing shows it.
 * Each file counts once, whatever the number of processes; files held in memory are left out. Files only
 * mapped in memory, with no open descriptor, are not seen. Needs root, or other users' files would be
 * missing without a word. A process may end during the scan (code 1), a timeout (124) is refused.
 * Only process names, counts and sizes leave the host: no path, no file name, no content. */
const COMMAND=`export LC_ALL=C; [ "$(id -u)" = 0 ] || exit 3
{ timeout 10 find -L /proc/[0-9]*/fd -mindepth 1 -maxdepth 1 -type f -links 0 -printf '%D:%i\\t%F\\t%b\\t%p\\n' 2>/dev/null; printf 'END\\t%s\\n' "$?"; } | awk -F '\\t' '
$1=="END"{code=$2;next}
seen[$1]++||$2~/^(tmpfs|devtmpfs|ramfs|hugetlbfs)$/{next}
$2=="unknown"{other++;next}
{split($4,p,"/");f="/proc/" p[3] "/comm";name="";if((getline name < f)<0)name="";close(f);gsub(/[^A-Za-z0-9_.:+@-]/,"_",name);files[name]++;blocks[name]+=$3}
END{for(name in files)printf "P\\t%s\\t%d\\t%.0f\\n",name,files[name],blocks[name]*512;printf "END\\t%s\\t%d\\n",code,other}'`;
const unknown=(reason:string):DeletedFileObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
export function parseDeletedFiles(output:string,observedAtMs:number):DeletedFileObservation{
  const invalid=unknown('DELETED_FILES_UNVERIFIED');
  if(typeof output!=='string'||Buffer.byteLength(output,'utf8')>MAX_BYTES||!Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=output.split('\n');
  if(rows.pop()!=='')return invalid;
  const end=/^END\t[01]\t(\d{1,7})$/.exec(rows.pop()??'');
  if(!end)return invalid;
  const processes:DeletedFileHolder[]=[];
  for(const row of rows){
    const match=/^P\t([A-Za-z0-9_.:+@-]{0,64})\t([1-9]\d{0,6})\t(\d{1,15})$/.exec(row);
    if(!match)return invalid;
    const name=match[1]||null;
    if(processes.some(x=>x.name===name))return invalid;
    processes.push({name,files:Number(match[2]),allocatedBytes:Number(match[3])});
  }
  processes.sort((a,b)=>b.allocatedBytes-a.allocatedBytes);
  return {status:'OBSERVED',observedAtMs,processes,files:processes.reduce((sum,x)=>sum+x.files,0),
    allocatedBytes:processes.reduce((sum,x)=>sum+x.allocatedBytes,0),notAssessed:Number(end[1]),
    deletionAllowed:false,restartAllowed:false,writesPerformed:false};
}
export async function collectDeletedFiles(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<DeletedFileObservation>{
  const failed=unknown('DELETED_FILES_UNAVAILABLE');
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  try{
    const started=now(),result=await read(host,COMMAND,TIMEOUT_MS,MAX_BYTES),ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)return failed;
    return parseDeletedFiles(result.stdout,started);
  }catch{return failed;}
}
export async function observeDeletedFiles(host:Host):Promise<DeletedFileObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectDeletedFiles(host,runReadOnlyCommand);}
  catch{return unknown('DELETED_FILES_UNAVAILABLE');}
}
