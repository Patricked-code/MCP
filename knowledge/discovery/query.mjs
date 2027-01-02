// Independent read-only consumer of the canonical public projection. Never deploy.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {fileURLToPath,pathToFileURL} from "node:url";
import {resolve} from "node:path";
function group(p){const parts=p.split("/");return parts.length>2?parts.slice(0,2).join("/"):parts[0]+"/";}

function label(p){return String(p).replace(/[^A-Za-z0-9_./ $-]/g," ");}

function url(head,p,line){return "https://github.com/Patricked-code/MCP/blob/"+head+"/"+p.split("/").map(encodeURIComponent).join("/")+(line?"#L"+line:"");}

function unique(a){return [...new Set(a)].sort();}

function views(b){
 const a=b["ARCHITECTURE_INDEX.json"],c=b["CAPABILITY_INDEX.json"],s=b["SOURCE_INDEX.json"],h=a.sourceCommit;
 const groups=unique(a.modules.map(group)), ids=new Map(groups.map((g,i)=>[g,"g"+i]));
 const root=["flowchart TD",'root["Source MCP - '+a.modules.length+' modules"]',...groups.map(g=>'root --> '+ids.get(g)+'["'+label(g)+' - '+a.modules.filter(p=>group(p)===g).length+'"]')];
 root.push(...unique(a.imports.filter(e=>ids.has(group(e.from))&&ids.has(group(e.to))&&group(e.from)!==group(e.to)).map(e=>ids.get(group(e.from))+" --> "+ids.get(group(e.to)))));
 const graphs=[{name:"Vue des modules",lines:root}];
 for(const g of groups){const paths=a.modules.filter(p=>group(p)===g), n=new Map(paths.map((p,i)=>[p,"n"+i]));graphs.push({name:g,lines:["flowchart TD",'root["'+label(g)+'"]',...paths.map(p=>'root --> '+n.get(p)+'["'+label(p)+'"]'),...unique(a.imports.filter(e=>n.has(e.from)&&n.has(e.to)).map(e=>n.get(e.from)+" --> "+n.get(e.to)))],paths});}
 const tools=[];for(const p of c.profiles){for(let i=0;i<p.tools.length;i+=40){const chunk=p.tools.slice(i,i+40);tools.push({name:p.profile+" "+(i+1)+"–"+(i+chunk.length),lines:["flowchart TD",'root["'+label(p.profile)+' - '+p.tools.length+' outils"]',...chunk.map((t,j)=>'root --> n'+j+'["'+label(t.name)+'"]') ]});}}
 return {sourceCommit:h,graphs,tools,groups,files:s.files.length};
}

function search(b,query,limit=60){
 if(typeof query!=="string"||!query.trim()||query.length>200||!Number.isInteger(limit)||limit<1||limit>200)throw Error("INVALID_QUERY");
 const a=b["ARCHITECTURE_INDEX.json"],s=b["SOURCE_INDEX.json"],c=b["CAPABILITY_INDEX.json"],h=a.sourceCommit;
 const terms=query.toLowerCase().trim().split(/\s+/), match=(...v)=>terms.every(t=>v.join(" ").toLowerCase().includes(t));
 const allSymbols=a.symbols.filter(x=>match(x.name,x.path)), allFiles=s.files.filter(x=>match(x.path));
 const paths=unique([...allFiles.map(x=>x.path),...allSymbols.map(x=>x.path)]).slice(0,limit),set=new Set(paths);
 const imports=a.imports.filter(e=>set.has(e.from)||set.has(e.to)), tests=unique(a.testImports.filter(e=>set.has(e.source)||set.has(e.test)).map(e=>e.test));
 const tools=c.profiles.flatMap(p=>p.tools.filter(t=>match(t.name)).map(t=>({profile:p.profile,...t})));
 return {sourceCommit:h,query,coverage:"STATIC_CANDIDATES_ONLY",counts:{files:allFiles.length,symbols:allSymbols.length,tools:tools.length,imports:imports.length,tests:tests.length},files:paths.map(p=>({path:p,url:url(h,p)})),symbols:allSymbols.slice(0,limit).map(x=>({...x,url:url(h,x.path,x.line)})),tools:tools.slice(0,limit),imports:imports.slice(0,limit),calls:a.callCandidates.filter(x=>match(x.name)||set.has(x.path)).slice(0,limit),tests:tests.slice(0,limit).map(p=>({path:p,url:url(h,p)})),requiresTargetedVerification:true};
}

function impact(b,seeds){const a=b["ARCHITECTURE_INDEX.json"],h=a.sourceCommit;if(!seeds.length||seeds.some(p=>!a.modules.includes(p)))throw Error("UNKNOWN_MODULE");const visited=new Set(seeds),q=[...seeds];for(let i=0;i<q.length;i++)for(const e of a.imports)if(e.to===q[i]&&!visited.has(e.from)){visited.add(e.from);q.push(e.from);}const tests=unique(a.testImports.filter(e=>visited.has(e.source)).map(e=>e.test));return {sourceCommit:h,modules:unique(q).map(p=>({path:p,url:url(h,p)})),tests:tests.map(p=>({path:p,url:url(h,p)})),requiresTargetedVerification:true,coverage:"REVERSE_STATIC_IMPORT_CANDIDATES"};}

