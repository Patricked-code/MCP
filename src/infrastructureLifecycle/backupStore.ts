import type { Host, ReadOnlyTransport } from './capacityProbe.js';

const CATEGORIES=['contentArchives','pleskDatabaseDaily','pleskDatabaseUpgrade','pleskSkeleton','metadata','other'] as const;
export type BackupStoreCategory=typeof CATEGORIES[number];
export type BackupStoreUsage={files:number;bytes:number;newestAt:string|null;oldestAt:string|null};
export type BackupStoreObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;store:'PLESK_DUMPS';categories:Record<BackupStoreCategory,BackupStoreUsage>;
      restorable:'NOT_VERIFIED';deletionAllowed:false;writesPerformed:false};
const TIMEOUT_MS=30_000, MAX_BYTES=2_048;
/** Counts by category on the host: file and site names never leave it. Plesk's own
 * databases and empty skeletons are kept apart from archives that hold site content.
 * The END row proves that the listing was read to its end. */
const COMMAND=`set -o pipefail; LC_ALL=C find /var/lib/psa/dumps -xdev -type f -printf '%s\\t%T@\\t%P\\n' | LC_ALL=C awk -F '\\t' '
NF<3 || $1 !~ /^[0-9]+$/ {bad++; next}
{b=$3; sub(/^.*\\//,"",b); t=int($2); c="other"
if (b ~ /^mysql\\.daily\\./) c="pleskDatabaseDaily"
else if (b ~ /^mysql\\./) c="pleskDatabaseUpgrade"
else if (b ~ /^backup_skel_/) c="pleskSkeleton"
else if (b ~ /\\.xml$/) c="metadata"
else if (b ~ /\\.(tgz|tar|gz|tzst|zst|zip)(\\.[0-9]+)?$/) c="contentArchives"
if (!(c in f) || n[c]<t) n[c]=t
if (!(c in f) || t<o[c]) o[c]=t
f[c]++; s[c]+=$1}
END {for (c in f) printf "%s\\t%d\\t%.0f\\t%.0f\\t%.0f\\n",c,f[c],s[c],n[c],o[c]; printf "END\\t%d\\n",bad}'`;
const unknown=(reason:string):BackupStoreObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
const isCategory=(x:string|undefined):x is BackupStoreCategory=>(CATEGORIES as readonly (string|undefined)[]).includes(x);

/** Presence, size and age only. An archive is not proof that a restore works. */
export function parseBackupStore(stdout:string,observedAtMs:number):BackupStoreObservation{
  const invalid=unknown('BACKUP_STORE_UNVERIFIED');
  if(typeof stdout!=='string'||Buffer.byteLength(stdout,'utf8')>MAX_BYTES||
     !Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=stdout.split('\n');
  if(rows.pop()!==''||rows.pop()!=='END\t0')return invalid;
  const seen=new Map<BackupStoreCategory,BackupStoreUsage>();
  for(const row of rows){
    const [name,...values]=row.split('\t');
    if(!isCategory(name)||seen.has(name)||values.length!==4||!values.every(x=>/^\d{1,15}$/.test(x)))return invalid;
    const [files,bytes,newest,oldest]=values.map(Number) as [number,number,number,number];
    if(files<1||oldest>newest||newest>=1e11)return invalid;
    seen.set(name,{files,bytes,newestAt:new Date(newest*1000).toISOString(),oldestAt:new Date(oldest*1000).toISOString()});
  }
  const categories=Object.fromEntries(CATEGORIES.map(name=>
    [name,seen.get(name)??{files:0,bytes:0,newestAt:null,oldestAt:null}])) as Record<BackupStoreCategory,BackupStoreUsage>;
  return {status:'OBSERVED',observedAtMs,store:'PLESK_DUMPS',categories,restorable:'NOT_VERIFIED',deletionAllowed:false,writesPerformed:false};
}
export async function collectBackupStore(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<BackupStoreObservation>{
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  try{
    const started=now();
    const result=await read(host,COMMAND,TIMEOUT_MS,MAX_BYTES);
    const ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>TIMEOUT_MS)
      return unknown('BACKUP_STORE_UNAVAILABLE');
    return parseBackupStore(result.stdout,started);
  }catch{return unknown('BACKUP_STORE_UNAVAILABLE');}
}
export async function observeBackupStore(host:Host):Promise<BackupStoreObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectBackupStore(host,runReadOnlyCommand);}
  catch{return unknown('BACKUP_STORE_UNAVAILABLE');}
}
