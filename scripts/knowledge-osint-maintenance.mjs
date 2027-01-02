import {snapshot} from './knowledge-osint-snapshot.mjs';

const root='WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01';
const issue='https://github.com/Patricked-code/MCP/issues/529#issuecomment-';
const instruction=issue+'8109562750';
const check=(ok,code)=>{if(!ok)throw Error('OSINT_'+code);};

// Additional acceptance is separate from historical validationRecords.
const scope=[
  ['00','Identifier les registres','30 familles avec ligne source et portée historique','reg2'],
  ['01','Comparer les schémas','42 tables logiques qualifiées, correspondances SQL explicites','sql'],
  ['02','Vérifier la hiérarchie','133 nœuds, 109 feuilles et 184 références résolues','tree'],
  ['03','Rapprocher la persistance avec #617','Attestations indépendantes S1 et S2 avec révisions et périmètre','sql'],
  ['04','Réconcilier les sources historiques','Branches et blobs épinglés sans fusion des brouillons','tree reg2 sql wit gwc def'],
  ['05','Conserver les apports du 27 décembre','Six contributions reliées à leur instruction dans #529','prog'],
  ['06','Contrôler la filiation des versions','Rapprocher les versions épinglées des révisions ultérieures','tree sql reg2'],
  ['07','Résoudre les identifiants documentaires','Recherche exacte des chemins et des familles, sans attribution runtime','tree reg2'],
  ['08','Qualifier les circuits UTL','Distinguer préparation U0, production T, développement D et livraison L des preuves effectives','wit sql'],
  ['09','Rapprocher Programme, MCPWork et CCKM','Tracer les correspondances #235 et #555 sans assimilation des candidats aux capacités natives','prog def gwc'],
  ['12','Rejouer les contrôles','Tester les liens absents, doublons, cycles et la stabilité au second passage','tree sql'],
  ['13','Vérifier la livraison','CI, revue et publication au SHA intégré, lecture du manifeste et du runtime','prog'],
  ['14','Qualifier les témoins UTL','Retourner la référence canonique seulement si attestée','wit'],
  ['15','Qualifier les lacunes','Identifier UAT, périmètres et attestations restant inconnus','gwc wit'],
  ['16','Tracer la filiation récursive','Contrôler parents, références et liens #618/#619 sans attribuer de session','tree'],
  ['17','Vérifier la réingestion','Deux passages identiques sans perte des travaux antérieurs','tree reg2'],
  ['18','Rejouer la recette après publication','Intégrité, Discovery, exploitation et couverture additionnelle vérifiées séparément','prog'],
  ['19','Surveiller les écarts','Comparer sources et empreintes à chaque évolution des références','reg2 tree wit']
];

// Candidate joins, never equivalences. A missing join stays explicitly unmapped.
const joins={
  PROJECT:['utl_mandates'],CHANTIER:['utl_continuities'],SOURCE:['utl_source_documents'],
  WORK:['utl_work_items','utl_item_continuities','utl_item_circuits'],
  METHOD:['utl_circuits'],PULL_REQUEST:['utl_pr_links'],
  OBSERVATION:['utl_runtime_observations'],VALIDATION:['utl_reconciliation_runs']
};

export function historicalCoverage(tables,s=snapshot){
  check(s.paths.every(([path])=>typeof path==='string'&&/^[A-Za-z0-9.]+$/.test(path)),'PATH');
  const paths=new Map(s.paths.map(([p,parent])=>[p,parent]));
  const parents=new Set(paths.values());
  check(paths.size===133&&s.paths.length===paths.size,'NODE_COUNT');
  const id=p=>p===null?s.rootId:s.rootId+'/NODE/'+p;
  const nodes=s.paths.map(([path,parent,links])=>{
    const seen=new Set();
    for(let p=path;p!==null;p=paths.get(p)){
      check(paths.has(p)&&!seen.has(p),'PARENT');
      seen.add(p);
    }
    check(links.every(p=>paths.has(p)),'REFERENCE');
    return {id:id(path),parentId:id(parent),depth:seen.size,leaf:!parents.has(path),crossReferences:links.map(id)};
  });
  check(nodes.filter(n=>n.leaf).length===109&&nodes.flatMap(n=>n.crossReferences).length===184,'TREE_COUNTS');
  check(s.registries.length===30&&new Set(s.registries).size===30,'REGISTRIES');
  check(tables.length===42&&new Set(tables.map(t=>t.name)).size===42,'TABLES');
  const mapping=tables.map(({name,storage})=>{
    const candidates=Object.hasOwn(joins,name)?joins[name]:[];
    return {name,storage,candidates,status:candidates.length?'CANDIDATE_ONLY':'NO_DIRECT_JOIN_ATTESTED'};
  });
  const targets=new Set(mapping.flatMap(m=>m.candidates));
  check(targets.size===s.schema.length&&s.schema.every(k=>targets.has(k)),'SCHEMA');
  const families=s.registries.map((name,i)=>({name,id:s.sources.reg2.blob+'#L'+(i+9),source:s.sources.reg2.url+'#L'+(i+9)}));
  return {instruction,permissionsGranted:false,historicalOnly:true,sources:s.sources,
    rootId:s.rootId,nodes,families,mapping,witnesses:s.witnesses,
    observed:{program:{workItems:42,blueprints:107},mcpWork:{lots:37,sublots:159,expectedCandidates:967,expectedNative:120}},
    independentAttestations:{S1:'UNKNOWN',S2:'UNKNOWN',UAT:'UNKNOWN'}};
}

