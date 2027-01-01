import type { Host, ReadOnlyTransport } from './capacityProbe.js';

const ENGINES=['POSTGRESQL','MYSQL','REDIS','MONGODB'] as const;
export type DataEngine=typeof ENGINES[number];
export type DataVolume={name:string;project:string|null;
  /** Created by Docker without a name: it can disappear with its container. */
  anonymous:boolean;
  /** DATABASE_ENGINE volumes may hold data, dumps or configuration. */
  mountedBy:'DATABASE_ENGINE'|'NO_ENGINE_DETECTED'|'NONE';engines:DataEngine[]};
export type DataStoreObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;volumes:DataVolume[];
      /** `recognisedByPortOnly`: no known image name, so possibly a pooler or a backup tool. */
      engines:{engine:DataEngine;project:string|null;containers:number;running:number;recognisedByPortOnly:number;volumes:number}[];
      /** `withHostPaths` counts containers that mount a server folder, which may hold data outside any volume. */
      containers:{total:number;running:number;withHostPaths:number};
      /** null when Plesk could not be read: unknown, never zero. */
      pleskDatabases:{engine:string;databases:number;subscriptions:number}[]|null;
      backupCoverage:'NOT_ASSESSED';writesPerformed:false};
const TIMEOUT_MS=15_000, MAX_BYTES=200_000, MAX_ROWS=1500;
const LABEL='"com.docker.compose.project"';
const VOLUMES=`docker volume ls --format '{{.Name}}\\t{{.Label ${LABEL}}}'`;
/** `inspect`, not `ps`: it gives each mount's type and keeps the ports of a stopped container.
 * Folder mounts are printed as their type only, so no server path leaves the host. */
const CONTAINERS=`docker ps --all --quiet | xargs -r docker container inspect --format '{{index .Config.Labels ${LABEL}}}{{"\\t"}}{{.Config.Image}}{{"\\t"}}{{.State.Status}}{{"\\t"}}{{range $port, $_ := .Config.ExposedPorts}}{{$port}},{{end}}{{"\\t"}}{{range .Mounts}}{{.Type}}{{if eq .Type "volume"}}:{{.Name}}{{end}},{{end}}'`;
/** Counts only: no database, site or user name leaves the host. */
const DATABASES=`plesk db -Ne "SELECT CASE type WHEN 'mysql' THEN 'MYSQL' WHEN 'postgresql' THEN 'POSTGRESQL' ELSE 'OTHER' END, COUNT(*), COUNT(DISTINCT dom_id) FROM data_bases GROUP BY 1 ORDER BY 1; SELECT 'END', COUNT(*) FROM data_bases"`;
const IMAGES:readonly (readonly [RegExp,DataEngine])[]=[
  [/^(postgres|postgresql|postgis|timescaledb|timescaledb-ha|pgvector)$/,'POSTGRESQL'],
  [/^(mysql|mysql-server|mariadb|percona)$/,'MYSQL'],
  [/^(redis|redis-stack|redis-stack-server|valkey)$/,'REDIS'],
  [/^(mongo|mongodb)$/,'MONGODB']];
const PORTS:Record<string,DataEngine>={5432:'POSTGRESQL',3306:'MYSQL',6379:'REDIS',27017:'MONGODB'};
const STATES=['created','running','paused','restarting','removing','exited','dead'];
const NAME=/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,254}$/;
const PORT=/^(\d{1,5})(?:\/(?:tcp|udp|sctp))?$/, MOUNT=/^(?:volume:(.+)|bind|tmpfs|image|npipe|cluster)$/;
const unknown=(reason:string):DataStoreObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
/** `sortie plafonnée` is the mark that the SSH transport leaves on a cut output. */
const tooLarge=(value:string)=>Buffer.byteLength(value,'utf8')>MAX_BYTES||value.includes('sortie plafonnée')||value.split('\n').length>MAX_ROWS+1;
function lines(value:string):string[]|null{
  if(typeof value!=='string'||tooLarge(value))return null;
  if(value==='')return [];
  const rows=value.split('\n');
  return rows.pop()===''?rows:null;
}
/** Lists end every item with a comma, so a cut list is refused. */
const items=(value:string):string[]|null=>value===''?[]:value.endsWith(',')?value.slice(0,-1).split(','):null;
function engineOf(image:string,ports:string[]):{engine:DataEngine;byPort:boolean}|null{
  const repository=image.split('@')[0]!.split('/').pop()!.split(':')[0]!;
  const named=IMAGES.find(([pattern])=>pattern.test(repository))?.[1],guessed=ports.map(x=>PORTS[x]).find(x=>x!==undefined);
  return named?{engine:named,byPort:false}:guessed?{engine:guessed,byPort:true}:null;
}
function parsePleskDatabases(value:string|null){
  const rows=value===null?null:lines(value),end=/^END\t(\d{1,9})$/.exec(rows?.pop()??'');
  if(!rows||!end)return null;
  const result:{engine:string;databases:number;subscriptions:number}[]=[];
  for(const row of rows){
    const match=/^(MYSQL|POSTGRESQL|OTHER)\t(\d{1,9})\t(\d{1,9})$/.exec(row);
    if(!match||result.some(x=>x.engine===match[1]))return null;
    const databases=Number(match[2]),subscriptions=Number(match[3]);
    if(databases<1||subscriptions>databases)return null;
    result.push({engine:match[1]!,databases,subscriptions});
  }
  return result.reduce((sum,x)=>sum+x.databases,0)===Number(end[1])?result:null;
}
/** Where data lives, by Compose project. An engine is recognised by its image name, then by its
 * exposed port. A renamed image that declares no port is missed, so NO_ENGINE_DETECTED
 * never means that a volume holds no database. Nothing here proves a backup. */
