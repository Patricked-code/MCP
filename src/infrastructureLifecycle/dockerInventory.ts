import type { Host, ReadOnlyTransport } from './capacityProbe.js';

export type DockerInventoryDefect='MALFORMED_ROW'|'OUTPUT_TRUNCATED'|'ROW_LIMIT_EXCEEDED';
export type DockerReferenceObservation =
  | {status:'UNVERIFIED';reason:string;detail?:DockerInventoryDefect;writesPerformed:false}
  | {status:'OBSERVED';observedAtMs:number;uniqueImageIds:number;taggedReferences:number;
      imagesWithMultipleTags:number;additionalTagReferences:number;untaggedImageIds:number;digestOnlyReferences:number;
      governedDeploy:{deployReferences:number;rollbackReferences:number;uniqueImageIds:number};
      physicalReclaimableBytes:null;deletionAllowed:false;writesPerformed:false};
const COMMAND="docker image ls --all --no-trunc --format '{{.ID}}\\t{{.Repository}}\\t{{.Tag}}'";
// Transport maximum. Governed Deploy adds two tags per release, about 150 bytes each.
const MAX_BYTES=200_000, MAX_ROWS=1500;
/** Repository tagged by src/deploy/s1Deploy.ts (CANDIDATE_REF and ROLLBACK_REF). */
const GOVERNED_REPOSITORY='wealthtech-mcp-ssh-bridge';
const unknown=(reason:string):DockerReferenceObservation=>({status:'UNVERIFIED',reason,writesPerformed:false});
/** `reason` keeps the code already published to clients; `detail` adds the exact defect. */
const defect=(detail:DockerInventoryDefect):DockerReferenceObservation=>
  ({status:'UNVERIFIED',reason:'INVENTORY_UNVERIFIED',detail,writesPerformed:false});
/** Group Docker reference aliases only. Shared layers, container use and rollback
 * protection are not inferred; an extra tag is not an extra physical image. */
export function parseDockerReferenceInventory(stdout:string,observedAtMs:number):DockerReferenceObservation {
  if(typeof stdout!=='string'||stdout.includes('\0')||
     !Number.isSafeInteger(observedAtMs)||observedAtMs<0)return unknown('INVENTORY_UNVERIFIED');
  if(stdout.includes('sortie plafonnée')||Buffer.byteLength(stdout,'utf8')>MAX_BYTES)return defect('OUTPUT_TRUNCATED');
  const rows=stdout.trimEnd()===''?[]:stdout.trimEnd().split(/\r?\n/);
  if(rows.length>MAX_ROWS)return defect('ROW_LIMIT_EXCEEDED');
  const byId=new Map<string,Set<string>>(), owners=new Map<string,string>();
  const digestOnly=new Set<string>(), governed=new Set<string>();
  let deployReferences=0, rollbackReferences=0;
  for(const row of rows){
    const parts=row.split('\t');
    if(parts.length!==3)return defect('MALFORMED_ROW');
    const [id,repo,tag]=parts;
    if(!id||!/^sha256:[a-f0-9]{64}$/.test(id)||!repo||!tag)return defect('MALFORMED_ROW');
    if(!byId.has(id))byId.set(id,new Set());
    if(repo==='<none>'&&tag==='<none>')continue;
    if(!/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,255}$/.test(repo))return defect('MALFORMED_ROW');
    // Docker prints `repo<TAB><none>` for an image pulled by digest: referenced, not dangling.
    if(tag==='<none>'){digestOnly.add(id+'\t'+repo);continue;}
    if(!/^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}$/.test(tag))return defect('MALFORMED_ROW');
    const ref=repo+':'+tag;
    if(owners.has(ref)&&owners.get(ref)!==id)return unknown('REFERENCE_CONFLICT');
    if(!owners.has(ref)&&repo===GOVERNED_REPOSITORY){
      const deploy=/^deploy-[a-f0-9]{40}$/.test(tag), rollback=tag.startsWith('rollback-');
      if(deploy)deployReferences++;
      if(rollback)rollbackReferences++;
      if(deploy||rollback)governed.add(id);
    }
    owners.set(ref,id);byId.get(id)!.add(ref);
  }
  const digestImageIds=new Set([...digestOnly].map(x=>x.split('\t')[0]));
  const counts=[...byId.values()].map(x=>x.size);
  return {status:'OBSERVED',observedAtMs,uniqueImageIds:byId.size,taggedReferences:owners.size,
    imagesWithMultipleTags:counts.filter(n=>n>1).length,
    additionalTagReferences:counts.reduce((sum,n)=>sum+Math.max(0,n-1),0),
    untaggedImageIds:[...byId].filter(([id,refs])=>refs.size===0&&!digestImageIds.has(id)).length,
    digestOnlyReferences:digestOnly.size,
    governedDeploy:{deployReferences,rollbackReferences,uniqueImageIds:governed.size},
    physicalReclaimableBytes:null,deletionAllowed:false,writesPerformed:false};
}
export async function collectDockerReferences(host:Host,read:ReadOnlyTransport,now:()=>number=Date.now):Promise<DockerReferenceObservation>{
  if(host!=='s1'&&host!=='s2')return unknown('INVALID_HOST');
  try{
    const started=now();
    const result=await read(host,COMMAND,15_000,MAX_BYTES);
    const ended=now();
    if(result.code!==0||result.stderr.trim()!==''||!Number.isSafeInteger(ended)||ended<started||ended-started>15_000)
      return unknown('DOCKER_INVENTORY_UNAVAILABLE');
    return parseDockerReferenceInventory(result.stdout,started);
  }catch{return unknown('DOCKER_INVENTORY_UNAVAILABLE');}
}
export async function observeDockerReferences(host:Host):Promise<DockerReferenceObservation>{
  try{const {runReadOnlyCommand}=await import('../ssh/client.js');return await collectDockerReferences(host,runReadOnlyCommand);}
  catch{return unknown('DOCKER_INVENTORY_UNAVAILABLE');}
}
