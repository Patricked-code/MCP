import type { Host, ReadOnlyTransport } from './capacityProbe.js';

const CATEGORIES=['candidateArchives','pleskDatabaseDaily','pleskDatabaseUpgrade','pleskSkeleton','metadata','other'] as const;
const FOLDERS=['PLESK_DEFAULT','PLESK_CUSTOM'] as const;
export type BackupStoreCategory=typeof CATEGORIES[number];
export type BackupStoreUsage={files:number;
  /** UTC days on which at least one file was last modified: how far back the files reach, not how many restores work. */
  distinctDays:number;logicalBytes:number;newestModifiedAt:string|null;oldestModifiedAt:string|null};
export type BackupStoreMonth={month:string;files:number;distinctDays:number;logicalBytes:number};
export type BackupStoreObservation=
  | {status:'UNVERIFIED';reason:string;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;folder:typeof FOLDERS[number];categories:Record<BackupStoreCategory,BackupStoreUsage>;
      /** By UTC month of last modification, oldest first. */
      candidateArchivesByMonth:BackupStoreMonth[];
      /** Links and folders on another filesystem: seen, not read. */
      skippedEntries:number;classification:'BY_FILE_NAME_ONLY';restorable:'NOT_VERIFIED';deletionAllowed:false;writesPerformed:false};
const TIMEOUT_MS=30_000, MAX_BYTES=65_536;
/** `find` classifies each file and prints a label, never a name: a hostile name cannot
 * alter the rows and no site name leaves the host. The folder comes from Plesk's own
 * setting. DAY rows count the candidate archives of
 * one UTC day. The END row proves that the listing was read to its end. */
const row=(name:BackupStoreCategory)=>String.raw`-printf '${name}\t%s\t%T@\n'`;
const COMMAND=String.raw`set -o pipefail; d=$(awk '$1=="DUMP_D" {n++; v=$2; if (NF!=2) n=9} END {if (n!=1 || v !~ /^\//) exit 1; print v}' /etc/psa/psa.conf) || exit 1
[ -d "$d" ] || exit 1
k=PLESK_CUSTOM; [ "$d" = /var/lib/psa/dumps ] && k=PLESK_DEFAULT
LC_ALL=C find -H "$d" -xdev -regextype posix-extended \( -type d -printf 'DIR\t%D\n' \) -o \( ! -type f -printf 'SKIP\n' \) -o \( -name 'mysql.daily.*' ${row('pleskDatabaseDaily')} \) -o \( -name 'mysql.*' ${row('pleskDatabaseUpgrade')} \) -o \( -name 'backup_skel_*' ${row('pleskSkeleton')} \) -o \( -name '*.xml' ${row('metadata')} \) -o \( -regex '.*\.(tgz|tar|gz|tzst|zst|zip)(\.[0-9]+)?' ${row('candidateArchives')} \) -o ${row('other')} | LC_ALL=C awk -F '\t' -v k="$k" '
$1=="DIR" {if (NR==1) root=$2; else if ($2!=root) skip++; next}
$1=="SKIP" {skip++; next}
NF!=3 || $2 !~ /^[0-9]+$/ {bad++; next}
{c=$1; t=int($3)
if (!(c in f) || n[c]<t) n[c]=t
if (!(c in f) || t<o[c]) o[c]=t
if (!((c,int(t/86400)) in q)) {q[c,int(t/86400)]; d[c]++}
if (c=="candidateArchives") {g[int(t/86400)]++; b[int(t/86400)]+=$2}
f[c]++; s[c]+=$2}
END {for (c in f) printf "%s\t%d\t%.0f\t%.0f\t%.0f\t%d\n",c,f[c],s[c],n[c],o[c],d[c]; for (x in g) printf "DAY\t%d\t%d\t%.0f\n",x,g[x],b[x]; printf "END\t%d\t%d\t%s\n",bad,skip,k}'`;
const unknown=(reason:string):BackupStoreObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
const isCategory=(x:string|undefined):x is BackupStoreCategory=>(CATEGORIES as readonly (string|undefined)[]).includes(x);