// French names used by the owner. The English name stays the published key.
const stateLabels=['code source','architecture','capacités','dépendances','dépôt GitHub','serveurs','exécution','intégrations',
  'programmes','travaux','développements candidats','développements historiques','découverte','compréhension','positionnement',
  'intervention','audit','alignement','tests','livraison','gouvernance','continuité','incidents et résolutions','couverture des connaissances'];

// Relevance candidate from the published steps of SSH-OIDC: isolate a fix, replay it.
// STATE-14 stays without method: the published reader test forbids inventing one.
const methodLinks=[['SSH-OIDC','familyIds','FAMILY-06']];

function linkDimensions(r,g){
  check(r.logicalStates.length===stateLabels.length,'STATE_COUNT');
  r.logicalStates.forEach((s,i)=>{
    check(s.id===root+'-STATE-'+String(i+1).padStart(2,'0')&&(!s.labelFr||s.labelFr===stateLabels[i]),'STATE_LABEL');
    s.labelFr=stateLabels[i];
  });
  for(const [method,field,id] of methodLinks){
    const relations=g.methodRelations.filter(m=>m.methodId===method);
    check(relations.length===1&&relations[0].status==='CURATED_RELEVANCE_CANDIDATE_NOT_SEMANTIC_PROOF','METHOD_LINK');
    if(!relations[0][field].includes(id))relations[0][field]=[...relations[0][field],id].sort();
  }
}

// PR 207 was merged on 2026-12-23 (1d6cce16): its branch is no longer to be resumed.
function actualizeOauth(methods=[]){
  const m=methods.find(x=>x.id==='OAUTH-CONTINUITY');
  if(m?.status!=='HISTORICAL_CANDIDATE_REPORTED')return;
  check(m.prNumbers?.join()==='207'&&m.steps?.[0]?.startsWith('Reprendre la branche'),'OAUTH_METHOD');
  m.status='HISTORICAL_DELIVERY_REPORTED';
  m.steps=['Partir du code de #207 fusionné dans main, sans reprendre son ancienne branche.',...m.steps.slice(1)];
}

export function linkMaintenance(exp){
  const f=exp?.framework,r=f?.identityAndTracking,g=r?.relationalModel;
  if(g?.rootId!==root)return;
  check(f.authorityIssue===529&&exp.permissionsGranted===false,'AUTHORITY');
  const coverage=historicalCoverage(g.tables);
  const old=g.additionalCoverage;
  check(!old||old.instruction===instruction,'COVERAGE_COLLISION');
  const lots=new Set(r.logicalLots.map(l=>l.id)),objectives=new Set(g.objectives.map(o=>o.id));
  const work=new Map(g.work.map(w=>[w.id,w]));
  check(work.size===g.work.length,'DUPLICATE_WORK');
  const changes=scope.map(([n,action,acceptance,keys])=>{
    const lotId=root+'-LOT-'+n,planId=root+'-PLAN-'+n;
    const plans=g.lotPlans.filter(p=>p.id===planId);
    const p=plans[0];
    check(plans.length===1&&p.lotId===lotId&&lots.has(lotId)&&p.objectiveIds.length&&
      p.objectiveIds.every(k=>objectives.has(k))&&p.prerequisiteLotIds.every(k=>lots.has(k)),'PLAN_'+n);
    const id=root+'-WORK-529-20261227-'+n;
    const prior=work.get(id);
    check(!g.work.some(w=>w.instruction===instruction&&w.lotId===lotId&&w.id!==id),'DUPLICATE_SCOPE');
    check(!prior||(prior.instruction===instruction&&prior.planId===planId&&prior.lotId===lotId),'WORK_COLLISION');
    const refs=[instruction,...keys.split(' ').map(k=>snapshot.sources[k].url)];
    if(n==='05')for(const c of ['8109080114','8109093286','8109286512','8109396077','8109448433','8109506906'])refs.push(issue+c);
    const w=prior??{id,lotId,planId,instruction,title:action,action,acceptance,
      objectiveIds:p.objectiveIds,prerequisiteLotIds:p.prerequisiteLotIds,executionOrder:p.executionOrder,
      kind:'LOGICAL_ACTION_NOT_RUNTIME_TASK',status:'PLANNED',nextAction:acceptance,evidenceRefs:refs};
    return {p,w,prior};
  });
  for(const {p,w,prior} of changes){
    if(!prior)g.work.push(w);
    p.additionalWorkIds=[...new Set([...(p.additionalWorkIds??[]),w.id])];
    p.evidenceRefs=[...new Set([...(p.evidenceRefs??[]),...w.evidenceRefs.filter(u=>u.startsWith(issue))])];
  }
  g.additionalCoverage={...old,...coverage,independentAttestations:old?.independentAttestations??coverage.independentAttestations};
  // CP-046 distinguishes the historical owner decision from ongoing maintenance.
  g.additionalCoverage.historicalDecision={source:issue+'7943622677',checkpoint:'CP-046',
    reportedTC35:'PASS',reportedTC20:'PARTIAL',currentCertificationGranted:false};
  if(r.resume?.nextTechnicalCheckpoint==='TC-35-TERMINAL-CERTIFICATION'){
    r.resume.nextAction='20 LOTs historiques, TC-35 consigné dans CP-046. Vérifier les compléments #529 et leurs preuves avant toute nouvelle certification.';
  }
  linkDimensions(r,g);
  actualizeOauth(exp.methods);
  r.lotEnrichmentPerformed=true;
}

