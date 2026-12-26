import {test} from "node:test";
import assert from "node:assert/strict";
import {loadBundle,views,search,impact,runtime} from "./query.mjs";
const b=loadBundle(),a=b["ARCHITECTURE_INDEX.json"],c=b["CAPABILITY_INDEX.json"];
test("all modules and tool graph chunks covered",()=>{const v=views(b);assert.equal(v.graphs.flatMap(g=>g.paths??[]).length,a.modules.length);assert.equal(v.tools.length,c.profiles.reduce((n,p)=>n+Math.ceil(p.tools.length/40),0));});
test("source search and impact",()=>{assert.ok(search(b,"ping").tools.some(t=>t.name==="ping"));assert.ok(impact(b,[a.modules[0]]).modules.some(x=>x.path===a.modules[0]));});
test("missing runtime fails closed",()=>assert.equal(runtime(b,{}).status,"UNKNOWN"));
test("runtime exact evidence and contract mismatch",()=>{const p=c.profiles.find(p=>p.profile==="http"),h=p&&a.sourceCommit,now=Date.now();assert.ok(p);const inv={source:{githubHead:h,runtimeRevision:h,catalogueDigest:p.catalogueDigest},liveState:{freshness:"CURRENT",generatedAt:new Date(now).toISOString(),maxAgeSeconds:60,github:{head:h},runtime:{status:"CURRENT",revision:h},capabilities:{status:"CURRENT",catalogueDigest:p.catalogueDigest,registeredToolCount:p.tools.length,tools:p.tools.map(t=>({...t}))}}};assert.equal(runtime(b,inv,now).status,"ALIGNED");inv.liveState.capabilities.tools[0].contractDigest="0".repeat(64);assert.equal(runtime(b,inv,now).status,"DIFFERENCES");assert.equal(runtime(b,inv,now+61000).status,"UNKNOWN");});

import {prepare} from "./query.mjs";
import {readFileSync} from "node:fs";
test("intervention brief resolves source candidates and fails closed on stale supplement",()=>{const links=JSON.parse(readFileSync(new URL("TOOL_SOURCE_LINKS.json",import.meta.url),"utf8")),work=JSON.parse(readFileSync(new URL("WORK_CONTEXT.json",import.meta.url),"utf8"));const p=prepare(b,"github_create_commit",links,work);assert.equal(p.permissionsGranted,false);assert.equal(p.runtime.status,"UNKNOWN");assert.ok(p.tools.some(t=>t.name==="github_create_commit"));assert.equal(prepare(b,"github_create_commit",{...links,sourceCommit:"invalid"},work).sourceLinkCoverage,"STALE_OR_MISSING");});


import {historicalKnowledge} from "./query.mjs";
const experience=JSON.parse(readFileSync(new URL("EXPERIENCE_PATHS.json",import.meta.url),"utf8"));
test("historical methods are discoverable for distinct intervention families",()=>{
 const cases=[["issue #235","CAPABILITY-ADDITIVE"],["issue #441","KNOWLEDGE-RECONCILIATION"],["PR #510","CAPABILITY-QUEUE"],["diagnostic OAuth refresh","OAUTH-CONTINUITY"],["restauration TLS","TLS-RECOVERY"],["extension cockpit frontend","COCKPIT"],["sauvegarde AILM","AILM"],["dispatch agent","DISPATCH"],["audit provisionnement","PROVISIONING-AUDIT"],["issue #17","S1-RECOVERY"]];
 for(const [query,id] of cases){
  const found=historicalKnowledge(b,query,experience);
  assert.ok(found.methods.some(m=>m.id===id),query);
  assert.equal(found.permissionsGranted,false);
  assert.equal(found.requiresCurrentVerification,true);
  assert.ok(found.methods.every(m=>m.currentApplicability==="REQUIRES_TARGETED_VERIFICATION"));
 }
});
test("historical data cannot establish current authorization or stale source placement",()=>{
 const changed=historicalKnowledge(b,"issue #441",{...experience,sourceCommit:"invalid"});
 assert.equal(changed.status,"HISTORICAL_SOURCE_CHANGED");
 assert.equal(changed.candidatePaths.length,0);
 assert.ok(changed.methods.some(m=>m.id==="KNOWLEDGE-RECONCILIATION"));
 assert.equal(historicalKnowledge(b,"issue #441",null).status,"MISSING_OR_INVALID");
 assert.equal(historicalKnowledge(b,"issue #441",{...experience,permissionsGranted:true}).status,"MISSING_OR_INVALID");
});
test("evidence requests are not promoted to implementation mandates",()=>{
 const found=historicalKnowledge(b,"issue #528",experience);
 assert.equal(found.issues[0]?.number,528);
 assert.equal(found.issues[0]?.kind,"EVIDENCE_REQUEST");
 assert.equal(found.issues[0]?.currentStatus,"REQUIRES_FRESH_GITHUB_READ");
 assert.equal(found.methods.length,0);
});
test("prepare exposes historic knowledge without authorization",()=>{
 const found=prepare(b,"issue #441",null,null,null,experience);
 assert.ok(found.historicalExperience.methods.some(m=>m.id==="KNOWLEDGE-RECONCILIATION"));
 assert.equal(found.permissionsGranted,false);
 assert.equal(found.runtime.status,"UNKNOWN");
});