function runtime(b,inventory,now=Date.now()){
 const c=b["CAPABILITY_INDEX.json"],h=c.sourceCommit,p=c.profiles.find(p=>p.profile==="http"),ls=inventory?.liveState,cat=ls?.capabilities,src=inventory?.source,ts=Date.parse(ls?.generatedAt??"");
 if(!p||ls?.freshness!=="CURRENT"||cat?.status!=="CURRENT"||ls?.runtime?.status!=="CURRENT"||ls?.github?.head!==h||ls?.runtime?.revision!==h||src?.githubHead!==h||src?.runtimeRevision!==h||!Number.isFinite(ts)||!Number.isFinite(now)||!Number.isFinite(ls.maxAgeSeconds)||ls.maxAgeSeconds<=0||now<ts||now-ts>ls.maxAgeSeconds*1000||!Array.isArray(cat.tools)||cat.registeredToolCount!==cat.tools.length||!(/^[a-f0-9]{64}$/).test(cat.catalogueDigest)||src.catalogueDigest!==cat.catalogueDigest)return {status:"UNKNOWN",reason:"FRESH_EXACT_RUNTIME_EVIDENCE_REQUIRED",public:false};
 const live=new Map(),expected=new Map(p.tools.map(t=>[t.name,t]));for(const t of cat.tools){if(!(/^[A-Za-z_$][A-Za-z0-9_$.-]{0,159}$/).test(t.name)||!(/^[a-f0-9]{64}$/).test(t.contractDigest)||live.has(t.name))return {status:"UNKNOWN",reason:"INVALID_RUNTIME_CATALOGUE",public:false};live.set(t.name,t);}
 const rows=unique([...expected.keys(),...live.keys()]).map(name=>{const e=expected.get(name),r=live.get(name);return {name,status:!e?"RUNTIME_ONLY":!r?"SOURCE_ONLY":e.contractDigest!==r.contractDigest?"MISMATCH":"ALIGNED",sourceDigest:e?.contractDigest??null,runtimeDigest:r?.contractDigest??null,surface:["read","scoped-write","operational-write"].includes(r?.surface)?r.surface:null};});
 const mermaids=[];const present=rows.filter(r=>r.runtimeDigest);for(let i=0;i<present.length;i+=40)mermaids.push(["flowchart TD",'root["Runtime MCP - '+live.size+' outils"]',...present.slice(i,i+40).map((r,j)=>'root --> n'+j+'["'+label(r.name)+' - '+r.status+'"]')].join("\n"));
 return {status:rows.every(r=>r.status==="ALIGNED")&&p.catalogueDigest===cat.catalogueDigest?"ALIGNED":"DIFFERENCES",sourceCommit:h,observedAt:ls.generatedAt,rows,mermaids,public:false,permissionsGranted:false};
}
function resolveEntryPoint(query,framework){
  const root=framework?.continuityId,continuity=framework?.continuity,key=String(query).trim();
  const list=v=>Array.isArray(v)?v:[];
  const result=(type,id,evidence,ambiguous)=>({type,id,continuityId:root,evidence,ambiguous,permissionsGranted:false});
  const bare=/^CP-\d{3}(?:-[A-Z0-9]+)*$/i.test(key),wanted=(bare?root+'-'+key:key).toUpperCase();
  const checkpoint=list(continuity?.initialCheckpoints).find(c=>String(c?.id).toUpperCase()===wanted||c?.evidence===key);
  if(checkpoint)return result('CHECKPOINT',checkpoint.id,checkpoint.evidence,bare);
  const pr=/^(?:https:\/\/github\.com\/Patricked-code\/MCP\/pull\/|PR\s*#?|#)(\d+)$/i.exec(key);
  if(pr){
    const delivery=list(continuity?.deliveries).find(d=>d?.pr===Number(pr[1]));
    return delivery?result('PULL_REQUEST',delivery.pr,delivery.url,false):null;
  }
  const named=list(continuity?.components).filter(c=>c?.name===key.replace(/\(\)$/,''));
  if(named.length)return result('COMPONENT',named[0].name,named[0].evidence[0],named[0].evidence.length>1);
  if(!/^[a-f0-9]{7,40}$/i.test(key))return null;
  const commits=list(continuity?.deliveries).filter(d=>String(d?.mergeCommit).startsWith(key.toLowerCase()));
  return commits.length===1?result('COMMIT',commits[0].mergeCommit,commits[0].url,false):null;
}
function lookupHistoricalId(query,model){
  const c=model?.additionalCoverage;
  if(!c||c.permissionsGranted!==false||c.historicalOnly!==true)return null;
  if(![c.nodes,c.families,c.mapping,c.witnesses,model.work].every(Array.isArray)||!c.sources)return null;
  const key=String(query).trim();
  const result=(type,record,source)=>({type,record,source,historicalOnly:true,permissionsGranted:false});
  if(key===c.rootId)return result('ROOT',key,c.sources.tree);
  const node=c.nodes.find(n=>n?.id===key);
  if(node)return result('NODE',node,c.sources.tree);
  const family=c.families.find(f=>f?.name===key||f?.id===key);
  if(family)return result('REGISTRY',family,c.sources.reg2);
  const table=c.mapping.find(t=>t&&'TABLE:'+t.name===key);
  if(table)return result('TABLE',table,c.sources.sql);
  const witness=c.witnesses.find(w=>w&&(w.witness_id===key||(w.canonical_utl_ref&&w.canonical_utl_ref===key)));
  if(witness)return result('UTL_WITNESS',witness,c.sources.wit);
  const work=model.work.find(w=>w?.id===key&&w.instruction===c.instruction);
  return work?result('WORK',work,c.instruction):null;
}
function frameworkContinuity(b,query,experience){
 const f=experience?.framework, id="WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01";
 if(!f||f.continuityId!==id||f.authorityIssue!==529||f.parentContinuityId!=="WT-PROJECT-MCP-001"||f.hierarchy?.chantierId!==id||f.hierarchy?.authorityIssue!==529||f.exposureBranch!=="mcp/state/current"||f.authority!=="DERIVED_READ_ONLY_PUBLIC_SOURCE"||experience.permissionsGranted!==false)return {status:"UNKNOWN",permissionsGranted:false};
 const src=b["SOURCE_INDEX.json"],files=new Map(src.files.map(x=>[x.path,x.sha]));
 const references=(f.sources??[]).filter(x=>typeof x.path==="string"&&/^[a-f0-9]{40}$/.test(x.blobSha)&&x.url==="https://github.com/Patricked-code/MCP/blob/"+experience.sourceCommit+"/"+x.path).map(x=>({...x,sourceStatus:files.get(x.path)===x.blobSha?"BLOB_UNCHANGED_IN_INDEX":"CHANGED_OR_UNKNOWN"}));
 const direct=String(query).toUpperCase().includes(id)||/universal intelligent knowledge osint framework/i.test(query)||/(?:\bissue\s*#?\s*529\b|https:\/\/github\.com\/Patricked-code\/MCP\/issues\/529\b)/i.test(query);
 const entryPoint=resolveEntryPoint(query,f);
 return {status:"HISTORICAL_NAVIGATION_ONLY",continuityId:id,parentContinuityId:f.parentContinuityId,hierarchy:f.hierarchy??null,authorityIssue:529,authorityUrl:"https://github.com/Patricked-code/MCP/issues/529",relatedWorkstreams:f.relatedWorkstreams??[],transfer:f.continuity?.transfer??null,entryPoint,historicalMatch:src.sourceCommit===experience.sourceCommit?lookupHistoricalId(query,f.identityAndTracking?.relationalModel):null,directMatch:direct||entryPoint?.ambiguous===false,identityAndTracking:direct?(f.identityAndTracking??null):null,permissionsGranted:false,dimensions:f.dimensions,archiveCoverage:f.archiveCoverage,sourceAuthorityStatus:(f.identityAndTracking?.sourceAuthorities??[]).map(x=>({path:x.path,citedBlobSha:x.blobSha,status:!files.has(x.path)?"ABSENT_FROM_INDEX":files.get(x.path)===x.blobSha?"UNCHANGED":"CHANGED_SINCE_CITED"})),references,checkpoints:f.continuity?.initialCheckpoints??[],nextActions:f.nextActions,unknownIntentRule:f.unknownIntentRule,requiresCurrentVerification:true};
}
function historicalKnowledge(b,query,experience){
 const unknown={status:"MISSING_OR_INVALID",permissionsGranted:false,historicalOnly:true,methods:[],issues:[],candidatePaths:[],requiresCurrentVerification:true};
 if(!experience||experience.schemaVersion!==1||experience.repository!=="Patricked-code/MCP"||experience.kind!=="DERIVED_PUBLIC_HISTORICAL_EXPERIENCE_NOT_AUTHORITY"||experience.permissionsGranted!==false||experience.historicalOnly!==true||!Array.isArray(experience.methods)||!Array.isArray(experience.issues)||typeof query!=="string")return unknown;
 const source=b["SOURCE_INDEX.json"],work=b["GITHUB_WORK_INDEX.json"],sameSource=source.sourceCommit===experience.sourceCommit;
 const normalize=x=>String(x??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").replace(/capabilit(?:y|ies|e|es)/g,"capabilit").trim();
 const issueNums=new Set(),prNums=new Set();
 for(const m of query.matchAll(/(?:https:\/\/github\.com\/Patricked-code\/MCP\/issues\/|\bissue\s*#?\s*)(\d+)\b/gi))issueNums.add(Number(m[1]));
 for(const m of query.matchAll(/(?:https:\/\/github\.com\/Patricked-code\/MCP\/pull\/|\b(?:pr|pull request)\s*#?\s*)(\d+)\b/gi))prNums.add(Number(m[1]));
 const exact=issueNums.size+prNums.size>0;
 const normalized=normalize(query);
 const tokens=new Set(normalized.split(/\s+/).filter(t=>t.length>=3&&!["mcp","une","les","des","dans","pour","avec","faire","comment","the","and","for","issue","pull","request"].includes(t)));
 const score=m=>{if(exact)return (m.issueNumbers??[]).some(n=>issueNums.has(n))||(m.prNumbers??[]).some(n=>prNums.has(n))?1:0;return (m.terms??[]).reduce((sum,t)=>{const a=normalize(t);return sum+(a&&((a.includes(" ")&&normalized.includes(a))||tokens.has(a))?1:0);},0);};
 const validRef=u=>typeof u==="string"&&/^https:\/\/github\.com\/Patricked-code\/MCP\/(?:issues|pull)\/\d+(?:#issuecomment-\d+)?$/.test(u);
 const methods=experience.methods.filter(m=>m&&typeof m.id==="string"&&Array.isArray(m.provenance)&&m.provenance.length&&m.provenance.every(validRef)&&Array.isArray(m.paths)&&Array.isArray(m.steps)).map(m=>({m,score:score(m)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.m.id.localeCompare(b.m.id)).slice(0,12).map(({m,score})=>({...m,matchScore:score,matchKind:exact?"EXPLICIT_REFERENCE":"TEXTUAL_CANDIDATE",currentApplicability:"REQUIRES_TARGETED_VERIFICATION"}));
 const linked=new Set([...issueNums,...methods.flatMap(m=>m.issueNumbers??[])]);
 const indexed=new Map((work.issues??[]).map(x=>[x.number,x]));
 const issues=experience.issues.filter(i=>i&&linked.has(i.number)&&validRef(i.url)).map(i=>({...i,canonicalMetadataStatus:indexed.get(i.number)?.updatedAt===i.updatedAt&&indexed.get(i.number)?.state===i.state?"MATCHES_INDEX_SNAPSHOT":"DIFFERS_OR_NOT_INDEXED",currentStatus:"REQUIRES_FRESH_GITHUB_READ"}));
 const known=new Set(source.files.map(x=>x.path));
 const candidatePaths=sameSource?[...new Set(methods.flatMap(m=>m.paths).filter(p=>known.has(p)))]:[];
 return {status:sameSource?"HISTORICAL_SOURCE_MATCH":"HISTORICAL_SOURCE_CHANGED",sourceCommit:experience.sourceCommit,coverage:experience.coverage,permissionsGranted:false,historicalOnly:true,matchKind:exact?"EXPLICIT_REFERENCE":"TEXTUAL_CANDIDATE",methods,issues,candidatePaths,requiresCurrentVerification:true};
}
function qualifyWorkContext(g,work,sourceCommit){
 const fail=reason=>({status:reason,matching:[],changed:[],missing:[],noLongerOpen:[],permissionsGranted:false});
 if(!g||g.sourceCommit!==sourceCommit||!work||work.sourceCommit!==sourceCommit||!Array.isArray(g.prs)||!Array.isArray(work.pullRequests))return fail("STALE_OR_MISSING");
 const index=new Map(),rows=new Map();
 for(const p of g.prs){if(!Number.isSafeInteger(p.number)||p.number<1||index.has(p.number))return fail("INVALID_OR_DUPLICATE_PR");index.set(p.number,p);}
 for(const p of work.pullRequests){if(!Number.isSafeInteger(p.number)||p.number<1||rows.has(p.number))return fail("INVALID_OR_DUPLICATE_PR");rows.set(p.number,p);}
 const matching=[],changed=[],missing=[],noLongerOpen=[];
 for(const p of index.values()){if(p.state!=="open")continue;let row=rows.get(p.number);if(!row){missing.push(p.number);continue;}if(!/^[a-f0-9]{40}$/.test(p.head??"")||p.head!==row.headSha||p.updatedAt!==row.updatedAt||p.draft!==row.draft){changed.push(p.number);continue;}matching.push(row);}
 for(const p of rows.values())if(index.get(p.number)?.state!=="open")noLongerOpen.push(p.number);
 return {status:changed.length||missing.length||noLongerOpen.length?"METADATA_DRIFT":"SNAPSHOT_MATCH_NOT_LIVE",matching,changed,missing,noLongerOpen,permissionsGranted:false};
}
function workQualificationSummary(q){return {status:q.status,matchingCount:q.matching.length,changed:q.changed,missing:q.missing,noLongerOpen:q.noLongerOpen,permissionsGranted:false};}
function resolveKnowledgeDimension(experience,query){
 const empty=status=>({status,states:[],families:[],permissionsGranted:false,requiresTargetedVerification:true});
 const f=experience?.framework,i=f?.identityAndTracking,m=i?.relationalModel;
 if(experience?.permissionsGranted!==false||f?.authorityIssue!==529||f?.continuityId!=="WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"||!Array.isArray(i?.logicalStates)||!Array.isArray(i?.interventionTaxonomy?.families)||!Array.isArray(m?.objectives)||!Array.isArray(m?.methodRelations)||typeof query!=="string"||query.length>500)return empty("MISSING_OR_INVALID");
 const norm=v=>String(v??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");
 const term=norm(query);if(!term)return empty("NO_DIRECT_REFERENCE");
 const states=i.logicalStates.filter(x=>[x.id,x.alias,x.name,x.labelFr].some(v=>norm(v)===term)).map(s=>({id:s.id,alias:s.alias,name:s.name,coverage:s.coverage,objectiveIds:m.objectives.filter(x=>x.stateIds?.includes(s.id)).map(x=>x.id),methodIds:m.methodRelations.filter(x=>x.stateIds?.includes(s.id)).map(x=>x.methodId),relationStatus:"CURATED_LINKS_NOT_SEMANTIC_PROOF"}));
 const families=i.interventionTaxonomy.families.filter(x=>[x.id,x.name].some(v=>norm(v)===term)).map(s=>({id:s.id,name:s.name,methodIds:m.methodRelations.filter(x=>x.familyIds?.includes(s.id)).map(x=>x.methodId),relationStatus:"CURATED_LINKS_NOT_SEMANTIC_PROOF"}));
 if(!states.length&&!families.length)return empty("NO_DIRECT_REFERENCE");
 return {status:"DIRECT_KNOWLEDGE_REFERENCE",states,families,permissionsGranted:false,requiresTargetedVerification:true,automaticAcquisitionOrMutation:false};
}
function githubRepository(text){
 const repo=/^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([a-z0-9._-]{1,104})\/?$/i.exec(text);
 const name=repo?.[2].replace(/\.git$/i,"");
 if(!name||name.length>100||/^\.+$/.test(name)||repo[1].includes("--"))throw Error("INVALID_OR_UNSUPPORTED_GITHUB_URL");
 return repo[1]+"/"+name;
}

// The caller reads the expected commit and tree through its authorized connector.
// Tree integrity does not attest repository ownership, commit provenance or access.
export function inspectRepository(input,data){
 const repository=githubRepository(input),t=data?.tree;
 const sha=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
 if(typeof data?.repository!=="string"||data.repository.toLowerCase()!==repository.toLowerCase()||
    !sha(data.expectedCommit)||data.expectedCommit!==t?.commitSha)throw Error("REPOSITORY_IDENTITY_MISMATCH");
 if(!sha(t.treeSha)||t.recursive!==true||t.truncated!==false||t.localTruncated||t.upstreamTruncated||
    !Array.isArray(t.entries)||t.entries.length!==t.returnedCount||t.entries.length>100000)throw Error("GIT_TREE_INCOMPLETE");
 const paths=new Map(),children=new Map([["",[]]]);
 for(const x of t.entries){
  const validMode=x?.type==="tree"?x.mode==="040000":x?.type==="commit"?x.mode==="160000":x?.type==="blob"&&["100644","100755","120000"].includes(x.mode);
  if(!validMode||!sha(x.sha)||typeof x.path!=="string"||x.path.length>4096||paths.has(x.path)||
     x.path.split("/").some(v=>!v||v==="."||v===".."||/[\0\\\r\n]/.test(v)))throw Error("GIT_TREE_ENTRY_INVALID");
  paths.set(x.path,x);
  if(x.type==="tree")children.set(x.path,[]);
 }
 for(const x of paths.values()){
  const i=x.path.lastIndexOf("/"),name=x.path.slice(i+1),siblings=children.get(i<0?"":x.path.slice(0,i));
  if(!siblings)throw Error("GIT_TREE_PARENT_MISSING");
  siblings.push({name,entry:x,key:Buffer.from(name+(x.type==="tree"?"/":""))});
 }
 for(const [path,items] of children){
  items.sort((a,b)=>Buffer.compare(a.key,b.key));
  const body=Buffer.concat(items.flatMap(({name,entry:x})=>[Buffer.from(x.mode.replace(/^0/,"")+" "+name+"\0"),Buffer.from(x.sha,"hex")]));
  const hash=createHash("sha1").update("tree "+body.length+"\0").update(body).digest("hex");
  if(hash!==(path?paths.get(path).sha:t.treeSha))throw Error("GIT_TREE_DIGEST_MISMATCH");
 }
 const candidates=/^(?:(?:AGENTS|README|CLAUDE|START_HERE|SUIVI|CONTINUITY|PROJECT_CHARTER)\.md|(?:state\/|knowledge\/)?CURRENT_STATE\.json|(?:docs|knowledge)\/(?:README|START_HERE|PROJECT_CHARTER)\.md|\.mcp\/(?:branch-governance|github-first-operational-policy)\.json|docs\/projects\/[A-Z0-9_-]+\/chantiers\/[A-Z0-9_-]+(?:\/subchantiers\/[A-Z0-9_-]+)*\/[A-Z0-9_-]+__(?:CONTINUITY|DOCUMENT_AUTHORITIES|MANDATE)\.md)$/i;
 const authorities=[...paths.values()].filter(x=>x.type==="blob"&&x.mode!=="120000"&&candidates.test(x.path))
  .map(x=>({path:x.path,sha:x.sha,url:"https://github.com/"+repository+"/blob/"+t.commitSha+"/"+x.path})).sort((a,b)=>a.path<b.path?-1:1);
 return {repository,sourceCommit:t.commitSha,sourceTree:t.treeSha,status:"SUPPLIED_TREE_VERIFIED",coverage:"PATHS_ONLY",
  files:t.entries.filter(x=>x.type==="blob").length,directories:children.size-1,authorities,authorityStatus:"CANDIDATES_REQUIRE_READING",
  public:false,permissionsGranted:false,automaticAcquisitionOrMutation:false,requiresTargetedVerification:true};
}

// Resolve exact subjects before token scoring. Never fetch the URL or carry a
// local authority into a different repository. This is a read-only projection.
function exactScope(b,query,experience){
 const repository="Patricked-code/MCP",projectId="WT-PROJECT-MCP-001";
 const text=query.trim(),id=text.toUpperCase();
 const workId="MCP-EXT-CATALOGUE-20261202-02",osint="WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01";
 const workAlias=/^(?:MCPWORK_MODULE|MCP ?WORK)$/i.test(text)||id===workId;
 const outside=(status,requestedRepository=null)=>({status,requestedRepository,permissionsGranted:false,requiresTargetedVerification:true});
 let project=id===projectId;
 if(/^[a-z][a-z0-9+.-]*:\/\//i.test(text)||/^git@/i.test(text)){
  if(/^https:\/\/github\.com\/Patricked-code\/MCP\/(?:issues|pull)\/[1-9]\d*(?:#issuecomment-\d+)?$/i.test(text))return null;
  const requested=githubRepository(text);
  if(requested.toLowerCase()!==repository.toLowerCase())return outside("REPOSITORY_NOT_INDEXED",requested);
  project=true;
 }
 if(!project&&!workAlias&&!/^(?:WT-[A-Z0-9_-]+|[A-Z][A-Z0-9_-]*-\d{8}-\d+)$/i.test(text))return null;
 const s=b["SOURCE_INDEX.json"],g=b["GITHUB_WORK_INDEX.json"],a=b["ARCHITECTURE_INDEX.json"],d=b["CONTINUITY_INDEX.json"],c=b["CAPABILITY_INDEX.json"];
 if(!s?.sourceCommit||[g,a,d,c].some(x=>x?.sourceCommit!==s.sourceCommit))return outside("SOURCE_MISMATCH");
 const base="https://github.com/"+repository;
 const files=new Map(s.files.map(x=>[x.path,x.sha])),groups=new Map();
 for(const x of d.documents){
  if(!/^[a-f0-9]{40}$/.test(x.sha)||files.get(x.path)!==x.sha)continue;
  const parts=x.path.split("/");
  if(parts.slice(0,4).join("/")!=="docs/projects/"+projectId+"/chantiers"||parts.length<6||parts.length%2)continue;
  const ids=parts.slice(4,-1);
  if(ids.some((v,i)=>i%2?v!=="subchantiers":!/^[A-Z0-9_-]+$/.test(v)))continue;
  if(ids.at(-1)!==x.id||parts.at(-1)!==x.id+"__"+x.kind+".md")continue;
  const path=parts.slice(0,-1).join("/");
  if(!groups.has(path))groups.set(path,{id:x.id,parentId:ids.at(-3)??projectId,path,documents:[]});
  groups.get(path).documents.push({...x,url:url(s.sourceCommit,x.path)});
 }
 const workstreams=[...groups.values()].filter(x=>project||x.id===(workAlias?workId:id));
 if(!project&&workstreams.length>1)return outside("AMBIGUOUS_ID");
 if(!project&&!workAlias&&!workstreams.length)return outside("CONTINUITY_NOT_INDEXED");
 const common={repository,projectId,sourceCommit:s.sourceCommit,workstreams,coverage:"SOURCE_SNAPSHOT_ONLY",permissionsGranted:false,requiresTargetedVerification:true};
 if(workAlias){
  const m=experience?.framework?.identityAndTracking?.methodologyReference;
  if(experience?.repository!==repository||experience.permissionsGranted!==false||experience.historicalOnly!==true||
     experience.kind!=="DERIVED_PUBLIC_HISTORICAL_EXPERIENCE_NOT_AUTHORITY"||experience.framework?.authorityIssue!==529||
     m?.issue!==235||m?.pr!==514||m.role!=="REUSABLE_METHOD_SOURCE_NOT_UNIVERSAL_WORKFLOW"||
     !m.provenance?.includes(base+"/pull/514"))return outside("METHOD_SOURCE_NOT_VERIFIED");
  const provenance=[base+"/issues/235#issuecomment-8074766839",base+"/pull/514"];
  return {...common,status:"DOCUMENTED_METHOD_REFERENCE",continuityId:workId,
   method:{role:m.role,issue:m.issue,pr:m.pr,provenance,issueIndexed:g.issues.some(x=>x.number===235),prIndexed:g.prs.some(x=>x.number===514)}};
 }
 if(!project)return {...common,status:"DOCUMENTED_CONTINUITY",continuityId:id,globalDiscovery:id===osint};
 return {...common,status:"REPOSITORY_SNAPSHOT",
  counts:{files:s.files.length,modules:a.modules.length,issues:g.issues.length,pullRequests:g.prs.length,branches:g.branches.length,
   toolsByProfile:Object.fromEntries(c.profiles.map(p=>[p.profile,p.tools.length])),documentedScopes:workstreams.length},
  projectView:{url:"https://github.com/users/Patricked-code/projects/5",provenance:base+"/issues/235#issuecomment-8079684387",access:"NOT_ATTESTED"}};
}

function unobservedScope(scope,query){
 const steps=["Resolve the requested repository or identifier in its authorized source.",
  "Verify repository identity, revision and existing authorities before importing anything. Never create a competing registry."];
 return {sourceCommit:null,query,scope,terms:[],classification:"READ_ONLY_INTERVENTION_BRIEF_STATIC_CANDIDATES",
  intentResolution:{status:"UNOBSERVED_EXPLICIT_REFERENCE",permissionsGranted:false,requiresTargetedVerification:true,
   automaticAcquisitionOrMutation:false,nextAction:steps[0],referenceChecks:[],technicalTerms:[],genericCandidatesAreNotReferenceEvidence:true},
  permissionsGranted:false,public:false,authorities:[],tools:[],modules:[],symbols:[],tests:[],impactSeeds:[],impactModules:[],
  existingWork:{pullRequests:[],branches:[],continuity:[],collisionStatus:"UNKNOWN"},steps,requiresTargetedVerification:true,
  runtime:{status:"UNKNOWN"},frameworkContinuity:{status:"UNKNOWN",permissionsGranted:false},historicalExperience:{methods:[],issues:[],candidatePaths:[],permissionsGranted:false}};
}

function prepare(b,query,links,work,live=null,experience=null){
 if(typeof query!=="string"||!query.trim()||query.length>500)throw Error("INVALID_QUERY");
 const a=b["ARCHITECTURE_INDEX.json"],s=b["SOURCE_INDEX.json"],c=b["CAPABILITY_INDEX.json"],g=b["GITHUB_WORK_INDEX.json"],d=b["CONTINUITY_INDEX.json"],h=a.sourceCommit;
 const scope=exactScope(b,query,experience);
 if(scope&&!scope.repository&&scope.status!=="SOURCE_MISMATCH"){
  const entryPoint=resolveEntryPoint(query,experience?.framework);
  if(entryPoint?.ambiguous===false&&frameworkContinuity(b,query,experience).entryPoint){
    const located=unobservedScope(scope,query);
    located.frameworkContinuity.entryPoint=entryPoint;
    return located;
  }
 }
 if(scope&&!scope.repository){
  const unknown=unobservedScope(scope,query);
  if(scope.status!=="SOURCE_MISMATCH"&&/^WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-WORK-529-20261227-[0-9]{2}$/.test(query)){
    const historicalMatch=frameworkContinuity(b,query,experience).historicalMatch;
    if(historicalMatch?.type==="WORK")unknown.frameworkContinuity.historicalMatch=historicalMatch;
  }
  return unknown;
 }
 const normalize=x=>String(x??"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ");
 const stop=new Set("a au aux avec ce cet cette ces comment dans de des du en et il je la le les leur lui me moi on ou par pas pour que qui se si sur un une vous veut veux ajouter faire creer integrer modifier corriger developper fonctionnalite fonction fonctions outil outils nouveau nouvelle mcp".split(" "));
 const aliases={connexion:["connect","connection","auth"],authentification:["auth","oauth","identity"],deploiement:["deploy","deployment"],gouvernance:["governance","governed"],memoire:["memory","continuity"],tache:["task"],taches:["task"],serveur:["server","runtime"],reprise:["resume","continuity"],registre:["registry"],securite:["security","auth"],recherche:["search","discovery"]};
 const terms=[...new Set(normalize(query).trim().split(/\s+/).filter(t=>t&&!stop.has(t)))];if(!terms.length)throw Error("QUERY_NEEDS_TECHNICAL_SUBJECT");
 const referencePattern=/(?:https:\/\/github\.com\/Patricked-code\/MCP\/(issues|pull)\/|\b(issue|pr|pull request)\s*#?\s*)(\d+)\b/gi;
 const referenceChecks=[...new Map([...query.matchAll(referencePattern)].map(m=>{const kind=/^(issues?|issue)$/i.test(m[1]??m[2])?"issue":"pr",n=Number(m[3]),number=Number.isSafeInteger(n)?n:m[3];return [kind+":"+number,{kind,number}]})).values()];
 const technicalTerms=scope?[]:referenceChecks.length?[...new Set(normalize(query.replace(referencePattern," ")).trim().split(/\s+/).filter(t=>t&&!stop.has(t)))]:terms;
 const score=(...v)=>{const hay=normalize(v.join(" "));return technicalTerms.reduce((n,t)=>n+([t,...(aliases[t]??[])].some(x=>hay.includes(x))?1:0),0);};
 const ranked=(rows,fn,max)=>rows.map(x=>({x,n:fn(x)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,max).map(r=>({...r.x,matchScore:r.n}));
 const candidates=ranked(a.modules.map(path=>({path})),x=>score(x.path),25);
 const symbols=ranked(a.symbols,x=>score(x.name,x.path),40);
 const toolProfiles=c.profiles.flatMap(p=>p.tools.map(t=>({...t,profile:p.profile})));
 const tools=ranked(toolProfiles,x=>score(x.name),40);
 const sourceLinksCurrent=links?.sourceCommit===h&&Array.isArray(links.tools);
 const sourceRefs=sourceLinksCurrent?new Map(links.tools.map(x=>[x.name,x.locations])):new Map();
 const history=historicalKnowledge(b,scope?.method?"PR 514":scope?.globalDiscovery?"issue 529":scope?"":query,experience);
 const known=new Set(a.modules),paths=[...new Set([...history.candidatePaths,...tools.flatMap(t=>(sourceRefs.get(t.name)??[]).map(r=>r.path)),...candidates.map(x=>x.path),...symbols.map(x=>x.path)].filter(p=>known.has(p)))];
 const seeds=paths.slice(0,12), visited=new Set(seeds),queue=[...seeds];for(let i=0;i<queue.length;i++)for(const e of a.imports)if(e.to===queue[i]&&!visited.has(e.from)){visited.add(e.from);queue.push(e.from);}
 const url=(p,line)=>"https://github.com/Patricked-code/MCP/blob/"+h+"/"+p.split("/").map(encodeURIComponent).join("/")+(line?"#L"+line:"");
 const tests=[...new Set(a.testImports.filter(e=>visited.has(e.source)).map(e=>e.test))].sort();
 const workQualification=qualifyWorkContext(g,work,h),workStatus=workQualification.status==="SNAPSHOT_MATCH_NOT_LIVE"?"MATCHES_SOURCE_SNAPSHOT_NOT_LIVE":workQualification.status;
 const metaCurrent=workQualification.status==="SNAPSHOT_MATCH_NOT_LIVE"||workQualification.status==="METADATA_DRIFT";
 const indexed=new Map(g.prs.filter(p=>p.state==="open").map(p=>[p.number,p]));
 // A project or global OSINT restart needs the full qualified collision set.
 // Only an explicit reference is a subject candidate. Neither implies ownership.
 const globalScope=scope?.status==="REPOSITORY_SNAPSHOT"||scope?.globalDiscovery;
 const mentions=p=>(p.title+" "+p.head).toUpperCase().split(/[^A-Z0-9_-]+/).includes(scope?.continuityId)||
  (scope?.globalDiscovery&&/#529\b/.test(p.title))||(scope?.method&&p.number===scope.method.pr);
 const prCandidates=scope?workQualification.matching.filter(p=>globalScope||mentions(p)).map(p=>({...p,
  matchKind:mentions(p)?"EXPLICIT_REFERENCE_CANDIDATE":"REPOSITORY_COLLISION_CHECK"})):ranked(workQualification.matching,p=>score(p.title,p.head),20);
 const branchCandidates=ranked(g.branches,p=>score(p.name),20);
 const continuity=scope?scope.workstreams.flatMap(w=>w.documents):ranked(d.documents,x=>score(x.id,x.path),20).map(x=>({...x,url:url(x.path)}));
 const fileSet=new Set(s.files.map(x=>x.path));
 const authorities=["AGENTS.md","CLAUDE.md","README.md","SUIVI.md",".mcp/branch-governance.json",".mcp/github-first-operational-policy.json","docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md",".github/workflows/mcp-ci.yml",".github/workflows/mcp-deploy.yml","src/index.ts","src/server.ts"].filter(p=>fileSet.has(p)).map(path=>({path,url:url(path)}));
 const framework=frameworkContinuity(b,query,experience);
 for(const x of referenceChecks){
  const indexed=(x.kind==="issue"?g.issues:g.prs)?.some(y=>y.number===x.number);
  const historical=x.kind==="issue"?history.issues.some(y=>y.number===x.number)||(framework.directMatch&&x.number===529):history.methods.some(y=>(y.prNumbers??[]).includes(x.number));
  x.status=indexed?"OBSERVED_IN_INDEX_SNAPSHOT":historical?"HISTORICAL_REFERENCE_ONLY":"NOT_OBSERVED";
 }
 const missingRefs=referenceChecks.filter(x=>x.status==="NOT_OBSERVED");
 const candidateCounts={tools:tools.length,modules:paths.length,symbols:symbols.length,methods:history.methods.length,issues:history.issues.length,pullRequests:prCandidates.length,branches:branchCandidates.length,continuity:continuity.length};
 const knowledgeReference=resolveKnowledgeDimension(experience,query);
 const candidateFound=Object.values(candidateCounts).some(n=>n>0)||referenceChecks.some(x=>x.status!=="NOT_OBSERVED");
 const resolutionStatus=scope&&!framework.directMatch?scope.status:missingRefs.length?(missingRefs.length===referenceChecks.length?"UNOBSERVED_EXPLICIT_REFERENCE":"PARTIALLY_OBSERVED_EXPLICIT_REFERENCES"):framework.directMatch?"DIRECT_FRAMEWORK_REFERENCE":knowledgeReference.status==="DIRECT_KNOWLEDGE_REFERENCE"?"DIRECT_KNOWLEDGE_REFERENCE":candidateFound?"CANDIDATES_REQUIRE_TARGETED_VERIFICATION":"NO_CANDIDATE";
 const intentResolution={status:resolutionStatus,technicalTerms,referenceChecks,candidateCounts,knowledgeReference,multipleMethodCandidates:history.methods.length>1,sourceLinksStatus:sourceLinksCurrent?"MATCHES_SOURCE_SNAPSHOT":"STALE_OR_MISSING",workStatus,workQualification:workQualificationSummary(workQualification),historicalStatus:history.status,runtimeStatus:live?.status??"UNKNOWN",genericCandidatesAreNotReferenceEvidence:true,permissionsGranted:false,requiresTargetedVerification:true,automaticAcquisitionOrMutation:false,nextAction:missingRefs.length?"Verify only the unobserved explicit references in the authorized GitHub authority; absence from the index is not proof of nonexistence.":resolutionStatus==="NO_CANDIDATE"?"Clarify the technical subject if necessary; acquire only the missing scope from authorized sources and checkpoint verified findings.":"Qualify the relevant candidates and fresh authority before choosing reuse, extension or implementation; acquire only the missing evidence."};
 return {sourceCommit:h,query,terms,integrity:b.integrity,...(scope?{scope}:{}),classification:"READ_ONLY_INTERVENTION_BRIEF_STATIC_CANDIDATES",intentResolution,permissionsGranted:false,public:live===null,sourceLinkCoverage:sourceLinksCurrent?links.coverage:"STALE_OR_MISSING",workCoverage:workQualification.status==="SNAPSHOT_MATCH_NOT_LIVE"?work.coverage:workQualification.status,workObservedAt:metaCurrent?work.observedAt:null,openPRCountIndexed:indexed.size,tools:tools.map(t=>({...t,sourceLocations:(sourceRefs.get(t.name)??[]).map(r=>({...r,url:url(r.path,r.line)})),runtimeStatus:live?.rows?.find(r=>r.name===t.name)?.status??"UNKNOWN"})),modules:paths.map(path=>({path,url:url(path)})),symbols:symbols.map(x=>({...x,url:url(x.path,x.line)})),impactSeeds:seeds,impactTruncated:paths.length>seeds.length,impactModules:[...visited].sort().map(path=>({path,url:url(path)})),tests:tests.map(path=>({path,url:url(path)})),frameworkContinuity:framework,historicalExperience:history,existingWork:{pullRequests:prCandidates,branches:branchCandidates,continuity,collisionStatus:"REQUIRES_FRESH_OWNERSHIP_AND_CHANGED_FILES_CHECK"},runtime:live?{status:live.status,observedAt:live.observedAt??null}: {status:"UNKNOWN"},authorities,steps:["Verify exact current main SHA and projection freshness.","Review candidates; confirm actual registrations, contracts, implementation and reuse before adding code.","Check open PR changed files, ownership and collisions in the native authorities; never infer permission from this brief.","Select one existing governed admission and exact work scope.","Implement and test on the authorized GitHub work branch; preserve contracts and add targeted and regression tests.","Run exact-head CI and independent review; merge only after required gates.","Use the existing governed deploy workflow from main; re-attest S1/runtime revision, health and contracts.","Allow the canonical publisher to refresh knowledge; preserve checkpoints and verify derived views."],requiresTargetedVerification:true};
}
function osintRelations(experience){
 const f=experience?.framework,r=f?.identityAndTracking,g=r?.relationalModel;
 if(!g||f.authorityIssue!==529||experience.permissionsGranted!==false)throw Error("RELATIONAL_MODEL_INVALID");
 const nodes=new Map(),edges=new Map(),root=f.continuityId;
 const add=(id,kind,label,status="")=>{if(typeof id!=="string"||!id)throw Error("INVALID_NODE");if(!nodes.has(id))nodes.set(id,{id,kind,label:String(label),status:String(status??"")});return id};
 const edge=(from,to,relation)=>{if(!nodes.has(from)||!nodes.has(to))throw Error("UNRESOLVED_EDGE "+from+" "+to);edges.set(JSON.stringify([from,to,relation]),{from,to,relation})};
 const issue=n=>"ISSUE-"+n,pr=n=>"PR-"+n,source=p=>"SOURCE:"+p,entry=p=>"ENTRY:"+p,method=m=>"METHOD:"+m,ev=u=>"EVIDENCE:"+u,commit=s=>"COMMIT:"+s,prompt=root+"-PROMPT";
 add(f.projectId,"project","Projet MCP","DOCUMENTARY_CANDIDATE");add(root,"chantier",f.name,f.classification);edge(f.projectId,root,"parent_direct");
 for(const i of experience.issues)add(issue(i.number),"issue","#"+i.number+" "+i.title,i.state);
 edge(root,issue(529),"autorite_propre");edge(root,issue(441),"origine_historique_non_parent");
 for(const m of experience.methods)for(const n of m.prNumbers)add(pr(n),"pr","PR #"+n,"HISTORICAL_REFERENCE");
 for(const a of r.relatedAuthorityRefs)if(a.pr)add(pr(a.pr),"pr","PR #"+a.pr,a.observedState??a.observedGitHubState??"REFERENCE");
 for(const i of experience.issues)for(const ref of i.explicitReferences??[]){const match=/^(issue|pr):(\d+)$/.exec(ref);if(match){const n=Number(match[2]),target=match[1]==="issue"?issue(n):pr(n);if(!nodes.has(target))add(target,match[1],"#"+n+" "+match[1],"UNRESOLVED_REFERENCE");edge(issue(i.number),target,"reference_explicite_non_semantique");}}
 for(const a of r.relatedAuthorityRefs){if(a.issue&&nodes.has(issue(a.issue)))edge(root,issue(a.issue),a.type.toLowerCase());if(a.pr)edge(root,pr(a.pr),a.type.toLowerCase());}
 for(const s of [...f.sources,...r.sourceAuthorities])add(source(s.path),"source",s.path,"PINNED_SOURCE_BLOB");
 for(const p of r.entryPoints)add(entry(p.path),"entry",p.path,"EXPOSURE_REFERENCE");
 for(const x of r.logicalSubworkstreams){add(x.id,"axis",x.alias+" "+x.title);edge(root,x.id,"axe");}
 for(const l of r.logicalLots){add(l.id,"lot",l.alias+" "+l.title,l.status);edge(l.parentId,l.id,"lot");}
 for(const s of r.logicalStates){add(s.id,"state",s.alias+" "+s.name,s.coverage);edge(root,s.id,"dimension");}
 for(const f of r.interventionTaxonomy.families){add(f.id,"family",f.id+" "+f.name,"PROPOSED_OPEN_TAXONOMY");edge(root,f.id,"famille");}
 for(const o of g.objectives){add(o.id,"objective",o.title,o.status);edge(root,o.id,"objectif");for(const l of o.lotIds)edge(o.id,l,"mobilise");for(const s of o.stateIds)edge(o.id,s,"couvre");}
 for(const d of g.decisions)add(d.id,"decision",d.title,d.status);
 for(const d of g.directions){add(d.id,"direction",d.title,d.status);edge(d.objectiveId,d.id,"orientation");for(const x of d.decisionIds)edge(d.id,x,"decision");}
 const evidence=(from,url)=>{if(!url)return;add(ev(url),"evidence",url,"REFERENCE_NOT_CURRENT_VERDICT");edge(from,ev(url),"preuve_ou_provenance")};
 for(const d of g.decisions){if(d.supersedes)edge(d.id,d.supersedes,"remplace_sans_effacer");evidence(d.id,d.evidence);}
 for(const i of g.instructions){add(i.id,"instruction",i.title,i.status);edge(i.decisionId,i.id,"instruction");edge(i.id,i.lotId,"applique_au_lot");}
 for(const m of g.messages){add(m.id,"message",m.summary,m.status);edge(root,m.id,"demande_paraphrasee");if(m.previous)edge(m.previous,m.id,"chronologie");edge(m.id,m.decisionId,"cadrage");evidence(m.id,m.evidence);}
 for(const c of f.continuity.initialCheckpoints){add(c.id,"checkpoint",c.id.slice(root.length+1)+" "+c.event,"HISTORICAL_CHECKPOINT");edge(root,c.id,"checkpoint");evidence(c.id,c.evidence);}
 for(const c of f.continuity.initialCheckpoints)if(c.previous)edge(c.previous,c.id,"suite_chronologique");
 for(const group of r.checkpointCommitGroups)for(const c of group.commits){add(commit(c.sha),"commit",c.sha,"COMMIT_REFERENCE");edge(group.checkpointId,commit(c.sha),"commit");}
 for(const p of g.lotPlans){add(p.id,"plan",p.action,p.status);edge(p.lotId,p.id,"plan");for(const o of p.objectiveIds)edge(o,p.id,"contribue");}
 const ordered=g.lotPlans.filter(p=>p.executionOrder!==undefined);
 if(ordered.length){
  const byLot=new Map(g.lotPlans.map(p=>[p.lotId,p]));
  if(ordered.length!==g.lotPlans.length||byLot.size!==g.lotPlans.length||new Set(ordered.map(p=>p.executionOrder)).size!==ordered.length)throw Error("PLAN_ORDER_INCOMPLETE_OR_DUPLICATE");
  for(const p of ordered){
   if(!Number.isSafeInteger(p.executionOrder)||p.executionOrder<1||p.executionOrder>ordered.length||!Array.isArray(p.prerequisiteLotIds)||!Array.isArray(p.evidenceRefs)||new Set(p.prerequisiteLotIds).size!==p.prerequisiteLotIds.length)throw Error("PLAN_ORDER_INVALID");
   for(const lotId of p.prerequisiteLotIds){const prerequisite=byLot.get(lotId);if(!prerequisite||prerequisite.executionOrder>=p.executionOrder)throw Error("PLAN_PREREQUISITE_INVALID");edge(lotId,p.id,"prerequis_planifie");}
   for(const ref of p.evidenceRefs){if(typeof ref!=="string"||!/^https:\/\/github\.com\/Patricked-code\/MCP\/issues\/(441|529)#issuecomment-\d+$/.test(ref))throw Error("PLAN_EVIDENCE_INVALID");evidence(p.id,ref);}
  }
 }
 for(const w of g.work){add(w.id,"work",w.title,w.status);edge(w.lotId,w.id,"travail");if(w.checkpointId)edge(w.id,w.checkpointId,"trace");}
 for(const d of g.deliverables){add(d.id,"deliverable",d.title,d.status);edge(d.workId,d.id,"livrable");if(d.checkpointId)edge(d.id,d.checkpointId,"trace");if(d.reference&&nodes.has(entry(d.reference)))edge(d.id,entry(d.reference),"expose");else if(d.reference?.startsWith("https://"))evidence(d.id,d.reference);}
 for(const v of g.validationRecords){add(v.id,"validation",v.title,v.status);edge(root,v.id,"validation");if(v.checkpointId)edge(v.id,v.checkpointId,"trace");}
 for(const v of g.risks){add(v.id,"risk",v.title,v.status);edge(v.lotId,v.id,"risque");}
 for(const m of experience.methods){add(method(m.id),"method",m.title,m.status);edge(root,method(m.id),"methode_capitalisee");for(const n of m.issueNumbers)edge(method(m.id),issue(n),"source_issue");for(const n of m.prNumbers)edge(method(m.id),pr(n),"source_pr");for(const u of m.provenance)evidence(method(m.id),u);for(const p of m.paths){add(source(p),"source",p,"STATIC_PATH_CANDIDATE");edge(method(m.id),source(p),"positionnement_candidat");}}
 for(const m of g.methodRelations){for(const l of m.lotIds)edge(l,method(m.methodId),"methode_candidate");for(const s of m.stateIds)edge(s,method(m.methodId),"methode_candidate");for(const f of m.familyIds)edge(f,method(m.methodId),"methode_candidate");}
 for(const n of nodes.values()){if(n.kind==="source")edge(root,n.id,"source_referencee");if(n.kind==="entry")edge(root,n.id,"point_entree");if(n.kind==="issue"&&n.id!==issue(529)&&n.id!==issue(441))edge(root,n.id,"issue_observee_ou_reference");if(n.kind==="pr")edge(root,n.id,"pr_referencee");}
 add(prompt,"prompt","Prompt permanent de continuation","ACTIVE");edge(root,prompt,"continuation");edge(prompt,issue(529),"relire_autorite");for(const checkpointId of new Set([...(r.resume.previousResumeRefs??[]),r.resume.latestVerifiedBeforeThisUpdate]))edge(prompt,checkpointId,"point_reprise_historique");edge(prompt,r.resume.latestVerifiedBeforeThisUpdate,"dernier_point_reprise_snapshot");add(r.resume.nextTechnicalCheckpoint,"checkpoint_plan",(r.resume.nextAction||"Prochain checkpoint").slice(0,80),g.additionalCoverage?.historicalDecision?"HISTORICAL":r.resume.nextTechnicalCheckpoint==="TC-35-TERMINAL-CERTIFICATION"?"PENDING":"TO_DO");edge(prompt,r.resume.nextTechnicalCheckpoint,"prochaine_action");
 const allNodes=[...nodes.values()],allEdges=[...edges.values()];
 const safe=s=>String(s).replace(/[&"<>[\]{}|`\\\r\n]/g," ").replace(/\s+/g," ").trim().slice(0,240);
 const mermaid=(ns,es)=>{const index=new Map(ns.map((n,i)=>[n.id,"N"+(i+1)]));const lines=["flowchart TD"];for(const n of ns)lines.push(`  ${index.get(n.id)}["${safe(n.id.startsWith(root+"-")?n.id.slice(root.length+1):n.id)} - ${safe(n.label)}${n.status?" / "+safe(n.status):""}"]`);for(const x of es)lines.push(`  ${index.get(x.from)} -->|${safe(x.relation)}| ${index.get(x.to)}`);return lines.join("\n")+"\n"};
 const subset=(name,kinds,filter=null)=>{const ns=allNodes.filter(n=>kinds.includes(n.kind)&&(!filter||filter(n)));const ids=new Set(ns.map(n=>n.id)),es=allEdges.filter(x=>ids.has(x.from)&&ids.has(x.to));return {name,nodes:ns.length,edges:es.length,mermaid:mermaid(ns,es)}};
 const views=[
 subset("Mandat, objectifs, orientations, décisions et instructions",["project","chantier","objective","direction","decision","instruction","message","axis","lot"]),
 subset("Plans, travaux, livrables, risques et validations",["chantier","axis","lot","plan","work","deliverable","validation","risk","checkpoint"]),
 subset("États, méthodes, lots et familles",["chantier","state","method","lot","family"]),
 subset("Continuité chronologique, commits et prompt",["project","chantier","checkpoint","checkpoint_plan","commit","prompt","issue"],n=>n.kind!=="issue"||[issue(529),issue(441)].includes(n.id)),
 subset("Sources, points d'entrée et méthodes",["chantier","source","entry","method"]),
 ...[0,1,2,3].map((n)=>{const ids=new Set(experience.issues.slice(n*40,(n+1)*40).map(i=>issue(i.number)));return subset("Issues historiques — tranche "+(n+1),["chantier","issue","method"],x=>x.kind!=="issue"||ids.has(x.id))})
 ];
 const er=["erDiagram"];for(const table of g.tables){er.push("  "+table.name+" {");for(const field of table.fields){const type=field.type==="reference"?"string":field.type.replace("?","").replace("text","string").replace("datetime","datetime");er.push(`    ${type} ${field.field}${field.primaryKey&&field.foreignKey?" PK, FK":field.primaryKey?" PK":field.foreignKey?" FK":""}`);}er.push("  }");}
 for(const table of g.tables)for(const field of table.fields)if(field.foreignKey)er.push(`  ${field.foreignKey} ${field.nullable?"|o":"||"}--o{ ${table.name} : "${field.field}"`);
 return {kind:"DERIVED_READ_ONLY_RELATIONAL_GRAPH",permissionsGranted:false,nodeCount:allNodes.length,edgeCount:allEdges.length,tableCount:g.tables.length,nodes:allNodes,edges:allEdges,mermaid:mermaid(allNodes,allEdges),erDiagram:er.join("\n")+"\n",views};
}
function osintMesh(experience,b,links=null,work=null,options={}){
 const base=osintRelations(experience),root=experience.framework.continuityId,rev=b["SOURCE_INDEX.json"]?.sourceCommit;
 const required=["SOURCE_INDEX.json","ARCHITECTURE_INDEX.json","GITHUB_WORK_INDEX.json","HISTORY_INDEX.json","CONTINUITY_INDEX.json","CAPABILITY_INDEX.json"];
 if(!/^[a-f0-9]{40}$/.test(rev??"")||required.some(k=>b[k]?.sourceCommit!==rev))throw Error("MESH_INDEX_SOURCE_MISMATCH");
 const n=new Map(base.nodes.map(x=>[x.id,{...x,provenance:"EXPERIENCE_PATHS.json",sourceRevision:experience.sourceCommit}]));
 const edges=new Map();
 const put=(from,to,relation,provenance,kind,sourceRevision=rev)=>{if(!n.has(from)||!n.has(to))throw Error("MESH_DANGLING "+from+" "+to);edges.set(JSON.stringify([from,to,relation,provenance]),{from,to,relation,provenance,kind,sourceRevision});};
 for(const d of experience.framework.identityAndTracking.relationalModel.decisions)for(const o of d.goalIds??[])put(d.id,o,"sert_objectif","EXPERIENCE_PATHS.json","PARENT_OR_ASSOCIATION",experience.sourceCommit);
 for(const x of base.edges)put(x.from,x.to,x.relation,"EXPERIENCE_PATHS.json",(x.relation.includes("candidate")||x.relation==="prerequis_planifie")?"CANDIDATE_RELEVANCE":x.relation.includes("reference_explicite")?"EXPLICIT_REFERENCE":x.relation==="preuve_ou_provenance"||x.relation==="trace"?"HISTORICAL_EVIDENCE":"PARENT_OR_ASSOCIATION",experience.sourceCommit);
 const add=(id,kind,label,metadata={},provenance="SOURCE_INDEX.json")=>{const old=n.get(id);if(old)n.set(id,{...old,...metadata,canonicalProvenance:provenance,canonicalRevision:rev});else n.set(id,{id,kind,label,...metadata,provenance,sourceRevision:rev});return id};
 const file=p=>"SOURCE:"+p,dir=p=>"DIRECTORY:"+p,sha=s=>"COMMIT:"+s,pr=x=>"PR-"+x,iss=x=>"ISSUE-"+x;
 const layer=k=>{const id="MESH:"+k;add(id,"layer",k,{},"meshContract");put(root,id,"layer","meshContract","PARENT_OR_ASSOCIATION");return id};
 const repo=layer("repository"),arch=layer("architecture"),history=layer("history"),cap=layer("capabilities"),cont=layer("continuity");
 const fileSet=new Set(b["SOURCE_INDEX.json"].files.map(x=>x.path)),dirSet=new Set();
 const ensureDir=p=>{const d=dir(p);if(!dirSet.has(p)){dirSet.add(p);add(d,"directory",p);const parent=p.includes("/")?p.slice(0,p.lastIndexOf("/")):"";put(parent?ensureDir(parent):repo,d,"contains_directory","SOURCE_INDEX.json","SOURCE_CONTAINS");}return d};
 for(const x of b["SOURCE_INDEX.json"].files){const id=add(file(x.path),"source",x.path,{blobSha:x.sha,mode:x.mode,size:x.size,status:"EXACT_GIT_TREE_PATH"});const p=x.path.includes("/")?x.path.slice(0,x.path.lastIndexOf("/")):"";put(p?ensureDir(p):repo,id,"contains_file","SOURCE_INDEX.json","SOURCE_CONTAINS");}
 const fileRef=(p,prov)=>{if(!n.has(file(p))){add(file(p),"source",p,{status:"UNRESOLVED_SOURCE_PATH"},prov);put(repo,file(p),"unresolved_path",prov,"UNRESOLVED");}return file(p)};
 const A=b["ARCHITECTURE_INDEX.json"],ap="ARCHITECTURE_INDEX.json";
 for(const p of A.modules)put(arch,fileRef(p,ap),"module",ap,"STATIC_SYMBOL");
 for(const x of A.imports)put(fileRef(x.from,ap),fileRef(x.to,ap),"static_import",ap,"STATIC_IMPORT");
 const occurrences=new Map();
 const occurrence=(kind,x,label)=>{const key=kind+":"+x.path+":"+x.name+":"+x.line+":"+(x.kind??"");const count=(occurrences.get(key)??0)+1;occurrences.set(key,count);return add(key+":"+count,kind,label,{path:x.path,line:x.line,name:x.name,syntaxKind:x.kind??null,status:"STATIC_SYNTAX_OCCURRENCE"},ap);};
 for(const x of A.symbols)put(fileRef(x.path,ap),occurrence("symbol",x,x.name),"declares_or_contains_symbol",ap,"STATIC_SYMBOL");
 for(const x of A.callCandidates)put(fileRef(x.path,ap),occurrence("call",x,x.name),"contains_call_name",ap,"STATIC_CALL_OCCURRENCE");
 for(const x of A.testImports)put(fileRef(x.test,ap),fileRef(x.source,ap),"test_imports",ap,"STATIC_TEST_IMPORT");
 for(const [i,x] of A.routeSources.entries()){const id=add("ROUTE:"+x.source+":"+x.method+":"+i,"route",x.method+" "+x.source,{status:"STATIC_ROUTE_SOURCE_NOT_ENDPOINT_PROOF"},ap);put(fileRef(x.source,ap),id,"route_source",ap,"STATIC_SYMBOL");}
 const G=b["GITHUB_WORK_INDEX.json"],gp="GITHUB_WORK_INDEX.json";
 const commitRef=(s,prov)=>{if(!/^[a-f0-9]{40}$/.test(s??""))return null;const id=sha(s);if(!n.has(id)){add(id,"commit",s,{status:"SHA_REFERENCE"},prov);put(history,id,"commit_reference",prov,"PUBLIC_METADATA");}return id};
 for(const x of G.issues){const id=add(iss(x.number),"issue","#"+x.number,{canonicalState:x.state,canonicalUpdatedAt:x.updatedAt,url:x.url},gp);put(repo,id,"issue_metadata",gp,"PUBLIC_METADATA");}
 for(const x of G.prs){const id=add(pr(x.number),"pr","PR #"+x.number,{canonicalState:x.state,draft:x.draft,mergedAt:x.mergedAt,canonicalUpdatedAt:x.updatedAt,url:x.url},gp);put(repo,id,"pr_metadata",gp,"PUBLIC_METADATA");const c=commitRef(x.head,gp);if(c)put(id,c,"pr_head",gp,"GIT_HEAD_REFERENCE");}
 for(const x of G.branches){const id=add("BRANCH:"+x.name,"branch",x.name,{protected:x.protected},gp);put(repo,id,"branch_metadata",gp,"PUBLIC_METADATA");const c=commitRef(x.sha,gp);if(c)put(id,c,"branch_head",gp,"GIT_HEAD_REFERENCE");}
 const hp="HISTORY_INDEX.json";let previous=null;for(const s of b[hp].firstParentCommits){const c=commitRef(s,hp);if(!c)throw Error("BAD_HISTORY_SHA");put(history,c,"first_parent_member",hp,"FIRST_PARENT_SEQUENCE");if(previous)put(previous,c,"first_parent",hp,"FIRST_PARENT_SEQUENCE");previous=c;}
 const cp="CONTINUITY_INDEX.json";for(const x of b[cp].documents){const id=add("CONTINUITY:"+x.id,"continuity",x.id,{status:"DOCUMENT_PATH_REFERENCE_ONLY"},cp);put(cont,id,"continuity_reference",cp,"PUBLIC_METADATA");put(id,fileRef(x.path,cp),"continuity_document",cp,"PUBLIC_METADATA");}
 const tp="CAPABILITY_INDEX.json";for(const p of b[tp].profiles){const pid=add("PROFILE:"+p.profile,"profile",p.profile,{catalogueDigest:p.catalogueDigest},tp);put(cap,pid,"profile",tp,"PROFILE_CONTRACT");for(const t of p.tools){const tid=add("TOOL:"+t.name,"tool",t.name,{},tp),cid=add("CONTRACT:"+t.name+":"+t.contractDigest,"contract",t.name,{contractDigest:t.contractDigest},tp);put(pid,cid,"exposes_contract",tp,"PROFILE_CONTRACT");put(cid,tid,"contract_for",tp,"PROFILE_CONTRACT");}}
 if(links?.sourceCommit===rev)for(const t of links.tools??[]){const tid="TOOL:"+t.name;if(!n.has(tid))continue;for(const x of t.locations??[]){const loc=add("TOOL_LOCATION:"+t.name+":"+x.path+":"+x.line,"tool_location",t.name+" @ "+x.path+":"+x.line,{path:x.path,line:x.line,status:"STATIC_NAME_OCCURRENCE_NOT_HANDLER_PROOF"},"TOOL_SOURCE_LINKS.json");put(tid,loc,"name_occurrence","TOOL_SOURCE_LINKS.json","STATIC_TOOL_OCCURRENCE");put(loc,fileRef(x.path,"TOOL_SOURCE_LINKS.json"),"occurs_in","TOOL_SOURCE_LINKS.json","STATIC_TOOL_OCCURRENCE");}}
 const workQualification=qualifyWorkContext(G,work,rev);
 for(const x of workQualification.matching){const id=pr(x.number),branch="BRANCH:"+x.head;if(n.has(id)&&n.has(branch)&&G.prs.find(p=>p.number===x.number)?.head===x.headSha&&G.branches.find(b=>b.name===x.head)?.sha===x.headSha)put(id,branch,"matching_pr_head_branch","WORK_CONTEXT.json","GIT_HEAD_REFERENCE");}
 const contract=experience.framework.identityAndTracking.relationalModel.meshContract;
 for(const x of contract?.observations??[]){const oid=add(x.id,"observation",x.scope,{status:x.status,evidence:x.evidence,sourceRevision:x.sourceRevision},"meshContract.observations");put(root,oid,"observation","meshContract.observations","PARENT_OR_ASSOCIATION");put(oid,x.checkpointId,"observation_checkpoint","meshContract.observations","HISTORICAL_EVIDENCE");}
 for(const x of contract?.changes??[]){const cid=add(x.id,"change",x.scope,{status:x.status,operation:x.operation,beforeRef:x.beforeRef,afterRef:x.afterRef},"meshContract.changes");put(root,cid,"change","meshContract.changes","PARENT_OR_ASSOCIATION");put(cid,x.checkpointId,"change_checkpoint","meshContract.changes","HISTORICAL_EVIDENCE");}
 for(const x of contract?.incidents??[]){const iid=add(x.id,"incident",x.title,{status:x.status},"meshContract.incidents");put(root,iid,"incident","meshContract.incidents","PARENT_OR_ASSOCIATION");put(iid,fileRef(x.evidence,"meshContract.incidents"),"incident_document","meshContract.incidents","HISTORICAL_EVIDENCE");for(const number of x.correctedByPrs??[])if(n.has(pr(number)))put(iid,pr(number),"est_corrige_par","meshContract.incidents","HISTORICAL_EVIDENCE");}
 for(const x of contract?.incidents??[])for(const target of x.blocks??[]){const id=typeof target==="number"?pr(target):fileRef(target,"meshContract.incidents");if(!n.has(id))continue;put(x.id,id,"bloque","meshContract.incidents","HISTORICAL_EVIDENCE");for(const number of x.correctedByPrs??[])if(n.has(pr(number))&&pr(number)!==id)put(pr(number),id,"debloque","meshContract.incidents","HISTORICAL_EVIDENCE");}
 for(const x of experience.framework.continuity?.deliveries??[]){if(!n.has(pr(x.pr)))continue;const from="continuity.deliveries",iid=add("INTEGRATION:PR-"+x.pr,"integration","Fusion de la PR #"+x.pr,{status:"MERGED_NOT_DEPLOYMENT_PROOF"},from),c=commitRef(x.mergeCommit,from);put(root,iid,"integration",from,"PARENT_OR_ASSOCIATION");put(pr(x.pr),iid,"integree_par",from,"HISTORICAL_EVIDENCE");put(iid,c,"commit_integration",from,"HISTORICAL_EVIDENCE");for(const r of x.reviews??[]){const rid=add("REVIEW:"+r.id,"review","Revue "+r.state,{status:r.state,authorType:r.authorType,submittedAt:r.submittedAt},from);put(pr(x.pr),rid,"revue",from,"HISTORICAL_EVIDENCE");const head=commitRef(r.commit,from);if(head)put(rid,head,"commit_relu",from,"HISTORICAL_EVIDENCE");}}
 for(const x of experience.framework.continuity?.publications??[]){const from="continuity.publications",pid=add("PUBLICATION:"+x.commit,"publication","Publication "+x.commit.slice(0,8),{status:"PUBLISHED_SNAPSHOT",publishedAt:x.publishedAt},from);put(root,pid,"publication",from,"PARENT_OR_ASSOCIATION");put(pid,commitRef(x.sourceCommit,from),"source_publiee",from,"HISTORICAL_EVIDENCE");}
 for(const x of contract?.incidents??[]){if(!x.correction)continue;const from="meshContract.incidents",fid=add(x.id.replace("-INC-","-FIX-"),"correction",x.correction.summary,{status:x.status,validation:x.correction.validation},from);put(x.id,fid,"a_pour_correction",from,"HISTORICAL_EVIDENCE");for(const number of x.correctedByPrs??[])if(n.has(pr(number)))put(fid,pr(number),"realisee_par",from,"HISTORICAL_EVIDENCE");}
 const nextAction=experience.framework.continuity?.nextAction;if(nextAction){const from="continuity.nextAction",aid=add(root+"-NEXT-ACTION","next_action",nextAction.text,{status:"CURRENT"},from);put(root,aid,"action_suivante",from,"PARENT_OR_ASSOCIATION");put(aid,fileRef(nextAction.evidence,from),"document",from,"HISTORICAL_EVIDENCE");}
 {let previous=null;for(const x of experience.framework.continuity?.architecture??[]){const from="continuity.architecture",aid=add(root+"-ARCH-"+String(x.order).padStart(2,"0"),"architecture",x.title,{status:x.phase,date:x.date,proof:x.proof},from);put(root,aid,"evolution_architecture",from,"PARENT_OR_ASSOCIATION");if(previous)put(previous,aid,"phase_suivante",from,"HISTORICAL_EVIDENCE");else if(n.has(root+"-STATE-02"))put(root+"-STATE-02",aid,"premiere_phase",from,"PARENT_OR_ASSOCIATION");put(aid,fileRef(x.evidence,from),"document",from,"HISTORICAL_EVIDENCE");previous=aid;}}
 for(const x of experience.framework.continuity?.initialCheckpoints??[]){if(!x.session||!n.has(x.id))continue;const from="continuity.initialCheckpoints.session",sid=add("PARTICIPANT:"+x.session,"participant","Session "+x.session.slice(-8),{status:"DECLARED_BY_CHECKPOINT",role:"AI_SESSION"},from);put(root,sid,"intervenant",from,"PARENT_OR_ASSOCIATION");put(x.id,sid,"redige_par",from,"HISTORICAL_EVIDENCE");}
 {const known=new Map((experience.framework.continuity?.initialCheckpoints??[]).filter(x=>n.has(x.id)).map(x=>[x.evidence,x.id])),from="continuity.complements",message=u=>known.get(u)??add("JOURNAL:"+u.split("-").pop(),"journal_message","Message "+u.split("-").pop(),{status:"PUBLIC_JOURNAL_ENTRY",url:u},from);for(const x of experience.framework.continuity?.complements??[]){const a=message(x.from),b=message(x.to);for(const id of [a,b])if(id.startsWith("JOURNAL:"))put(root,id,"message_journal",from,"PARENT_OR_ASSOCIATION");put(a,b,"complete",from,"EXPLICIT_REFERENCE");}}
 const unresolved=[...n.values()].filter(x=>x.status==="UNRESOLVED_REFERENCE"&&!x.canonicalProvenance||x.status==="UNRESOLVED_SOURCE_PATH");
 const counts={};for(const v of n.values())counts[v.kind]=(counts[v.kind]??0)+1;
 const edgeCounts={};for(const v of edges.values())edgeCounts[v.kind]=(edgeCounts[v.kind]??0)+1;
 const result={kind:"DERIVED_READ_ONLY_MULTISCALE_MESH",permissionsGranted:false,sourceCommit:rev,historicalExperienceRevision:experience.sourceCommit,sourceLinksStatus:links?.sourceCommit===rev?"STATIC_SOURCE_MATCH":"MISSING_OR_STALE",workContextStatus:workQualification.status==="SNAPSHOT_MATCH_NOT_LIVE"?"METADATA_SOURCE_MATCH_NOT_LIVE":workQualification.status==="STALE_OR_MISSING"?"MISSING_OR_STALE":workQualification.status,workQualification:workQualificationSummary(workQualification),nodeCount:n.size,edgeCount:edges.size,counts,edgeCounts,unresolvedReferenceCount:unresolved.length,limitations:["Static syntax is not a resolved call graph.","Git metadata is non-atomic and not live authority.","Historical evidence and candidate relations require targeted verification.","No private runtime observations or permissions exported.","Canonical indexes must be validated by loadBundle before CLI use."]};
 if(options.summary)return result;
 let ns=[...n.values()],es=[...edges.values()];
 if(options.focus){if(!n.has(options.focus))return {...result,status:"FOCUS_NOT_FOUND",focus:options.focus,nodes:[],edges:[]};const depth=options.depth??2;if(!Number.isInteger(depth)||depth<0||depth>5)throw Error("MESH_DEPTH_0_TO_5");const limit=options.limit??250;if(!Number.isInteger(limit)||limit<1||limit>1000)throw Error("MESH_LIMIT_1_TO_1000");const adj=new Map();for(const x of es){for(const [a,b] of [[x.from,x.to],[x.to,x.from]]){if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)}}const seen=new Set([options.focus]);let frontier=[options.focus],truncated=false;for(let i=0;i<depth&&frontier.length;i++){const next=[];for(const a of frontier)for(const b of adj.get(a)??[])if(!seen.has(b)){if(seen.size>=limit){truncated=true;continue;}seen.add(b);next.push(b)}frontier=next;}ns=ns.filter(x=>seen.has(x.id));es=es.filter(x=>seen.has(x.from)&&seen.has(x.to));Object.assign(result,{focus:options.focus,depth,limit,truncated,selectedNodes:ns.length,selectedEdges:es.length});}
 const safe=s=>String(s).replace(/[&"<>[\]{}|`\\\r\n]/g," ").replace(/\s+/g," ").trim().slice(0,200);
 const index=new Map(ns.map((x,i)=>[x.id,"M"+(i+1)]));const lines=["flowchart TD"];for(const x of ns)lines.push(`  ${index.get(x.id)}["${safe(x.id)} - ${safe(x.label)}"]`);for(const x of es)lines.push(`  ${index.get(x.from)} -->|${safe(x.relation)}| ${index.get(x.to)}`);
 return {...result,nodes:ns,edges:es,mermaid:lines.join("\n")+"\n"};
}
function osintMeshDelta(previous,current,limit=100){
 const validate=m=>{
  if(m?.kind!=="DERIVED_READ_ONLY_MULTISCALE_MESH"||m.permissionsGranted!==false||m.focus||!Array.isArray(m.nodes)||!Array.isArray(m.edges)||m.nodes.length!==m.nodeCount||m.edges.length!==m.edgeCount||!/^[a-f0-9]{40}$/.test(m.sourceCommit??""))throw Error("MESH_DELTA_REQUIRES_FULL_VALID_PROJECTION");
  const ids=new Set(m.nodes.map(n=>n.id));if(ids.size!==m.nodeCount||m.edges.some(x=>!ids.has(x.from)||!ids.has(x.to)||!x.provenance||!x.kind))throw Error("MESH_DELTA_INVALID_REFERENCES");
 };
 validate(previous);validate(current);if(!Number.isInteger(limit)||limit<0||limit>1000)throw Error("MESH_DELTA_LIMIT_0_TO_1000");
 const key=e=>JSON.stringify([e.from,e.to,e.relation,e.provenance]);
 const canonical=x=>JSON.stringify(Object.fromEntries(Object.entries(x).filter(([k])=>!["sourceRevision","canonicalRevision"].includes(k)).sort(([a],[b])=>a.localeCompare(b))));
 const diff=(a,b,keyFn)=>{const A=new Map(a.map(x=>[keyFn(x),x])),B=new Map(b.map(x=>[keyFn(x),x]));if(A.size!==a.length||B.size!==b.length)throw Error("MESH_DELTA_DUPLICATE_ID");const counts={added:0,changed:0,notObserved:0,unchanged:0},samples={added:[],changed:[],notObserved:[]};const record=(k,id)=>{counts[k]++;if(samples[k].length<limit)samples[k].push(id)};for(const [id,x] of B){if(!A.has(id))record("added",id);else if(canonical(A.get(id))!==canonical(x))record("changed",id);else counts.unchanged++}for(const id of A.keys())if(!B.has(id))record("notObserved",id);return {counts,samples,sampleLimit:limit}};
 return {kind:"DERIVED_READ_ONLY_MESH_DELTA",permissionsGranted:false,previousSourceCommit:previous.sourceCommit,currentSourceCommit:current.sourceCommit,previousExperienceRevision:previous.historicalExperienceRevision,currentExperienceRevision:current.historicalExperienceRevision,coverageComparable:previous.sourceLinksStatus===current.sourceLinksStatus&&previous.workContextStatus===current.workContextStatus,entities:diff(previous.nodes,current.nodes,n=>n.id),relations:diff(previous.edges,current.edges,key),limitations:["Not observed is not deleted or disproved.","Revision-only changes are represented by the source revision fields, not counted as content changes.","Coverage comparability checks supplement availability only; semantic completeness is not asserted.","No change is applied; retain prior snapshots and checkpoint evidence."]};
}
export {views,search,impact,runtime,prepare,historicalKnowledge,frameworkContinuity,osintRelations,osintMesh,osintMeshDelta,qualifyWorkContext,resolveKnowledgeDimension};
export function loadBundle(dir=fileURLToPath(new URL("../",import.meta.url))){
 const read=n=>readFileSync(resolve(dir,n),"utf8"), digest=s=>createHash("sha256").update(s).digest("hex");
 const m=JSON.parse(read("CURRENT_STATE.json")), {projectionDigest,...body}=m;
 if(m.repository!=="Patricked-code/MCP"||m.kind!=="PUBLIC_SOURCE_KNOWLEDGE_PROJECTION"||m.permissionsGranted!==false||!(/^[a-f0-9]{40}$/).test(m.sourceCommit)||digest(JSON.stringify(body,null,2)+"\\n".replace("\\n","\n"))!==projectionDigest)throw Error("MANIFEST_INVALID");
 const keys=["ARCHITECTURE_INDEX.json","CAPABILITY_INDEX.json","CONTINUITY_INDEX.json","GITHUB_WORK_INDEX.json","HISTORY_INDEX.json","SOURCE_INDEX.json","START_HERE.md"],b={};
 for(const k of keys){const raw=read(k);if(digest(raw)!==m.indexDigests[k])throw Error("INDEX_DIGEST_INVALID: "+k);if(k.endsWith(".json")){b[k]=JSON.parse(raw);if(b[k].sourceCommit!==m.sourceCommit)throw Error("SOURCE_MISMATCH");}}
 const indexes=Object.fromEntries(keys.map(k=>[k,"VERIFIED"])),supplements={};
 for(const k of ["MARKDOWN_INVENTORY.json","discovery/TOOL_SOURCE_LINKS.json","discovery/WORK_CONTEXT.json"]){
  try{
   const raw=read(k);
   if(digest(raw)!==m.indexDigests[k]){indexes[k]="DIGEST_MISMATCH";continue;}
   const value=JSON.parse(raw);
   if(value.sourceCommit!==m.sourceCommit){indexes[k]="SOURCE_MISMATCH";continue;}
   indexes[k]="VERIFIED";
   if(k.startsWith("discovery/"))supplements[k.slice(10)]=value;
  }catch{indexes[k]="MISSING_OR_INVALID";}
 }
 const integrity={indexes,permissionsGranted:false,status:Object.values(indexes).every(v=>v==="VERIFIED")?"VERIFIED":"PARTIAL"};
 Object.defineProperties(b,{integrity:{value:integrity},supplements:{value:supplements}});
 return b;
}
function readSupplement(b,name){
 if(name!=="EXPERIENCE_PATHS.json")return b.supplements[name]??null;
 try{return JSON.parse(readFileSync(fileURLToPath(new URL(name,import.meta.url)),"utf8"));}catch{return null;}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{const [mode,...args]=process.argv.slice(2),b=mode==="repository"?null:loadBundle();let out;
 if(mode==="repository"){
  if(args.length!==2||args[0]!=="--tree-stdin")throw Error("REPOSITORY_TREE_STDIN_REQUIRED");
  githubRepository(args[1]);
  let input;
  try{input=JSON.parse(readFileSync(0,"utf8"));}catch{throw Error("GIT_TREE_INPUT_INVALID");}
  out=inspectRepository(args[1],input);
 }else if(mode==="integrity")out=b.integrity;
 else if(mode==="search")out=search(b,args.join(" "));else if(mode==="impact")out=impact(b,args);else if(mode==="views")out=views(b);else if(mode==="mesh-delta"){if(args.length)throw Error("MESH_DELTA_INPUT_STDIN_ONLY");const previous=JSON.parse(readFileSync(0,"utf8"));const supp=n=>readSupplement(b,n);out=osintMeshDelta(previous,osintMesh(supp("EXPERIENCE_PATHS.json"),b,supp("TOOL_SOURCE_LINKS.json"),supp("WORK_CONTEXT.json")));}else if(mode==="mesh"){const supp=n=>readSupplement(b,n);const opts={};let mermaid=false;while(args.length){const flag=args.shift();if(flag==="--summary")opts.summary=true;else if(flag==="--focus")opts.focus=args.shift();else if(flag==="--depth")opts.depth=Number(args.shift());else if(flag==="--limit")opts.limit=Number(args.shift());else if(flag==="--mermaid")mermaid=true;else throw Error("UNKNOWN_MESH_OPTION "+flag);}out=osintMesh(supp("EXPERIENCE_PATHS.json"),b,supp("TOOL_SOURCE_LINKS.json"),supp("WORK_CONTEXT.json"),opts);if(mermaid&&out.mermaid){console.log(out.mermaid);out=undefined;}}else if(mode==="relations"){const exp=JSON.parse(readFileSync(fileURLToPath(new URL("EXPERIENCE_PATHS.json",import.meta.url)),"utf8"));out=osintRelations(exp);if(args[0]==="--mermaid"){console.log(out.mermaid);out=undefined;}else if(args[0]==="--er"){console.log(out.erDiagram);out=undefined;}}else if(mode==="prepare"){const privateInput=args[0]==="--runtime-stdin";if(privateInput)args.shift();const supplement=n=>readSupplement(b,n);out=prepare(b,args.join(" "),supplement("TOOL_SOURCE_LINKS.json"),supplement("WORK_CONTEXT.json"),privateInput?runtime(b,JSON.parse(readFileSync(0,"utf8"))):null,supplement("EXPERIENCE_PATHS.json"));}else if(mode==="runtime"){if(args.length)throw Error("RUNTIME_INPUT_STDIN_ONLY");out=runtime(b,JSON.parse(readFileSync(0,"utf8")));}else throw Error("Modes: repository --tree-stdin URL | integrity | search QUERY | impact MODULE... | views | prepare [--runtime-stdin] QUERY | relations [--mermaid|--er] | mesh [--summary|--focus ID --depth N --limit N --mermaid] | mesh-delta (previous full mesh JSON stdin) | runtime (private JSON stdin)");if(out!==undefined)console.log(JSON.stringify(out,null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
