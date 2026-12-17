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
function frameworkContinuity(b,query,experience){
 const f=experience?.framework, id="WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01";
 if(!f||f.continuityId!==id||f.authorityIssue!==529||f.parentContinuityId!=="WT-PROJECT-MCP-001"||f.hierarchy?.chantierId!==id||f.hierarchy?.authorityIssue!==529||f.exposureBranch!=="mcp/state/current"||f.authority!=="DERIVED_READ_ONLY_PUBLIC_SOURCE"||experience.permissionsGranted!==false)return {status:"UNKNOWN",permissionsGranted:false};
 const src=b["SOURCE_INDEX.json"],files=new Map(src.files.map(x=>[x.path,x.sha]));
 const references=(f.sources??[]).filter(x=>typeof x.path==="string"&&/^[a-f0-9]{40}$/.test(x.blobSha)&&x.url==="https://github.com/Patricked-code/MCP/blob/"+experience.sourceCommit+"/"+x.path).map(x=>({...x,sourceStatus:files.get(x.path)===x.blobSha?"BLOB_UNCHANGED_IN_INDEX":"CHANGED_OR_UNKNOWN"}));
 const direct=String(query).toUpperCase().includes(id)||/universal intelligent knowledge osint framework/i.test(query)||/(?:\bissue\s*#?\s*529\b|https:\/\/github\.com\/Patricked-code\/MCP\/issues\/529\b)/i.test(query);
 return {status:"HISTORICAL_NAVIGATION_ONLY",continuityId:id,parentContinuityId:f.parentContinuityId,hierarchy:f.hierarchy??null,authorityIssue:529,authorityUrl:"https://github.com/Patricked-code/MCP/issues/529",relatedWorkstreams:f.relatedWorkstreams??[],transfer:f.continuity?.transfer??null,directMatch:direct,identityAndTracking:direct?(f.identityAndTracking??null):null,permissionsGranted:false,dimensions:f.dimensions,archiveCoverage:f.archiveCoverage,references,checkpoints:f.continuity?.initialCheckpoints??[],nextActions:f.nextActions,unknownIntentRule:f.unknownIntentRule,requiresCurrentVerification:true};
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
function prepare(b,query,links,work,live=null,experience=null){
 if(typeof query!=="string"||!query.trim()||query.length>500)throw Error("INVALID_QUERY");
 const a=b["ARCHITECTURE_INDEX.json"],s=b["SOURCE_INDEX.json"],c=b["CAPABILITY_INDEX.json"],g=b["GITHUB_WORK_INDEX.json"],d=b["CONTINUITY_INDEX.json"],h=a.sourceCommit;
 const normalize=x=>String(x??"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ");
 const stop=new Set("a au aux avec ce cet cette ces comment dans de des du en et il je la le les leur lui me moi on ou par pas pour que qui se si sur un une vous veut veux ajouter faire creer integrer modifier corriger developper fonctionnalite fonction fonctions outil outils nouveau nouvelle mcp".split(" "));
 const aliases={connexion:["connect","connection","auth"],authentification:["auth","oauth","identity"],deploiement:["deploy","deployment"],gouvernance:["governance","governed"],memoire:["memory","continuity"],tache:["task"],taches:["task"],serveur:["server","runtime"],reprise:["resume","continuity"],registre:["registry"],securite:["security","auth"],recherche:["search","discovery"]};
 const terms=[...new Set(normalize(query).trim().split(/\s+/).filter(t=>t&&!stop.has(t)))];if(!terms.length)throw Error("QUERY_NEEDS_TECHNICAL_SUBJECT");
 const score=(...v)=>{const hay=normalize(v.join(" "));return terms.reduce((n,t)=>n+([t,...(aliases[t]??[])].some(x=>hay.includes(x))?1:0),0);};
 const ranked=(rows,fn,max)=>rows.map(x=>({x,n:fn(x)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,max).map(r=>({...r.x,matchScore:r.n}));
 const candidates=ranked(a.modules.map(path=>({path})),x=>score(x.path),25);
 const symbols=ranked(a.symbols,x=>score(x.name,x.path),40);
 const toolProfiles=c.profiles.flatMap(p=>p.tools.map(t=>({...t,profile:p.profile})));
 const tools=ranked(toolProfiles,x=>score(x.name),40);
 const sourceLinksCurrent=links?.sourceCommit===h&&Array.isArray(links.tools);
 const sourceRefs=sourceLinksCurrent?new Map(links.tools.map(x=>[x.name,x.locations])):new Map();
 const history=historicalKnowledge(b,query,experience);
 const known=new Set(a.modules),paths=[...new Set([...history.candidatePaths,...tools.flatMap(t=>(sourceRefs.get(t.name)??[]).map(r=>r.path)),...candidates.map(x=>x.path),...symbols.map(x=>x.path)].filter(p=>known.has(p)))];
 const seeds=paths.slice(0,12), visited=new Set(seeds),queue=[...seeds];for(let i=0;i<queue.length;i++)for(const e of a.imports)if(e.to===queue[i]&&!visited.has(e.from)){visited.add(e.from);queue.push(e.from);}
 const url=(p,line)=>"https://github.com/Patricked-code/MCP/blob/"+h+"/"+p.split("/").map(encodeURIComponent).join("/")+(line?"#L"+line:"");
 const tests=[...new Set(a.testImports.filter(e=>visited.has(e.source)).map(e=>e.test))].sort();
 const metaCurrent=work?.sourceCommit===h&&Array.isArray(work.pullRequests);
 const indexed=new Map(g.prs.filter(p=>p.state==="open").map(p=>[p.number,p]));
 const prCandidates=metaCurrent?ranked(work.pullRequests.filter(p=>indexed.get(p.number)?.head===p.headSha),p=>score(p.title,p.head),20):[];
 const branchCandidates=ranked(g.branches,p=>score(p.name),20);
 const continuity=ranked(d.documents,x=>score(x.id,x.path),20).map(x=>({...x,url:url(x.path)}));
 const fileSet=new Set(s.files.map(x=>x.path));
 const authorities=["AGENTS.md","CLAUDE.md","README.md","SUIVI.md",".mcp/branch-governance.json",".mcp/github-first-operational-policy.json","docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md",".github/workflows/mcp-ci.yml",".github/workflows/mcp-deploy.yml","src/index.ts","src/server.ts"].filter(p=>fileSet.has(p)).map(path=>({path,url:url(path)}));
 return {sourceCommit:h,query,terms,classification:"READ_ONLY_INTERVENTION_BRIEF_STATIC_CANDIDATES",permissionsGranted:false,public:live===null,sourceLinkCoverage:sourceLinksCurrent?links.coverage:"STALE_OR_MISSING",workCoverage:metaCurrent?work.coverage:"STALE_OR_MISSING",workObservedAt:metaCurrent?work.observedAt:null,openPRCountIndexed:indexed.size,tools:tools.map(t=>({...t,sourceLocations:(sourceRefs.get(t.name)??[]).map(r=>({...r,url:url(r.path,r.line)})),runtimeStatus:live?.rows?.find(r=>r.name===t.name)?.status??"UNKNOWN"})),modules:paths.map(path=>({path,url:url(path)})),symbols:symbols.map(x=>({...x,url:url(x.path,x.line)})),impactSeeds:seeds,impactTruncated:paths.length>seeds.length,impactModules:[...visited].sort().map(path=>({path,url:url(path)})),tests:tests.map(path=>({path,url:url(path)})),frameworkContinuity:frameworkContinuity(b,query,experience),historicalExperience:history,existingWork:{pullRequests:prCandidates,branches:branchCandidates,continuity,collisionStatus:"REQUIRES_FRESH_OWNERSHIP_AND_CHANGED_FILES_CHECK"},runtime:live?{status:live.status,observedAt:live.observedAt??null}: {status:"UNKNOWN"},authorities,steps:["Verify exact current main SHA and projection freshness.","Review candidates; confirm actual registrations, contracts, implementation and reuse before adding code.","Check open PR changed files, ownership and collisions in the native authorities; never infer permission from this brief.","Select one existing governed admission and exact work scope.","Implement and test on the authorized GitHub work branch; preserve contracts and add targeted and regression tests.","Run exact-head CI and independent review; merge only after required gates.","Use the existing governed deploy workflow from main; re-attest S1/runtime revision, health and contracts.","Allow the canonical publisher to refresh knowledge; preserve checkpoints and verify derived views."],requiresTargetedVerification:true};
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
 for(const w of g.work){add(w.id,"work",w.title,w.status);edge(w.lotId,w.id,"travail");if(w.checkpointId)edge(w.id,w.checkpointId,"trace");}
 for(const d of g.deliverables){add(d.id,"deliverable",d.title,d.status);edge(d.workId,d.id,"livrable");if(d.checkpointId)edge(d.id,d.checkpointId,"trace");if(d.reference&&nodes.has(entry(d.reference)))edge(d.id,entry(d.reference),"expose");else if(d.reference?.startsWith("https://"))evidence(d.id,d.reference);}
 for(const v of g.validationRecords){add(v.id,"validation",v.title,v.status);edge(root,v.id,"validation");if(v.checkpointId)edge(v.id,v.checkpointId,"trace");}
 for(const v of g.risks){add(v.id,"risk",v.title,v.status);edge(v.lotId,v.id,"risque");}
 for(const m of experience.methods){add(method(m.id),"method",m.title,m.status);edge(root,method(m.id),"methode_capitalisee");for(const n of m.issueNumbers)edge(method(m.id),issue(n),"source_issue");for(const n of m.prNumbers)edge(method(m.id),pr(n),"source_pr");for(const u of m.provenance)evidence(method(m.id),u);for(const p of m.paths){add(source(p),"source",p,"STATIC_PATH_CANDIDATE");edge(method(m.id),source(p),"positionnement_candidat");}}
 for(const m of g.methodRelations){for(const l of m.lotIds)edge(l,method(m.methodId),"methode_candidate");for(const s of m.stateIds)edge(s,method(m.methodId),"methode_candidate");for(const f of m.familyIds)edge(f,method(m.methodId),"methode_candidate");}
 for(const n of nodes.values()){if(n.kind==="source")edge(root,n.id,"source_referencee");if(n.kind==="entry")edge(root,n.id,"point_entree");if(n.kind==="issue"&&n.id!==issue(529)&&n.id!==issue(441))edge(root,n.id,"issue_observee_ou_reference");if(n.kind==="pr")edge(root,n.id,"pr_referencee");}
 add(prompt,"prompt","Prompt permanent de continuation","ACTIVE");edge(root,prompt,"continuation");edge(prompt,issue(529),"relire_autorite");edge(prompt,r.resume.latestVerifiedBeforeThisUpdate,"point_reprise_historique");add(r.resume.nextTechnicalCheckpoint,"checkpoint_plan","CP-004 recette et enrichissement","TO_DO");edge(prompt,r.resume.nextTechnicalCheckpoint,"prochaine_action");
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
export {views,search,impact,runtime,prepare,historicalKnowledge,frameworkContinuity,osintRelations};
export function loadBundle(dir=fileURLToPath(new URL("../",import.meta.url))){
 const read=n=>readFileSync(resolve(dir,n),"utf8"), digest=s=>createHash("sha256").update(s).digest("hex");
 const m=JSON.parse(read("CURRENT_STATE.json")), {projectionDigest,...body}=m;
 if(m.repository!=="Patricked-code/MCP"||m.kind!=="PUBLIC_SOURCE_KNOWLEDGE_PROJECTION"||m.permissionsGranted!==false||!(/^[a-f0-9]{40}$/).test(m.sourceCommit)||digest(JSON.stringify(body,null,2)+"\\n".replace("\\n","\n"))!==projectionDigest)throw Error("MANIFEST_INVALID");
 const keys=["ARCHITECTURE_INDEX.json","CAPABILITY_INDEX.json","CONTINUITY_INDEX.json","GITHUB_WORK_INDEX.json","HISTORY_INDEX.json","SOURCE_INDEX.json","START_HERE.md"],b={};
 for(const k of keys){const raw=read(k);if(digest(raw)!==m.indexDigests[k])throw Error("INDEX_DIGEST_INVALID: "+k);if(k.endsWith(".json")){b[k]=JSON.parse(raw);if(b[k].sourceCommit!==m.sourceCommit)throw Error("SOURCE_MISMATCH");}}
 return b;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{const [mode,...args]=process.argv.slice(2),b=loadBundle();let out;if(mode==="search")out=search(b,args.join(" "));else if(mode==="impact")out=impact(b,args);else if(mode==="views")out=views(b);else if(mode==="relations"){const exp=JSON.parse(readFileSync(fileURLToPath(new URL("EXPERIENCE_PATHS.json",import.meta.url)),"utf8"));out=osintRelations(exp);if(args[0]==="--mermaid"){console.log(out.mermaid);out=undefined;}else if(args[0]==="--er"){console.log(out.erDiagram);out=undefined;}}else if(mode==="prepare"){const privateInput=args[0]==="--runtime-stdin";if(privateInput)args.shift();const supplement=n=>{try{return JSON.parse(readFileSync(fileURLToPath(new URL(n,import.meta.url)),"utf8"));}catch{return null;}};out=prepare(b,args.join(" "),supplement("TOOL_SOURCE_LINKS.json"),supplement("WORK_CONTEXT.json"),privateInput?runtime(b,JSON.parse(readFileSync(0,"utf8"))):null,supplement("EXPERIENCE_PATHS.json"));}else if(mode==="runtime"){if(args.length)throw Error("RUNTIME_INPUT_STDIN_ONLY");out=runtime(b,JSON.parse(readFileSync(0,"utf8")));}else throw Error("Modes: search QUERY | impact MODULE... | views | prepare [--runtime-stdin] QUERY | relations [--mermaid|--er] | runtime (private JSON stdin)");if(out!==undefined)console.log(JSON.stringify(out,null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