import {frameworkContinuity} from "./query.mjs";
test("universal framework identity resolves with historical authorities and no grants",()=>{
 const id="WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01";
 const f=frameworkContinuity(b,id,experience);
 assert.equal(f.directMatch,true);
 assert.equal(f.continuityId,id);
 assert.equal(f.dimensions.length,24);
 assert.equal(f.permissionsGranted,false);
 assert.equal(f.references.length,11);
 assert.ok(f.checkpoints.length>=2);
 assert.equal(prepare(b,id,null,null,null,experience).frameworkContinuity.continuityId,id);
});
test("framework continuity marks missing or changed authority blobs and rejects grants",()=>{
 const f=frameworkContinuity({"SOURCE_INDEX.json":{files:[]}},"unknown future work",experience);
 assert.ok(f.references.every(x=>x.sourceStatus==="CHANGED_OR_UNKNOWN"));
 assert.equal(f.permissionsGranted,false);
 assert.equal(frameworkContinuity(b,"x",{...experience,permissionsGranted:true}).status,"UNKNOWN");
});


test("continuity exposes autonomous technical chantier and preserves historical lineage without runtime grants",()=>{
 const f=frameworkContinuity(b,experience.framework.continuityId,experience);
 assert.equal(f.hierarchy.chantierId,f.continuityId);
 assert.equal(f.hierarchy.subChantierId,null);
 assert.equal(f.parentContinuityId,"WT-PROJECT-MCP-001");
 assert.equal(f.hierarchy.associatedKnowledgeWorkstreamId,f.continuityId);
 assert.equal(f.hierarchy.status,"TECHNICAL_WORKSTREAM_LINKAGE_NOT_RUNTIME_ADMISSION");
 assert.equal(f.permissionsGranted,false);
 assert.ok(f.checkpoints.some(x=>x.id===f.continuityId+"-CP-003"));
 assert.ok(f.checkpoints.some(x=>x.id===f.continuityId+"-CP-003-A"));
 assert.equal(experience.framework.historicalHierarchy.authorityIssue,441);
});
test("issue 529 is the sole current OSINT authority; issue 441 stays historical",()=>{
 const f=frameworkContinuity(b,"issue #529",experience);
 assert.equal(f.authorityIssue,529);
 assert.equal(f.directMatch,true);
 assert.equal(f.relatedWorkstreams[0].issue,441);
 assert.equal(frameworkContinuity(b,"issue #441",experience).directMatch,false);
 assert.equal(frameworkContinuity(b,"x",{...experience,framework:{...experience.framework,authorityIssue:441}}).status,"UNKNOWN");
 assert.equal(historicalKnowledge(b,"issue #529",experience).issues[0]?.number,529);
 assert.equal(prepare(b,"issue #529",null,null,null,experience).frameworkContinuity.authorityIssue,529);
});

test("OSINT identity registry is directly discoverable with linked logical work packages and historical checkpoints",()=>{
 const f=frameworkContinuity(b,"issue #529",experience),r=f.identityAndTracking;
 assert.equal(r.identity.issueNumber,529);
 assert.equal(r.identity.chantierId,f.continuityId);
 assert.equal(r.identity.parentId,"WT-PROJECT-MCP-001");
 assert.equal(r.logicalSubworkstreams.length,12);
 assert.equal(r.logicalLots.length,20);
 assert.equal(r.logicalStates.length,24);
 assert.equal(r.interventionTaxonomy.families.length,40);
 assert.equal(new Set(r.logicalSubworkstreams.flatMap(x=>x.lotIds)).size,20);
 assert.ok(r.logicalLots.every(l=>r.logicalSubworkstreams.find(x=>x.id===l.parentId)?.lotIds.includes(l.id)));
 assert.ok(r.resume.prompt.includes("#529"));
 assert.ok(f.checkpoints.some(x=>x.id===f.continuityId+"-CP-003-B"));
 assert.equal(f.permissionsGranted,false);
 assert.equal(frameworkContinuity(b,"diagnostic OAuth",experience).identityAndTracking,null);
});

