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
export {views,search,impact,runtime};
export function loadBundle(dir=fileURLToPath(new URL("../",import.meta.url))){
 const read=n=>readFileSync(resolve(dir,n),"utf8"), digest=s=>createHash("sha256").update(s).digest("hex");
 const m=JSON.parse(read("CURRENT_STATE.json")), {projectionDigest,...body}=m;
 if(m.repository!=="Patricked-code/MCP"||m.kind!=="PUBLIC_SOURCE_KNOWLEDGE_PROJECTION"||m.permissionsGranted!==false||!(/^[a-f0-9]{40}$/).test(m.sourceCommit)||digest(JSON.stringify(body,null,2)+"\\n".replace("\\n","\n"))!==projectionDigest)throw Error("MANIFEST_INVALID");
 const keys=["ARCHITECTURE_INDEX.json","CAPABILITY_INDEX.json","CONTINUITY_INDEX.json","GITHUB_WORK_INDEX.json","HISTORY_INDEX.json","SOURCE_INDEX.json","START_HERE.md"],b={};
 for(const k of keys){const raw=read(k);if(digest(raw)!==m.indexDigests[k])throw Error("INDEX_DIGEST_INVALID: "+k);if(k.endsWith(".json")){b[k]=JSON.parse(raw);if(b[k].sourceCommit!==m.sourceCommit)throw Error("SOURCE_MISMATCH");}}
 return b;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{const [mode,...args]=process.argv.slice(2),b=loadBundle();let out;if(mode==="search")out=search(b,args.join(" "));else if(mode==="impact")out=impact(b,args);else if(mode==="views")out=views(b);else if(mode==="runtime"){if(args.length)throw Error("RUNTIME_INPUT_STDIN_ONLY");out=runtime(b,JSON.parse(readFileSync(0,"utf8")));}else throw Error("Modes: search QUERY | impact MODULE... | views | runtime (private JSON stdin)");console.log(JSON.stringify(out,null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
