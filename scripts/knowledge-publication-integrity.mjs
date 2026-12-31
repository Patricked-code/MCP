// Pure post-processing of the existing knowledge publisher. No I/O, network,
// credentials, permissions or additional publication path.
import {createHash} from 'node:crypto';

const links='discovery/TOOL_SOURCE_LINKS.json';
const sha=/^[a-f0-9]{40}$/;
const check=(condition,code)=>{if(!condition)throw Error(code);};
const json=value=>JSON.stringify(value,null,2)+'\n';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

// A partial tree must never be treated as proof that no prior links exist.
export function previousToolLinks(tree){
  check(tree?.truncated===false&&Array.isArray(tree.tree),'PREVIOUS_TREE_INCOMPLETE');
  const matches=tree.tree.filter(e=>e?.path==='knowledge/'+links);
  if(matches.length===0)return null;
  const [entry]=matches;
  check(matches.length===1&&entry.type==='blob'&&entry.mode==='100644'&&sha.test(entry.sha),'PREVIOUS_LINKS_REFERENCE_INVALID');
  return entry.sha;
}

function readPrevious(blob,expected){
  check(sha.test(expected)&&blob?.sha===expected&&blob.encoding==='base64'&&typeof blob.content==='string','PREVIOUS_LINKS_BLOB_INVALID');
  const bytes=Buffer.from(blob.content,'base64');
  check(bytes.length<=8*1024*1024,'PREVIOUS_LINKS_SIZE');
  const actual=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  check(actual===expected,'PREVIOUS_LINKS_GIT_MISMATCH');
  let data;
  try{data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
  catch{throw Error('PREVIOUS_LINKS_JSON_INVALID');}
  check(sha.test(data?.sourceCommit)&&Array.isArray(data.tools),'PREVIOUS_LINKS_INVALID');
  const names=new Set();
  for(const tool of data.tools){
    check(typeof tool?.name==='string'&&/^[A-Za-z_$][A-Za-z0-9_$.-]{0,159}$/.test(tool.name)&&!names.has(tool.name),'PREVIOUS_LINKS_TOOL_INVALID');
    names.add(tool.name);
    check(Array.isArray(tool.locations)&&tool.locations.every(loc=>
      typeof loc?.path==='string'&&/^src\/[A-Za-z0-9_./ -]+$/.test(loc.path)&&
      loc.path.split('/').every(part=>part&&part!=='.'&&part!=='..')&&
      Number.isSafeInteger(loc.line)&&loc.line>0),'PREVIOUS_LINKS_LOCATION_INVALID');
  }
  return data;
}

// Validate the original ten indexes BEFORE any digest change. Reuse the
// publisher's merger and verifier, and validate the final bytes a second time.
export function finalizeToolSourceLinks(bundle,blob,expected,{verifyBundle,mergeToolSourceLinks}){
  const {projectionDigest,...manifest}=verifyBundle(bundle);
  const old=readPrevious(blob,expected);
  const enriched=mergeToolSourceLinks(old,JSON.parse(bundle[links]));
  const bytes=json(enriched);
  const body={...manifest,indexDigests:{...manifest.indexDigests,[links]:digest(bytes)}};
  const out={...bundle,[links]:bytes,'CURRENT_STATE.json':json({...body,projectionDigest:digest(json(body))})};
  verifyBundle(out);
  return out;
}

// Production passes the Git commit date. Offline callers without that input
// can only attest the latest observed PR timestamp, or no timestamp at all.
export function observationTime(commitDate,workPullRequests){
  if(commitDate)return new Date(commitDate).toISOString().replace(/\.\d+Z$/,'Z');
  return workPullRequests.map(p=>p.updatedAt).filter(Boolean).sort().at(-1)??null;
}