import {osintRelations} from "./query.mjs";
test("OSINT relational graph preserves identity, cardinality, references and chronological sequence",()=>{const g=osintRelations(experience);assert.ok(g.tableCount>=36);assert.ok(g.nodeCount>350&&g.edgeCount>400);assert.equal(g.nodes.filter(n=>n.kind==="method").length,19);assert.equal(g.nodes.filter(n=>n.kind==="lot").length,20);const ids=new Set(g.nodes.map(n=>n.id));assert.equal(ids.size,g.nodeCount);assert.ok(g.edges.every(e=>ids.has(e.from)&&ids.has(e.to)));assert.ok(g.mermaid.startsWith("flowchart TD"));assert.ok(g.erDiagram.startsWith("erDiagram"));assert.ok(g.views.length>=9);assert.equal(g.permissionsGranted,false);assert.throws(()=>osintRelations({...experience,permissionsGranted:true}));});

import {osintMesh} from "./query.mjs";
test("OSINT multiscale mesh uses canonical exact-revision indices with bounded focus and provenance",()=>{
 const m=osintMesh(experience,b,null,null,{summary:true});assert.equal(m.permissionsGranted,false);assert.equal(m.counts.source,b["SOURCE_INDEX.json"].files.length);assert.equal(m.counts.symbol,b["ARCHITECTURE_INDEX.json"].symbols.length);assert.equal(m.counts.call,b["ARCHITECTURE_INDEX.json"].callCandidates.length);assert.ok(m.nodeCount>60000);const f=osintMesh(experience,b,null,null,{focus:"TOOL:mcp_get_capability_catalogue",depth:2,limit:250});assert.ok(f.nodes.some(n=>n.id==="TOOL:mcp_get_capability_catalogue"));assert.ok(f.edges.every(e=>e.provenance&&e.kind&&e.sourceRevision));assert.ok(f.nodes.length<=250);assert.throws(()=>osintMesh(experience,{...b,"HISTORY_INDEX.json":{...b["HISTORY_INDEX.json"],sourceCommit:"invalid"}},null,null,{summary:true}));
});

import {osintMeshDelta} from "./query.mjs";
test("OSINT delta distinguishes content changes from non-observation and refuses focused projections",()=>{const p={kind:"DERIVED_READ_ONLY_MULTISCALE_MESH",permissionsGranted:false,sourceCommit:"a".repeat(40),nodeCount:2,edgeCount:1,nodes:[{id:"A",label:"old"},{id:"B"}],edges:[{from:"A",to:"B",relation:"r",provenance:"index",kind:"STATIC_IMPORT"}]};const n={...p,sourceCommit:"b".repeat(40),nodes:[{id:"A",label:"new"},{id:"B"}],edges:[],edgeCount:0};const d=osintMeshDelta(p,n);assert.equal(d.entities.counts.changed,1);assert.equal(d.entities.counts.unchanged,1);assert.equal(d.relations.counts.notObserved,1);assert.equal(osintMeshDelta(p,p).relations.counts.unchanged,1);assert.throws(()=>osintMeshDelta({...p,focus:"A"},n));});

test("OSINT retains historical resume links when the active pointer advances",()=>{const r=experience.framework.identityAndTracking.resume,g=osintRelations(experience),p=experience.framework.continuityId+"-PROMPT";assert.ok(r.previousResumeRefs.every(id=>g.edges.some(e=>e.from===p&&e.to===id&&e.relation==="point_reprise_historique")));assert.ok(g.edges.some(e=>e.from===p&&e.to===r.latestVerifiedBeforeThisUpdate&&e.relation==="dernier_point_reprise_snapshot"));});

test("OSINT planned execution order is complete, acyclic, linked and non-authorizing",()=>{
 const g=osintRelations(experience),plans=experience.framework.identityAndTracking.relationalModel.lotPlans,root=experience.framework.continuityId;
 if(!plans.some(p=>p.executionOrder!==undefined))return;
 assert.equal(plans.length,20);
 assert.equal(new Set(plans.map(p=>p.executionOrder)).size,20);
 assert.equal(g.edges.filter(e=>e.relation==="prerequis_planifie").length,plans.reduce((a,p)=>a+p.prerequisiteLotIds.length,0));
 assert.equal(g.permissionsGranted,false);
 const broken=JSON.parse(JSON.stringify(experience));broken.framework.identityAndTracking.relationalModel.lotPlans[0].prerequisiteLotIds=[root+"-LOT-18"];
 assert.throws(()=>osintRelations(broken));
 const dup=JSON.parse(JSON.stringify(experience));dup.framework.identityAndTracking.relationalModel.lotPlans[0].executionOrder=2;
 assert.throws(()=>osintRelations(dup));
 const forged=JSON.parse(JSON.stringify(experience));forged.framework.identityAndTracking.relationalModel.lotPlans[0].evidenceRefs=["https://example.com/not-proof"];
 assert.throws(()=>osintRelations(forged));
});

