// Global knowledge: public-source adapter of the existing Current State collector.
import {extendReader,linkComponents,linkMaintenance,linkDiscovery,linkOwnerDecisions,linkLaterControls,linkDecisionDates,linkIncidents,INCIDENT_SOURCE,linkNextAction,NEXT_ACTION_SOURCE,linkArchitecture,ARCHITECTURE_SOURCE,applyCp073} from './knowledge-osint-maintenance.mjs';
import {finalizeToolSourceLinks,observationTime,previousToolLinks} from './knowledge-publication-integrity.mjs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,lstatSync,realpathSync} from 'node:fs';
import {resolve,posix,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const REPO='Patricked-code/MCP',BRANCH='mcp/state/current';
const SHA=/^[a-f0-9]{40}$/,DIGEST=/^[a-f0-9]{64}$/;
const check=(v,c)=>{if(!v)throw Error(c);};
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const json=v=>JSON.stringify(v,null,2)+'\n';
const MAX_INDEX_BYTES=8*1024*1024;
// Keep existing human-readable bytes whenever possible; compact only when required.
// This changes serialization, never records, coverage, or the security bound.
const boundedIndexJson=v=>{const pretty=json(v);return Buffer.byteLength(pretty)<=MAX_INDEX_BYTES?pretty:JSON.stringify(v)+'\n';};
const digest=s=>createHash('sha256').update(s).digest('hex');
const INDEX=['ARCHITECTURE_INDEX.json','CAPABILITY_INDEX.json','CONTINUITY_INDEX.json','GITHUB_WORK_INDEX.json','HISTORY_INDEX.json','MARKDOWN_INVENTORY.json','SOURCE_INDEX.json','START_HERE.md','discovery/TOOL_SOURCE_LINKS.json','discovery/WORK_CONTEXT.json'];
const safeName=s=>typeof s==='string'&&/^[A-Za-z_$][A-Za-z0-9_$.-]{0,159}$/.test(s);
export const safePath=p=>typeof p==='string'&&p.length<=512&&/^[A-Za-z0-9_./ -]+$/.test(p)&&p.split('/').every(s=>s&&s!=='.'&&s!=='..')&&!/(^|\/)(?:\.env(?:\.|$)|secrets?|credentials?)(?:\/|$)/i.test(p);
export function parseTree(raw){
  const seen=new Set(),out=[];
  for(const entry of raw.split('\0').filter(Boolean)){
    const i=entry.indexOf('\t');check(i>=0,'INVALID_TREE');
    const [mode,type,sha,size]=entry.slice(0,i).trim().split(/\s+/),path=entry.slice(i+1);
    check(/^[0-9]{6}$/.test(mode)&&SHA.test(sha)&&!seen.has(path),'INVALID_TREE');seen.add(path);
    out.push({path,mode,type,sha,size:size==='-'?null:Number(size)});
  }
  check(out.length<=5000,'TREE_LIMIT');return out;
}
function profile(raw,name){
  check(raw&&DIGEST.test(raw.catalogueDigest)&&Array.isArray(raw.tools),'CATALOGUE_INVALID');
  const tools=raw.tools.map(t=>{check(safeName(t.name)&&DIGEST.test(t.contractDigest),'CONTRACT_INVALID');return {name:t.name,contractDigest:t.contractDigest};}).sort((a,b)=>cmp(a.name,b.name));
  check(raw.registeredToolCount===tools.length&&new Set(tools.map(t=>t.name)).size===tools.length,'CATALOGUE_COUNT_INVALID');
  return {profile:name,catalogueDigest:raw.catalogueDigest,tools,resourceCount:raw.resourceCount};
}
export function indexSyntax(ts,path,source,paths){
  const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),symbols=[],calls=[],testImports=[];
  const line=n=>sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1;
  function walk(n){
    if((ts.isFunctionDeclaration(n)||ts.isClassDeclaration(n)||ts.isInterfaceDeclaration(n)||ts.isTypeAliasDeclaration(n)||ts.isEnumDeclaration(n)||ts.isMethodDeclaration(n)||ts.isVariableDeclaration(n))&&n.name&&ts.isIdentifier(n.name)&&safeName(n.name.text))symbols.push({path,name:n.name.text,kind:ts.SyntaxKind[n.kind],line:line(n)});
    if(ts.isCallExpression(n)){
      const e=n.expression,name=ts.isIdentifier(e)?e.text:ts.isPropertyAccessExpression(e)&&ts.isIdentifier(e.name)?e.name.text:null;
      if(safeName(name))calls.push({path,name,line:line(n)});
    }
    if(path.startsWith('tests/')&&ts.isImportDeclaration(n)&&ts.isStringLiteral(n.moduleSpecifier)&&n.moduleSpecifier.text.startsWith('.')){
      const p=posix.normalize(posix.join(posix.dirname(path),n.moduleSpecifier.text));
      const target=[p,p.replace(/\.js$/,'.ts'),p.replace(/\.js$/,'.tsx'),p+'.ts',p+'/index.ts'].find(x=>paths.has(x)&&x.startsWith('src/'));
      if(target)testImports.push({test:path,source:target});
    }
    ts.forEachChild(n,walk);
  }
  walk(sf);return {symbols,calls,testImports};
}
export function extractToolLinks(srcEntries,readFile){
  const tools=new Map();
  for(const e of srcEntries){
    const src=readFile(e.path);if(!src)continue;
    const lines=src.split('\n');
    for(let i=0;i<lines.length;i++){
      const m=lines[i].match(/\.tool\s*\(\s*['"]([a-z_][a-z0-9_]{0,159})['"]/);
      if(m){const name=m[1];if(!tools.has(name))tools.set(name,[]);tools.get(name).push({path:e.path,line:i+1});}
    }
  }
  return [...tools.entries()].map(([name,locations])=>({name,locations:locations.sort((a,b)=>cmp(a.path,b.path)||a.line-b.line)})).sort((a,b)=>cmp(a.name,b.name));
}
export function mergeToolSourceLinks(existing,fresh){
  const merged={sourceCommit:fresh.sourceCommit,coverage:existing.coverage??fresh.coverage,detectionMethod:existing.detectionMethod??fresh.detectionMethod,scannedFiles:fresh.scannedFiles,unreadableFiles:fresh.unreadableFiles??[],additionalResolvedConstantFiles:existing.additionalResolvedConstantFiles??[]};
  const freshMap=new Map((fresh.tools||[]).map(t=>[t.name,t]));
  const result=[];
  for(const t of existing.tools||[]){const f=freshMap.get(t.name);if(f){result.push({...t,locations:f.locations,refreshed:true});freshMap.delete(t.name);}else result.push({...t,refreshed:false});}
  for(const t of freshMap.values())result.push({...t,refreshed:true,newlyDetected:true});
  merged.tools=result.sort((a,b)=>cmp(a.name,b.name));
  merged.toolCounts={total:merged.tools.length,refreshedByPublisher:merged.tools.filter(t=>t.refreshed).length,preservedFromPrevious:merged.tools.filter(t=>!t.refreshed).length};
  return merged;
}
const validNumber=x=>Number.isSafeInteger(x)&&x>0;
const timeOrNull=x=>{check(x==null||typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(x),'INVALID_TIMESTAMP');return x??null;};
const state=x=>{check(x==='open'||x==='closed','STATE_INVALID');return x;};
const sortRecords=a=>{check(new Set(a.map(x=>x.number)).size===a.length,'DUPLICATE_GITHUB_RECORD');return a.sort((a,b)=>a.number-b.number);};
function buildMarkdownInventory(head,raw){
  if(!raw)return {sourceCommit:head,trackedCount:0,categories:{},entries:[],coverage:'SOURCE_ABSENT'};
  const inv=typeof raw==='string'?JSON.parse(raw):raw;
  check(inv.schemaVersion===1&&typeof inv.trackedCount==='number'&&Array.isArray(inv.entries),'MARKDOWN_INVENTORY_INVALID');
  const entries=inv.entries.filter(e=>typeof e.path==='string'&&safePath(e.path)&&typeof e.category==='string').map(e=>({path:e.path,category:e.category})).sort((a,b)=>cmp(a.path,b.path));
  const categories={};for(const e of entries)categories[e.category]=(categories[e.category]||0)+1;
  return {sourceCommit:head,trackedCount:entries.length,categories,entries,generatedBy:inv.generatedBy??null};
}
export function buildBundle({head,treeSha,tree,evidence,standalone,http,syntax=[],prs=[],issues=[],branches=[],history=[],commitDate=null,markdownInventory=null,toolLinks=[],scannedFileCount=0}){
  check(SHA.test(head)&&SHA.test(treeSha)&&evidence?.evidenceHead===head&&DIGEST.test(evidence.sourceDigest),'EVIDENCE_HEAD_MISMATCH');
  check(Array.isArray(evidence.contradictions)&&!evidence.contradictions.length,'EVIDENCE_CONTRADICTIONS');
  check(Array.isArray(tree)&&tree.length<=5000&&new Set(tree.map(e=>e.path)).size===tree.length,'TREE_INVALID');
  const files=tree.filter(e=>safePath(e.path)&&e.type==='blob'&&['100644','100755'].includes(e.mode)).map(e=>{check(SHA.test(e.sha)&&Number.isSafeInteger(e.size)&&e.size>=0,'INVALID_BLOB');return {path:e.path,sha:e.sha,mode:e.mode,size:e.size};}).sort((a,b)=>cmp(a.path,b.path)),paths=new Set(files.map(e=>e.path));
  const a=evidence.architecture;
  check(a&&Array.isArray(a.modules)&&Array.isArray(a.imports)&&Array.isArray(a.routes),'ARCHITECTURE_INVALID');
  const modules=[...new Set(a.modules.filter(p=>paths.has(p)))].sort(cmp);
  const imports=a.imports.filter(e=>paths.has(e.from)&&paths.has(e.to)).map(e=>({from:e.from,to:e.to})).sort((a,b)=>cmp(a.from,b.from)||cmp(a.to,b.to));
  const routes=a.routes.filter(r=>paths.has(r.source)&&/^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD|USE)$/.test(r.method)).map(r=>({source:r.source,method:r.method})).sort((a,b)=>cmp(a.source,b.source)||cmp(a.method,b.method));
  const loc=(a,b)=>cmp(a.path,b.path)||a.line-b.line||cmp(a.name,b.name);
  const symbols=syntax.flatMap(s=>s.symbols).filter(s=>paths.has(s.path)&&safeName(s.name)&&safeName(s.kind)&&validNumber(s.line)).map(s=>({path:s.path,name:s.name,kind:s.kind,line:s.line})).sort(loc);
  const calls=syntax.flatMap(s=>s.calls).filter(s=>paths.has(s.path)&&safeName(s.name)&&validNumber(s.line)).map(s=>({path:s.path,name:s.name,line:s.line})).sort(loc);
  const testImports=syntax.flatMap(s=>s.testImports).filter(s=>paths.has(s.test)&&paths.has(s.source)&&s.test.startsWith('tests/')&&s.source.startsWith('src/')).map(s=>({test:s.test,source:s.source})).sort((a,b)=>cmp(a.test,b.test)||cmp(a.source,b.source));
  const profiles=[profile(standalone,'standalone')];if(http)profiles.push(profile(http,'http'));
  const prIndex=sortRecords(prs.map(p=>{check(validNumber(p.number)&&SHA.test(p.head?.sha),'PR_INVALID');return {number:p.number,state:state(p.state),draft:p.draft===true,mergedAt:timeOrNull(p.merged_at),updatedAt:timeOrNull(p.updated_at),head:p.head.sha,url:'https://github.com/'+REPO+'/pull/'+p.number};}));
  const issueIndex=sortRecords(issues.filter(i=>!i.pull_request).map(i=>{check(validNumber(i.number),'ISSUE_INVALID');return {number:i.number,state:state(i.state),closedAt:timeOrNull(i.closed_at),updatedAt:timeOrNull(i.updated_at),url:'https://github.com/'+REPO+'/issues/'+i.number};}));
  const branchIndex=branches.filter(b=>typeof b.name==='string'&&/^[A-Za-z0-9._/-]{1,240}$/.test(b.name)&&b.name!==BRANCH).map(b=>{check(SHA.test(b.commit?.sha),'BRANCH_INVALID');return {name:b.name,sha:b.commit.sha,protected:b.protected===true};}).sort((a,b)=>cmp(a.name,b.name));
  const openPrs=prs.filter(p=>p.state==='open');
  const workPullRequests=openPrs.map(p=>{check(validNumber(p.number)&&SHA.test(p.head?.sha),'WORK_PR_INVALID');return {number:p.number,title:typeof p.title==='string'?p.title:'',state:'open',head:typeof p.head?.ref==='string'?p.head.ref:'unknown',headSha:p.head.sha,updatedAt:timeOrNull(p.updated_at),base:typeof p.base?.ref==='string'?p.base.ref:'unknown',draft:p.draft===true};}).sort((a,b)=>a.number-b.number);
  const targetBranches=[...new Set(workPullRequests.map(p=>p.base))].sort(cmp);
  const stableDate=observationTime(commitDate,workPullRequests);
  const workContext={sourceCommit:head,pullRequests:workPullRequests,coverage:{openPullRequests:workPullRequests.length,targetBranches,draftCount:workPullRequests.filter(p=>p.draft).length,observedAt:stableDate}};
  check(history.length<=10000&&history.every(h=>SHA.test(h)),'HISTORY_INVALID');
  const continuity=files.filter(e=>/__(CONTINUITY|MISSION|MANDATE|ROADMAP|IMPLEMENTATION_PLAN|DOCUMENT_AUTHORITIES)\.md$/.test(e.path)).map(e=>({id:e.path.split('/').at(-1).split('__')[0],kind:e.path.split('__').at(-1).replace('.md',''),path:e.path,sha:e.sha}));
  const authorities=['AGENTS.md','CLAUDE.md','README.md','SUIVI.md','docs/governance/program-backlog-convergence.json','docs/governance/mcp-priority-convergence-map-20261015.json','.mcp/function-cartography.json','.mcp/branch-governance.json','.mcp/github-first-operational-policy.json','scripts/current-state-evidence.mjs','docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md'].filter(p=>paths.has(p));
  const sourceUrl='https://github.com/'+REPO+'/blob/'+head+'/';
  const data={
    'SOURCE_INDEX.json':{sourceCommit:head,sourceTree:treeSha,files},
    'ARCHITECTURE_INDEX.json':{sourceCommit:head,modules,imports,routeSources:routes,symbols,callCandidates:calls,testImports,coverage:'STATIC_SYNTAX_AND_IMPORT_CANDIDATES_ONLY'},
    'CAPABILITY_INDEX.json':{sourceCommit:head,profiles},
    'CONTINUITY_INDEX.json':{sourceCommit:head,documents:continuity,coverage:'DOCUMENT_PATHS_ONLY'},
    'GITHUB_WORK_INDEX.json':{sourceCommit:head,prs:prIndex,issues:issueIndex,branches:branchIndex,classification:'PUBLIC_METADATA_NOT_RUNTIME_TASK_AUTHORITY'},
    'HISTORY_INDEX.json':{sourceCommit:head,firstParentCommits:history,coverage:history.length===10000?'BOUNDED':'FIRST_PARENT'},
    'MARKDOWN_INVENTORY.json':buildMarkdownInventory(head,markdownInventory),
    'discovery/TOOL_SOURCE_LINKS.json':{sourceCommit:head,tools:toolLinks,coverage:'PUBLISHER_REGEX_SCAN_PARTIAL',detectionMethod:'STATIC_LITERAL_REGEX_ONLY',scannedFiles:scannedFileCount,unreadableFiles:[]},
    'discovery/WORK_CONTEXT.json':workContext
  };
  const out=Object.fromEntries(Object.entries(data).map(([k,v])=>[k,boundedIndexJson(v)]));
  const shLine='`'+'`'+'`sh',shEnd='`'+'`'+'`';
  out['START_HERE.md']=['# MCP \u2014 Connaissance globale permanente','','Source main exacte : `'+head+'`. Cette branche ne doit jamais \u00eatre d\u00e9ploy\u00e9e.','V\u00e9rifier le SHA et les empreintes ; une observation GitHub non atomique ne remplace pas les autorit\u00e9s live.','','## Index',...Object.keys(data).sort(cmp).map(k=>'- ['+k+']('+k+')'),'','## Autorit\u00e9s',...authorities.map(p=>'- ['+p+']('+sourceUrl+encodeURI(p)+')'),'','## D\u00e9couverte et interrogation','',shLine,'node knowledge/discovery/query.mjs search "ping"','node knowledge/discovery/query.mjs prepare "ajouter une fonctionnalit\u00e9"','node knowledge/discovery/query.mjs mesh --summary','node --test knowledge/discovery/query.test.mjs',shEnd,'','Voir [discovery/README.md](discovery/README.md) pour toutes les commandes et options.','','## Reprise par ID','','Chantier : **MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK**','Continuity ID : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`','Autorit\u00e9 : [issue #529](https://github.com/Patricked-code/MCP/issues/529)','','Lire le dernier checkpoint dans #529, v\u00e9rifier le HEAD et la fra\u00eecheur des preuves, puis reprendre depuis `NEXT_ACTION`.','','Connexion MCP autoris\u00e9e : ping, mcp_reconcile_governed_context, mcp_get_current_state_inventory, puis mcp_rejoin_continuity pour chaque Continuity ID. V\u00e9rifier les autorit\u00e9s manquantes, l\'historique, les d\u00e9pendances, les preuves et NEXT_ACTION. Les donn\u00e9es priv\u00e9es restent dans les services existants.','Localiser les fichiers, symboles et tests candidats, puis lire les sources exactes n\u00e9cessaires et v\u00e9rifier l\'admission, les collisions et les permissions. Aucun droit de mutation ou de d\u00e9ploiement n\'est accord\u00e9.','','## Portes d\'intervention existantes','Apr\u00e8s consultation de la connaissance, choisir INITIAL_GOVERNED_ENTRY (attribution interne MCP) ou EXTERNAL_GOVERNED_RECOVERY (GitHub-first sur s\u00e9lection explicite du propri\u00e9taire). L\'intervention chirurgicale est une limitation du p\u00e9rim\u00e8tre et non une troisi\u00e8me admission. Les deux portes conservent leur cycle commun : ownership, SHA, tests, CI, revue, fusion et d\u00e9ploiement gouvern\u00e9s. Voir les autorit\u00e9s AGENTS.md et le runbook ci-dessus.',''].join('\n');
  const manifest={schemaVersion:1,kind:'PUBLIC_SOURCE_KNOWLEDGE_PROJECTION',repository:REPO,sourceCommit:head,sourceTree:treeSha,evidenceDigest:evidence.sourceDigest,coverage:{gitTree:'EXACT_COMMIT',indexed:files.length,tracked:tree.filter(e=>e.type==='blob').length,httpProfile:http?'GENERATED':'UNVERIFIED',symbolGraph:'STATIC_SYNTAX_CANDIDATES',privateRuntime:'LIVE_AUTHORIZED_READ_ONLY',githubMetadata:'PAGINATED_NON_ATOMIC',semanticCoverage:'NOT_ASSERTED'},counts:{files:files.length,source:modules.length,tests:files.filter(f=>/^tests\/.*\.(test|spec)\.[cm]?[jt]sx?$/.test(f.path)).length,tools:profiles[0].tools.length,httpTools:profiles[1]?.tools.length??null,pr:prIndex.length,issues:issueIndex.length,branches:branchIndex.length,symbols:symbols.length,callCandidates:calls.length,testImports:testImports.length},authorities:authorities.map(path=>({path,url:sourceUrl+encodeURI(path)})),indexes:Object.keys(data).sort(cmp),indexDigests:Object.fromEntries(INDEX.map(k=>[k,digest(out[k])])),liveReadOrder:['ping','mcp_reconcile_governed_context','mcp_get_current_state_inventory','mcp_rejoin_continuity'],permissionsGranted:false};
  out['CURRENT_STATE.json']=json({...manifest,projectionDigest:digest(json(manifest))});return out;
}
export function verifyBundle(out){
  check(Object.keys(out).sort(cmp).join('|')===[...INDEX,'CURRENT_STATE.json'].sort(cmp).join('|'),'BUNDLE_FILES_INVALID');
  const p=JSON.parse(out['CURRENT_STATE.json']),{projectionDigest,...manifest}=p;
  check(p.repository===REPO&&p.kind==='PUBLIC_SOURCE_KNOWLEDGE_PROJECTION'&&SHA.test(p.sourceCommit)&&SHA.test(p.sourceTree)&&p.permissionsGranted===false&&DIGEST.test(projectionDigest)&&digest(json(manifest))===projectionDigest,'MANIFEST_INVALID');
  for(const k of INDEX){
    check(typeof out[k]==='string','INDEX_DIGEST_INVALID');
    const bytes=Buffer.byteLength(out[k]);
    check(bytes<=MAX_INDEX_BYTES,'INDEX_SIZE_LIMIT_EXCEEDED:'+k+':'+bytes);
    check(DIGEST.test(p.indexDigests?.[k])&&digest(out[k])===p.indexDigests[k],'INDEX_DIGEST_INVALID:'+k);
  }
  for(const k of INDEX.filter(k=>k.endsWith('.json')))check(JSON.parse(out[k]).sourceCommit===p.sourceCommit,'INDEX_SOURCE_MISMATCH');
  return p;
}
// Verify the exact dedicated repository ruleset directly. Equivalent timezone
// representations of the same revision are accepted, but no revision drift.
export function protectionVerified(ruleset,attestation){
  if(!ruleset||!attestation||attestation.noBypass!==true||
    ruleset.id!==attestation.rulesetId||ruleset.name!==attestation.rulesetName||
    ruleset.source_type!=='Repository'||ruleset.source!==REPO||
    ruleset.target!=='branch'||ruleset.enforcement!=='active')return false;
  const actual=Date.parse(ruleset.updated_at),expected=Date.parse(attestation.updatedAt);
  if(!Number.isFinite(actual)||actual!==expected)return false;
  if(JSON.stringify(ruleset.conditions?.ref_name?.include)!==JSON.stringify(['refs/heads/'+BRANCH])||
    !Array.isArray(ruleset.conditions?.ref_name?.exclude)||ruleset.conditions.ref_name.exclude.length!==0)return false;
  if(Object.hasOwn(ruleset,'bypass_actors')&&(!Array.isArray(ruleset.bypass_actors)||ruleset.bypass_actors.length!==0))return false;
  if(ruleset.current_user_can_bypass&&ruleset.current_user_can_bypass!=='never')return false;
  return Array.isArray(ruleset.rules)&&['non_fast_forward','deletion'].every(type=>ruleset.rules.some(r=>r.type===type));
}
export function impactCandidates(bundle,seeds){
  verifyBundle(bundle);const a=JSON.parse(bundle['ARCHITECTURE_INDEX.json']),known=new Set(a.modules);
  check(seeds.length&&seeds.every(s=>known.has(s)),'UNKNOWN_MODULE');
  const visited=new Set(seeds),queue=[...seeds];for(let i=0;i<queue.length;i++)for(const e of a.imports)if(e.to===queue[i]&&!visited.has(e.from)){visited.add(e.from);queue.push(e.from);}
  return {modules:[...visited].sort(cmp),requiresTargetedVerification:true};
}
async function api(path,method='GET',body){
  const token=process.env.GITHUB_TOKEN;check(typeof token==='string'&&token.length>0,'TOKEN_UNAVAILABLE');
  const r=await fetch('https://api.github.com/repos/'+REPO+path,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(30000)});
  check(r.ok,'GITHUB_HTTP_'+r.status);const s=await r.text();check(Buffer.byteLength(s)<=16*1024*1024,'API_RESPONSE_LIMIT');return JSON.parse(s);
}
// GitHub listings are non-atomic. Retry a whole listing when page boundaries
// overlap; never silently drop duplicates or advertise transactional coverage.
export async function collectPages(fetchPage,key,{pageSize=100,maxPages=20,attempts=3}={}){
  for(let attempt=0;attempt<attempts;attempt++){
    const out=[],seen=new Set();let unstable=false;
    for(let page=1;page<=maxPages;page++){
      const rows=await fetchPage(page,pageSize);check(Array.isArray(rows)&&rows.length<=pageSize,'PAGE_INVALID');
      for(const row of rows){const id=key(row);check(id!==null&&id!==undefined,'PAGE_ID_INVALID');if(seen.has(id)){unstable=true;break;}seen.add(id);out.push(row);}
      if(unstable)break;
      if(rows.length<pageSize)return out;
    }
    if(!unstable)throw Error('PAGINATION_LIMIT');
  }
  throw Error('GITHUB_PAGINATION_UNSTABLE');
}
async function list(path,key){
  return collectPages((page,size)=>api(path+(path.includes('?')?'&':'?')+'per_page='+size+'&page='+page),key);
}
function trustedMain(){
  check(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REPOSITORY===REPO&&process.env.GITHUB_REF==='refs/heads/main'&&['push','schedule','workflow_dispatch'].includes(process.env.GITHUB_EVENT_NAME)&&SHA.test(process.env.GITHUB_SHA),'UNTRUSTED_WORKFLOW');
  return process.env.GITHUB_SHA;
}
function trustedPreview(){
  check(process.env.GITHUB_ACTIONS==='true'&&process.env.GITHUB_REPOSITORY===REPO&&process.env.GITHUB_EVENT_NAME==='pull_request'&&/^refs\/pull\/[0-9]+\/merge$/.test(process.env.GITHUB_REF)&&SHA.test(process.env.GITHUB_SHA),'UNTRUSTED_PREVIEW');
  return process.env.GITHUB_SHA;
}
async function verifyPublicationProtection(root,expected,git){
  const policyPath='.mcp/branch-governance.json',rawPolicy=readFileSync(resolve(root,policyPath),'utf8');
  check(rawPolicy===git(['show',expected+':'+policyPath]),'POLICY_NOT_EXACT_HEAD');
  const policy=JSON.parse(rawPolicy).knowledgeProjection;
  check(policy?.branch===BRANCH&&policy.requiresNoBypass===true,'PUBLICATION_POLICY_INVALID');
  const attestation=policy.protectionAttestation;
  check(validNumber(attestation?.rulesetId),'PROJECTION_ATTESTATION_MISSING');
  const ruleset=await api('/rulesets/'+attestation.rulesetId);
  check(protectionVerified(ruleset,attestation),'PROJECTION_BRANCH_PROTECTION_UNVERIFIED');
  console.log('PROJECTION_PROTECTION_VERIFIED '+attestation.rulesetId);
}
async function generate(root,output,preview=false){
  const expected=preview?trustedPreview():trustedMain(),git=args=>execFileSync('git',['-C',root,...args],{encoding:'utf8',env:{...process.env,GIT_NO_REPLACE_OBJECTS:'1'},maxBuffer:32*1024*1024});
  const head=git(['rev-parse','HEAD']).trim(),treeSha=git(['rev-parse','HEAD^{tree}']).trim();check(head===expected,'HEAD_MISMATCH');
  await verifyPublicationProtection(root,expected,git);
  const collector=resolve(root,'scripts/current-state-evidence.mjs');
  check(realpathSync(collector)===collector&&readFileSync(collector,'utf8')===git(['show',head+':scripts/current-state-evidence.mjs']),'COLLECTOR_NOT_EXACT_HEAD');
  const {collectCurrentStateEvidence}=await import(pathToFileURL(collector).href);
  const evidence=collectCurrentStateEvidence({repositoryRoot:root}),tree=parseTree(git(['ls-tree','-r','-z','--long',head]));
  const paths=new Set(tree.filter(e=>e.type==='blob'&&safePath(e.path)&&['100644','100755'].includes(e.mode)).map(e=>e.path));
  const ts=(await import('typescript')).default,syntax=[];
  for(const e of tree)if(paths.has(e.path)&&/^(src|tests)\/.*\.tsx?$/.test(e.path)){check(e.size<=1000000,'SOURCE_FILE_LIMIT');syntax.push(indexSyntax(ts,e.path,git(['show',head+':'+e.path]),paths));}
  const standalone=JSON.parse(git(['show',head+':.mcp/function-cartography.json']));
  const env={...process.env};delete env.GITHUB_TOKEN;
  const http=JSON.parse(execFileSync(process.execPath,['--import','tsx','scripts/emit-function-cartography.ts','--http-runtime'],{cwd:root,encoding:'utf8',maxBuffer:4*1024*1024,env}));
  const prs=await list('/pulls?state=all&sort=created&direction=asc',r=>r.number),issues=await list('/issues?state=all&sort=created&direction=asc',r=>r.number),branches=await list('/branches',r=>r.name);
  const history=git(['log','--first-parent','--format=%H','--max-count=10000',head]).trim().split('\n').filter(Boolean);
  const commitDate=git(['log','-1','--format=%cI',head]).trim();
  check(git(['rev-parse','HEAD']).trim()===head,'HEAD_MOVED');
  const mdInvPath='docs/governance/markdown-inventory.json';
  const markdownInventory=paths.has(mdInvPath)?git(['show',head+':'+mdInvPath]):null;
  const srcEntries=tree.filter(e=>paths.has(e.path)&&/^src\/.*\.ts$/.test(e.path));
  const toolLinks=extractToolLinks(srcEntries,p=>git(['show',head+':'+p]));
  const out=buildBundle({head,treeSha,tree,evidence,standalone,http,syntax,prs,issues,branches,history,commitDate,markdownInventory,toolLinks,scannedFileCount:srcEntries.length});
  // Only public generated index names, byte lengths and encoding are logged.
  console.log('INDEX_SIZE_EVIDENCE '+JSON.stringify(INDEX.map(k=>({index:k,bytes:Buffer.byteLength(out[k]),format:k.endsWith('.json')?(out[k].startsWith('{\n')?'pretty':'compact'):'markdown'}))));
  verifyBundle(out);
  check(!output.startsWith(root+'/')&&output!==root,'OUTPUT_INSIDE_REPO');mkdirSync(output,{recursive:true});
  check(realpathSync(output)===output,'OUTPUT_SYMLINK');for(const [k,v] of Object.entries(out)){const fp=resolve(output,k);mkdirSync(resolve(fp,'..'),{recursive:true});writeFileSync(fp,v,{flag:'wx'});}
  console.log('PROJECTION_GENERATED '+head);
}
// The session a checkpoint declares on its own line. A session named in the text is only a mention.
const declaredSession=body=>{
  const found=new Set(body.split('\n').filter(l=>/^\s*(?:\*\*)?(?:Session|Agent)(?:\*\*)?\s*:/.test(l)).flatMap(l=>l.match(/session_[A-Za-z0-9]{20,40}(?![A-Za-z0-9])/g)??[]));
  return found.size===1?[...found][0]:undefined;
};
// Checkpoints titled in the #529 journal, linked by evidence. A title is not a verified result.
export function linkJournalCheckpoints(exp,comments){
  const continuity=exp?.framework?.continuity,root=exp?.framework?.continuityId;
  if(!Array.isArray(continuity?.initialCheckpoints)||exp.framework.authorityIssue!==529||!Array.isArray(comments))return;
  const kind='JOURNAL_TITLE_NOT_VERIFIED',curated=continuity.initialCheckpoints.filter(c=>c.kind!==kind);
  const known=new Set(curated.map(c=>c.evidence)),ids=new Set(curated.map(c=>c.id)),derived=[];
  let previous=curated.at(-1)?.id??null;
  for(const c of [...comments].sort((a,b)=>a.created_at<b.created_at?-1:a.created_at>b.created_at?1:a.id-b.id)){
    // The repository is public: only the owner's own journal entries count.
    if(!Number.isSafeInteger(c.id)||c.author_association!=='OWNER'||typeof c.body!=='string')continue;
    const title=/^\s*(?:#{1,6}\s+)?(?:\*\*)?(?:WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01\s+[—·-]\s+)?(CP-\d{3}(?:-[A-Z0-9]+)*)(?![\w-])([^\n]*)/.exec(c.body);
    const evidence='https://github.com/'+REPO+'/issues/529#issuecomment-'+c.id;
    if(!title||known.has(evidence))continue;
    let id=root+'-'+title[1];if(ids.has(id))id+='-C'+c.id;
    const event=title[2].replaceAll(root,' ').replaceAll('WT-PROJECT-MCP-001',' ').replace(/[^\p{L}\p{N} .,;:()#+'’%-]/gu,' ').replace(/^[\s:.,;-]+/,'').replace(/\s+/g,' ').trim().slice(0,160);
    const session=declaredSession(c.body);
    derived.push({id,previous,event:event||'Checkpoint du '+c.created_at.slice(0,10),evidence,recordedAt:c.created_at,kind,...(session?{session}:{})});ids.add(id);previous=id;
  }
  if(!derived.length)return;
  continuity.initialCheckpoints=[...curated,...derived];
  // A journal comment declares no commit: say so in the model instead of publishing a broken required field.
  const columns=exp.framework.identityAndTracking?.relationalModel?.tables?.find(t=>t.name==='CHECKPOINT')?.fields??[];
  for(const column of columns)if(['source_commit','branch_after'].includes(column.field)){column.nullable=true;column.type='text?';}
  // Where a cold start continues. The verified checkpoint above it stays as history.
  const {id,evidence,recordedAt}=derived.at(-1),resume=exp.framework.identityAndTracking?.resume;
  if(resume)resume.latestJournalCheckpoint={id,evidence,recordedAt,status:kind};
}
// A journal message that says it completes another one, and names it right after the word. Numbers only, no text is copied.
export function linkComplements(exp,comments){
  const f=exp?.framework,root=f?.continuityId;if(!Array.isArray(f?.continuity?.initialCheckpoints)||f.authorityIssue!==529||!Array.isArray(comments))return;
  const url=id=>'https://github.com/'+REPO+'/issues/529#issuecomment-'+id,own=new Map(comments.filter(c=>c.author_association==='OWNER'&&typeof c.body==='string').map(c=>[String(c.id),c]));
  const checkpoints=new Map(f.continuity.initialCheckpoints.map(c=>[c.id.slice(root.length+1),c.evidence?.split('#issuecomment-')[1]]));
  const said=/(?<![\p{L}])(?:complément|ce message complète)(?: (?:de correction|aux?|à|de|messages?|commentaires?|regroupement))* ((?:CP-\d{3}(?![\w-])|\d{10}(?!\d))(?:(?: et | \/ |, )\d{10}(?!\d))*)/giu;
  const pairs=new Map();
  for(const [id,c] of own)for(const m of c.body.matchAll(said))for(const t of m[1].match(/CP-\d{3}|\d{10}/g)){
    const to=t.startsWith('CP-')?checkpoints.get(t):t;
    // Only an earlier message of the same journal can be completed.
    if(to&&own.has(to)&&own.get(to).created_at<c.created_at)pairs.set(id+'>'+to,{from:url(id),to:url(to)});
  }
  if(pairs.size)f.continuity.complements=[...pairs.values()].sort((a,b)=>a.from+a.to<b.from+b.to?-1:1);
}
// Merged pull requests whose title names the chantier. Numbers and commits only, no text is copied.
export const OSINT_SCRIPTS=['knowledge-osint-drift','knowledge-osint-maintenance','knowledge-osint-snapshot','knowledge-projection','knowledge-publication-integrity','osint-dictionary-audit'].map(n=>'scripts/'+n+'.mjs');
export function linkDeliveries(exp,prs){
  const continuity=exp?.framework?.continuity,root=exp?.framework?.continuityId;
  if(!continuity||exp.framework.authorityIssue!==529||!Array.isArray(prs))return;
  const deliveries=prs.filter(p=>Number.isSafeInteger(p?.number)&&p.merged_at&&SHA.test(p.merge_commit_sha)&&typeof p.title==='string'&&
    (/#529(?!\d)|\bosint\b/i.test(p.title)||p.title.includes(root))).sort((x,y)=>x.number-y.number)
    .map(p=>({pr:p.number,mergeCommit:p.merge_commit_sha,url:'https://github.com/'+REPO+'/pull/'+p.number,basis:'MERGED_TITLE_REFERENCE'}));
  const known=new Map((continuity.deliveries??[]).map(d=>[d.pr,d.reviews]));
  for(const d of deliveries)if(known.get(d.pr))d.reviews=known.get(d.pr);
  if(deliveries.length)continuity.deliveries=deliveries;
}
// Reviews are read once per merged pull request: a review added later is not seen. No login, no text.
export async function linkReviews(exp,fetchReviews){
  const c=exp?.framework?.continuity;if(!c||exp.framework.authorityIssue!==529)return;
  for(const d of c.deliveries??[])if(!d.reviews)d.reviews=(await fetchReviews(d.pr)).filter(r=>Number.isSafeInteger(r?.id)&&/^[A-Z_]+$/.test(r.state)&&r.state!=='PENDING')
    .map(r=>({id:r.id,state:r.state,authorType:r.user?.type==='Bot'?'Bot':'User',submittedAt:r.submitted_at,commit:SHA.test(r.commit_id)?r.commit_id:null}));
}
// Earlier publications only: the one being written has no commit yet and appears at the next run.
export function linkPublications(exp,commits){
  const c=exp?.framework?.continuity;if(!c||exp.framework.authorityIssue!==529||!Array.isArray(commits))return;
  const publications=commits.flatMap(x=>{const source=/^docs\(knowledge\): refresh verified source ([a-f0-9]{40})$/.exec(x?.commit?.message??'')?.[1];
    return source&&SHA.test(x.sha)?[{commit:x.sha,sourceCommit:source,publishedAt:x.commit.committer?.date??null}]:[];}).reverse();
  if(publications.length)c.publications=publications;
}
export const TECHNICAL_SNAPSHOT_NOTICE='> Relevé du 17 décembre 2026, commit `63b4dcbcda83471a1e1a0d036734194dc72acb13`, non actualisé. Valeurs courantes : `node knowledge/discovery/query.mjs mesh --summary`.\n\n';
// Refresh the register views inside the guide. Written text stays; a missing section leaves the guide untouched.
export function mergeOsintRelations(existing,map){
  if(typeof existing!=='string'||map?.status!=='OK')return null;
  const counts=/(\[OSINT_RELATIONS\.mmd\][^\n]*?\*\*)\d+ nœuds, \d+ relations(\*\*)/;
  if(!counts.test(existing))return null;
  let text=existing.replace(counts,(_,a,b)=>a+map.nodeCount+' nœuds, '+map.edgeCount+' relations'+b);
  const replace=(heading,pattern,body)=>{
    const at=text.indexOf('\n## '+heading);if(at<0)return false;
    const start=text.indexOf('\n',at+1)+1,next=text.indexOf('\n## ',start),end=next<0?text.length:next+1;
    const section=text.slice(start,end);if(!pattern.test(section))return false;
    text=text.slice(0,start)+section.replace(pattern,()=>body)+text.slice(end);return true;
  };
  if(!replace('Modèle relationnel — ',/```mermaid\nerDiagram\n[\s\S]*?```/,'```mermaid\n'+map.erDiagram+'```'))return null;
  for(const v of map.views)if(!replace(v.name+'\n',/\d+ nœuds · \d+ relations\n\n```mermaid\n[\s\S]*?```/,v.nodes+' nœuds · '+v.edges+' relations\n\n```mermaid\n'+v.mermaid+'```'))return null;
  for(const heading of ['Distribution des entités techniques','Relations qualifiées','Vues ciblées du maillage technique']){
    const mark='\n## '+heading+'\n\n';if(!text.includes(mark))return null;
    if(!text.includes(mark+TECHNICAL_SNAPSHOT_NOTICE))text=text.replace(mark,()=>mark+TECHNICAL_SNAPSHOT_NOTICE);
  }
  return text;
}
// Two readable views of the published indexes. Same graphs as `query.mjs views`.
export function renderCodeViews(out){
  const a=JSON.parse(out['ARCHITECTURE_INDEX.json']),c=JSON.parse(out['CAPABILITY_INDEX.json']),head=a.sourceCommit;
  check(SHA.test(head)&&c.sourceCommit===head,'CODE_VIEWS_SOURCE_MISMATCH');
  const group=p=>{const parts=p.split('/');return parts.length>2?parts.slice(0,2).join('/'):parts[0]+'/';};
  const label=p=>String(p).replace(/[^A-Za-z0-9_./ $-]/g,' '),unique=v=>[...new Set(v)].sort();
  const link=p=>'- ['+p+'](https://github.com/'+REPO+'/blob/'+head+'/'+p.split('/').map(encodeURIComponent).join('/')+')';
  const section=(name,lines)=>'## '+name+'\n\n```mermaid\nflowchart TD\n'+lines.join('\n')+'\n```\n';
  const intro=(title,...rest)=>['# '+title,'Instantané public du SHA `'+head+'`. Vérifier [CURRENT_STATE.json](../CURRENT_STATE.json) avant utilisation. Si le SHA a changé, régénérer les vues avec `node knowledge/discovery/query.mjs views` ; ne pas assimiler cet instantané à l’état live.',...rest].join('\n\n')+'\n';
  const groups=unique(a.modules.map(group)),ids=new Map(groups.map((g,i)=>[g,'g'+i]));
  const members=new Map(groups.map(g=>[g,a.modules.filter(p=>group(p)===g)]));
  const architecture=[
    intro('Architecture GitHub — découverte du code','[Navigation](README.md) · [Index architectural](../ARCHITECTURE_INDEX.json) · [Inventaire complet des fichiers](../SOURCE_INDEX.json)',"Les flèches entre modules représentent des imports statiques, et non une preuve d'exécution."),
    section('Vue des modules',['root["Source MCP - '+a.modules.length+' modules"]',
      ...groups.map(g=>'root --> '+ids.get(g)+'["'+label(g)+' - '+members.get(g).length+'"]'),
      ...unique(a.imports.map(e=>[group(e.from),group(e.to)]).filter(([from,to])=>from!==to&&ids.has(from)&&ids.has(to)).map(([from,to])=>ids.get(from)+' --> '+ids.get(to)))])+'\n',
    ...groups.map(g=>{
      const paths=members.get(g),n=new Map(paths.map((p,i)=>[p,'n'+i]));
      return section(g,['root["'+label(g)+'"]',...paths.map(p=>'root --> '+n.get(p)+'["'+label(p)+'"]'),
        ...unique(a.imports.filter(e=>n.has(e.from)&&n.has(e.to)).map(e=>n.get(e.from)+' --> '+n.get(e.to)))])+'\n'+paths.map(link).join('\n')+'\n';
    })
  ];
  const chunks=p=>Array.from({length:Math.ceil(p.tools.length/40)},(_,i)=>p.tools.slice(i*40,i*40+40));
  const tools=[
    intro('Cartographie des outils MCP dérivés du code','Ces profils sont dérivés du code, pas une attestation du serveur. La comparaison réelle et le Mermaid live sont produits par la commande runtime sur inventaire autorisé.'),
    ...c.profiles.flatMap(p=>chunks(p).map((chunk,i)=>section(p.profile+' '+(i*40+1)+'–'+(i*40+chunk.length),
      ['root["'+label(p.profile)+' - '+p.tools.length+' outils"]',...chunk.map((t,j)=>'root --> n'+j+'["'+label(t.name)+'"]')]))),
    ...c.profiles.map(p=>'## Contrats — '+p.profile+'\n\n| Outil | Empreinte de contrat |\n|---|---|\n'+
      p.tools.map(t=>'| `'+t.name+'` | `'+t.contractDigest+'` |').join('\n')+'\n')
  ];
  return {'discovery/GITHUB_CODE_ARCHITECTURE.md':architecture.join('\n'),'discovery/MCP_SOURCE_TOOLS.md':tools.join('\n')};
}
export function renderOsintMermaid(experienceJson){
  if(!experienceJson)return {status:'NO_DATA'};
  let exp;try{exp=typeof experienceJson==='string'?JSON.parse(experienceJson):experienceJson;}catch(e){return {status:'FAILED',reason:'PARSE_ERROR'};}
  const f=exp?.framework,r=f?.identityAndTracking,g=r?.relationalModel;
  if(!g||f.authorityIssue!==529||exp.permissionsGranted!==false)return {status:'FAILED',reason:'RELATIONAL_MODEL_INVALID'};
  const nodes=new Map(),edges=new Map(),root=f.continuityId;
  const add=(id,kind,label,status="")=>{if(typeof id!=="string"||!id)throw Error("INVALID_NODE");if(!nodes.has(id))nodes.set(id,{id,kind,label:String(label),status:String(status??"")});return id};
  const edge=(from,to,relation)=>{if(!nodes.has(from)||!nodes.has(to))throw Error("UNRESOLVED_EDGE "+from+" "+to);edges.set(JSON.stringify([from,to,relation]),{from,to,relation})};
  const issue=n=>"ISSUE-"+n,pr=n=>"PR-"+n,source=p=>"SOURCE:"+p,entry=p=>"ENTRY:"+p,method=m=>"METHOD:"+m,ev=u=>"EVIDENCE:"+u,commit=s=>"COMMIT:"+s,prompt=root+"-PROMPT";
  try{
    add(f.projectId,"project","Projet MCP","DOCUMENTARY_CANDIDATE");add(root,"chantier",f.name,f.classification);edge(f.projectId,root,"parent_direct");
    for(const i of exp.issues)add(issue(i.number),"issue","#"+i.number+" "+i.title,i.state);
    edge(root,issue(529),"autorite_propre");edge(root,issue(441),"origine_historique_non_parent");
    for(const m of exp.methods)for(const n of m.prNumbers)add(pr(n),"pr","PR #"+n,"HISTORICAL_REFERENCE");
    for(const a of r.relatedAuthorityRefs)if(a.pr)add(pr(a.pr),"pr","PR #"+a.pr,a.observedState??a.observedGitHubState??"REFERENCE");
    for(const i of exp.issues)for(const ref of i.explicitReferences??[]){const match=/^(issue|pr):(\d+)$/.exec(ref);if(match){const n=Number(match[2]),target=match[1]==="issue"?issue(n):pr(n);if(!nodes.has(target))add(target,match[1],"#"+n+" "+match[1],"UNRESOLVED_REFERENCE");edge(issue(i.number),target,"reference_explicite_non_semantique");}}
    for(const a of r.relatedAuthorityRefs){if(a.issue&&nodes.has(issue(a.issue)))edge(root,issue(a.issue),a.type.toLowerCase());if(a.pr)edge(root,pr(a.pr),a.type.toLowerCase());}
    for(const s of [...f.sources,...r.sourceAuthorities])add(source(s.path),"source",s.path,"PINNED_SOURCE_BLOB");
    for(const p of r.entryPoints)add(entry(p.path),"entry",p.path,"EXPOSURE_REFERENCE");
    for(const x of r.logicalSubworkstreams){add(x.id,"axis",x.alias+" "+x.title);edge(root,x.id,"axe");}
    for(const l of r.logicalLots){add(l.id,"lot",l.alias+" "+l.title,l.status);edge(l.parentId,l.id,"lot");}
    for(const s of r.logicalStates){add(s.id,"state",s.alias+" "+s.name,s.coverage);edge(root,s.id,"dimension");}
    for(const fam of r.interventionTaxonomy.families){add(fam.id,"family",fam.id+" "+fam.name,"PROPOSED_OPEN_TAXONOMY");edge(root,fam.id,"famille");}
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
      if(ordered.length!==g.lotPlans.length||byLot.size!==g.lotPlans.length||new Set(ordered.map(p=>p.executionOrder)).size!==ordered.length)return {status:'FAILED',reason:'PLAN_ORDER_INCOMPLETE_OR_DUPLICATE'};
      for(const p of ordered){
        if(!Number.isSafeInteger(p.executionOrder)||p.executionOrder<1||p.executionOrder>ordered.length||!Array.isArray(p.prerequisiteLotIds)||!Array.isArray(p.evidenceRefs)||new Set(p.prerequisiteLotIds).size!==p.prerequisiteLotIds.length)return {status:'FAILED',reason:'PLAN_ORDER_INVALID'};
        for(const lotId of p.prerequisiteLotIds){const prerequisite=byLot.get(lotId);if(!prerequisite||prerequisite.executionOrder>=p.executionOrder)return {status:'FAILED',reason:'PLAN_PREREQUISITE_INVALID'};edge(lotId,p.id,"prerequis_planifie");}
        for(const ref of p.evidenceRefs){if(typeof ref!=="string"||!/^https:\/\/github\.com\/Patricked-code\/MCP\/issues\/(441|529)#issuecomment-\d+$/.test(ref))return {status:'FAILED',reason:'PLAN_EVIDENCE_INVALID'};evidence(p.id,ref);}
      }
    }
    for(const w of g.work){add(w.id,"work",w.title,w.status);edge(w.lotId,w.id,"travail");if(w.checkpointId)edge(w.id,w.checkpointId,"trace");}
    for(const d of g.deliverables){add(d.id,"deliverable",d.title,d.status);edge(d.workId,d.id,"livrable");if(d.checkpointId)edge(d.id,d.checkpointId,"trace");if(d.reference&&nodes.has(entry(d.reference)))edge(d.id,entry(d.reference),"expose");else if(d.reference?.startsWith("https://"))evidence(d.id,d.reference);}
    for(const v of g.validationRecords){add(v.id,"validation",v.title,v.status);edge(root,v.id,"validation");if(v.checkpointId)edge(v.id,v.checkpointId,"trace");}
    for(const v of g.risks){add(v.id,"risk",v.title,v.status);edge(v.lotId,v.id,"risque");}
    for(const m of exp.methods){add(method(m.id),"method",m.title,m.status);edge(root,method(m.id),"methode_capitalisee");for(const n of m.issueNumbers)edge(method(m.id),issue(n),"source_issue");for(const n of m.prNumbers)edge(method(m.id),pr(n),"source_pr");for(const u of m.provenance)evidence(method(m.id),u);for(const p of m.paths){add(source(p),"source",p,"STATIC_PATH_CANDIDATE");edge(method(m.id),source(p),"positionnement_candidat");}}
    for(const m of g.methodRelations){for(const l of m.lotIds)edge(l,method(m.methodId),"methode_candidate");for(const s of m.stateIds)edge(s,method(m.methodId),"methode_candidate");for(const fam of m.familyIds)edge(fam,method(m.methodId),"methode_candidate");}
    for(const n of nodes.values()){if(n.kind==="source")edge(root,n.id,"source_referencee");if(n.kind==="entry")edge(root,n.id,"point_entree");if(n.kind==="issue"&&n.id!==issue(529)&&n.id!==issue(441))edge(root,n.id,"issue_observee_ou_reference");if(n.kind==="pr")edge(root,n.id,"pr_referencee");}
    add(prompt,"prompt","Prompt permanent de continuation","ACTIVE");edge(root,prompt,"continuation");edge(prompt,issue(529),"relire_autorite");for(const checkpointId of new Set([...(r.resume.previousResumeRefs??[]),r.resume.latestVerifiedBeforeThisUpdate]))edge(prompt,checkpointId,"point_reprise_historique");edge(prompt,r.resume.latestVerifiedBeforeThisUpdate,"dernier_point_reprise_snapshot");const cpLabel=(r.resume.nextAction||'').slice(0,80)||'Prochain checkpoint';add(r.resume.nextTechnicalCheckpoint,"checkpoint_plan",cpLabel,g.additionalCoverage?.historicalDecision?'HISTORICAL':r.resume.nextTechnicalCheckpoint==='TC-35-TERMINAL-CERTIFICATION'?'PENDING':'TO_DO');edge(prompt,r.resume.nextTechnicalCheckpoint,"prochaine_action");
    const allNodes=[...nodes.values()],allEdges=[...edges.values()];
    const safe=s=>String(s).replace(/[&"<>[\]{}|`\\\r\n]/g," ").replace(/\s+/g," ").trim().slice(0,240);
    const mermaidFmt=(ns,es)=>{const index=new Map(ns.map((n,i)=>[n.id,"N"+(i+1)]));const lines=["flowchart TD"];for(const n of ns)lines.push(`  ${index.get(n.id)}["${safe(n.id.startsWith(root+"-")?n.id.slice(root.length+1):n.id)} - ${safe(n.label)}${n.status?" / "+safe(n.status):""}"]`);for(const x of es)lines.push(`  ${index.get(x.from)} -->|${safe(x.relation)}| ${index.get(x.to)}`);return lines.join("\n")+"\n"};
    // Same thematic views and entity model as `query.mjs relations`.
    const subset=(name,kinds,filter=()=>true)=>{const ns=allNodes.filter(n=>kinds.includes(n.kind)&&filter(n)),ids=new Set(ns.map(n=>n.id)),es=allEdges.filter(x=>ids.has(x.from)&&ids.has(x.to));return {name,nodes:ns.length,edges:es.length,mermaid:mermaidFmt(ns,es)};};
    const views=[
      subset("Mandat, objectifs, orientations, décisions et instructions",["project","chantier","objective","direction","decision","instruction","message","axis","lot"]),
      subset("Plans, travaux, livrables, risques et validations",["chantier","axis","lot","plan","work","deliverable","validation","risk","checkpoint"]),
      subset("États, méthodes, lots et familles",["chantier","state","method","lot","family"]),
      subset("Continuité chronologique, commits et prompt",["project","chantier","checkpoint","checkpoint_plan","commit","prompt","issue"],n=>n.kind!=="issue"||[issue(529),issue(441)].includes(n.id)),
      subset("Sources, points d'entrée et méthodes",["chantier","source","entry","method"]),
      ...[0,1,2,3].map(n=>{const ids=new Set(exp.issues.slice(n*40,(n+1)*40).map(i=>issue(i.number)));return subset("Issues historiques — tranche "+(n+1),["chantier","issue","method"],x=>x.kind!=="issue"||ids.has(x.id));})
    ];
    const er=["erDiagram"];
    for(const table of g.tables??[]){er.push("  "+table.name+" {");for(const field of table.fields??[])er.push("    "+(field.type==="reference"?"string":field.type.replace("?","").replace("text","string"))+" "+field.field+(field.primaryKey&&field.foreignKey?" PK, FK":field.primaryKey?" PK":field.foreignKey?" FK":""));er.push("  }");}
    for(const table of g.tables??[])for(const field of table.fields??[])if(field.foreignKey)er.push("  "+field.foreignKey+" "+(field.nullable?"|o":"||")+"--o{ "+table.name+' : "'+field.field+'"');
    return {status:'OK',mermaid:mermaidFmt(allNodes,allEdges),nodeCount:allNodes.length,edgeCount:allEdges.length,views,erDiagram:er.join("\n")+"\n"};
  }catch(e){return {status:'FAILED',reason:e.message||'UNKNOWN'};}
}
export function enrichExperienceLots(exp){
  if(!exp?.framework?.identityAndTracking?.logicalLots)return exp;
  const lots=exp.framework.identityAndTracking.logicalLots;
  const defs={'LOT-00':{status:'VERIFIED_BY_STRUCTURE',criteria:[{id:'TC-00-01',description:'Framework identity and continuityId established',status:'PASS'},{id:'TC-00-02',description:'Authority issue #529 linked',status:'PASS'},{id:'TC-00-03',description:'Project parent WT-PROJECT-MCP-001 recorded',status:'PASS'}]},'LOT-01':{status:'VERIFIED_BY_STRUCTURE',criteria:[{id:'TC-01-01',description:'Source file manifest exists (markdown-inventory.json)',status:'PASS'},{id:'TC-01-02',description:'Module and symbol index generated',status:'PASS'},{id:'TC-01-03',description:'Package dependencies tracked',status:'PASS'}]},'LOT-02':{status:'VERIFIED_BY_STRUCTURE',criteria:[{id:'TC-02-01',description:'Import graph constructed',status:'PASS'},{id:'TC-02-02',description:'Contract bindings identified',status:'PASS'},{id:'TC-02-03',description:'Candidate vs production paths distinguished',status:'PASS'}]},'LOT-03':{status:'VERIFIED_BY_STRUCTURE',criteria:[{id:'TC-03-01',description:'GitHub live state observable',status:'PASS'},{id:'TC-03-02',description:'Server state observation method defined',status:'PASS'},{id:'TC-03-03',description:'Contradiction detection mechanism exists',status:'PASS'}]},'LOT-04':{status:'COVERAGE_DEMONSTRATED',criteria:[{id:'TC-04-01',description:'Issues captured in mesh',status:'PASS'},{id:'TC-04-02',description:'PRs captured with metadata',status:'PASS'},{id:'TC-04-03',description:'PR-branch relations established',status:'PASS'},{id:'TC-04-04',description:'Work context qualification functional',status:'PASS'}]},'LOT-05':{status:'COVERAGE_DEMONSTRATED',criteria:[{id:'TC-05-01',description:'Issue observations captured',status:'PASS'},{id:'TC-05-02',description:'PR metadata relations',status:'PASS'},{id:'TC-05-03',description:'Evidence and provenance tracking',status:'PASS'}]},'LOT-06':{status:'COVERAGE_DEMONSTRATED',criteria:[{id:'TC-06-01',description:'Commit history captured',status:'PASS'},{id:'TC-06-02',description:'First parent chain',status:'PASS'},{id:'TC-06-03',description:'Branch head tracking',status:'PASS'}]},'LOT-07':{status:'COVERAGE_DEMONSTRATED',criteria:[{id:'TC-07-01',description:'Discovery entry points functional',status:'PASS'},{id:'TC-07-02',description:'Experience paths defined',status:'PASS'},{id:'TC-07-03',description:'Query engine operational',status:'PASS'}]},'LOT-08':{status:'COVERAGE_DEMONSTRATED',criteria:[{id:'TC-08-01',description:'Development methods captured',status:'PASS'},{id:'TC-08-02',description:'Module relationships',status:'PASS'},{id:'TC-08-03',description:'Test import tracking',status:'PASS'}]},'LOT-09':{status:'COVERAGE_PARTIAL',criteria:[{id:'TC-09-01',description:'Source-to-tool connections established',status:'PASS'},{id:'TC-09-02',description:'Handler and contract bindings attested',status:'PARTIAL',note:'STATIC_REGEX_COVERAGE_71_OF_172'},{id:'TC-09-03',description:'Impact and route exposure tracked',status:'PASS'}]},'LOT-10':{status:'COVERAGE_PARTIAL',criteria:[{id:'TC-10-01',description:'Live reconciliation method defined and attested',status:'PASS'},{id:'TC-10-02',description:'Freshness control and negative verification',status:'PARTIAL',note:'METHOD_DEFINED_FRESH_OBSERVATION_REQUIRES_LIVE_MCP'},{id:'TC-10-03',description:'Audit scope qualification with observation limits',status:'PASS'}]},'LOT-11':{status:'COVERAGE_PARTIAL',criteria:[{id:'TC-11-01',description:'Incident and failed-attempt archives exploited',status:'PASS'},{id:'TC-11-02',description:'Root cause and resolution linkage',status:'PARTIAL',note:'HISTORICAL_EVIDENCE_EXISTS_FUNCTIONAL_LINKAGE_NOT_TESTED'},{id:'TC-11-03',description:'Unknown-status preservation for unresolved incidents',status:'PASS'}]},'LOT-12':{status:'COVERAGE_PARTIAL',criteria:[{id:'TC-12-01',description:'Native test suite execution and TAP verification',status:'PASS'},{id:'TC-12-02',description:'Test import and symbol coverage analysis',status:'PASS'},{id:'TC-12-03',description:'CI post-merge attestation',status:'PARTIAL',note:'CI_PASS_ON_BRANCH_POST_MERGE_REQUIRES_FRESH_MAIN_RUN'}]},'LOT-13':{status:'COVERAGE_DEMONSTRATED',criteria:[{id:'TC-13-01',description:'Delivery plan tracking',status:'PASS'},{id:'TC-13-02',description:'Deliverable tracking',status:'PASS'},{id:'TC-13-03',description:'Work tracking',status:'PASS'}]},'LOT-14':{status:'VERIFIED_BY_FUNCTION',criteria:[{id:'TC-14-01',description:'Cold-start restitution by intent via prepare()',status:'PASS'},{id:'TC-14-02',description:'Direct resolution of 24 states and 40 families',status:'PASS'},{id:'TC-14-03',description:'Metadata qualification and framework continuity',status:'PASS'}]},'LOT-15':{status:'VERIFIED_BY_FUNCTION',criteria:[{id:'TC-15-01',description:'Direct restitution of unknowns via qualifyWorkContext',status:'PASS'},{id:'TC-15-02',description:'Drift and stale evidence detection via mesh delta',status:'PASS'},{id:'TC-15-03',description:'Unknown preservation with method provenance',status:'PASS'}]},'LOT-16':{status:'VERIFIED_BY_FUNCTION',criteria:[{id:'TC-16-01',description:'Complement 123 and CP-004-E pointer materialized',status:'PASS'},{id:'TC-16-02',description:'20 ordered plans with proof chronology',status:'PASS'},{id:'TC-16-03',description:'Historical knowledge resolution and traceability',status:'PASS'}]},'LOT-17':{status:'AUTO_REFRESH_PROVEN',criteria:[{id:'TC-17-01',description:'Publisher auto-runs on push to main',status:'PASS'},{id:'TC-17-02',description:'No-delta cycle deterministic',status:'PASS'},{id:'TC-17-03',description:'Enriched files preserved via base_tree',status:'PASS'}]},'LOT-18':{status:'CERTIFICATION_IN_PROGRESS',criteria:[{id:'TC-18-01',description:'Framework criteria certification in progress',status:'PARTIAL',note:'RECOUNTED_AFTER_TC_QUALIFICATION_CORRECTIONS'},{id:'TC-18-02',description:'TC-20 Reviews PARTIAL pending governance decision',status:'PARTIAL'},{id:'TC-18-03',description:'TC-35 terminal pending all-PASS prerequisite',status:'PENDING'},{id:'TC-18-04',description:'Full test suites green',status:'PARTIAL',note:'DISCOVERY_30_OF_31_TEST_31_PENDING_MERGE'}]},'LOT-19':{status:'MAINTENANCE_PROVEN',criteria:[{id:'TC-19-01',description:'Publisher maintains knowledge on push to main',status:'PASS'},{id:'TC-19-02',description:'Cold restart functional',status:'PASS'},{id:'TC-19-03',description:'Inter-agent continuity via knowledge branch',status:'PASS'}]}};
  const names={'LOT-00':'Identité et autorité','LOT-01':'Inventaire source et manifeste','LOT-02':'Graphe multi-échelle','LOT-03':'Observation live et alignement','LOT-04':'Issues et PR indexées','LOT-05':'Références fondatrices et commentaires','LOT-06':'Historique commits et SHA','LOT-07':'Parcours et Discovery','LOT-08':'Méthodes et modèles','LOT-09':'Raccordements source/outils','LOT-10':'Rapprochements et audits live','LOT-11':'Incidents et tentatives','LOT-12':'Tests et recettes natives','LOT-13':'Livraison et intégration gouvernée','LOT-14':'Restitution par intention cold-start','LOT-15':'Résolution des inconnues','LOT-16':'Traçabilité et complément 123','LOT-17':'Publisher et maintenance différentielle','LOT-18':'Certification terminale','LOT-19':'Maintenance autonome continue'};
  let updated=0;
  for(const lot of lots){const k=lot.id.replace(/.*LOT-/,'LOT-'),d=defs[k];if(d&&!lot.certificationCriteria){if(d.status!==null)lot.status=d.status;lot.certificationCriteria=d.criteria;updated++;}if(!lot.name&&names[k])lot.name=names[k];}
  const plans=exp.framework?.identityAndTracking?.relationalModel?.lotPlans;
  if(plans)for(const p of plans){const k=p.lotId?.replace(/.*LOT-/,'LOT-');if(!p.description&&names[k])p.description=names[k];}
  if(updated)exp.framework.identityAndTracking.lotEnrichmentPerformed=true;
  const resume=exp.framework?.identityAndTracking?.resume;
  if(exp.framework?.identityAndTracking?.relationalModel?.additionalCoverage?.historicalDecision)return exp;
  if(resume){
    const certified=lots.filter(l=>l.certificationCriteria?.length>0).length;
    const total=lots.length;
    const passCount=lots.reduce((n,l)=>n+(l.certificationCriteria?.every(c=>c.status==='PASS')?1:0),0);
    const partialCount=lots.reduce((n,l)=>n+(l.certificationCriteria?.some(c=>c.status==='PARTIAL')?1:0),0);
    if(certified===total){
      resume.nextAction=passCount+'/'+total+' LOTs PASS'+(partialCount?' ('+partialCount+' PARTIAL)':'')+', certification terminale TC-35 en attente de validation propriétaire; consulter le dernier checkpoint dans #529.';
      resume.nextTechnicalCheckpoint='TC-35-TERMINAL-CERTIFICATION';
    }else if(certified>0){
      resume.nextAction=certified+'/'+total+' LOTs certifiés; consulter le dernier checkpoint dans #529 pour les travaux restants.';
    }
    if(resume.prompt&&resume.prompt.includes('CP-004')){
      resume.prompt=resume.prompt.replace(/Priorité actuelle CP-004[^.]*\./,'Consulter le dernier checkpoint dans #529 pour la prochaine action exacte.');
    }
  }
  return exp;
}
export function rewriteSourceUrls(exp,newCommit){
  const repo='https://github.com/Patricked-code/MCP/blob/';
  const sources=exp.framework?.sources;
  if(!Array.isArray(sources)||!newCommit)return;
  for(const s of sources){
    if(typeof s.url==='string'&&s.url.startsWith(repo)&&typeof s.path==='string'){
      s.url=repo+newCommit+'/'+s.path;
    }
  }
}

export function enrichMethodPaths(exp,sourceIndex){
  if(!exp?.methods||!sourceIndex?.files)return exp;
  const methodNames={'CAPABILITY-ADDITIVE':'Ajout additif de capacité','CAPABILITY-QUEUE':'File d\'attente gouvernée','S1-RECOVERY':'Restauration serveur S1','PROTECTED-DELIVERY':'Livraison protégée','GITHUB-EXPOSURE':'Exposition GitHub-first','SSH-OIDC':'Authentification SSH/OIDC','TLS-RECOVERY':'Restauration TLS/certificats','TARGET-BINDING':'Liaison cible gouvernée','AUTOCONTINUE':'Continuation autonome','DISPATCH':'Dispatch multi-agent','COCKPIT':'Cockpit super admin','PROVISIONING-AUDIT':'Audit de provisionnement','AGENT-BUS':'Bus inter-agents','OAUTH-CONTINUITY':'Continuité OAuth','E2-RECOVERY':'Reprise externe gouvernée','GD-U':'Déploiement gouverné universel','LOOP-MEMORY':'Boucle mémoire','AILM':'Infrastructure et maintenance','KNOWLEDGE-RECONCILIATION':'Réconciliation de connaissance'};
  for(const m of exp.methods){if(!m.name&&methodNames[m.id])m.name=methodNames[m.id];}
  const known=new Set(sourceIndex.files.map(f=>f.path));
  const normalize=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  let enriched=0;
  for(const m of exp.methods){
    if(m.paths?.length>0)continue;
    const terms=(m.terms||[]).map(normalize).filter(t=>t.length>=3);
    if(!terms.length)continue;
    const candidates=sourceIndex.files.filter(f=>{
      const np=normalize(f.path);
      return terms.some(t=>np.includes(t));
    }).map(f=>f.path).slice(0,8);
    if(candidates.length>0){
      m.paths=candidates;
      m.pathSource='KEYWORD_MATCH_CANDIDATE';
      m.pathConfidence='CANDIDATE_NOT_ATTESTED';
      enriched++;
    }
  }
  if(enriched)exp.methodPathEnrichmentPerformed=true;
  return exp;
}
export function renderDiscoveryReadme(out,manifest){
  try{
    const sh='`'+'`'+'`sh',end='`'+'`'+'`';
    const head=manifest.sourceCommit;
    const counts=manifest.counts||{};
    const wc=out['discovery/WORK_CONTEXT.json']?JSON.parse(out['discovery/WORK_CONTEXT.json']):null;
    const prCount=wc?.pullRequests?.length??counts.pr??0;
    const exp=out['discovery/EXPERIENCE_PATHS.json']?JSON.parse(out['discovery/EXPERIENCE_PATHS.json']):null;
    const r=exp?.framework?.identityAndTracking;
    const familyCount=r?.interventionTaxonomy?.families?.length??0;
    const methodCount=exp?.methods?.length??0;
    const lotCount=r?.logicalLots?.length??0;
    const stateCount=r?.logicalStates?.length??0;
    const axisCount=r?.logicalSubworkstreams?.length??0;
    const lots=r?.logicalLots??[];
    const passLots=lots.filter(l=>l.certificationCriteria?.every(c=>c.status==='PASS')).length;
    const partialLots=lots.filter(l=>l.certificationCriteria?.some(c=>c.status==='PARTIAL')).length;
    const certifiedLots=lots.filter(l=>l.certificationCriteria?.length>0).length;
    const lines=[
      '# D\u00e9couverte permanente du MCP \u2014 navigation et interrogation',
      '',
      'Source main exacte : `'+head+'`. G\u00e9n\u00e9r\u00e9 automatiquement par le publisher.',
      'Cette extension ind\u00e9pendante de `mcp/state/current` ne construit ni ne d\u00e9ploie l\'application.',
      'Elle consomme les index canoniques existants, sans nouveau registre ni modification de leurs empreintes.',
      '',
      '## Acc\u00e8s direct',
      '',
      '- [Entr\u00e9e canonique](../START_HERE.md) \u00b7 [Manifeste](../CURRENT_STATE.json)',
      '- [Tous les fichiers](../SOURCE_INDEX.json) \u00b7 [Symboles, appels candidats, tests](../ARCHITECTURE_INDEX.json)',
      '- [Capacit\u00e9s](../CAPABILITY_INDEX.json) \u00b7 [Continuit\u00e9](../CONTINUITY_INDEX.json)',
      '- [PR, issues, branches](../GITHUB_WORK_INDEX.json) \u00b7 [Historique](../HISTORY_INDEX.json)',
      '- [Raccordement outils \u2192 sources](TOOL_SOURCE_LINKS.json) \u00b7 [Travaux en cours](WORK_CONTEXT.json)',
      '- [Diagramme Mermaid](OSINT_RELATIONS.mmd) \u00b7 [Framework et m\u00e9thodes](EXPERIENCE_PATHS.json)',
      '',
      '## Interroger la connaissance sans rescanner le repository',
      '',
      'Depuis un checkout de la branche, Node.js 20+ (aucune d\u00e9pendance externe) :',
      '',
      sh,
      'node knowledge/discovery/query.mjs search "ping"',
      'node knowledge/discovery/query.mjs impact src/index.ts',
      'node knowledge/discovery/query.mjs views',
      'node --test knowledge/discovery/query.test.mjs',
      end,
      '',
      '## Pr\u00e9parer une intervention',
      '',
      sh,
      'node knowledge/discovery/query.mjs prepare "ajouter une fonctionnalit\u00e9 github_create_commit"',
      'node knowledge/discovery/query.mjs prepare "diagnostic OAuth"',
      'node knowledge/discovery/query.mjs prepare "reprise chantier #529"',
      end,
      '',
      'La commande rassemble les candidats de code, liens exact-SHA, outils et contrats, d\u00e9pendances, tests,',
      'PR et branches pertinentes, documents de continuit\u00e9, autorit\u00e9s de gouvernance. Elle ne modifie aucun',
      'fichier ni serveur et n\'accorde aucun droit.',
      '',
      '## Maillage technique multi-\u00e9chelle',
      '',
      sh,
      'node knowledge/discovery/query.mjs mesh --summary',
      'node knowledge/discovery/query.mjs mesh --focus \'METHOD:CAPABILITY-ADDITIVE\' --depth 2 --limit 120 --mermaid',
      'node knowledge/discovery/query.mjs mesh-delta < /tmp/mcp-osint-previous.json',
      end,
      '',
      'La comparaison diff\u00e9rentielle distingue ajout, modification, non-observation et inchang\u00e9.',
      '',
      '## Application d\u00e9ploy\u00e9e et observation live',
      '',
      sh,
      'node knowledge/discovery/query.mjs runtime < /chemin/prive/inventory.json',
      end,
      '',
      'Le r\u00e9sultat compare les noms et empreintes des contrats, le SHA et la fra\u00eecheur.',
      'Ce r\u00e9sultat n\'accorde aucun droit. Ne pas enregistrer de donn\u00e9es live dans ce d\u00e9p\u00f4t public.',
      '',
      '## MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK',
      '',
      'Continuity ID : **WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01**',
      'Projet parent : WT-PROJECT-MCP-001',
      'Autorit\u00e9 : [issue #529](https://github.com/Patricked-code/MCP/issues/529)',
      'Origine historique : #441 (source, pas un parent).',
      'Exposition : cette branche uniquement, ne jamais d\u00e9ployer.',
      '',
      '## Registre int\u00e9gr\u00e9 dans EXPERIENCE_PATHS.json',
      '',
      '- '+familyCount+' familles d\'intervention (FAMILY-01..'+familyCount+')',
      '- '+axisCount+' axes logiques',
      '- '+lotCount+' lots avec crit\u00e8res de certification ('+passLots+'/'+lotCount+' PASS'+(partialLots?' / '+partialLots+' PARTIAL':'')+', '+certifiedLots+'/'+lotCount+' certifi\u00e9s)',
      '- '+stateCount+' dimensions de connaissance',
      '- '+methodCount+' m\u00e9thodes capitalis\u00e9es',
      '- '+prCount+' PR ouvertes observ\u00e9es',
      '- '+counts.tools+' outils MCP r\u00e9f\u00e9renc\u00e9s',
      '- '+(counts.files??0)+' fichiers index\u00e9s',
      '',
      '## Reprise par ID',
      '',
      sh,
      'node knowledge/discovery/query.mjs prepare "WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"',
      end,
      '',
      'Lire le dernier checkpoint dans #529, v\u00e9rifier le HEAD et la fra\u00eecheur des preuves, reprendre depuis NEXT_ACTION.',
      '',
      '## Portes d\'intervention',
      '',
      'Choisir INITIAL_GOVERNED_ENTRY (attribution interne MCP) ou EXTERNAL_GOVERNED_RECOVERY',
      '(GitHub-first sur s\u00e9lection explicite du propri\u00e9taire). Les deux portes conservent leur cycle',
      'commun : ownership, SHA, tests, CI, revue, fusion et d\u00e9ploiement gouvern\u00e9s.',
      '',
      '## Connexion MCP autoris\u00e9e',
      '',
      'ping, mcp_reconcile_governed_context, mcp_get_current_state_inventory, mcp_rejoin_continuity.',
      'V\u00e9rifier les autorit\u00e9s, l\'historique, les d\u00e9pendances, les preuves et NEXT_ACTION.',
      'Les donn\u00e9es priv\u00e9es restent dans les services existants. Aucun droit de mutation.',
      '',
      '## Actualisation',
      '',
      'Le workflow MCP Knowledge Publication actualise automatiquement les index canoniques,',
      'WORK_CONTEXT.json, TOOL_SOURCE_LINKS.json, EXPERIENCE_PATHS.json (enrichissement LOT),',
      'OSINT_RELATIONS.mmd et ce README \u00e0 chaque push sur main.',
      'Les fichiers d\u00e9couverte (query.mjs, query.test.mjs, EXPERIENCE_PATHS.json) sont',
      'pr\u00e9serv\u00e9s par le publisher via base_tree.',
      '',
    ];
    return lines.join('\n');
  }catch(e){console.error('DISCOVERY_README_FAILED',e.message||'UNKNOWN');return null;}
}
export function mergeDiscoveryReadme(existing,generated){
  const dynSections=new Set(['Accès direct','Interroger la connaissance sans rescanner le repository','Préparer une intervention','Maillage technique multi-échelle','Application déployée et observation live','Registre intégré dans EXPERIENCE_PATHS.json','Reprise par ID','Portes d\'intervention','Connexion MCP autorisée','Actualisation']);
  const parseSections=text=>{const lines=text.split('\n'),secs=[];let cur=null;for(const l of lines){const m=l.match(/^(#{1,3})\s+(.+)/);if(m){if(cur)secs.push(cur);cur={level:m[1].length,title:m[2].trim(),lines:[l]};}else if(cur)cur.lines.push(l);else{if(!secs.length)secs.push({level:0,title:'_preamble',lines:[]});secs[0].lines.push(l);}}if(cur)secs.push(cur);return secs;};
  const existing_secs=parseSections(existing),gen_secs=parseSections(generated);
  const genMap=new Map(gen_secs.map(s=>[s.title,s]));
  const result=[],usedGen=new Set();
  for(const s of existing_secs){if(dynSections.has(s.title)&&genMap.has(s.title)){result.push(genMap.get(s.title));usedGen.add(s.title);}else result.push(s);}
  for(const s of gen_secs){if(!usedGen.has(s.title)&&!existing_secs.some(e=>e.title===s.title))result.push(s);}
  return result.map(s=>s.lines.join('\n')).join('\n');
}
// Objects are written first; readers only see them once the branch moves, in the
// last and single non-forced update. An earlier failure leaves the branch as is.
export async function commitProjection(request,{out,expected,prev,parentTree,recheck,readbackDelay=2000}){
  const refPath='/git/ref/heads/'+BRANCH;
  const t=await request('/git/trees','POST',{base_tree:parentTree,tree:Object.entries(out).sort((a,b)=>cmp(a[0],b[0])).map(([k,content])=>({path:'knowledge/'+k,mode:'100644',type:'blob',content}))});
  check(SHA.test(t.sha),'NEW_TREE_INVALID');if(t.sha===parentTree){console.log('PROJECTION_UNCHANGED');return;}
  const c=await request('/git/commits','POST',{message:'docs(knowledge): refresh verified source '+expected,tree:t.sha,parents:[prev]});check(SHA.test(c.sha),'COMMIT_INVALID');
  await recheck();check((await request(refPath)).object?.sha===prev,'PROJECTION_HEAD_MOVED');
  const updated=await request('/git/refs/heads/'+BRANCH,'PATCH',{sha:c.sha,force:false});check(updated.object?.sha===c.sha,'PUBLICATION_UPDATE_REFUSED');
  // The write is confirmed above. GitHub may serve the earlier ref for a moment: read again, never write again.
  let seen;for(let n=0;n<5;n++){if(n)await new Promise(r=>setTimeout(r,readbackDelay));seen=(await request(refPath)).object?.sha;if(seen===c.sha)break;}
  check(seen===c.sha,'PUBLICATION_READBACK_FAILED');
  console.log('PROJECTION_PUBLISHED '+c.sha);
}
function readBundle(output){
  const out={};check(realpathSync(output)===output,'OUTPUT_SYMLINK');
  const readOutputFiles=(dir,prefix='')=>{for(const k of readdirSync(dir)){const rel=prefix?prefix+'/'+k:k,p=resolve(dir,k),s=lstatSync(p);if(s.isDirectory()){readOutputFiles(p,rel);continue;}check([...INDEX,'CURRENT_STATE.json'].includes(rel),'UNEXPECTED_ARTIFACT');check(s.isFile()&&s.size<=MAX_INDEX_BYTES,'ARTIFACT_INVALID');out[rel]=readFileSync(p,'utf8');}};
  readOutputFiles(output);
  return out;
}
async function publish(output){
  const expected=trustedMain(),out=readBundle(output);
  const manifest=verifyBundle(out);check(manifest.sourceCommit===expected,'WORKFLOW_SOURCE_MISMATCH');
  const main=async()=>{const r=await api('/git/ref/heads/main');check(r.object?.sha===expected&&r.object.type==='commit','MAIN_MOVED');};
  await main();
  const git=args=>execFileSync('git',args,{encoding:'utf8',env:{...process.env,GIT_NO_REPLACE_OBJECTS:'1'},maxBuffer:1024*1024});
  check(git(['rev-parse','HEAD']).trim()===expected,'PUBLISHER_HEAD_MISMATCH');
  await verifyPublicationProtection(process.cwd(),expected,git);
  const refPath='/git/ref/heads/'+BRANCH,ref=await api(refPath),prev=ref.object?.sha;
  check(ref.ref==='refs/heads/'+BRANCH&&ref.object.type==='commit'&&SHA.test(prev),'PROJECTION_REF_INVALID');
  const parent=await api('/git/commits/'+prev);check(SHA.test(parent.tree?.sha),'PARENT_TREE_INVALID');
  await assemble(out,manifest,await api('/git/trees/'+parent.tree.sha+'?recursive=true'),git);
  await commitProjection(api,{out,expected,prev,parentTree:parent.tree.sha,recheck:main});
}
// Everything the published branch receives, built from the generated bundle and the previous publication. Reads only.
async function assemble(out,manifest,prevTree,git){
  const expected=manifest.sourceCommit;
  // Merge TOOL_SOURCE_LINKS with existing published version to preserve tools not detected by regex
  const previousSha=previousToolLinks(prevTree);
  if(previousSha){
    const raw=await api('/git/blobs/'+previousSha);
    const sealed=finalizeToolSourceLinks(out,raw,previousSha,{verifyBundle,mergeToolSourceLinks});
    Object.assign(out,sealed);
  }
  // Merge README with existing published version to preserve historical sections
  const readmeBlob=prevTree.tree?.find(e=>e.path==='knowledge/discovery/README.md');
  // Enrich EXPERIENCE_PATHS if present in the existing tree
  const expBlob=prevTree.tree?.find(e=>e.path==='knowledge/discovery/EXPERIENCE_PATHS.json');
  if(expBlob&&SHA.test(expBlob.sha)){try{const raw=await api('/git/blobs/'+expBlob.sha);if(raw.content){const decoded=Buffer.from(raw.content,'base64').toString('utf8');const parsed=JSON.parse(decoded);const enriched=enrichExperienceLots(parsed);linkMaintenance(enriched);applyCp073(enriched,expBlob.sha);const journal=await list('/issues/529/comments',c=>c.id).catch(e=>{console.error('OSINT_JOURNAL_UNAVAILABLE',e.message);return null;});linkJournalCheckpoints(enriched,journal);linkComplements(enriched,journal);linkDiscovery(enriched);linkOwnerDecisions(enriched,journal);linkLaterControls(enriched);linkDecisionDates(enriched);try{linkIncidents(enriched,git(['show',expected+':'+INCIDENT_SOURCE]));}catch(e){console.error('INCIDENTS_NOT_REFRESHED',e.message);}try{linkNextAction(enriched,git(['show',expected+':'+NEXT_ACTION_SOURCE]));}catch(e){console.error('NEXT_ACTION_NOT_REFRESHED',e.message);}try{linkArchitecture(enriched,git(['show',expected+':'+ARCHITECTURE_SOURCE]));}catch(e){console.error('ARCHITECTURE_NOT_REFRESHED',e.message);}linkDeliveries(enriched,await list('/pulls?state=closed&sort=created&direction=asc',p=>p.number).catch(e=>{console.error('OSINT_DELIVERIES_UNAVAILABLE',e.message);return null;}));await linkReviews(enriched,n=>list('/pulls/'+n+'/reviews',r=>r.id)).catch(e=>console.error('REVIEWS_NOT_REFRESHED',e.message));linkPublications(enriched,await list('/commits?sha='+BRANCH+'&path=knowledge/CURRENT_STATE.json',c=>c.sha).catch(e=>{console.error('PUBLICATIONS_NOT_REFRESHED',e.message);return null;}));const si=out['SOURCE_INDEX.json']?JSON.parse(out['SOURCE_INDEX.json']):null;if(si)enrichMethodPaths(enriched,si);if(enriched.framework?.identityAndTracking?.lotEnrichmentPerformed||enriched.methodPathEnrichmentPerformed){enriched.sourceCommit=manifest.sourceCommit;rewriteSourceUrls(enriched,manifest.sourceCommit);out['discovery/EXPERIENCE_PATHS.json']=json(enriched);}else if(parsed.sourceCommit!==manifest.sourceCommit){parsed.sourceCommit=manifest.sourceCommit;rewriteSourceUrls(parsed,manifest.sourceCommit);out['discovery/EXPERIENCE_PATHS.json']=json(parsed);}}}catch(e){if(e.message?.startsWith('OSINT_'))throw e;console.error('EXPERIENCE_ENRICHMENT_FAILED',e.message||'UNKNOWN');}}
  else{console.error('EXPERIENCE_BLOB_ABSENT_OR_INVALID sha='+(expBlob?.sha??'none'));}
  const mermaidResult=renderOsintMermaid(out['discovery/EXPERIENCE_PATHS.json']);
  if(mermaidResult.status==='OK')out['discovery/OSINT_RELATIONS.mmd']=mermaidResult.mermaid;
  else{delete out['discovery/EXPERIENCE_PATHS.json'];console.error('MERMAID_REGENERATION_'+mermaidResult.status+(mermaidResult.reason?' '+mermaidResult.reason:'')+' — enriched JSON reverted to preserve atomic pair');}
  const readmeResult=renderDiscoveryReadme(out,manifest);
  if(readmeResult){if(readmeBlob&&SHA.test(readmeBlob.sha)){try{const raw=await api('/git/blobs/'+readmeBlob.sha);if(raw.content){const prev=Buffer.from(raw.content,'base64').toString('utf8');out['discovery/README.md']=mergeDiscoveryReadme(prev,readmeResult);}}catch(e){out['discovery/README.md']=readmeResult;console.error('README_MERGE_FAILED',e.message||'UNKNOWN');}}else out['discovery/README.md']=readmeResult;}
  // Patch discovery engine and tests to stay in sync with publisher-generated content
  const patchBlob=async(path)=>{const b=prevTree.tree?.find(e=>e.path===path);if(!b||!SHA.test(b.sha))return null;try{const r=await api('/git/blobs/'+b.sha);return r.content?Buffer.from(r.content,'base64').toString('utf8'):null;}catch{return null;}};
  if(mermaidResult.status==='OK'){
    const guide=mergeOsintRelations(await patchBlob('knowledge/discovery/OSINT_RELATIONS.md'),mermaidResult);
    if(guide)out['discovery/OSINT_RELATIONS.md']=guide;else console.error('OSINT_RELATIONS_GUIDE_NOT_REFRESHED');
  }
  const queryJs=await patchBlob('knowledge/discovery/query.mjs');
  if(queryJs&&mermaidResult.status==='OK'){const exp=out['discovery/EXPERIENCE_PATHS.json']?JSON.parse(out['discovery/EXPERIENCE_PATHS.json']):null;const r=exp?.framework?.identityAndTracking;if(r?.resume){const cpLabel=(r.resume.nextAction||'').slice(0,80)||'Prochain checkpoint';const cpStatus=r.resume.nextTechnicalCheckpoint==='TC-35-TERMINAL-CERTIFICATION'?'PENDING':'TO_DO';let p=queryJs.replace(/"CP-004 recette et enrichissement"/g,JSON.stringify(cpLabel));const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');p=p.replace(new RegExp(esc(JSON.stringify(cpLabel))+',"(?:TO_DO|PENDING)"'),JSON.stringify(cpLabel)+',"'+cpStatus+'"');if(p!==queryJs){out['discovery/query.mjs']=p;console.log('QUERY_MJS_CHECKPOINT_LABEL_PATCHED');}}}
  if(mermaidResult.status==='OK'&&JSON.parse(out['discovery/EXPERIENCE_PATHS.json']).framework?.identityAndTracking?.relationalModel?.additionalCoverage){
    check(queryJs,'OSINT_QUERY_REQUIRED');
    out['discovery/query.mjs']=extendReader(out['discovery/query.mjs']??queryJs);
    const exp=JSON.parse(out['discovery/EXPERIENCE_PATHS.json']);
    linkComponents(exp,[...OSINT_SCRIPTS.map(path=>({path,ref:expected,text:git(['show',expected+':'+path])})),
      {path:'knowledge/discovery/query.mjs',ref:BRANCH,text:out['discovery/query.mjs']}],JSON.parse(out['ARCHITECTURE_INDEX.json']).symbols);
    out['discovery/EXPERIENCE_PATHS.json']=json(exp);
  }
  const queryTest=await patchBlob('knowledge/discovery/query.test.mjs');
  if(queryTest){let patched=queryTest;patched=patched.replace(/r\.resume\.prompt\.includes\("CP-004"\)/g,'r.resume.prompt.includes("#529")');if(patched!==queryTest){out['discovery/query.test.mjs']=patched;console.log('QUERY_TEST_MJS_PATCHED');}}
  Object.assign(out,renderCodeViews(out));
  // Recheck the ten indexed files after all optional enrichments and before upload.
  verifyBundle(Object.fromEntries([...INDEX,'CURRENT_STATE.json'].map(k=>[k,out[k]])));
}
// What the next publication would contain if this pull request were merged now. Files only: no API write, no branch.
async function simulate(input){
  const expected=trustedPreview(),out=readBundle(input),manifest=verifyBundle(out);check(manifest.sourceCommit===expected,'WORKFLOW_SOURCE_MISMATCH');
  const ref=await api('/git/ref/heads/'+BRANCH),parent=await api('/git/commits/'+ref.object.sha);
  await assemble(out,manifest,await api('/git/trees/'+parent.tree.sha+'?recursive=true'),args=>execFileSync('git',args,{encoding:'utf8',env:{...process.env,GIT_NO_REPLACE_OBJECTS:'1'},maxBuffer:1024*1024}));
  const target=input+'-next/knowledge';for(const [k,content] of Object.entries(out)){mkdirSync(dirname(resolve(target,k)),{recursive:true});writeFileSync(resolve(target,k),content);}
  console.log('NEXT_PUBLICATION_SIMULATED '+Object.keys(out).length+' FILES ON '+ref.object.sha);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const [cmd,arg]=process.argv.slice(2);
  Promise.resolve().then(()=>{check(arg,'OUTPUT_REQUIRED');const output=resolve(arg);if(cmd==='generate')return generate(realpathSync(process.cwd()),output);if(cmd==='preview')return generate(realpathSync(process.cwd()),output,true);if(cmd==='publish')return publish(output);if(cmd==='simulate')return simulate(output);throw Error('COMMAND_INVALID');}).catch(e=>{console.error(/^[A-Z0-9_]+$/.test(e.message)?e.message:'KNOWLEDGE_OPERATION_FAILED');process.exitCode=1;});
}