// Keep the published reader standalone. Only this fixed function is inserted,
// never text from the historical sources or from an incoming query.
export function lookupHistoricalId(query,model){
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

// Whole-query match only: a checkpoint, a delivered pull request or its commit leads back to the chantier.
// A bare checkpoint number is a hint, because other chantiers use the same numbering.
export function resolveEntryPoint(query,framework){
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

// Top-level functions of the chantier's own scripts. The general index covers TypeScript only.
// Plain words and names also used elsewhere in the repository stay unattributed.
export function linkComponents(exp,sources,symbols){
  const continuity=exp?.framework?.continuity;
  if(!continuity||exp.framework.authorityIssue!==529||!sources?.length)return;
  const elsewhere=new Set((symbols??[]).map(x=>x.name)),found=new Map(),reader=new Set();
  for(const {path,ref,text} of sources){
    const fromReader=path.startsWith('knowledge/'),url='https://github.com/Patricked-code/MCP/blob/'+ref+'/'+path;
    for(const [,name] of text.matchAll(/^(?:export )?(?:async )?function (\w+)/gm)){
      if(!/[a-z][A-Z]/.test(name)||elsewhere.has(name))continue;
      const known=found.get(name);
      // The published reader embeds copies of functions maintained in scripts/.
      if(!known||reader.has(name)&&!fromReader){found.set(name,[url]);fromReader?reader.add(name):reader.delete(name);}
      else if(!fromReader&&!known.includes(url))known.push(url);
    }
  }
  if(found.size)continuity.components=[...found].map(([name,evidence])=>({name,evidence})).sort((a,b)=>a.name<b.name?-1:1);
}

export function extendReader(js){
  js=extendHistoricalLookup(js);
  // Authorities are cited at a fixed revision: say which ones moved, never move the citation.
  const before=',references,checkpoints:f.continuity',status=',sourceAuthorityStatus:(f.identityAndTracking?.sourceAuthorities??[]).map(x=>({path:x.path,citedBlobSha:x.blobSha,status:!files.has(x.path)?"ABSENT_FROM_INDEX":files.get(x.path)===x.blobSha?"UNCHANGED":"CHANGED_SINCE_CITED"}))';
  if(!js.includes('sourceAuthorityStatus')){check(js.split(before).length===2,'READER_DRIFT');js=js.replace(before,()=>status+before);}
  // Mesh only: the relational map keeps reproducing its historical versions byte for byte.
  const loop=' for(const x of base.edges)put(',goals=' for(const d of experience.framework.identityAndTracking.relationalModel.decisions)for(const o of d.goalIds??[])put(d.id,o,"sert_objectif","EXPERIENCE_PATHS.json","PARENT_OR_ASSOCIATION",experience.sourceCommit);\n';
  if(!js.includes(goals)){check(js.split(loop).length===2,'READER_DRIFT');js=js.replace(loop,()=>goals+loop);}
  const last=' const unresolved=[...n.values()].filter(',incidents=' for(const x of contract?.incidents??[]){const iid=add(x.id,"incident",x.title,{status:x.status},"meshContract.incidents");put(root,iid,"incident","meshContract.incidents","PARENT_OR_ASSOCIATION");put(iid,fileRef(x.evidence,"meshContract.incidents"),"incident_document","meshContract.incidents","HISTORICAL_EVIDENCE");for(const number of x.correctedByPrs??[])if(n.has(pr(number)))put(iid,pr(number),"est_corrige_par","meshContract.incidents","HISTORICAL_EVIDENCE");}\n';
  if(!js.includes(incidents)){check(js.split(last).length===2,'READER_DRIFT');js=js.replace(last,()=>incidents+last);}
  // Integration means merged, never deployed. A reader copy may meet a register without these fields.
  const flow=' for(const x of contract?.incidents??[])for(const target of x.blocks??[]){const id=typeof target==="number"?pr(target):fileRef(target,"meshContract.incidents");if(!n.has(id))continue;put(x.id,id,"bloque","meshContract.incidents","HISTORICAL_EVIDENCE");for(const number of x.correctedByPrs??[])if(n.has(pr(number))&&pr(number)!==id)put(pr(number),id,"debloque","meshContract.incidents","HISTORICAL_EVIDENCE");}\n'
    +' for(const x of experience.framework.continuity?.deliveries??[]){if(!n.has(pr(x.pr)))continue;const from="continuity.deliveries",iid=add("INTEGRATION:PR-"+x.pr,"integration","Fusion de la PR #"+x.pr,{status:"MERGED_NOT_DEPLOYMENT_PROOF"},from),c=commitRef(x.mergeCommit,from);put(root,iid,"integration",from,"PARENT_OR_ASSOCIATION");put(pr(x.pr),iid,"integree_par",from,"HISTORICAL_EVIDENCE");put(iid,c,"commit_integration",from,"HISTORICAL_EVIDENCE");for(const r of x.reviews??[]){const rid=add("REVIEW:"+r.id,"review","Revue "+r.state,{status:r.state,authorType:r.authorType,submittedAt:r.submittedAt},from);put(pr(x.pr),rid,"revue",from,"HISTORICAL_EVIDENCE");const head=commitRef(r.commit,from);if(head)put(rid,head,"commit_relu",from,"HISTORICAL_EVIDENCE");}}\n'
    +' for(const x of experience.framework.continuity?.publications??[]){const from="continuity.publications",pid=add("PUBLICATION:"+x.commit,"publication","Publication "+x.commit.slice(0,8),{status:"PUBLISHED_SNAPSHOT",publishedAt:x.publishedAt},from);put(root,pid,"publication",from,"PARENT_OR_ASSOCIATION");put(pid,commitRef(x.sourceCommit,from),"source_publiee",from,"HISTORICAL_EVIDENCE");}\n';
  if(!js.includes(flow)){check(js.split(last).length===2,'READER_DRIFT');js=js.replace(last,()=>flow+last);}
  // A correction is what was done about an incident; its status stays the one of the incident.
  const repair=' for(const x of contract?.incidents??[]){if(!x.correction)continue;const from="meshContract.incidents",fid=add(x.id.replace("-INC-","-FIX-"),"correction",x.correction.summary,{status:x.status,validation:x.correction.validation},from);put(x.id,fid,"a_pour_correction",from,"HISTORICAL_EVIDENCE");for(const number of x.correctedByPrs??[])if(n.has(pr(number)))put(fid,pr(number),"realisee_par",from,"HISTORICAL_EVIDENCE");}\n'
    +' const nextAction=experience.framework.continuity?.nextAction;if(nextAction){const from="continuity.nextAction",aid=add(root+"-NEXT-ACTION","next_action",nextAction.text,{status:"CURRENT"},from);put(root,aid,"action_suivante",from,"PARENT_OR_ASSOCIATION");put(aid,fileRef(nextAction.evidence,from),"document",from,"HISTORICAL_EVIDENCE");}\n';
  if(!js.includes(repair)){check(js.split(last).length===2,'READER_DRIFT');js=js.replace(last,()=>repair+last);}
  const phases=' {let previous=null;for(const x of experience.framework.continuity?.architecture??[]){const from="continuity.architecture",aid=add(root+"-ARCH-"+String(x.order).padStart(2,"0"),"architecture",x.title,{status:x.phase,date:x.date,proof:x.proof},from);put(root,aid,"evolution_architecture",from,"PARENT_OR_ASSOCIATION");if(previous)put(previous,aid,"phase_suivante",from,"HISTORICAL_EVIDENCE");else if(n.has(root+"-STATE-02"))put(root+"-STATE-02",aid,"premiere_phase",from,"PARENT_OR_ASSOCIATION");put(aid,fileRef(x.evidence,from),"document",from,"HISTORICAL_EVIDENCE");previous=aid;}}\n';
  if(!js.includes(phases)){check(js.split(last).length===2,'READER_DRIFT');js=js.replace(last,()=>phases+last);}
  // A participant is a declared AI session. People are never named: the repository is public.
  const participants=' for(const x of experience.framework.continuity?.initialCheckpoints??[]){if(!x.session||!n.has(x.id))continue;const from="continuity.initialCheckpoints.session",sid=add("PARTICIPANT:"+x.session,"participant","Session "+x.session.slice(-8),{status:"DECLARED_BY_CHECKPOINT",role:"AI_SESSION"},from);put(root,sid,"intervenant",from,"PARENT_OR_ASSOCIATION");put(x.id,sid,"redige_par",from,"HISTORICAL_EVIDENCE");}\n';
  if(!js.includes(participants)){check(js.split(last).length===2,'READER_DRIFT');js=js.replace(last,()=>participants+last);}
  const complements=' {const known=new Map((experience.framework.continuity?.initialCheckpoints??[]).filter(x=>n.has(x.id)).map(x=>[x.evidence,x.id])),from="continuity.complements",message=u=>known.get(u)??add("JOURNAL:"+u.split("-").pop(),"journal_message","Message "+u.split("-").pop(),{status:"PUBLIC_JOURNAL_ENTRY",url:u},from);for(const x of experience.framework.continuity?.complements??[]){const a=message(x.from),b=message(x.to);for(const id of [a,b])if(id.startsWith("JOURNAL:"))put(root,id,"message_journal",from,"PARENT_OR_ASSOCIATION");put(a,b,"complete",from,"EXPLICIT_REFERENCE");}}\n';
  if(!js.includes(complements)){check(js.split(last).length===2,'READER_DRIFT');js=js.replace(last,()=>complements+last);}
  const anchor=lookupHistoricalId.toString()+'\nfunction frameworkContinuity(b,query,experience){';
  const fn=resolveEntryPoint.toString()+'\n';
  // Generated copy from an earlier publication: refresh it before the drift checks.
  js=js.replace(/^function resolveEntryPoint\(query,framework\)\{\n[\s\S]*?\n\}\n/m,()=>fn);
  // A full checkpoint identifier looks like an unknown chantier: answer before that early return.
  const unknownScope='if(scope&&!scope.repository){\n  const unknown=unobservedScope(scope,query);';
  const known=`if(scope&&!scope.repository&&scope.status!=="SOURCE_MISMATCH"){
  const entryPoint=resolveEntryPoint(query,experience?.framework);
  if(entryPoint?.ambiguous===false&&frameworkContinuity(b,query,experience).entryPoint){
    const located=unobservedScope(scope,query);
    located.frameworkContinuity.entryPoint=entryPoint;
    return located;
  }
 }
 `;
  const edits=[
    [unknownScope,known+unknownScope],
    [anchor,fn+anchor],
    ['historicalMatch:src.sourceCommit===','entryPoint,historicalMatch:src.sourceCommit==='],
    ['directMatch:direct,identityAndTracking:','directMatch:direct||entryPoint?.ambiguous===false,identityAndTracking:'],
    [' return {status:"HISTORICAL_NAVIGATION_ONLY",continuityId:id,',' const entryPoint=resolveEntryPoint(query,f);\n return {status:"HISTORICAL_NAVIGATION_ONLY",continuityId:id,']];
  if(edits.every(([,after])=>js.split(after).length===2))return js;
  check(!js.includes('resolveEntryPoint')&&edits.every(([before])=>js.split(before).length===2),'READER_DRIFT');
  return edits.reduce((text,[before,after])=>text.replace(before,()=>after),js);
}

function extendHistoricalLookup(js){
  const checkpoint='add(r.resume.nextTechnicalCheckpoint,"checkpoint_plan",';
  const dynamic=checkpoint+'(r.resume.nextAction||"Prochain checkpoint").slice(0,80),g.additionalCoverage?.historicalDecision?"HISTORICAL":r.resume.nextTechnicalCheckpoint==="TC-35-TERMINAL-CERTIFICATION"?"PENDING":"TO_DO");';
  const prior=checkpoint+'"19/20 LOTs PASS (1 PARTIAL), certification terminale TC-35 en attente de validat","PENDING");';
  check(js.includes(prior)||js.includes(dynamic),'READER_DRIFT');
  js=js.replace(prior,()=>dynamic);
  const names='i.logicalStates.filter(x=>[x.id,x.alias,x.name].some(v=>norm(v)===term))';
  const labelled='i.logicalStates.filter(x=>[x.id,x.alias,x.name,x.labelFr].some(v=>norm(v)===term))';
  check(js.split(names).length+js.split(labelled).length===3,'READER_DRIFT');
  js=js.replace(names,()=>labelled);
  const anchor='function frameworkContinuity(b,query,experience){';
  const field=js.includes('directMatch:direct||')?'directMatch:direct||entryPoint?.ambiguous===false,identityAndTracking:':'directMatch:direct,identityAndTracking:';
  const extra='historicalMatch:src.sourceCommit===experience.sourceCommit?lookupHistoricalId(query,f.identityAndTracking?.relationalModel):null,';
  const fn=lookupHistoricalId.toString()+'\n';
  const early='if(scope&&!scope.repository)return unobservedScope(scope,query);';
  const fallback=`if(scope&&!scope.repository){
  const unknown=unobservedScope(scope,query);
  if(scope.status!=="SOURCE_MISMATCH"&&/^WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-WORK-529-20261227-[0-9]{2}$/.test(query)){
    const historicalMatch=frameworkContinuity(b,query,experience).historicalMatch;
    if(historicalMatch?.type==="WORK")unknown.frameworkContinuity.historicalMatch=historicalMatch;
  }
  return unknown;
 }`;
  if(js.includes(fn+anchor)&&js.includes(extra+field)&&js.includes(fallback))return js;
  check(js.split(early).length===2,'READER_DRIFT');
  check(!js.includes('lookupHistoricalId')&&js.split(anchor).length===2&&js.split(field).length===2,'READER_DRIFT');
  return js.replace(anchor,()=>fn+anchor).replace(field,()=>extra+field).replace(early,()=>fallback);
}

// The registry records how it was itself found again. Both rows follow their journal
// checkpoint: without it they are withdrawn, so no reference is left dangling.
export function linkDiscovery(exp){
  const f=exp?.framework,mesh=f?.identityAndTracking?.relationalModel?.meshContract;
  if(f?.authorityIssue!==529||!Array.isArray(mesh?.observations)||!Array.isArray(mesh.changes))return;
  const evidence=issue+'8246418221',checkpointId=f.continuity?.initialCheckpoints?.find(c=>c.evidence===evidence)?.id;
  const rows={
    observations:{id:root+'-OBS-28',scope:"Registre d'identité et modèle de 42 tables retrouvés en lisant EXPERIENCE_PATHS.json, sans Rejoin. Projection, pas une autorité ni une base de données. Le registre s'arrêtait à CP-004-E",
      status:'HISTORICAL_DISCOVERY_REPORTED',evidence,sourceRevision:'c7fb94b34569ac8d32102331ffd004287c4c5efc'},
    changes:{id:root+'-CHANGE-09',operation:'EXTEND_CHECKPOINT_HISTORY',scope:'Checkpoints du journal #529 ajoutés au registre, titres non certifiés',
      beforeRef:'CP-004-E',afterRef:'4c766e1adf2c466ba6350230a6c903c70f5f8c68',status:'HISTORICAL_CHANGE_REPORTED'}
  };
  for(const [name,row] of Object.entries(rows))
    mesh[name]=[...mesh[name].filter(x=>x.id!==row.id),...(checkpointId?[{...row,checkpointId}]:[])];
}

// Owner decisions relayed on #529 after the original model. Titles are paraphrases and grant nothing.
const ownerDecisions=[
  ['19','7875147508','Traiter le défaut de Rejoin dans son propre chantier, pas dans #529',['04']],
  ['20','7875334647','Accepter les améliorations additives du plan, sans régression ni doublon',['05','06']],
  ['21','7875982946','Utiliser un identifiant de communication sans séparateur spécial',['04']],
  ['22','7935198272','Prendre CP-004-E comme référence de conception et recentrer les échanges sur #529',['04','06']],
  ['23','7937038727','Garder #529 ouverte en permanence, même après certification',['04']],
  ['24','7942359195','Poursuivre jusqu\'à la terminaison, chaque fusion restant soumise aux protections en vigueur',['04','06']],
  ['25','8109562750','Inscrire les découvertes dans le programme, pas seulement dans la documentation',['02','05']],
  ['26','8228531789','Capitaliser en continu tout le patrimoine, principe PCCPP',['02','03','05']],
  ['27','8244948581','Partir de l\'identité et de la constitution du chantier, sans Rejoin comme moteur de découverte',['01','03']],
  ['28','8244969468','Regrouper les documents du chantier dans son dossier existant',['02','03']],
  ['29','8245894388','Constituer URHKD comme sous-chantier méthodologique d\'OSINT',['02','03']],
  ['30','8245999726','Matérialiser les quatorze domaines de conservation d\'URHKD',['02','05']],
  ['31','8298396349','Conserver les six propositions du 2 janvier comme complément, sans les tenir pour validées',['02','04']],
  ['32','8298427150','Donner un identifiant canonique à chaque proposition, décision et famille de mémoire',['02','04']]
];
const ownerInstructions=[
  ['19','23','00','Ne fermer #529 dans aucune livraison et signaler toute fermeture automatique.','#529 est ouverte après chaque livraison'],
  ['20','25','19','Rattacher chaque découverte à un lot existant avant de la déclarer terminée.','La découverte apparaît dans un travail ou une observation du registre'],
  ['21','30','05','Produire et relire les quatorze livrables d\'URHKD dans son dossier.','TASKS donne un état et une preuve pour chaque domaine'],
  ['22','32','16','Attribuer les identifiants selon la règle du registre, sans registre concurrent ni renumérotation.','DECISIONS donne un identifiant, un statut et une autorité à chaque proposition et famille']
];
export function linkOwnerDecisions(exp,comments){
  const g=exp?.framework?.identityAndTracking?.relationalModel;
  if(exp?.framework?.authorityIssue!==529||g?.rootId!==root||!Array.isArray(g.decisions)||!Array.isArray(g.instructions)||!Array.isArray(comments)||!comments.length)return;
  const at=new Map(comments.map(c=>[String(c.id),c.created_at]));
  const decisions=ownerDecisions.filter(([,id])=>at.has(id)).map(([n,id,title,goals])=>({id:root+'-DEC-'+n,title,status:'ACTIVE',supersedes:null,
    evidence:issue+id,goalIds:goals.map(o=>root+'-OBJ-'+o),provenance:'PUBLIC_GITHUB_TRACE',recordedAt:at.get(id)??null}));
  const kept=new Set(decisions.map(d=>d.id));
  const instructions=ownerInstructions.filter(([,d])=>kept.has(root+'-DEC-'+d)).map(([n,d,lot,title,acceptance])=>({id:root+'-REQ-'+n,title,
    decisionId:root+'-DEC-'+d,lotId:root+'-LOT-'+lot,status:'REQUIRED',acceptance}));
  const owned=new Set([...ownerDecisions.map(d=>root+'-DEC-'+d[0]),...ownerInstructions.map(r=>root+'-REQ-'+r[0])]);
  g.decisions=[...g.decisions.filter(d=>!owned.has(d.id)),...decisions];
  g.instructions=[...g.instructions.filter(r=>!owned.has(r.id)),...instructions];
}

// Risks and validations observed after the original model. Each row follows its journal checkpoint;
// an earlier status is kept beside the new one, never erased.
const laterRisks=[
  ['10','18','8291817682','Clôture documentaire en échec après déploiement','OPEN','Lire le résultat de documentary-closure séparément de celui de deploy.'],
  ['11','14','8290942563','Rejoin et le registre ne voient pas les mêmes checkpoints','CONTROL_REQUIRED','Lire les deux sources. Titrer chaque checkpoint avec CP et l\'identifiant complet.'],
  ['12','19','8291817682','Citations de références restées à une ancienne révision','CONTROL_REQUIRED','Lire sourceAuthorityStatus avant de s\'appuyer sur une référence citée.']
];
const settledRisks=[
  ['02','8291817682','Recette Node exécutée à chaque contrôle automatique de la publication.'],
  ['03','8291817682','Le publisher actualise les compléments à chaque évolution de main.']
];
const laterValidations=[
  ['06','8290942563','Audit du dictionnaire des 42 tables','41 tables cohérentes, 1 vide, 73 contre-exemples détectés sur 73'],
  ['07','8291817682','Interruption d\'une publication','Panne simulée à chacune des quatre étapes finales, sur un dépôt simulé'],
  ['08','8291817682','Conservation des champs d\'identité','102 versions publiées relues, aucun des 23 champs perdu']
];
export function linkLaterControls(exp){
  const f=exp?.framework,g=f?.identityAndTracking?.relationalModel;
  if(f?.authorityIssue!==529||g?.rootId!==root||!Array.isArray(g.risks)||!Array.isArray(g.validationRecords))return;
  const at=id=>f.continuity?.initialCheckpoints?.find(c=>c.evidence===issue+id)?.id;
  const owned=new Set([...laterRisks.map(r=>root+'-RISK-'+r[0]),...laterValidations.map(v=>root+'-VAL-'+v[0])]);
  g.risks=[...g.risks.filter(r=>!owned.has(r.id)).map(r=>{
    const {settled,...row}=r,found=settledRisks.find(x=>r.id===root+'-RISK-'+x[0]);
    if(!found)return r;
    const earlier=settled?{...row,status:settled.previousStatus}:row;
    return at(found[1])?{...earlier,status:'SETTLED_REPORTED',settled:{previousStatus:earlier.status,reason:found[2],evidence:issue+found[1]}}:earlier;
  }),...laterRisks.filter(r=>at(r[2])).map(([n,lot,id,title,status,mitigation])=>({id:root+'-RISK-'+n,title,status,lotId:root+'-LOT-'+lot,mitigation,evidence:issue+id}))];
  g.validationRecords=[...g.validationRecords.filter(v=>!owned.has(v.id)),...laterValidations.filter(v=>at(v[1])).map(([n,id,title,scope])=>({id:root+'-VAL-'+n,title,
    status:'REPORTED_PASS',checkpointId:at(id),scope,evidence:issue+id}))];
}

// Publication times of the comments that carry the first decisions, read on GitHub on 1 January 2027.
// DEC-10 and DEC-12 come from the edited body of #529 and stay undated.
const decisionSources={'01':['441','7793686323','2026-12-17T03:12:18Z'],'02':['441','7793686323','2026-12-17T03:12:18Z'],
  '03':['441','7793588819','2026-12-17T03:07:27Z'],'04':['441','7793741496','2026-12-17T03:14:58Z'],'05':['529','7793863809','2026-12-17T03:21:16Z'],
  '06':['529','7793956737','2026-12-17T03:26:14Z'],'07':['441','7789342868','2026-12-16T23:35:05Z'],'08':['235','7336100128','2026-12-02T05:36:00Z'],
  '11':['441','7789480333','2026-12-16T23:41:27Z']};
export function linkDecisionDates(exp){
  const f=exp?.framework,g=f?.identityAndTracking?.relationalModel;
  if(f?.authorityIssue!==529||g?.rootId!==root||!Array.isArray(g.decisions))return;
  for(const d of g.decisions){
    const found=decisionSources[d.id.slice(-2)];if(!found||d.id!==root+'-DEC-'+d.id.slice(-2)||d.recordedAt)continue;
    const source='https://github.com/Patricked-code/MCP/issues/'+found[0]+'#issuecomment-'+found[1];
    d.recordedAt=found[2];if(d.evidence!==source)d.sourceEvidence=source;
  }
}

// Incidents stay written once, in the MEMORY authority of the chantier: this only projects them for the mesh.
export const INCIDENT_SOURCE='docs/projects/WT-PROJECT-MCP-001/chantiers/'+root+'/'+root+'__MEMORY.md';
const plainText=v=>(v??'').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/`/g,'').trim();
export function linkIncidents(exp,markdown){
  const f=exp?.framework,mesh=f?.identityAndTracking?.relationalModel?.meshContract;
  if(f?.authorityIssue!==529||f.continuityId!==root||!mesh||typeof markdown!=='string')return;
  const sections=markdown.split(/^### (?=INC-\d{3} — )/m).slice(1),seen=new Set();
  const incidents=sections.map(text=>{
    const [,id,title]=/^(INC-\d{3}) — (.+)$/m.exec(text);check(!seen.has(id),'OSINT_INCIDENT_DUPLICATE');seen.add(id);
    const cell=name=>text.split('\n').find(l=>l.startsWith('| '+name+' | '))?.slice(name.length+5).replace(/ \|$/,'').trim();
    const status=cell('État actuel');check(status,'OSINT_INCIDENT_INCOMPLETE');
    // A pull request link or a repository path between backquotes. Nothing else names a blocked item.
    const blocked=cell('Élément bloqué')??'',blocks=[...new Set([...blocked.matchAll(/\/Patricked-code\/MCP\/pull\/(\d+)/g)].map(m=>Number(m[1]))),
      ...new Set([...blocked.matchAll(/`([\w./-]+\/[\w.-]+)`/g)].map(m=>m[1]))];
    check(!blocked||blocks.length,'OSINT_INCIDENT_BLOCK_UNRESOLVED');
    const plain=name=>{const v=plainText(cell(name));return v&&v!=='Inconnu'?v:undefined;},summary=plain('Correction effectuée'),validation=plain('Validation');
    return {id:root+'-'+id,title,status,evidence:INCIDENT_SOURCE,...(summary?{correction:{summary,...(validation?{validation}:{})}}:{}),...(blocks.length?{blocks}:{}),
      correctedByPrs:[...new Set([...(cell('Correction effectuée')??'').matchAll(/\/Patricked-code\/MCP\/pull\/(\d+)/g)].map(m=>Number(m[1])))]};
  });
  if(incidents.length)mesh.incidents=incidents;
}

// The single current line of the follow-up document. Archived lines are quoted and never match.
export const NEXT_ACTION_SOURCE=INCIDENT_SOURCE.replace('__MEMORY.md','__SUIVI.md');
export function linkNextAction(exp,markdown){
  const f=exp?.framework;if(f?.authorityIssue!==529||f.continuityId!==root||!f.continuity||typeof markdown!=='string')return;
  const lines=[...markdown.matchAll(/^NEXT_ACTION_CURRENT: (.+)$/gm)];check(lines.length===1,'OSINT_NEXT_ACTION_NOT_UNIQUE');
  f.continuity.nextAction={text:plainText(lines[0][1]),evidence:NEXT_ACTION_SOURCE};
}

// The dated phases of section 26. A phase label is the document's own word, not a certification.
export const ARCHITECTURE_SOURCE=INCIDENT_SOURCE.replace('__MEMORY.md','__EVIDENCE_INDEX.md');
export function linkArchitecture(exp,markdown){
  const f=exp?.framework;if(f?.authorityIssue!==529||f.continuityId!==root||!f.continuity||typeof markdown!=='string')return;
  const section=markdown.split(/^## Évolutions architecturales/m)[1]?.split(/^## /m)[0]??'';
  const phases=section.split('\n').filter(l=>/^\| (?!Phase |-)/.test(l)).map(l=>l.slice(2,-2).split(' | ').map(plainText));
  check(phases.length&&phases.every(p=>p.length===5&&p.every(Boolean))&&new Set(phases.map(p=>p[0])).size===phases.length,'OSINT_ARCHITECTURE_TABLE_INVALID');
  f.continuity.architecture=phases.map(([phase,date,title,description,proof],i)=>({order:i+1,phase,date,title,description,proof,evidence:ARCHITECTURE_SOURCE}));
}

// One historical reconciliation. Never infer that a later projection is certified.
export function applyCp073(exp,previousBlob){
  // These two inputs differ only by source revision and its URLs.
  if(!['3e1ad3681ae7b491d5a18aa6cc8fa295ed741b2c','8535c907134214a26f8c51a5f124ed766322ced1'].includes(previousBlob))return;
  const g=exp?.framework?.identityAndTracking?.relationalModel;
  check(g?.rootId===root&&exp.permissionsGranted===false&&exp.framework.authorityIssue===529,'CP073_SCOPE');
  const pending=new Map([
    ['01','Comparer les clés encore sans correspondance aux autorités de chaque domaine.'],
    ['03','Attester la persistance et la restauration S1/S2 dans le périmètre de #617.'],
    ['09','Vérifier les correspondances sémantiques restantes et le raccordement privé à #555.'],
    ['15','Rapprocher les preuves de recette utilisateur et les rattachements projet, CUG et tâche.'],
    ['19','Comparer les sept blobs aux révisions suivantes à chaque évolution.']
  ]);
  const proof=issue+'8155739683';
  const actions=new Map(g.work.map(w=>[w.id,w]));
  for(const [suffix,action,acceptance] of scope){
    const w=actions.get(root+'-WORK-529-20261227-'+suffix);
    if(!w||w.status!=='PLANNED'||w.instruction!==instruction||w.action!==action||
       w.acceptance!==acceptance||w.nextAction!==acceptance||w.kind!=='LOGICAL_ACTION_NOT_RUNTIME_TASK'||
       w.planId!==root+'-PLAN-'+suffix||w.lotId!==root+'-LOT-'+suffix||w.cp073)continue;
    w.cp073={previousStatus:w.status,previousNextAction:w.nextAction,
      sourceCommit:'cd8ee82ef370f33a7a6c37ca6e1845a710709cd4',previousBlob,proof};
    w.status=pending.has(suffix)?'REALIZED_PARTIAL_COVERAGE':'REALIZED';
    w.nextAction=pending.get(suffix)??'Revalider ce résultat historique si la source ou le critère change.';
    w.evidenceRefs=[...new Set([...w.evidenceRefs,issue+'8132740306',proof])];
  }
}