test("OSINT unknown intent is explicit and bounded without authority",()=>{
 const p=prepare(b,"zzqvnonexistentfeaturexk",null,null,null,experience);
 assert.equal(p.intentResolution.status,"NO_CANDIDATE");
 assert.equal(p.intentResolution.automaticAcquisitionOrMutation,false);
 assert.equal(p.intentResolution.permissionsGranted,false);
 assert.equal(p.intentResolution.sourceLinksStatus,"STALE_OR_MISSING");
});
test("OSINT unobserved explicit issue is not a generic issue-module match",()=>{
 const p=prepare(b,"issue #999999999",null,null,null,experience);
 assert.equal(p.intentResolution.status,"UNOBSERVED_EXPLICIT_REFERENCE");
 assert.equal(p.intentResolution.referenceChecks[0].status,"NOT_OBSERVED");
 assert.equal(p.tools.length,0);assert.equal(p.modules.length,0);
 assert.equal(p.intentResolution.genericCandidatesAreNotReferenceEvidence,true);
});
test("OSINT mixed references preserve observed and unobserved states",()=>{
 const p=prepare(b,"issue #529 et issue #999999999",null,null,null,experience);
 assert.equal(p.intentResolution.status,"PARTIALLY_OBSERVED_EXPLICIT_REFERENCES");
 assert.ok(p.intentResolution.referenceChecks.some(x=>x.number===529&&x.status!=="NOT_OBSERVED"));
 assert.ok(p.intentResolution.referenceChecks.some(x=>x.number===999999999&&x.status==="NOT_OBSERVED"));
 assert.equal(p.frameworkContinuity.directMatch,true);
});
test("OSINT multiple methods and stale source are candidates, never permission",()=>{
 const links=JSON.parse(readFileSync(new URL("TOOL_SOURCE_LINKS.json",import.meta.url),"utf8"));
 const p=prepare(b,"OAuth et sauvegarde",{...links,sourceCommit:"invalid"},null,null,experience);
 assert.equal(p.intentResolution.status,"CANDIDATES_REQUIRE_TARGETED_VERIFICATION");
 assert.equal(p.intentResolution.multipleMethodCandidates,true);
 assert.equal(p.intentResolution.sourceLinksStatus,"STALE_OR_MISSING");
 assert.equal(p.intentResolution.permissionsGranted,false);
 const direct=prepare(b,"issue #529",null,null,null,experience);
 assert.equal(direct.intentResolution.status,"DIRECT_FRAMEWORK_REFERENCE");
});