/** Presence, logical size and modification date only. A candidate archive is recognised by its
 * name: it proves neither a complete site backup nor a working restore. */
export function parseBackupStore(stdout:string,observedAtMs:number):BackupStoreObservation{
  const invalid=unknown('BACKUP_STORE_UNVERIFIED');
  if(typeof stdout!=='string'||Buffer.byteLength(stdout,'utf8')>MAX_BYTES||
     !Number.isSafeInteger(observedAtMs)||observedAtMs<0)return invalid;
  const rows=stdout.split('\n');
  if(rows.pop()!=='')return invalid;
  const end=/^END\t0\t(\d{1,9})\t([A-Z_]+)$/.exec(rows.pop()??'');
  const folder=FOLDERS.find(x=>x===end?.[2]);
  if(!end||!folder)return invalid;
  const seen=new Map<BackupStoreCategory,BackupStoreUsage>();
  const days=new Map<number,{files:number;logicalBytes:number}>();
  for(const row of rows){
    const day=/^DAY\t(\d{1,7})\t([1-9]\d{0,8})\t(\d{1,15})$/.exec(row);
    if(day){
      if(days.has(Number(day[1])))return invalid;
      days.set(Number(day[1]),{files:Number(day[2]),logicalBytes:Number(day[3])});
      continue;
    }
    const [name,...values]=row.split('\t');
    if(!isCategory(name)||seen.has(name)||values.length!==5||!values.every(x=>/^\d{1,15}$/.test(x)))return invalid;
    const [files,logicalBytes,newest,oldest,distinctDays]=values.map(Number) as [number,number,number,number,number];
    const span=Math.floor(newest/86_400)-Math.floor(oldest/86_400)+1;
    if(files<1||oldest>newest||newest>=1e11||distinctDays<Math.min(span,2)||distinctDays>Math.min(span,files))return invalid;
    seen.set(name,{files,distinctDays,logicalBytes,newestModifiedAt:new Date(newest*1000).toISOString(),oldestModifiedAt:new Date(oldest*1000).toISOString()});
  }
  const categories=Object.fromEntries(CATEGORIES.map(name=>
    [name,seen.get(name)??{files:0,distinctDays:0,logicalBytes:0,newestModifiedAt:null,oldestModifiedAt:null}])) as Record<BackupStoreCategory,BackupStoreUsage>;
  const byMonth=new Map<string,BackupStoreMonth>();
  let files=0,logicalBytes=0;
  for(const [day,x] of [...days].sort(([a],[b])=>a-b)){
    const month=new Date(day*86_400_000).toISOString().slice(0,7);
    const item=byMonth.get(month)??{month,files:0,distinctDays:0,logicalBytes:0};
    item.files+=x.files;item.distinctDays++;item.logicalBytes+=x.logicalBytes;byMonth.set(month,item);
    files+=x.files;logicalBytes+=x.logicalBytes;
  }
  // The days must rebuild the category exactly: same files, bytes, day count, first and last day.
  const archives=categories.candidateArchives,dayOf=(value:string|null)=>value===null?undefined:Math.floor(Date.parse(value)/86_400_000);
  const order=[...days.keys()].sort((a,b)=>a-b);
  if(files!==archives.files||logicalBytes!==archives.logicalBytes||days.size!==archives.distinctDays||
     order[0]!==dayOf(archives.oldestModifiedAt)||order.at(-1)!==dayOf(archives.newestModifiedAt))return invalid;
  return {status:'OBSERVED',observedAtMs,folder,categories,candidateArchivesByMonth:[...byMonth.values()],skippedEntries:Number(end[1]),classification:'BY_FILE_NAME_ONLY',restorable:'NOT_VERIFIED',deletionAllowed:false,writesPerformed:false};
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
