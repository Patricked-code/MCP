import type { Host, ReadOnlyTransport } from './capacityProbe.js';

export type DockerStorageUsage={total:number;active:number;sizeBytes:number;unusedBytes:number};
export type DockerStorageObservation =
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;precision:'ROUNDED_BY_DOCKER';
      images:DockerStorageUsage;containers:DockerStorageUsage;volumes:DockerStorageUsage;buildCache:DockerStorageUsage;
      unusedMeaning:'NOT_USED_BY_A_CONTAINER_NOT_A_DELETION_PERMISSION';deletionAllowed:false;writesPerformed:false};
const COMMAND="docker system df --format '{{.Type}}\\t{{.TotalCount}}\\t{{.Active}}\\t{{.Size}}\\t{{.Reclaimable}}'";
// Docker walks every layer here. Bounded so a slow store cannot stall the whole audit.
const TIMEOUT_MS=30_000, MAX_BYTES=4_096;
const KINDS={Images:'images',Containers:'containers','Local Volumes':'volumes','Build Cache':'buildCache'} as const;
const UNITS:Record<string,number>={B:1,kB:1e3,MB:1e6,GB:1e9,TB:1e12};
const unknown=(reason:string):DockerStorageObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
function bytes(value:string):number|null{
  const match=/^(\d{1,6}(?:\.\d{1,4})?)(B|kB|MB|GB|TB)$/.exec(value);
  if(!match)return null;
  const result=Math.round(Number(match[1])*UNITS[match[2]!]!);
  return Number.isSafeInteger(result)?result:null;
}
/** Physical usage as Docker reports it: shared layers are counted once, sizes are
 * rounded. `unusedBytes` includes rollback images, so it never authorizes removal. */
export function parseDockerStorage(stdout:string,observedAtMs:number):DockerStorageObservation{
  if(typeof stdout!=='string'||Buffer.byteLength(stdout,'utf8')>MAX_BYTES||
     !Number.isSafeInteger(observedAtMs)||observedAtMs<0)return unknown('DOCKER_STORAGE_UNVERIFIED');
  const usage:Partial<Record<typeof KINDS[keyof typeof KINDS],DockerStorageUsage>>={};
  for(const row of stdout.trimEnd().split(/\r?\n/)){
    const parts=row.split('\t');
    const [type,count,used,size,reclaimable]=parts;
    if(parts.length!==5||!type||!Object.hasOwn(KINDS,type)||
       !/^\d{1,9}$/.test(count!)||!/^\d{1,9}$/.test(used!))return unknown('DOCKER_STORAGE_UNVERIFIED');
    const kind=KINDS[type as keyof typeof KINDS];
    const total=Number(count), active=Number(used);
    const sizeBytes=bytes(size!), unusedBytes=bytes(reclaimable!.replace(/ \(\d{1,3}%\)$/,''));
    if(usage[kind]||active>total||sizeBytes===null||unusedBytes===null||unusedBytes>sizeBytes)
      return unknown('DOCKER_STORAGE_UNVERIFIED');
    usage[kind]={total,active,sizeBytes,unusedBytes};
  }
  const {images,containers,volumes,buildCache}=usage;
  if(!images||!containers||!volumes||!buildCache)return unknown('DOCKER_STORAGE_UNVERIFIED');
  return {status:'OBSERVED',observedAtMs,precision:'ROUNDED_BY_DOCKER',images,containers,volumes,buildCache,
    unusedMeaning:'NOT_USED_BY_A_CONTAINER_NOT_A_DELETION_PERMISSION',deletionAllowed:false,writesPerformed:false};
}
export async function collectDockerStorage(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<DockerStorageObservation>{
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  try{
    const started=now();
    const result=await read(host,COMMAND,TIMEOUT_MS,MAX_BYTES);
    const ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)
      return unknown('DOCKER_STORAGE_UNAVAILABLE');
    return parseDockerStorage(result.stdout,started);
  }catch{return unknown('DOCKER_STORAGE_UNAVAILABLE');}
}
export async function observeDockerStorage(host:Host):Promise<DockerStorageObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectDockerStorage(host,runReadOnlyCommand);}
  catch{return unknown('DOCKER_STORAGE_UNAVAILABLE');}
}