import {qualifyWorkContext} from "./query.mjs";
test("OSINT work context qualifies exact metadata drift without treating source SHA as freshness",()=>{
 const h=a.sourceCommit,head="a".repeat(40),next="b".repeat(40),updatedAt="2026-12-17T00:00:00Z";
 const g={sourceCommit:h,prs:[{number:1,state:"open",head,draft:false,updatedAt},{number:2,state:"open",head:next,draft:false,updatedAt},{number:3,state:"open",head,draft:false,updatedAt},{number:4,state:"closed",head,draft:false,updatedAt}]};
 const row=number=>({number,headSha:head,draft:false,updatedAt});
 const work={sourceCommit:h,pullRequests:[row(1),row(2),row(4)]};
 const out=qualifyWorkContext(g,work,h);
 assert.equal(out.status,"METADATA_DRIFT");assert.deepEqual(out.matching.map(x=>x.number),[1]);assert.deepEqual(out.changed,[2]);assert.deepEqual(out.missing,[3]);assert.deepEqual(out.noLongerOpen,[4]);assert.equal(out.permissionsGranted,false);
 const fixed={...work,pullRequests:[row(1),{...row(2),headSha:next},row(3)]};
 assert.equal(qualifyWorkContext(g,fixed,h).status,"SNAPSHOT_MATCH_NOT_LIVE");
 assert.deepEqual(qualifyWorkContext(g,{...fixed,pullRequests:[...fixed.pullRequests,row(1)]},h).matching,[]);
 assert.equal(qualifyWorkContext(g,{...fixed,sourceCommit:"invalid"},h).status,"STALE_OR_MISSING");
 assert.equal(qualifyWorkContext({...g,prs:[...g.prs,g.prs[0]]},fixed,h).status,"INVALID_OR_DUPLICATE_PR");
 assert.deepEqual(qualifyWorkContext(g,{...fixed,pullRequests:fixed.pullRequests.map(x=>x.number===1?{...x,updatedAt:"2026-12-17T01:00:00Z"}:x)},h).changed,[1]);
});
test("OSINT qualifyWorkContext comprehensive field and edge-case coverage",()=>{
 const h=a.sourceCommit,head="a".repeat(40),updatedAt="2026-12-17T00:00:00Z";
 const mkIndex=(...prs)=>({sourceCommit:h,prs:prs.map(p=>({number:p.n,state:p.state??"open",head:p.head??head,draft:p.draft??false,updatedAt:p.updatedAt??updatedAt,...(p.mergedAt?{mergedAt:p.mergedAt}:{})}))});
 const mkWork=(...prs)=>({sourceCommit:h,pullRequests:prs.map(p=>({number:p.n,headSha:p.headSha??head,draft:p.draft??false,updatedAt:p.updatedAt??updatedAt}))});
 // 1. Perfect match — all fields aligned
 const perfect=qualifyWorkContext(mkIndex({n:1},{n:2},{n:3}),mkWork({n:1},{n:2},{n:3}),h);
 assert.equal(perfect.status,"SNAPSHOT_MATCH_NOT_LIVE");assert.equal(perfect.matching.length,3);assert.equal(perfect.changed.length,0);
 // 2. Missing draft field → changed
 const noDraft=qualifyWorkContext(mkIndex({n:1,draft:false}),{sourceCommit:h,pullRequests:[{number:1,headSha:head,updatedAt}]},h);
 assert.deepEqual(noDraft.changed,[1]);assert.equal(noDraft.matching.length,0);
 // 3. Draft mismatch only
 const draftDiff=qualifyWorkContext(mkIndex({n:1,draft:true}),mkWork({n:1,draft:false}),h);
 assert.deepEqual(draftDiff.changed,[1]);
 // 4. updatedAt mismatch only
 const updDiff=qualifyWorkContext(mkIndex({n:1}),mkWork({n:1,updatedAt:"2026-12-18T00:00:00Z"}),h);
 assert.deepEqual(updDiff.changed,[1]);
 // 5. headSha mismatch only
 const headDiff=qualifyWorkContext(mkIndex({n:1}),mkWork({n:1,headSha:"b".repeat(40)}),h);
 assert.deepEqual(headDiff.changed,[1]);
 // 6. PR missing from work context
 const prMissing=qualifyWorkContext(mkIndex({n:1},{n:2}),mkWork({n:1}),h);
 assert.deepEqual(prMissing.missing,[2]);assert.equal(prMissing.matching.length,1);
 // 7. PR in work but closed in index → noLongerOpen
 const closed=qualifyWorkContext(mkIndex({n:1},{n:2,state:"closed"}),mkWork({n:1},{n:2}),h);
 assert.deepEqual(closed.noLongerOpen,[2]);assert.equal(closed.matching.length,1);
 // 8. New PR in work not in index at all → noLongerOpen (index has no entry)
 const extra=qualifyWorkContext(mkIndex({n:1}),mkWork({n:1},{n:99}),h);
 assert.deepEqual(extra.noLongerOpen,[99]);
 // 9. Empty index and empty work → match
 const empty=qualifyWorkContext({sourceCommit:h,prs:[]},{sourceCommit:h,pullRequests:[]},h);
 assert.equal(empty.status,"SNAPSHOT_MATCH_NOT_LIVE");assert.equal(empty.matching.length,0);
 // 10. Invalid head SHA format → changed
 const badHead=qualifyWorkContext({sourceCommit:h,prs:[{number:1,state:"open",head:"short",draft:false,updatedAt}]},mkWork({n:1}),h);
 assert.deepEqual(badHead.changed,[1]);
 // 11. Null/missing inputs → STALE_OR_MISSING
 assert.equal(qualifyWorkContext(null,mkWork({n:1}),h).status,"STALE_OR_MISSING");
 assert.equal(qualifyWorkContext(mkIndex({n:1}),null,h).status,"STALE_OR_MISSING");
 // 12. Mixed: some matching, some changed, some missing
 const mixed=qualifyWorkContext(mkIndex({n:1},{n:2,head:"b".repeat(40)},{n:3}),mkWork({n:1},{n:2,headSha:head}),h);
 assert.equal(mixed.matching.length,1);assert.deepEqual(mixed.changed,[2]);assert.deepEqual(mixed.missing,[3]);
 // 13. Duplicate in work pullRequests → INVALID_OR_DUPLICATE_PR
 assert.equal(qualifyWorkContext(mkIndex({n:1}),{sourceCommit:h,pullRequests:[{number:1,headSha:head,draft:false,updatedAt},{number:1,headSha:head,draft:false,updatedAt}]},h).status,"INVALID_OR_DUPLICATE_PR");
 // 14. permissionsGranted always false
 const allResults=[perfect,noDraft,draftDiff,updDiff,headDiff,prMissing,closed,extra,empty,badHead,mixed];
 assert.ok(allResults.every(r=>r.permissionsGranted===false));
});
test("OSINT qualifyWorkContext with real published data produces valid qualification",()=>{
 const work=JSON.parse(readFileSync(new URL("WORK_CONTEXT.json",import.meta.url),"utf8")),g=b["GITHUB_WORK_INDEX.json"];
 const q=qualifyWorkContext(g,work,g.sourceCommit);
 assert.ok(["SNAPSHOT_MATCH_NOT_LIVE","METADATA_DRIFT"].includes(q.status));
 assert.ok(q.matching.length+q.changed.length+q.missing.length>=1);
 assert.equal(q.permissionsGranted,false);
 assert.ok(q.matching.every(m=>typeof m.number==="number"&&typeof m.headSha==="string"&&typeof m.draft==="boolean"));
 for(const m of q.matching){const idx=g.prs.find(p=>p.number===m.number);assert.ok(idx);assert.equal(idx.head,m.headSha);assert.equal(idx.updatedAt,m.updatedAt);assert.equal(idx.draft,m.draft);}
});
test("OSINT prepare and mesh reject stale work metadata while preserving matching references",()=>{
 const work=JSON.parse(readFileSync(new URL("WORK_CONTEXT.json",import.meta.url),"utf8")),g=b["GITHUB_WORK_INDEX.json"],open=g.prs.find(x=>x.state==="open"&&work.pullRequests.some(y=>y.number===x.number));assert.ok(open);
 const altered={...work,pullRequests:work.pullRequests.map(x=>x.number===open.number?{...x,headSha:"0".repeat(40)}:x)};
 const p=prepare(b,"OAuth",null,altered,null,experience);
 assert.equal(p.intentResolution.workStatus,"METADATA_DRIFT");assert.ok(p.intentResolution.workQualification.changed.includes(open.number));assert.ok(p.existingWork.pullRequests.every(x=>x.number!==open.number));assert.equal(p.permissionsGranted,false);
 const m=osintMesh(experience,b,null,altered,{summary:true});assert.equal(m.workContextStatus,"METADATA_DRIFT");assert.ok(m.workQualification.changed.includes(open.number));assert.equal(m.permissionsGranted,false);
});
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
test("OSINT cold start CLI restores canonical identity without prior conversation state",()=>{
 const cli=fileURLToPath(new URL("query.mjs",import.meta.url));
 const result=JSON.parse(execFileSync(process.execPath,[cli,"prepare",experience.framework.continuityId],{encoding:"utf8",maxBuffer:8*1024*1024}));
 assert.equal(result.frameworkContinuity.continuityId,experience.framework.continuityId);assert.equal(result.frameworkContinuity.authorityIssue,529);assert.equal(result.frameworkContinuity.identityAndTracking.logicalStates.length,24);assert.equal(result.permissionsGranted,false);
 assert.equal(result.intentResolution.automaticAcquisitionOrMutation,false);
});

