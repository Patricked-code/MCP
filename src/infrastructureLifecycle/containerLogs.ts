import type { Host, ReadOnlyTransport } from './capacityProbe.js';

export type ContainerLog={project:string|null;service:string|null;state:string;driver:string;
  /** UNLIMITED: the file grows until the disk is full. NOT_ASSESSED: another log driver, or a limit that could not be read. */
  rotation:'LIMITED'|'UNLIMITED'|'NOT_ASSESSED';limitBytes:number|null;
  /** Blocks on disk, rotated files included. null when Docker gives no file to measure: unknown, never zero. */
  allocatedBytes:number|null};
export type ContainerLogObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;containers:ContainerLog[];unlimited:number;measuredBytes:number;notMeasured:number;
      rotationModified:false;deletionAllowed:false;writesPerformed:false};
const TIMEOUT_MS=15_000, MAX_BYTES=100_000;
/** `docker system df` leaves container logs out, so they are measured here. The log path is used on the
 * host and never leaves it; no log line is read. */
const COMMAND=`export LC_ALL=C; t=$(printf '\\t'); docker ps --all --quiet --no-trunc | xargs -r docker container inspect --format '{{index .Config.Labels "com.docker.compose.project"}}{{"\\t"}}{{index .Config.Labels "com.docker.compose.service"}}{{"\\t"}}{{.State.Status}}{{"\\t"}}{{.HostConfig.LogConfig.Type}}{{"\\t"}}{{index .HostConfig.LogConfig.Config "max-size"}}{{"\\t"}}{{index .HostConfig.LogConfig.Config "max-file"}}{{"\\t"}}{{.LogPath}}' | while IFS= read -r row; do
path=\${row##*"$t"}; size=-
case "$path" in /*-json.log) size=$(find "\${path%/*}" -maxdepth 1 -type f -name '*-json.log*' -printf '%b\\n' | awk '{n++;s+=$1} END{if(n)printf "%.0f",s*512;else printf "-"}') ;; esac
printf '%s\\t%s\\n' "\${row%"$t"*}" "$size"; done; printf 'END\\n'`;
const STATES=['created','running','paused','restarting','removing','exited','dead'];
const NAME=/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,254}$/;
const UNITS:Record<string,number>={'':1,b:1,k:1e3,m:1e6,g:1e9,t:1e12};
const unknown=(reason:string):ContainerLogObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
/** Docker's own rules: units are decimal, even for `MiB`. Without max-size, json-file has no limit and
 * local keeps five files of 20 MiB. */
function rotationOf(driver:string,maxSize:string,maxFile:string):Pick<ContainerLog,'rotation'|'limitBytes'>{
  const local=driver==='local',unread={rotation:'NOT_ASSESSED' as const,limitBytes:null};
  if(!local&&driver!=='json-file')return unread;
  if(!local&&maxSize==='')return {rotation:'UNLIMITED',limitBytes:null};
  const size=/^(\d{1,12}(?:\.\d{1,6})?) ?([bkmgt]?)(?:i?b)?$/i.exec(maxSize||String(20*1024*1024));
  const files=maxFile===''?(local?5:1):/^[1-9]\d{0,5}$/.test(maxFile)?Number(maxFile):0;
  const limit=size?Math.floor(Number(size[1])*UNITS[size[2]!.toLowerCase()]!)*files:0;
  return limit>0&&Number.isSafeInteger(limit)?{rotation:'LIMITED',limitBytes:limit}:unread;
}
/** An odd label or limit is reported as unknown on its own container: it never hides the others. */
export function parseContainerLogs(output:string,observedAtMs:number):ContainerLogObservation{
  const invalid=unknown('CONTAINER_LOGS_UNVERIFIED');
  if(typeof output!=='string'||Buffer.byteLength(output,'utf8')>MAX_BYTES||!Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=output.split('\n');
  if(rows.pop()!==''||rows.pop()!=='END')return invalid;
  const containers:ContainerLog[]=[];
  for(const row of rows){
    const parts=row.split('\t');
    if(parts.length!==7)return invalid;
    const [project,service,state,driver,maxSize,maxFile,size]=parts as [string,string,string,string,string,string,string];
    if(!STATES.includes(state)||!/^[a-z0-9][a-z0-9._:/-]{0,100}$/.test(driver)||
       !/^(-|\d{1,15})$/.test(size))return invalid;
    containers.push({project:NAME.test(project)?project:null,service:NAME.test(service)?service:null,state,driver,
      ...rotationOf(driver,maxSize,maxFile),allocatedBytes:size==='-'?null:Number(size)});
  }
  containers.sort((a,b)=>(b.allocatedBytes??-1)-(a.allocatedBytes??-1));
  return {status:'OBSERVED',observedAtMs,containers,unlimited:containers.filter(x=>x.rotation==='UNLIMITED').length,
    measuredBytes:containers.reduce((sum,x)=>sum+(x.allocatedBytes??0),0),notMeasured:containers.filter(x=>x.allocatedBytes===null).length,
    rotationModified:false,deletionAllowed:false,writesPerformed:false};
}
export async function collectContainerLogs(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<ContainerLogObservation>{
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  let result=unknown('CONTAINER_LOGS_UNAVAILABLE');
  // A container removed between two steps breaks one attempt: read again once,
  // but never after a timeout or a lost connection.
  for(let attempt=0;attempt<2&&result.status!=='OBSERVED';attempt++){
    try{
      const started=now(),answer=await read(host,COMMAND,TIMEOUT_MS,MAX_BYTES),ended=now();
      if(!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)return unknown('CONTAINER_LOGS_UNAVAILABLE');
      result=answer.code===0&&answer.stderr.trim()===''?parseContainerLogs(answer.stdout,started):unknown('CONTAINER_LOGS_UNAVAILABLE');
    }catch{return unknown('CONTAINER_LOGS_UNAVAILABLE');}
  }
  return result;
}
export async function observeContainerLogs(host:Host):Promise<ContainerLogObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectContainerLogs(host,runReadOnlyCommand);}
  catch{return unknown('CONTAINER_LOGS_UNAVAILABLE');}
}