export function parseDataStores(volumeOutput:string,containerOutput:string,databaseOutput:string|null,observedAtMs:number):DataStoreObservation{
  const invalid=unknown('DATA_STORES_UNVERIFIED');
  if(tooLarge(volumeOutput)||tooLarge(containerOutput))return unknown('DATA_STORES_TOO_LARGE');
  const volumeRows=lines(volumeOutput),containerRows=lines(containerOutput);
  if(!volumeRows||!containerRows||!Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const volumes=new Map<string,{project:string|null;mounted:boolean;projects:Set<string>;engines:Set<DataEngine>}>();
  for(const row of volumeRows){
    const [name,project,...rest]=row.split('\t');
    if(!name||!NAME.test(name)||project===undefined||rest.length||(project!==''&&!NAME.test(project))||volumes.has(name))return invalid;
    volumes.set(name,{project:project||null,mounted:false,projects:new Set(),engines:new Set()});
  }
  const engines=new Map<string,{engine:DataEngine;project:string|null;containers:number;running:number;byPort:number;volumes:Set<string>}>();
  let running=0,withHostPaths=0;
  for(const row of containerRows){
    const parts=row.split('\t');
    if(parts.length!==5)return invalid;
    const [project,image,state,portList,mountList]=parts as [string,string,string,string,string];
    if((project!==''&&!NAME.test(project))||!/^[a-zA-Z0-9][a-zA-Z0-9._:/@-]{0,400}$/.test(image)||!STATES.includes(state))return invalid;
    const ports=items(portList)?.map(x=>PORT.exec(x)?.[1]);
    const mounts=items(mountList)?.map(x=>MOUNT.exec(x));
    if(!ports||!mounts||ports.some(x=>x===undefined)||mounts.some(x=>!x))return invalid;
    const named=mounts.flatMap(x=>x![1]??[]);
    if(named.some(x=>!volumes.has(x)))return invalid;
    if(state==='running')running++;
    if(mounts.some(x=>x![0]==='bind'))withHostPaths++;
    const found=engineOf(image,ports as string[]),engine=found?.engine;
    for(const name of named){const volume=volumes.get(name)!;volume.mounted=true;if(project)volume.projects.add(project);if(engine)volume.engines.add(engine);}
    if(!found||!engine)continue;
    const key=engine+'\t'+project;
    const group=engines.get(key)??{engine,project:project||null,containers:0,running:0,byPort:0,volumes:new Set<string>()};
    group.containers++;if(found.byPort)group.byPort++;if(state==='running')group.running++;
    for(const name of named)group.volumes.add(name);
    engines.set(key,group);
  }
  const order=(a:string,b:string)=>a<b?-1:a>b?1:0;
  return {status:'OBSERVED',observedAtMs,
    volumes:[...volumes].sort(([a],[b])=>order(a,b)).map(([name,x])=>({name,project:x.project??(x.projects.size===1?[...x.projects][0]!:null),
      anonymous:/^[0-9a-f]{64}$/.test(name),
      mountedBy:x.engines.size?'DATABASE_ENGINE' as const:x.mounted?'NO_ENGINE_DETECTED' as const:'NONE' as const,engines:[...x.engines].sort(order)})),
    engines:[...engines].sort(([a],[b])=>order(a,b)).map(([,x])=>({engine:x.engine,project:x.project,
      containers:x.containers,running:x.running,recognisedByPortOnly:x.byPort,volumes:x.volumes.size})),
    containers:{total:containerRows.length,running,withHostPaths},
    pleskDatabases:parsePleskDatabases(databaseOutput),backupCoverage:'NOT_ASSESSED',writesPerformed:false};
}
export async function collectDataStores(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<DataStoreObservation>{
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  let stalled=false;
  const fetch=async(command:string):Promise<string|null>=>{
    try{
      const started=now(),result=await read(host,command,TIMEOUT_MS,MAX_BYTES),ended=now();
      if(!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS){stalled=true;return null;}
      return result.code===0&&result.stderr.trim()===''?result.stdout:null;
    }catch{stalled=true;return null;}
  };
  let result=unknown('DATA_STORES_UNAVAILABLE');
  // A short-lived container or volume removed between two reads breaks one attempt: read again once,
  // but never after a timeout or a lost connection.
  for(let attempt=0;attempt<2&&!stalled&&result.status!=='OBSERVED';attempt++){
    const observedAtMs=now();
    // Volumes first: one created in between is then missing and read again, never reported as unused.
    const volumes=await fetch(VOLUMES);
    const containers=volumes===null?null:await fetch(CONTAINERS);
    if(containers===null||volumes===null){result=unknown('DATA_STORES_UNAVAILABLE');continue;}
    result=parseDataStores(volumes,containers,null,observedAtMs);
  }
  return result.status==='OBSERVED'?{...result,pleskDatabases:parsePleskDatabases(await fetch(DATABASES))}:result;
}
export async function observeDataStores(host:Host):Promise<DataStoreObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectDataStores(host,runReadOnlyCommand);}
  catch{return unknown('DATA_STORES_UNAVAILABLE');}
}