import {resolveKnowledgeDimension} from "./query.mjs";
test("OSINT direct lookup resolves all existing 24 dimensions and 40 families without grants",()=>{
 const i=experience.framework.identityAndTracking;
 for(const s of i.logicalStates)for(const query of [s.id,s.alias,s.name]){
  const x=resolveKnowledgeDimension(experience,query);assert.equal(x.status,"DIRECT_KNOWLEDGE_REFERENCE");assert.ok(x.states.some(y=>y.id===s.id));assert.equal(x.permissionsGranted,false);assert.equal(x.requiresTargetedVerification,true);
 }
 for(const f of i.interventionTaxonomy.families)for(const query of [f.id,f.name]){
  const x=resolveKnowledgeDimension(experience,query);assert.equal(x.status,"DIRECT_KNOWLEDGE_REFERENCE");assert.ok(x.families.some(y=>y.id===f.id));assert.equal(x.permissionsGranted,false);
 }
 assert.equal(resolveKnowledgeDimension(experience,"STATE-999").status,"NO_DIRECT_REFERENCE");
 assert.equal(resolveKnowledgeDimension({...experience,permissionsGranted:true},"STATE-14").status,"MISSING_OR_INVALID");
});
test("OSINT prepare exposes direct knowledge references, not invented methods or permissions",()=>{
 for(const term of ["understanding","positioning","intervention chirurgicale","STATE-16"]){
  const p=prepare(b,term,null,null,null,experience);
  assert.equal(p.intentResolution.status,"DIRECT_KNOWLEDGE_REFERENCE");assert.equal(p.permissionsGranted,false);assert.equal(p.intentResolution.automaticAcquisitionOrMutation,false);
 }
 const u=prepare(b,"STATE-14",null,null,null,experience).intentResolution.knowledgeReference;
 assert.equal(u.states[0].methodIds.length,0);
 assert.equal(u.states[0].relationStatus,"CURATED_LINKS_NOT_SEMANTIC_PROOF");
 const f=prepare(b,"FAMILY-05",null,null,null,experience).intentResolution.knowledgeReference;
 assert.ok(f.families[0].methodIds.includes("E2-RECOVERY"));
});

test("OSINT published relational Mermaid matches current derived registry",()=>{
 const published=readFileSync(new URL("OSINT_RELATIONS.mmd",import.meta.url),"utf8");
 assert.equal(published.trimEnd(),osintRelations(experience).mermaid.trimEnd());
});

const observedWork=JSON.parse(readFileSync(new URL("WORK_CONTEXT.json",import.meta.url),"utf8"));
const brief=(query,work=observedWork,history=experience,bundle=b)=>prepare(bundle,query,null,work,null,history);
const projectId="WT-PROJECT-MCP-001",osintId="WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01";
test("GitHub repository URL and project ID resolve the same evidence, including nested workstreams",()=>{
 const scope=brief("https://github.com/patricked-code/MCP.git/").scope;
 assert.deepEqual(scope,brief(projectId).scope);
 assert.equal(scope.projectId,projectId);
 assert.equal(scope.counts.files,b["SOURCE_INDEX.json"].files.length);
 assert.equal(scope.counts.pullRequests,b["GITHUB_WORK_INDEX.json"].prs.length);
 assert.equal(scope.counts.issues,b["GITHUB_WORK_INDEX.json"].issues.length);
 assert.equal(scope.projectView.url,"https://github.com/users/Patricked-code/projects/5");
 assert.equal(scope.projectView.access,"NOT_ATTESTED");
 assert.ok(scope.workstreams.some(w=>w.id===osintId&&w.parentId===projectId));
 const sub=scope.workstreams.find(w=>w.id==="WT-MCP-AUTONOMY-24X7-20261121-01");
 assert.equal(sub.parentId,"WT-MCP-REGISTRY-RESOLUTION-20261121-01");
 const exact=brief(sub.id);
 assert.deepEqual(exact.scope.workstreams,[sub]);
 assert.ok(exact.existingWork.continuity.length>0&&exact.existingWork.continuity.every(x=>x.id===sub.id));
 assert.equal(scope.coverage,"SOURCE_SNAPSHOT_ONLY");
 assert.equal(scope.permissionsGranted,false);
});
test("cold start distinguishes repository collision checks from a PR mentioning the authority",()=>{
 const r=brief(osintId),q=qualifyWorkContext(b["GITHUB_WORK_INDEX.json"],observedWork,a.sourceCommit);
 assert.equal(r.frameworkContinuity.directMatch,true);
 assert.equal(r.intentResolution.status,"DIRECT_FRAMEWORK_REFERENCE");
 assert.deepEqual(r.existingWork.pullRequests.map(p=>p.number),q.matching.map(p=>p.number));
 assert.ok(r.existingWork.pullRequests.every(p=>p.matchKind==="REPOSITORY_COLLISION_CHECK"||p.matchKind==="EXPLICIT_REFERENCE_CANDIDATE"));
 assert.ok(r.existingWork.pullRequests.filter(p=>[305,320,321].includes(p.number)).every(p=>p.matchKind==="REPOSITORY_COLLISION_CHECK"));
 assert.deepEqual(brief(osintId,{...observedWork,sourceCommit:"0".repeat(40)}).existingWork.pullRequests,[]);
 assert.equal(brief("https://github.com/Patricked-code/MCP/issues/529").frameworkContinuity.directMatch,true);
});
test("MCPWork exact aliases require the existing method source and qualified PR metadata",()=>{
 for(const term of ["MCPWORK_MODULE","MCP Work","Mcpwork","MCP-EXT-CATALOGUE-20261202-02"]){
  const r=brief(term);
  assert.equal(r.scope.continuityId,"MCP-EXT-CATALOGUE-20261202-02");
  assert.equal(r.scope.method.issue,235);
  assert.equal(r.scope.method.pr,514);
  assert.ok(r.scope.method.provenance.includes("https://github.com/Patricked-code/MCP/issues/235#issuecomment-8074766839"));
  assert.equal(r.scope.method.role,"REUSABLE_METHOD_SOURCE_NOT_UNIVERSAL_WORKFLOW");
  assert.ok(r.existingWork.pullRequests.every(p=>p.number===514));
  assert.equal(r.permissionsGranted,false);
 }
 const w=structuredClone(observedWork),p=w.pullRequests.find(x=>x.number===514);
 if(p){assert.equal(brief("MCPWork").existingWork.pullRequests.length,1);p.headSha="0".repeat(40);assert.deepEqual(brief("MCPWork",w).existingWork.pullRequests,[]);}
 assert.equal(brief("MCPWork",observedWork,null).intentResolution.status,"UNOBSERVED_EXPLICIT_REFERENCE");
});
test("foreign repositories and unobserved IDs never inherit MCP authorities, tools or guesses",()=>{
 for(const query of ["https://github.com/other/example","WT-MCP-INCONNU-20261226-01","MCP-EXT-UNOBSERVED-20201201-01"]){
  const r=brief(query);
  assert.equal(r.intentResolution.status,"UNOBSERVED_EXPLICIT_REFERENCE");
  assert.equal(r.sourceCommit,null);
  assert.equal(r.frameworkContinuity.status,"UNKNOWN");
  assert.equal(r.intentResolution.automaticAcquisitionOrMutation,false);
  for(const rows of [r.tools,r.modules,r.authorities,r.existingWork.pullRequests,r.existingWork.branches,r.existingWork.continuity])assert.deepEqual(rows,[]);
  assert.ok(!JSON.stringify(r).includes("Patricked-code/MCP"));
 }
});
test("unsupported, ambiguous or credential-bearing URLs fail without echoing input",()=>{
 for(const q of ["http://github.com/a/b","https://github.com.example/a/b","https://person@github.com/a/b","https://github.com/a/b?token=redacted","https://github.com/a/../b","https://github.com/a/b/issues/529","https://github.com/Patricked-code/MCP#fragment","https://github.com/a/b https://github.com/other/c"]){
  assert.throws(()=>brief(q),{message:"INVALID_OR_UNSUPPORTED_GITHUB_URL"});
 }
});
test("ambiguous continuity and changed document digests never assert a binding",()=>{
 const d=b["CONTINUITY_INDEX.json"],row=d.documents.find(x=>x.id===osintId);
 const changed={...b,"CONTINUITY_INDEX.json":{...d,documents:d.documents.map(x=>x===row?{...row,sha:"0".repeat(40)}:x)}};
 assert.ok(!brief(osintId,observedWork,experience,changed).existingWork.continuity.some(x=>x.path===row.path));
 const source=b["SOURCE_INDEX.json"],other={...row,path:row.path.replace("/chantiers/","/chantiers/OTHER/subchantiers/")};
 const ambiguous={...b,"SOURCE_INDEX.json":{...source,files:[...source.files,other]},"CONTINUITY_INDEX.json":{...d,documents:[...d.documents,other]}};
 assert.equal(brief(osintId,observedWork,experience,ambiguous).scope.status,"AMBIGUOUS_ID");
});
test("reader accounts for all manifest entries and quarantines unverified supplements",()=>{
 const m=JSON.parse(readFileSync(new URL("../CURRENT_STATE.json",import.meta.url),"utf8"));
 assert.deepEqual(Object.keys(b.integrity.indexes).sort(),Object.keys(m.indexDigests).sort());
 assert.equal(b.integrity.permissionsGranted,false);
 for(const [path,status] of Object.entries(b.integrity.indexes)){
  const bytes=readFileSync(new URL("../"+path,import.meta.url));
  assert.equal(status,createHash("sha256").update(bytes).digest("hex")===m.indexDigests[path]?"VERIFIED":"DIGEST_MISMATCH");
 }
 assert.equal(brief(projectId).integrity,b.integrity);
});

import {createHash} from "node:crypto";
import * as discovery from "./query.mjs";
const foreignURL="https://github.com/example/sample";
function publicFixture(){
 const sha="a".repeat(40),commit="b".repeat(40);
 const entries=[".env","AGENTS.md","README.md","other.ts"].map(path=>({path,type:"blob",mode:"100644",sha}));
 const body=Buffer.concat(entries.flatMap(x=>[Buffer.from("100644 "+x.path+"\0"),Buffer.from(sha,"hex")]));
 const treeSha=createHash("sha1").update("tree "+body.length+"\0").update(body).digest("hex");
 return {repository:"example/sample",expectedCommit:commit,tree:{commitSha:commit,treeSha,recursive:true,truncated:false,returnedCount:entries.length,entries}};
}
test("a supplied complete Git tree yields only scoped authority candidates, never MCP defaults",()=>{
 const data=publicFixture(),before=JSON.stringify(data);
 const r=discovery.inspectRepository(foreignURL,data);
 assert.equal(JSON.stringify(data),before);
 assert.equal(r.repository,"example/sample");
 assert.equal(r.files,4);
 assert.deepEqual(r.authorities.map(x=>x.path),["AGENTS.md","README.md"]);
 assert.ok(r.authorities.every(x=>x.url.startsWith(foreignURL+"/blob/"+data.expectedCommit+"/")));
 assert.ok(!JSON.stringify(r).includes(".env")&&!JSON.stringify(r).includes("Patricked-code"));
 assert.equal(r.permissionsGranted,false);assert.equal(r.public,false);
 assert.equal(r.automaticAcquisitionOrMutation,false);
});
test("a mismatched identity, an incomplete tree, duplicates or a modified path never qualify",()=>{
 for(const patch of [x=>x.repository="another/repo",x=>x.expectedCommit="f".repeat(40),x=>x.tree.truncated=true,x=>x.tree.localTruncated=true,
  x=>x.tree.recursive=false,x=>x.tree.entries.pop(),x=>x.tree.entries[0].path="AGENTS.md",
  x=>x.tree.entries[0].path="../README.md",x=>x.tree.entries[0].sha="f".repeat(40),x=>x.tree.treeSha="0".repeat(40)]){
  const x=publicFixture();patch(x);assert.throws(()=>discovery.inspectRepository(foreignURL,x),/REPOSITORY_|GIT_TREE_/);
 }
});
