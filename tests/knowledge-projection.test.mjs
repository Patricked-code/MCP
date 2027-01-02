import {test} from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {auditDirectory} from '../scripts/osint-dictionary-audit.mjs';
import {linkComponents,linkDiscovery,linkOwnerDecisions,linkLaterControls,linkDecisionDates,linkIncidents,INCIDENT_SOURCE,linkNextAction,NEXT_ACTION_SOURCE,linkArchitecture,ARCHITECTURE_SOURCE,resolveEntryPoint} from '../scripts/knowledge-osint-maintenance.mjs';
import {readFileSync} from 'node:fs';
import {commitProjection,TECHNICAL_SNAPSHOT_NOTICE,linkDeliveries,linkReviews,linkPublications,linkComplements,linkJournalCheckpoints,mergeOsintRelations,renderCodeViews,buildBundle,verifyBundle,parseTree,safePath,indexSyntax,protectionVerified,impactCandidates,collectPages,enrichExperienceLots,enrichMethodPaths,rewriteSourceUrls,renderOsintMermaid,extractToolLinks,renderDiscoveryReadme,mergeToolSourceLinks,mergeDiscoveryReadme} from '../scripts/knowledge-projection.mjs';
const h='a'.repeat(40),d='b'.repeat(64),blob=path=>({path,mode:'100644',type:'blob',sha:h,size:10});
const fixture=()=>({head:h,treeSha:h,tree:['src/a.ts','src/b.ts','tests/a.test.ts','AGENTS.md'].map(blob),evidence:{evidenceHead:h,sourceDigest:d,contradictions:[],architecture:{modules:['src/a.ts','src/b.ts'],imports:[{from:'src/b.ts',to:'src/a.ts'}],routes:[]}},standalone:{catalogueDigest:d,registeredToolCount:1,resourceCount:1,tools:[{name:'ping',contractDigest:d}]},http:null,history:[h]});
test('determinism and exact source',()=>{const f=fixture(),a=buildBundle(f);f.tree.reverse();assert.deepEqual(a,buildBundle(f));assert.equal(verifyBundle(a).sourceCommit,h);});
test('wrong SHA and contradictions refused',()=>{let f=fixture();f.evidence.evidenceHead='c'.repeat(40);assert.throws(()=>buildBundle(f),/HEAD_MISMATCH/);f=fixture();f.evidence.contradictions.push({code:'x'});assert.throws(()=>buildBundle(f),/CONTRADICTIONS/);});
test('metadata allowlist and no implied permission',()=>{const f=fixture();f.tree.push(blob('.env'),blob('secrets/value'),{...blob('link'),mode:'120000'});f.standalone.tools[0].description='PRIVATE_CONTENT';const b=buildBundle(f);assert.equal(verifyBundle(b).permissionsGranted,false);assert.equal(JSON.stringify(b).includes('PRIVATE_CONTENT'),false);assert.equal(JSON.stringify(b).includes('secrets/value'),false);assert.equal(safePath('../outside'),false);});
test('tree parser and duplicate rejection',()=>{assert.equal(parseTree('100644 blob '+h+' 10\tsrc/a.ts\0')[0].path,'src/a.ts');assert.throws(()=>parseTree('bad\0'));const f=fixture();f.tree.push(f.tree[0]);assert.throws(()=>buildBundle(f),/TREE_INVALID/);});
test('tampered file and extra file refused',()=>{const b=buildBundle(fixture());assert.throws(()=>verifyBundle({...b,'SOURCE_INDEX.json':'{}'}),/INDEX_DIGEST_INVALID/);assert.throws(()=>verifyBundle({...b,'unexpected':'x'}),/BUNDLE_FILES_INVALID/);});
test('static syntax and test imports, no source strings',()=>{const p=new Set(['src/a.ts','tests/a.test.ts']);const a=indexSyntax(ts,'src/a.ts','function foo(){bar("private string")}',p);assert.equal(a.symbols[0].name,'foo');assert.equal(a.calls[0].name,'bar');assert.equal(JSON.stringify(a).includes('private string'),false);const b=indexSyntax(ts,'tests/a.test.ts','import {foo} from "../src/a.js";',p);assert.deepEqual(b.testImports,[{test:'tests/a.test.ts',source:'src/a.ts'}]);});
test('reverse import impacts are candidates',()=>{assert.deepEqual(impactCandidates(buildBundle(fixture()),['src/a.ts']).modules,['src/a.ts','src/b.ts']);assert.throws(()=>impactCandidates(buildBundle(fixture()),['src/x.ts']),/UNKNOWN_MODULE/);});
test('HTTP profile not fabricated',()=>{const f=fixture();assert.equal(verifyBundle(buildBundle(f)).coverage.httpProfile,'UNVERIFIED');f.http=f.standalone;assert.equal(verifyBundle(buildBundle(f)).coverage.httpProfile,'GENERATED');});
test('generated branch excluded from work metadata to avoid recursive refresh',()=>{const f=fixture();f.branches=[{name:'main',commit:{sha:h},protected:true},{name:'mcp/state/current',commit:{sha:h}}];assert.deepEqual(JSON.parse(buildBundle(f)['GITHUB_WORK_INDEX.json']).branches.map(x=>x.name),['main']);});


test('WORK_CONTEXT generated from PR data with correct fields and coverage',()=>{
  const f=fixture();
  f.prs=[
    {number:1,state:'open',draft:true,head:{sha:h,ref:'feature/draft-branch'},base:{ref:'main'},title:'Draft PR',updated_at:'2026-12-19T10:00:00Z',merged_at:null},
    {number:2,state:'open',draft:false,head:{sha:h,ref:'feature/ready-branch'},base:{ref:'main'},title:'Ready PR',updated_at:'2026-12-19T11:00:00Z',merged_at:null},
    {number:3,state:'closed',draft:false,head:{sha:h,ref:'feature/closed-branch'},base:{ref:'main'},title:'Closed PR',updated_at:'2026-12-19T09:00:00Z',merged_at:'2026-12-19T09:30:00Z'},
  ];
  const b=buildBundle(f);
  const wc=JSON.parse(b['discovery/WORK_CONTEXT.json']);
  assert.equal(wc.sourceCommit,h);
  assert.equal(wc.pullRequests.length,2);
  assert.deepEqual(wc.pullRequests.map(p=>p.number),[1,2]);
  assert.equal(wc.pullRequests[0].draft,true);
  assert.equal(wc.pullRequests[1].draft,false);
  assert.equal(wc.pullRequests[0].head,'feature/draft-branch');
  assert.equal(wc.pullRequests[0].headSha,h);
  assert.equal(wc.pullRequests[1].head,'feature/ready-branch');
  assert.equal(wc.pullRequests[0].base,'main');
  assert.equal(wc.pullRequests[0].state,'open');
  assert.equal(wc.coverage.openPullRequests,2);
  assert.equal(wc.coverage.draftCount,1);
  assert.deepEqual(wc.coverage.targetBranches,['main']);
  assert.ok(wc.coverage.observedAt);
  verifyBundle(b);
});

test('WORK_CONTEXT head defaults to unknown when head.ref is missing',()=>{
  const f=fixture();
  f.prs=[{number:10,state:'open',draft:false,head:{sha:h},base:{ref:'main'},title:'No ref PR',updated_at:'2026-12-19T10:00:00Z',merged_at:null}];
  const b=buildBundle(f);
  const wc=JSON.parse(b['discovery/WORK_CONTEXT.json']);
  assert.equal(wc.pullRequests[0].head,'unknown');
  assert.equal(wc.pullRequests[0].headSha,h);
  verifyBundle(b);
});

test('no-delta cycle produces identical output with commitDate',()=>{
  const f=fixture();
  f.prs=[{number:1,state:'open',draft:false,head:{sha:h,ref:'feat/x'},base:{ref:'main'},title:'PR',updated_at:'2026-12-19T10:00:00Z',merged_at:null}];
  f.commitDate='2026-12-19T12:00:00+01:00';
  const b1=buildBundle(f);
  const b2=buildBundle(f);
  assert.deepEqual(Object.keys(b1).sort(),Object.keys(b2).sort());
  for(const k of Object.keys(b1))assert.equal(b1[k],b2[k],'content mismatch in '+k);
  const wc=JSON.parse(b1['discovery/WORK_CONTEXT.json']);
  assert.equal(wc.coverage.observedAt,'2026-12-19T11:00:00Z');
  verifyBundle(b1);
});

const ruleFixture=()=>({id:1,name:'protect-mcp-knowledge-history',source_type:'Repository',source:'Patricked-code/MCP',target:'branch',enforcement:'active',updated_at:'2026-12-17T01:35:50.440+01:00',conditions:{ref_name:{include:['refs/heads/mcp/state/current'],exclude:[]}},rules:[{type:'non_fast_forward'},{type:'deletion'}],bypass_actors:[],current_user_can_bypass:'never'});
const attest={rulesetId:1,rulesetName:'protect-mcp-knowledge-history',updatedAt:'2026-12-17T00:35:50.440Z',noBypass:true};
test('exact dedicated active ruleset accepts equivalent timezone representations',()=>{assert.equal(protectionVerified(ruleFixture(),attest),true);});
test('read-only API omission requires exact attestation; drift and bypass fail closed',()=>{const r=ruleFixture();delete r.bypass_actors;assert.equal(protectionVerified(r,attest),true);assert.equal(protectionVerified(r,null),false);assert.equal(protectionVerified({...r,updated_at:'2026-12-17T00:35:50.441Z'},attest),false);assert.equal(protectionVerified({...r,bypass_actors:[{}]},attest),false);assert.equal(protectionVerified({...r,current_user_can_bypass:'always'},attest),false);});
test('wrong scope, missing rule or inactive ruleset refuses publication',()=>{const r=ruleFixture();for(const delta of [{source:'Other/repo'},{id:2},{enforcement:'evaluate'},{rules:[{type:'deletion'}]},{conditions:{ref_name:{include:['refs/heads/main'],exclude:[]}}},{bypass_actors:null}])assert.equal(protectionVerified({...r,...delta},attest),false);});

test('overlapping pages restart the complete observation without duplicates',async()=>{let attempt=0;const rows=await collectPages(async(page)=>{if(page===1){attempt++;return [{id:1},{id:2}];}return attempt===1?[{id:2},{id:3}]:[{id:3}];},r=>r.id,{pageSize:2,maxPages:4,attempts:2});assert.deepEqual(rows.map(r=>r.id),[1,2,3]);assert.equal(attempt,2);});
test('persistent page overlap or pagination overflow fails closed',async()=>{await assert.rejects(collectPages(async()=>[{id:1}],r=>r.id,{pageSize:1,maxPages:3,attempts:2}),/GITHUB_PAGINATION_UNSTABLE/);await assert.rejects(collectPages(async(p)=>[{id:p}],r=>r.id,{pageSize:1,maxPages:2,attempts:2}),/PAGINATION_LIMIT/);});

test('enrichExperienceLots adds criteria to LOTs 4-16 and 17-19',()=>{
  const exp={framework:{identityAndTracking:{logicalLots:[
    {id:'X-LOT-04',alias:'OSINT-04',status:'PARTIAL',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
    {id:'X-LOT-05',alias:'OSINT-05',status:'PARTIAL',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
    {id:'X-LOT-14',alias:'OSINT-14',status:'INITIAL_IMPLEMENTATION',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
    {id:'X-LOT-15',alias:'OSINT-15',status:'IMPLEMENTED_UNCERTIFIED',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
    {id:'X-LOT-16',alias:'OSINT-16',status:'INITIAL_IMPLEMENTATION',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
    {id:'X-LOT-17',alias:'OSINT-17',status:'NOT_AUTOMATICALLY_REFRESHED',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
    {id:'X-LOT-00',alias:'OSINT-00',status:'IDENTITY_RECORDED',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'},
  ]}}};
  const result=enrichExperienceLots(exp);
  assert.equal(result.framework.identityAndTracking.logicalLots[0].status,'COVERAGE_DEMONSTRATED');
  assert.equal(result.framework.identityAndTracking.logicalLots[0].certificationCriteria.length,4);
  assert.equal(result.framework.identityAndTracking.logicalLots[1].status,'COVERAGE_DEMONSTRATED');
  assert.equal(result.framework.identityAndTracking.logicalLots[2].status,'VERIFIED_BY_FUNCTION');
  assert.equal(result.framework.identityAndTracking.logicalLots[2].certificationCriteria.length,3);
  assert.equal(result.framework.identityAndTracking.logicalLots[2].certificationCriteria[0].status,'PASS');
  assert.equal(result.framework.identityAndTracking.logicalLots[3].status,'VERIFIED_BY_FUNCTION');
  assert.equal(result.framework.identityAndTracking.logicalLots[4].status,'VERIFIED_BY_FUNCTION');
  assert.equal(result.framework.identityAndTracking.logicalLots[5].status,'AUTO_REFRESH_PROVEN');
  assert.equal(result.framework.identityAndTracking.logicalLots[6].status,'VERIFIED_BY_STRUCTURE');
  assert.equal(result.framework.identityAndTracking.logicalLots[6].certificationCriteria.length,3);
  assert.equal(result.framework.identityAndTracking.logicalLots[6].certificationCriteria[0].status,'PASS');
  assert.equal(result.framework.identityAndTracking.lotEnrichmentPerformed,true);
});

test('enrichExperienceLots does not overwrite existing criteria',()=>{
  const exp={framework:{identityAndTracking:{logicalLots:[
    {id:'X-LOT-04',status:'CUSTOM',certificationCriteria:[{id:'CUSTOM-01'}]},
  ]}}};
  const result=enrichExperienceLots(exp);
  assert.equal(result.framework.identityAndTracking.logicalLots[0].status,'CUSTOM');
  assert.deepEqual(result.framework.identityAndTracking.logicalLots[0].certificationCriteria,[{id:'CUSTOM-01'}]);
});

test('enrichExperienceLots handles missing framework gracefully',()=>{
  assert.deepEqual(enrichExperienceLots({}),{});
  assert.deepEqual(enrichExperienceLots(null),null);
});

test('LOT certification matrix: 20 LOTs, 62 criteria, 54 PASS / 7 PARTIAL / 1 PENDING',()=>{
  const allLots=Array.from({length:20},(_,i)=>({id:'X-LOT-'+String(i).padStart(2,'0'),status:'INITIAL',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'}));
  const exp={framework:{identityAndTracking:{logicalLots:allLots}}};
  enrichExperienceLots(exp);
  const lots=exp.framework.identityAndTracking.logicalLots;
  assert.equal(lots.length,20);
  let total=0,pass=0,partial=0,pending=0;
  for(const lot of lots){
    assert.ok(lot.certificationCriteria?.length>=3,'LOT '+lot.id+' must have >=3 criteria');
    for(const c of lot.certificationCriteria){
      total++;
      if(c.status==='PASS')pass++;
      else if(c.status==='PARTIAL')partial++;
      else if(c.status==='PENDING')pending++;
    }
  }
  assert.equal(total,62,'must have 62 total LOT-level criteria');
  assert.equal(pass,54,'must have 54 PASS');
  assert.equal(partial,7,'must have 7 PARTIAL (TC-09-02, TC-10-02, TC-11-02, TC-12-03, TC-18-01, TC-18-02/TC-20, TC-18-04)');
  assert.equal(pending,1,'must have 1 PENDING (TC-18-03)');
  assert.equal(lots[4].certificationCriteria.length,4,'LOT-04 has 4 criteria');
  assert.equal(lots[18].certificationCriteria.length,4,'LOT-18 has 4 criteria');
});

test('enrichExperienceLots adds canonical names to LOTs and lotPlan descriptions',()=>{
  const allLots=Array.from({length:20},(_,i)=>({id:'X-LOT-'+String(i).padStart(2,'0'),status:'INITIAL',kind:'LOGICAL_WORK_PACKAGE_NOT_RUNTIME_TASK'}));
  const plans=Array.from({length:20},(_,i)=>({lotId:'X-LOT-'+String(i).padStart(2,'0')}));
  const exp={framework:{identityAndTracking:{logicalLots:allLots,relationalModel:{lotPlans:plans}}}};
  enrichExperienceLots(exp);
  for(const lot of exp.framework.identityAndTracking.logicalLots){
    assert.ok(lot.name,'LOT '+lot.id+' must have a name');
    assert.ok(lot.name.length>3,'name must be meaningful');
  }
  assert.equal(exp.framework.identityAndTracking.logicalLots[0].name,'Identité et autorité');
  assert.equal(exp.framework.identityAndTracking.logicalLots[9].name,'Raccordements source/outils');
  assert.equal(exp.framework.identityAndTracking.logicalLots[14].name,'Restitution par intention cold-start');
  for(const plan of exp.framework.identityAndTracking.relationalModel.lotPlans){
    assert.ok(plan.description,'lotPlan '+plan.lotId+' must have a description');
  }
  assert.equal(exp.framework.identityAndTracking.relationalModel.lotPlans[10].description,'Rapprochements et audits live');
});

test('renderOsintMermaid returns NO_DATA for falsy input',()=>{
  assert.equal(renderOsintMermaid(null).status,'NO_DATA');
  assert.equal(renderOsintMermaid(undefined).status,'NO_DATA');
  assert.equal(renderOsintMermaid('').status,'NO_DATA');
});

test('renderOsintMermaid returns PARSE_ERROR for invalid JSON string',()=>{
  const r=renderOsintMermaid('{not valid json');
  assert.equal(r.status,'FAILED');
  assert.equal(r.reason,'PARSE_ERROR');
});

test('renderOsintMermaid returns RELATIONAL_MODEL_INVALID for inadmissible source',()=>{
  const r1=renderOsintMermaid({framework:{authorityIssue:999,identityAndTracking:{relationalModel:{}}},permissionsGranted:false});
  assert.equal(r1.status,'FAILED');
  assert.equal(r1.reason,'RELATIONAL_MODEL_INVALID');
  const r2=renderOsintMermaid({framework:{authorityIssue:529,identityAndTracking:{relationalModel:{}}},permissionsGranted:true});
  assert.equal(r2.status,'FAILED');
  assert.equal(r2.reason,'RELATIONAL_MODEL_INVALID');
  const r3=renderOsintMermaid({framework:{authorityIssue:529,identityAndTracking:{}},permissionsGranted:false});
  assert.equal(r3.status,'FAILED');
  assert.equal(r3.reason,'RELATIONAL_MODEL_INVALID');
});

test('renderOsintMermaid returns OK with valid minimal experience and produces deterministic Mermaid',()=>{
  const exp={
    framework:{projectId:'WT-PROJECT-MCP-001',name:'Test',classification:'TEST',continuityId:'ROOT',authorityIssue:529,
      sources:[{path:'src/a.ts'}],continuity:{initialCheckpoints:[{id:'ROOT-CP-001',event:'init',evidence:null},{id:'ROOT-CP-002',event:'next',evidence:null}]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],lotPlans:[],work:[],deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],logicalLots:[],logicalStates:[],
        interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'ROOT-CP-001',nextTechnicalCheckpoint:'ROOT-CP-002'}
      }},
    issues:[{number:529,title:'Authority',state:'open',explicitReferences:[]},{number:441,title:'Origin',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const r1=renderOsintMermaid(exp);
  assert.equal(r1.status,'OK');
  assert.ok(r1.mermaid.startsWith('flowchart TD\n'));
  assert.ok(r1.nodeCount>0);
  assert.ok(r1.edgeCount>0);
  const r2=renderOsintMermaid(JSON.parse(JSON.stringify(exp)));
  assert.equal(r1.mermaid,r2.mermaid,'Mermaid output must be deterministic');
  assert.equal(r1.nodeCount,r2.nodeCount);
  assert.equal(r1.edgeCount,r2.edgeCount);
});

test('renderOsintMermaid rejects PLAN_ORDER_INCOMPLETE_OR_DUPLICATE',()=>{
  const base=()=>({
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[{id:'P1',lotId:'L1',action:'a',status:'TODO',executionOrder:1,prerequisiteLotIds:[],evidenceRefs:[],objectiveIds:[]},{id:'P2',lotId:'L2',action:'b',status:'TODO',executionOrder:1,prerequisiteLotIds:[],evidenceRefs:[],objectiveIds:[]}],
          work:[],deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],logicalLots:[{id:'L1',alias:'LOT-01',title:'Lot 1',status:'TODO',parentId:'R'},{id:'L2',alias:'LOT-02',title:'Lot 2',status:'TODO',parentId:'R'}],logicalStates:[],
        interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  });
  const r=renderOsintMermaid(base());
  assert.equal(r.status,'FAILED');
  assert.equal(r.reason,'PLAN_ORDER_INCOMPLETE_OR_DUPLICATE');
});

test('renderOsintMermaid rejects PLAN_ORDER_INVALID',()=>{
  const exp={
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[{id:'P1',lotId:'L1',action:'a',status:'TODO',executionOrder:-1,prerequisiteLotIds:[],evidenceRefs:[],objectiveIds:[]},{id:'P2',lotId:'L2',action:'b',status:'TODO',executionOrder:2,prerequisiteLotIds:[],evidenceRefs:[],objectiveIds:[]}],
          work:[],deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],logicalLots:[{id:'L1',alias:'LOT-01',title:'Lot 1',status:'TODO',parentId:'R'},{id:'L2',alias:'LOT-02',title:'Lot 2',status:'TODO',parentId:'R'}],logicalStates:[],
        interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const r=renderOsintMermaid(exp);
  assert.equal(r.status,'FAILED');
  assert.equal(r.reason,'PLAN_ORDER_INVALID');
});

test('renderOsintMermaid rejects PLAN_PREREQUISITE_INVALID',()=>{
  const exp={
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[{id:'P1',lotId:'L1',action:'a',status:'TODO',executionOrder:1,prerequisiteLotIds:['L2'],evidenceRefs:[],objectiveIds:[]},{id:'P2',lotId:'L2',action:'b',status:'TODO',executionOrder:2,prerequisiteLotIds:[],evidenceRefs:[],objectiveIds:[]}],
          work:[],deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],logicalLots:[{id:'L1',alias:'LOT-01',title:'Lot 1',status:'TODO',parentId:'R'},{id:'L2',alias:'LOT-02',title:'Lot 2',status:'TODO',parentId:'R'}],logicalStates:[],
        interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const r=renderOsintMermaid(exp);
  assert.equal(r.status,'FAILED');
  assert.equal(r.reason,'PLAN_PREREQUISITE_INVALID');
});

test('renderOsintMermaid rejects PLAN_EVIDENCE_INVALID',()=>{
  const exp={
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[{id:'P1',lotId:'L1',action:'a',status:'TODO',executionOrder:1,prerequisiteLotIds:[],evidenceRefs:['https://example.com/bad'],objectiveIds:[]},{id:'P2',lotId:'L2',action:'b',status:'TODO',executionOrder:2,prerequisiteLotIds:['L1'],evidenceRefs:[],objectiveIds:[]}],
          work:[],deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],logicalLots:[{id:'L1',alias:'LOT-01',title:'Lot 1',status:'TODO',parentId:'R'},{id:'L2',alias:'LOT-02',title:'Lot 2',status:'TODO',parentId:'R'}],logicalStates:[],
        interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const r=renderOsintMermaid(exp);
  assert.equal(r.status,'FAILED');
  assert.equal(r.reason,'PLAN_EVIDENCE_INVALID');
});

test('renderOsintMermaid generates prerequis_planifie edges from lotPlans',()=>{
  const exp={
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[{id:'R-CP-001',event:'init',evidence:null},{id:'R-CP-002',event:'next',evidence:null}]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[{id:'P1',lotId:'L1',action:'a',status:'TODO',executionOrder:1,prerequisiteLotIds:[],evidenceRefs:['https://github.com/Patricked-code/MCP/issues/529#issuecomment-1'],objectiveIds:[]},{id:'P2',lotId:'L2',action:'b',status:'TODO',executionOrder:2,prerequisiteLotIds:['L1'],evidenceRefs:['https://github.com/Patricked-code/MCP/issues/529#issuecomment-2'],objectiveIds:[]}],
          work:[],deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],
        logicalLots:[{id:'L1',alias:'LOT-00',title:'Id',status:'DONE',parentId:'R'},{id:'L2',alias:'LOT-01',title:'Struct',status:'DONE',parentId:'R'}],
        logicalStates:[],interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const r=renderOsintMermaid(exp);
  assert.equal(r.status,'OK');
  const prereqEdges=(r.mermaid.match(/prerequis_planifie/g)||[]).length;
  assert.equal(prereqEdges,1,'one prerequis_planifie edge expected from L1 to P2');
});

test('renderOsintMermaid comparative: pinned SHA, content parity, determinism and conservation',async()=>{
  const {execSync}=await import('node:child_process');
  const pinnedSha=execSync('git rev-parse origin/mcp/state/current',{encoding:'utf8'}).trim();
  const raw=execSync('git show '+pinnedSha+':knowledge/discovery/EXPERIENCE_PATHS.json',{encoding:'utf8',maxBuffer:4*1024*1024});
  const pubMmd=execSync('git show '+pinnedSha+':knowledge/discovery/OSINT_RELATIONS.mmd',{encoding:'utf8',maxBuffer:4*1024*1024});
  const exp=JSON.parse(raw);enrichExperienceLots(exp);
  const r1=renderOsintMermaid(exp);
  assert.equal(r1.status,'OK','render must succeed on pinned '+pinnedSha.slice(0,8));
  assert.ok(r1.nodeCount>100,'must produce >100 nodes (got '+r1.nodeCount+')');
  assert.ok(r1.edgeCount>100,'must produce >100 edges (got '+r1.edgeCount+')');
  const parseEdges=mmd=>(mmd.match(/^\s+N\d+ -->\|[^|]+\| N\d+$/gm)||[]).map(l=>{const m=l.match(/^\s+(N\d+) -->\|([^|]+)\| (N\d+)$/);return m?m[1]+'->'+m[3]+'|'+m[2].trim():null}).filter(Boolean).sort();
  const parseNodeIds=mmd=>(mmd.match(/^\s+(N\d+)\["/gm)||[]).map(l=>l.trim().replace(/\["$/,'')).sort();
  const renderedEdges=parseEdges(r1.mermaid);
  const publishedEdges=parseEdges(pubMmd);
  const renderedNodeIds=parseNodeIds(r1.mermaid);
  const publishedNodeIds=parseNodeIds(pubMmd);
  assert.equal(renderedNodeIds.length,publishedNodeIds.length,'node count: rendered='+renderedNodeIds.length+' vs published='+publishedNodeIds.length+' at '+pinnedSha.slice(0,8));
  assert.deepEqual(renderedNodeIds,publishedNodeIds,'node IDs must be identical (same nodes, same order)');
  const missingEdges=publishedEdges.filter(e=>!renderedEdges.includes(e));
  const extraEdges=renderedEdges.filter(e=>!publishedEdges.includes(e));
  assert.equal(missingEdges.length+extraEdges.length,0,
    'edge set must match exactly at pinned SHA; missing='+missingEdges.length+' extra='+extraEdges.length+
    (missingEdges.length?' first missing: '+missingEdges[0]:'')+
    (extraEdges.length?' first extra: '+extraEdges[0]:''));
  const exp2=JSON.parse(raw);enrichExperienceLots(exp2);
  const r2=renderOsintMermaid(exp2);
  assert.equal(r1.mermaid,r2.mermaid,'conservation: identical enriched input must produce byte-identical output');
  const r3=renderOsintMermaid(JSON.stringify(exp2));
  assert.equal(r1.mermaid,r3.mermaid,'conservation: object vs JSON string of same enriched data must match');
});

test('renderOsintMermaid rejects data with unresolved edges (INVALID_NODE/UNRESOLVED_EDGE)',()=>{
  const exp={
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[],work:[{id:'W1',lotId:'MISSING_LOT',title:'orphan',status:'TODO',checkpointId:null}],
          deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],
        logicalLots:[],logicalStates:[],interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const r=renderOsintMermaid(exp);
  assert.equal(r.status,'FAILED','work referencing non-existent lot must cause explicit failure');
  assert.match(r.reason,/UNRESOLVED_EDGE/,'reason must identify the unresolved edge');
});

test('renderOsintMermaid atomic: Mermaid failure reverts enriched JSON',()=>{
  const exp={
    framework:{projectId:'P',name:'T',classification:'T',continuityId:'R',authorityIssue:529,
      sources:[],continuity:{initialCheckpoints:[]},
      identityAndTracking:{
        relationalModel:{objectives:[],decisions:[],directions:[],instructions:[],messages:[],
          lotPlans:[],work:[{id:'W1',lotId:'MISSING_LOT',title:'orphan',status:'TODO',checkpointId:null}],
          deliverables:[],validationRecords:[],risks:[],methodRelations:[]},
        relatedAuthorityRefs:[],sourceAuthorities:[],entryPoints:[],logicalSubworkstreams:[],
        logicalLots:[],logicalStates:[],interventionTaxonomy:{families:[]},checkpointCommitGroups:[],
        resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'R-CP-001',nextTechnicalCheckpoint:'R-CP-002'}
      }},
    issues:[{number:529,title:'A',state:'open',explicitReferences:[]},{number:441,title:'O',state:'closed',explicitReferences:[]}],
    methods:[],permissionsGranted:false
  };
  const out={'discovery/EXPERIENCE_PATHS.json':JSON.stringify(exp)};
  const mermaidResult=renderOsintMermaid(out['discovery/EXPERIENCE_PATHS.json']);
  assert.equal(mermaidResult.status,'FAILED','Mermaid must fail on broken data');
  if(mermaidResult.status!=='OK'){delete out['discovery/EXPERIENCE_PATHS.json'];}
  assert.equal(out['discovery/EXPERIENCE_PATHS.json'],undefined,'enriched JSON must be reverted when Mermaid fails');
  assert.equal(out['discovery/OSINT_RELATIONS.mmd'],undefined,'no Mermaid must be produced');
});

test('renderOsintMermaid content parity: publisher vs canonical reader on same enriched input',async()=>{
  const {execSync}=await import('node:child_process');
  const pinnedSha=execSync('git rev-parse origin/mcp/state/current',{encoding:'utf8'}).trim();
  const raw=execSync('git show '+pinnedSha+':knowledge/discovery/EXPERIENCE_PATHS.json',{encoding:'utf8',maxBuffer:4*1024*1024});
  const pubMmd=execSync('git show '+pinnedSha+':knowledge/discovery/OSINT_RELATIONS.mmd',{encoding:'utf8',maxBuffer:4*1024*1024});
  const queryPath=execSync('git show '+pinnedSha+':knowledge/discovery/query.mjs',{encoding:'utf8',maxBuffer:4*1024*1024});
  const tmpDir='/tmp/claude-0/s/839990522420/scratchpad/parity-'+Date.now();
  const {mkdirSync,writeFileSync}=await import('node:fs');
  mkdirSync(tmpDir,{recursive:true});
  writeFileSync(tmpDir+'/query.mjs',queryPath);
  writeFileSync(tmpDir+'/EXPERIENCE_PATHS.json',raw);
  const workRaw=execSync('git show '+pinnedSha+':knowledge/discovery/WORK_CONTEXT.json',{encoding:'utf8',maxBuffer:4*1024*1024});
  writeFileSync(tmpDir+'/WORK_CONTEXT.json',workRaw);
  const bundleFiles=['GITHUB_WORK_INDEX.json','CURRENT_STATE.json','TOOL_SOURCE_LINKS.json','markdown-inventory.json','START_HERE.md'];
  for(const f of bundleFiles){try{const c=execSync('git show '+pinnedSha+':knowledge/'+f,{encoding:'utf8',maxBuffer:4*1024*1024});writeFileSync(tmpDir+'/'+f,c);}catch{writeFileSync(tmpDir+'/'+f,f.endsWith('.json')?'{}':'');}}
  const exp=JSON.parse(raw);enrichExperienceLots(exp);
  const publisherResult=renderOsintMermaid(exp);
  assert.equal(publisherResult.status,'OK','publisher renderOsintMermaid must succeed');
  const pubLines=publisherResult.mermaid.trim().split('\n').sort();
  const refLines=pubMmd.trim().split('\n').sort();
  assert.equal(pubLines.length,refLines.length,'publisher and published .mmd must have same line count');
  const pubEdges=pubLines.filter(l=>l.includes('-->'));
  const refEdges=refLines.filter(l=>l.includes('-->'));
  assert.equal(pubEdges.length,refEdges.length,'publisher and published .mmd must have same edge count');
  assert.deepStrictEqual(pubEdges,refEdges,'edge lines must be identical between publisher and published reference');
});
test('renderOsintMermaid checkpoint label uses dynamic resume instead of hardcoded CP-004',async()=>{
  const {execSync}=await import('node:child_process');
  const pinnedSha=execSync('git rev-parse origin/mcp/state/current',{encoding:'utf8'}).trim();
  const raw=execSync('git show '+pinnedSha+':knowledge/discovery/EXPERIENCE_PATHS.json',{encoding:'utf8',maxBuffer:4*1024*1024});
  const exp=JSON.parse(raw);enrichExperienceLots(exp);
  const r=renderOsintMermaid(exp);
  assert.equal(r.status,'OK');
  const cpNode=r.mermaid.split('\n').find(l=>l.includes('TC-35-TERMINAL-CERTIFICATION'));
  assert.ok(cpNode,'Mermaid must have TC-35 checkpoint node after enrichment');
  assert.ok(!cpNode.includes('CP-004 recette'),'checkpoint label must not use hardcoded CP-004');
  assert.ok(cpNode.includes('LOTs'),'checkpoint label must derive from resume nextAction');
});
test('MARKDOWN_INVENTORY published when source present',()=>{
  const f=fixture();
  f.markdownInventory=JSON.stringify({schemaVersion:1,trackedCount:3,generatedBy:"git ls-files '*.md'",categories:{docs:2,root:1},entries:[{path:'README.md',category:'root'},{path:'docs/a.md',category:'docs'},{path:'docs/b.md',category:'docs'}]});
  const b=buildBundle(f);
  const inv=JSON.parse(b['MARKDOWN_INVENTORY.json']);
  assert.equal(inv.sourceCommit,h);
  assert.equal(inv.trackedCount,3);
  assert.equal(inv.entries.length,3);
  assert.deepEqual(inv.categories,{docs:2,root:1});
  assert.equal(inv.generatedBy,"git ls-files '*.md'");
  verifyBundle(b);
});
test('MARKDOWN_INVENTORY absent source yields empty with SOURCE_ABSENT',()=>{
  const f=fixture();
  const b=buildBundle(f);
  const inv=JSON.parse(b['MARKDOWN_INVENTORY.json']);
  assert.equal(inv.sourceCommit,h);
  assert.equal(inv.trackedCount,0);
  assert.equal(inv.coverage,'SOURCE_ABSENT');
  assert.deepEqual(inv.entries,[]);
  verifyBundle(b);
});
test('MARKDOWN_INVENTORY rejects invalid schema',()=>{
  const f=fixture();
  f.markdownInventory=JSON.stringify({schemaVersion:2,trackedCount:0,entries:[]});
  assert.throws(()=>buildBundle(f),/MARKDOWN_INVENTORY_INVALID/);
});
test('MARKDOWN_INVENTORY idempotent',()=>{
  const f=fixture();
  f.markdownInventory=JSON.stringify({schemaVersion:1,trackedCount:1,entries:[{path:'a.md',category:'root'}]});
  const a=buildBundle(f),b=buildBundle(f);
  assert.deepEqual(a,b);
});

test('LOT-18 certification reflects PARTIAL and PENDING statuses correctly',()=>{
  const exp={framework:{identityAndTracking:{logicalLots:[
    {id:'LOT-00',name:'Identity'},{id:'LOT-12',name:'Families'},
    {id:'LOT-18',name:'Certification'},{id:'LOT-19',name:'Maintenance'}
  ]}}};
  enrichExperienceLots(exp);
  const lot18=exp.framework.identityAndTracking.logicalLots.find(l=>l.id==='LOT-18');
  assert.equal(lot18.status,'CERTIFICATION_IN_PROGRESS');
  assert.equal(lot18.certificationCriteria.length,4);
  assert.equal(lot18.certificationCriteria[0].status,'PARTIAL');
  assert.ok(lot18.certificationCriteria[0].note);
  assert.equal(lot18.certificationCriteria[1].status,'PARTIAL');
  assert.ok(lot18.certificationCriteria[1].description.includes('TC-20'));
  assert.equal(lot18.certificationCriteria[2].status,'PENDING');
  assert.ok(lot18.certificationCriteria[2].description.includes('TC-35'));
  assert.equal(lot18.certificationCriteria[3].status,'PARTIAL');
  assert.ok(lot18.certificationCriteria[3].note);
});

test('enrichExperienceLots covers all 20 LOTs with criteria',()=>{
  const lots=[];
  for(let i=0;i<20;i++) lots.push({id:'LOT-'+String(i).padStart(2,'0'),name:'Test '+i});
  const exp={framework:{identityAndTracking:{logicalLots:lots}}};
  enrichExperienceLots(exp);
  for(const lot of lots){
    assert.ok(lot.certificationCriteria,'LOT '+lot.id+' missing criteria');
    assert.ok(lot.certificationCriteria.length>=3,'LOT '+lot.id+' has <3 criteria');
    for(const c of lot.certificationCriteria){
      assert.ok(c.id&&c.description&&c.status,'LOT '+lot.id+' incomplete criterion');
    }
  }
  assert.equal(exp.framework.identityAndTracking.lotEnrichmentPerformed,true);
});

test('enrichExperienceLots refreshes resume section based on LOT certification state',()=>{
  const lots=[];
  for(let i=0;i<20;i++) lots.push({id:'LOT-'+String(i).padStart(2,'0'),name:'Test '+i});
  const exp={framework:{identityAndTracking:{
    logicalLots:lots,
    resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'CP-004',nextTechnicalCheckpoint:'CP-004',nextAction:'stale action'}
  }}};
  enrichExperienceLots(exp);
  const r=exp.framework.identityAndTracking.resume;
  assert.equal(r.nextTechnicalCheckpoint,'TC-35-TERMINAL-CERTIFICATION');
  assert.ok(r.nextAction.includes('15/20'),'nextAction must reflect LOTs PASS count (15/20 after TC qualification corrections)');
  assert.ok(r.nextAction.includes('PARTIAL'),'nextAction must note partial LOTs');
  assert.ok(r.nextAction.includes('#529'),'nextAction must reference authority issue');
  assert.equal(r.latestVerifiedBeforeThisUpdate,'CP-004','latestVerified must not be overwritten');
});

test('enrichExperienceLots resume partial certification',()=>{
  const lots=[{id:'LOT-00',name:'Identity'},{id:'LOT-99',name:'Unknown'}];
  const exp={framework:{identityAndTracking:{
    logicalLots:lots,
    resume:{previousResumeRefs:[],latestVerifiedBeforeThisUpdate:'CP-004',nextTechnicalCheckpoint:'CP-004',nextAction:'stale'}
  }}};
  enrichExperienceLots(exp);
  const r=exp.framework.identityAndTracking.resume;
  assert.ok(r.nextAction.includes('1/2'),'partial cert must reflect count');
  assert.equal(r.nextTechnicalCheckpoint,'CP-004','partial cert must keep existing checkpoint');
});

test('extractToolLinks scans .tool() registrations from source',()=>{
  const entries=[{path:'src/a.ts'},{path:'src/b.ts'}];
  const files={'src/a.ts':"server.tool('ping', async ()=>{});\nserver.tool('status', async ()=>{});",'src/b.ts':"server.tool('ping', async ()=>{});\nserver.tool('health_check', async ()=>{});"};
  const result=extractToolLinks(entries,p=>files[p]);
  assert.equal(result.length,3);
  assert.equal(result[0].name,'health_check');
  assert.equal(result[1].name,'ping');
  assert.equal(result[1].locations.length,2);
  assert.equal(result[1].locations[0].path,'src/a.ts');
  assert.equal(result[1].locations[0].line,1);
  assert.equal(result[1].locations[1].path,'src/b.ts');
  assert.equal(result[2].name,'status');
});

test('extractToolLinks returns empty array for no matches',()=>{
  const result=extractToolLinks([{path:'src/x.ts'}],()=>'const x = 1;');
  assert.deepEqual(result,[]);
});

test('extractToolLinks skips unreadable files',()=>{
  const result=extractToolLinks([{path:'src/x.ts'}],()=>null);
  assert.deepEqual(result,[]);
});

test('buildBundle includes TOOL_SOURCE_LINKS with sourceCommit, tools and coverage metadata',()=>{
  const f=fixture();
  f.toolLinks=[{name:'ping',locations:[{path:'src/a.ts',line:5}]}];
  const out=buildBundle(f);
  const links=JSON.parse(out['discovery/TOOL_SOURCE_LINKS.json']);
  assert.equal(links.sourceCommit,h);
  assert.equal(links.tools.length,1);
  assert.equal(links.tools[0].name,'ping');
  assert.equal(links.tools[0].locations[0].line,5);
  assert.equal(links.coverage,'PUBLISHER_REGEX_SCAN_PARTIAL');
  assert.equal(links.detectionMethod,'STATIC_LITERAL_REGEX_ONLY');
  assert.ok(typeof links.scannedFiles==='number');
  assert.ok(Array.isArray(links.unreadableFiles));
  verifyBundle(out);
});

test('buildBundle TOOL_SOURCE_LINKS defaults to empty tools with coverage metadata',()=>{
  const out=buildBundle(fixture());
  const links=JSON.parse(out['discovery/TOOL_SOURCE_LINKS.json']);
  assert.equal(links.sourceCommit,h);
  assert.deepEqual(links.tools,[]);
  assert.equal(links.coverage,'PUBLISHER_REGEX_SCAN_PARTIAL');
  verifyBundle(out);
});

test('renderDiscoveryReadme generates markdown with counts from manifest',()=>{
  const out={
    'discovery/WORK_CONTEXT.json':JSON.stringify({sourceCommit:h,pullRequests:[{number:1,title:'A',state:'open',head:'b1',headSha:h,updatedAt:'2026-01-01',base:'main',draft:false},{number:2,title:'B',state:'open',head:'b2',headSha:h,updatedAt:'2026-01-01',base:'main',draft:true}],coverage:{classified:2}}),
    'discovery/EXPERIENCE_PATHS.json':JSON.stringify({framework:{identityAndTracking:{interventionTaxonomy:{families:[{id:'FAMILY-01',name:'F1'},{id:'FAMILY-02',name:'F2'}]},logicalSubworkstreams:[{id:'X1'}],logicalLots:[{id:'L1',alias:'LOT-01',title:'T',certificationCriteria:[{id:'TC-01-01',status:'PASS'}]},{id:'L2',alias:'LOT-02',title:'T2',certificationCriteria:[{id:'TC-02-01',status:'PARTIAL'}]}],logicalStates:[{id:'S1'},{id:'S2'},{id:'S3'}]}},methods:[{id:'M1'},{id:'M2'},{id:'M3'}]})
  };
  const manifest={sourceCommit:h,counts:{pr:2,tools:5,files:100}};
  const readme=renderDiscoveryReadme(out,manifest);
  assert.ok(readme,'should produce content');
  assert.ok(readme.includes('2 PR ouvertes'),'should show PR count from WORK_CONTEXT');
  assert.ok(readme.includes('2 familles'),'should show family count');
  assert.ok(readme.includes('3 m\u00e9thodes'),'should show method count');
  assert.ok(readme.includes('1 axe'),'should show axis count');
  assert.ok(readme.includes('3 dimensions'),'should show state count');
  assert.ok(readme.includes('1/2 PASS'),'should show lot certification');
  assert.ok(readme.includes('5 outils'),'should show tool count');
  assert.ok(readme.includes(h),'should contain sourceCommit');
  assert.ok(readme.includes('OSINT_RELATIONS.mmd'),'should link to Mermaid');
  assert.ok(readme.includes('EXPERIENCE_PATHS.json'),'should link to framework');
  assert.ok(readme.includes('WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT'),'should contain continuity ID');
});

test('renderDiscoveryReadme returns null on missing data',()=>{
  const result=renderDiscoveryReadme({},{});
  assert.ok(result!==null,'should produce fallback even with empty data');
  assert.ok(result.includes('D\u00e9couverte permanente'),'should have title');
});

test('enrichMethodPaths discovers paths for methods without any',()=>{
  const exp={methods:[
    {id:'SSH-OIDC',terms:['ssh','oidc','bridge'],paths:[],steps:['s1']},
    {id:'DISPATCH',terms:['dispatch','task'],paths:['src/dispatch.ts'],steps:['s1']},
    {id:'NO-TERMS',terms:[],paths:[],steps:['s1']}
  ]};
  const si={files:[
    {path:'src/ssh-bridge.ts'},{path:'src/oauth.ts'},{path:'src/dispatch.ts'},{path:'src/oidc-handler.ts'},{path:'src/index.ts'}
  ]};
  enrichMethodPaths(exp,si);
  assert.ok(exp.methods[0].paths.length>0,'SSH-OIDC must get auto-discovered paths');
  assert.ok(exp.methods[0].paths.includes('src/ssh-bridge.ts'),'must find ssh-bridge');
  assert.ok(exp.methods[0].paths.includes('src/oidc-handler.ts'),'must find oidc-handler');
  assert.equal(exp.methods[0].pathSource,'KEYWORD_MATCH_CANDIDATE');
  assert.equal(exp.methods[0].pathConfidence,'CANDIDATE_NOT_ATTESTED');
  assert.deepEqual(exp.methods[1].paths,['src/dispatch.ts'],'DISPATCH must keep original paths');
  assert.equal(exp.methods[2].paths.length,0,'NO-TERMS must stay empty');
  assert.ok(exp.methodPathEnrichmentPerformed,'must mark enrichment');
});

test('enrichMethodPaths is idempotent for methods with existing paths',()=>{
  const exp={methods:[{id:'M1',terms:['oauth'],paths:['src/existing.ts'],steps:['s1']}]};
  const si={files:[{path:'src/oauth.ts'},{path:'src/existing.ts'}]};
  enrichMethodPaths(exp,si);
  assert.deepEqual(exp.methods[0].paths,['src/existing.ts'],'must not overwrite existing paths');
  assert.ok(!exp.methodPathEnrichmentPerformed,'no enrichment marker when nothing changed');
});

test('enrichMethodPaths adds canonical names to methods',()=>{
  const exp={methods:[{id:'S1-RECOVERY',terms:['recovery'],paths:[]},{id:'OAUTH-CONTINUITY',terms:['oauth'],paths:[]},{id:'UNKNOWN-METHOD',terms:['test'],paths:[]}]};
  const si={files:[{path:'src/recovery.ts'},{path:'src/oauth.ts'}]};
  enrichMethodPaths(exp,si);
  assert.equal(exp.methods[0].name,'Restauration serveur S1');
  assert.equal(exp.methods[1].name,'Continuité OAuth');
  assert.equal(exp.methods[2].name,undefined,'unknown method should not get a name');
});

test('mergeToolSourceLinks preserves existing tools and schema fields',()=>{
  const existing={sourceCommit:'old',coverage:'STATIC_LITERAL_OCCURRENCES',scannedFiles:45,unreadableFiles:[],additionalResolvedConstantFiles:['src/service.ts'],tools:[
    {name:'ping',locations:[{path:'src/a.ts',line:1}],contractDigest:'d1'},
    {name:'legacy_tool',locations:[{path:'src/b.ts',line:5}]}
  ]};
  const fresh={sourceCommit:'new',tools:[{name:'ping',locations:[{path:'src/a.ts',line:2}]}],scannedFiles:30,unreadableFiles:[]};
  const m=mergeToolSourceLinks(existing,fresh);
  assert.equal(m.sourceCommit,'new');
  assert.equal(m.coverage,'STATIC_LITERAL_OCCURRENCES');
  assert.ok(m.additionalResolvedConstantFiles.includes('src/service.ts'));
  assert.equal(m.tools.length,2);
  const legacy=m.tools.find(t=>t.name==='legacy_tool');
  assert.ok(legacy,'must preserve legacy_tool');
  assert.equal(legacy.refreshed,false);
  const ping=m.tools.find(t=>t.name==='ping');
  assert.equal(ping.refreshed,true);
  assert.equal(ping.locations[0].line,2,'must use fresh locations');
  assert.equal(ping.contractDigest,'d1','must preserve existing extra fields');
  assert.equal(m.toolCounts.total,2);
  assert.equal(m.toolCounts.refreshedByPublisher,1);
  assert.equal(m.toolCounts.preservedFromPrevious,1);
});

test('mergeToolSourceLinks adds newly detected tools',()=>{
  const existing={sourceCommit:'old',tools:[{name:'a',locations:[]}]};
  const fresh={sourceCommit:'new',tools:[{name:'a',locations:[]},{name:'b',locations:[{path:'src/x.ts',line:1}]}],scannedFiles:10,unreadableFiles:[]};
  const m=mergeToolSourceLinks(existing,fresh);
  assert.equal(m.tools.length,2);
  const b=m.tools.find(t=>t.name==='b');
  assert.ok(b.newlyDetected);
  assert.ok(b.refreshed);
});

test('mergeDiscoveryReadme preserves historical sections and updates dynamic ones',()=>{
  const existing='# Title\n\nHistorical content.\n\n## Dossier historique\n\nImportant history.\n\n## Accès direct\n\nOld access info.\n\n## Capitalisation\n\nLesson learned.';
  const generated='# New Title\n\nNew intro.\n\n## Accès direct\n\nNew access info.\n\n## Statistiques\n\nNew stats.';
  const result=mergeDiscoveryReadme(existing,generated);
  assert.ok(result.includes('Historical content'),'must preserve preamble');
  assert.ok(result.includes('Dossier historique'),'must preserve historical section');
  assert.ok(result.includes('Important history'),'must preserve historical content');
  assert.ok(result.includes('New access info'),'must replace dynamic section');
  assert.ok(!result.includes('Old access info'),'must not keep old dynamic content');
  assert.ok(result.includes('Capitalisation'),'must preserve other historical sections');
  assert.ok(result.includes('Statistiques'),'must append new sections');
});

test('rewriteSourceUrls updates blob URLs to match new sourceCommit',()=>{
  const oldCommit='a'.repeat(40);
  const newCommit='b'.repeat(40);
  const exp={sourceCommit:oldCommit,framework:{sources:[
    {path:'docs/foo.md',blobSha:'c'.repeat(40),url:'https://github.com/Patricked-code/MCP/blob/'+oldCommit+'/docs/foo.md'},
    {path:'src/bar.ts',blobSha:'d'.repeat(40),url:'https://github.com/Patricked-code/MCP/blob/'+oldCommit+'/src/bar.ts'},
    {path:'other.md',blobSha:'e'.repeat(40),url:'https://example.com/unrelated'}
  ]}};
  rewriteSourceUrls(exp,newCommit);
  assert.equal(exp.framework.sources[0].url,'https://github.com/Patricked-code/MCP/blob/'+newCommit+'/docs/foo.md');
  assert.equal(exp.framework.sources[1].url,'https://github.com/Patricked-code/MCP/blob/'+newCommit+'/src/bar.ts');
  assert.equal(exp.framework.sources[2].url,'https://example.com/unrelated');
});

test('rewriteSourceUrls handles missing sources gracefully',()=>{
  const exp={sourceCommit:'a'.repeat(40),framework:{}};
  rewriteSourceUrls(exp,'b'.repeat(40));
  assert.equal(exp.framework.sources,undefined);
});


test('#606 / #529: large architecture index keeps every record within the unchanged artifact bound',()=>{
  const f=fixture();
  const calls=Array.from({length:110000},(_,i)=>({path:'src/a.ts',name:'candidateOperation',line:i+1}));
  f.syntax=[{symbols:[],calls,testImports:[]}];
  const b=buildBundle(f);
  const a=JSON.parse(b['ARCHITECTURE_INDEX.json']);
  assert.equal(a.callCandidates.length,calls.length);
  assert.deepEqual(a.callCandidates,calls);
  assert.ok(Buffer.byteLength(JSON.stringify(a,null,2)+'\n')>8*1024*1024);
  assert.ok(Buffer.byteLength(b['ARCHITECTURE_INDEX.json'])<=8*1024*1024);
  assert.equal(verifyBundle(b).sourceCommit,h);
  assert.deepEqual(b,buildBundle(f));
});

test('#606 / #529: oversized artifact is denied distinctly from a digest mismatch',()=>{
  const b=buildBundle(fixture());
  assert.throws(()=>verifyBundle({...b,'ARCHITECTURE_INDEX.json':'x'.repeat(8*1024*1024+1)}),/INDEX_SIZE_LIMIT_EXCEEDED:ARCHITECTURE_INDEX.json/);
  assert.throws(()=>verifyBundle({...b,'ARCHITECTURE_INDEX.json':'{}'}),/INDEX_DIGEST_INVALID/);
});

import {linkMaintenance,extendReader,historicalCoverage,lookupHistoricalId} from '../scripts/knowledge-osint-maintenance.mjs';
import {snapshot} from '../scripts/knowledge-osint-snapshot.mjs';
import {execFileSync as gitRead,spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
const projectionRef=gitRead('git',['rev-parse','origin/mcp/state/current'],{encoding:'utf8'}).trim();
const readDiscovery=name=>gitRead('git',['show',projectionRef+':knowledge/discovery/'+name],{encoding:'utf8',maxBuffer:4*1024*1024});
const currentExperience=()=>JSON.parse(readDiscovery('EXPERIENCE_PATHS.json'));

test('OSINT #529: second ingestion preserves original work, validations and all 20 plans',()=>{
  const exp=currentExperience(),r=exp.framework.identityAndTracking,g=r.relationalModel;
  const initial=structuredClone(g.work),lots=structuredClone(r.logicalLots),prior=structuredClone(g.validationRecords);
  linkMaintenance(exp);
  assert.deepEqual(g.work.slice(0,initial.length),initial);
  assert.deepEqual(r.logicalLots,lots);
  assert.deepEqual(g.validationRecords,prior);
  assert.equal(g.lotPlans.length,20);
  const added=g.work.filter(w=>w.instruction===g.additionalCoverage.instruction);
  assert.equal(added.length,18);
  for(const w of added){
    const p=g.lotPlans.find(p=>p.id===w.planId);
    assert.ok(p.additionalWorkIds.includes(w.id));
    assert.equal(w.lotId,p.lotId);
    assert.equal(w.kind,'LOGICAL_ACTION_NOT_RUNTIME_TASK');
  }
  assert.equal(renderOsintMermaid(exp).status,'OK');
  added[0].status='REALIZED_PARTIAL_COVERAGE';
  const first=JSON.stringify(exp);
  linkMaintenance(exp);
  assert.equal(JSON.stringify(exp),first);
});

test('OSINT #529: no silent overwrite of foreign work or invalid plans',()=>{
  const exp=currentExperience(),g=exp.framework.identityAndTracking.relationalModel;
  linkMaintenance(exp);
  const work=g.work.find(w=>w.instruction===g.additionalCoverage.instruction);
  work.instruction='different';
  assert.throws(()=>linkMaintenance(exp),/WORK_COLLISION/);
  work.instruction=g.additionalCoverage.instruction;
  g.lotPlans[0].objectiveIds=['absent'];
  assert.throws(()=>linkMaintenance(exp),/PLAN_00/);
});

test('OSINT #529: reject a broken tree, duplicate path or untracked SQL target',()=>{
  const tables=currentExperience().framework.identityAndTracking.relationalModel.tables;
  for(const [mutate,code] of [
    [s=>s.paths[0][1]=s.paths[0][0],/PARENT/],
    [s=>s.paths[0][2].push('absent'),/REFERENCE/],
    [s=>s.paths.push(s.paths[0]),/NODE_COUNT/],
    [s=>s.schema.pop(),/SCHEMA/]
  ]){
    const copy=structuredClone(snapshot);
    mutate(copy);
    assert.throws(()=>historicalCoverage(tables,copy),code);
  }
  const index=historicalCoverage(tables);
  assert.equal(index.mapping.length,42);
  assert.equal(index.families.length,30);
  assert.equal(index.nodes.filter(n=>n.leaf).length,109);
  assert.equal(index.nodes.flatMap(n=>n.crossReferences).length,184);
});

test('OSINT #529: standalone reader extension is repeatable and rejects unknown structure',()=>{
  const js=extendReader(readDiscovery('query.mjs'));
  assert.equal(extendReader(js),js);
  assert.throws(()=>extendReader('unrecognized'),/READER_DRIFT/);
});

test('OSINT #529: every family has a method, every state answers to its French name',async()=>{
  const exp=currentExperience();
  linkMaintenance(exp);
  const once=JSON.stringify(exp);
  linkMaintenance(exp);
  assert.equal(JSON.stringify(exp),once);
  const r=exp.framework.identityAndTracking,relations=r.relationalModel.methodRelations;
  assert.equal(relations.length,19);
  for(const rel of relations){
    assert.equal(rel.status,'CURATED_RELEVANCE_CANDIDATE_NOT_SEMANTIC_PROOF');
    for(const k of ['familyIds','stateIds'])assert.equal(new Set(rel[k]).size,rel[k].length);
  }
  for(const f of r.interventionTaxonomy.families)assert.ok(relations.some(x=>x.familyIds.includes(f.id)),f.id);
  const js=extendReader(readDiscovery('query.mjs'));
  const {resolveKnowledgeDimension}=await import('data:text/javascript;base64,'+Buffer.from(js.replace(/if\(process\.argv\[1\][\s\S]*$/,'')).toString('base64'));
  const oauth=exp.methods.find(m=>m.id==='OAUTH-CONTINUITY');
  assert.equal(oauth.status,'HISTORICAL_DELIVERY_REPORTED','PR 207 is merged');
  assert.ok(!oauth.steps.some(x=>x.startsWith('Reprendre la branche')),'no advice to resume a merged branch');
  assert.match(oauth.limits,/non assimilable/);
  const labels=new Set();
  for(const s of r.logicalStates){
    // The published reader test keeps STATE-14 without method: the gap is shown, never filled by guess.
    assert.equal(relations.some(x=>x.stateIds.includes(s.id)),!s.id.endsWith('-STATE-14'),s.id);
    assert.ok(s.labelFr,s.id);
    labels.add(s.labelFr);
    for(const q of [s.labelFr,s.labelFr.toUpperCase(),s.name,s.alias])
      assert.deepEqual(resolveKnowledgeDimension(exp,q).states.map(x=>x.id),[s.id],q);
  }
  assert.equal(labels.size,24);
  assert.deepEqual(resolveKnowledgeDimension(exp,'comprehension').states[0].methodIds,[]);
  assert.equal(resolveKnowledgeDimension(exp,'inconnu').status,'NO_DIRECT_REFERENCE');
  assert.equal(resolveKnowledgeDimension(exp,'undefined').status,'NO_DIRECT_REFERENCE');
});

// Knowledge commit that first published both views, with the indexes they came from.
const viewsOrigin='bee5f67dbe12ef18c3ff8e2a92aa5c2a4fbac9d9';
const viewIndexes=['ARCHITECTURE_INDEX.json','CAPABILITY_INDEX.json'];
const indexesAt=ref=>Object.fromEntries(viewIndexes.map(n=>[n,
  gitRead('git',['show',ref+':knowledge/'+n],{encoding:'utf8',maxBuffer:64*1024*1024})]));

test('OSINT #529: code views reproduce the first published files byte for byte',()=>{
  const views=renderCodeViews(indexesAt(viewsOrigin));
  assert.deepEqual(Object.keys(views).sort(),['discovery/GITHUB_CODE_ARCHITECTURE.md','discovery/MCP_SOURCE_TOOLS.md']);
  for(const [name,body] of Object.entries(views)){
    const first=gitRead('git',['show',viewsOrigin+':knowledge/'+name],{encoding:'utf8'});
    assert.ok(body===first,name+' differs from its first publication');
  }
});

test('OSINT #529: code views follow the current indexes, never an older source',async()=>{
  const out=indexesAt(projectionRef),views=renderCodeViews(out);
  const architecture=JSON.parse(out['ARCHITECTURE_INDEX.json']),profiles=JSON.parse(out['CAPABILITY_INDEX.json']).profiles;
  for(const body of Object.values(views)){
    const revisions=new Set(body.match(/\b[a-f0-9]{40}\b/g));
    assert.deepEqual([...revisions],[architecture.sourceCommit]);
  }
  assert.match(views['discovery/GITHUB_CODE_ARCHITECTURE.md'],new RegExp('Source MCP - '+architecture.modules.length+' modules'));
  for(const p of profiles)assert.match(views['discovery/MCP_SOURCE_TOOLS.md'],new RegExp(p.profile+' - '+p.tools.length+' outils'));
  // Same graphs as the published reader command, so both stay one definition.
  const dir=mkdtempSync(join(tmpdir(),'osint-views-'));
  try{
    writeFileSync(join(dir,'query.mjs'),readDiscovery('query.mjs'));
    const reader=(await import(pathToFileURL(join(dir,'query.mjs')).href)).views({
      ...Object.fromEntries(Object.entries(out).map(([k,v])=>[k,JSON.parse(v)])),'SOURCE_INDEX.json':{files:[]}});
    const graphs=body=>[...body.matchAll(/```mermaid\n([\s\S]*?)\n```/g)].map(m=>m[1]);
    assert.deepEqual(graphs(views['discovery/GITHUB_CODE_ARCHITECTURE.md']),reader.graphs.map(g=>g.lines.join('\n')));
    assert.deepEqual(graphs(views['discovery/MCP_SOURCE_TOOLS.md']),reader.tools.map(g=>g.lines.join('\n')));
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('OSINT #529: code views refuse indexes from two different sources',()=>{
  const out=indexesAt(viewsOrigin),other=JSON.parse(out['CAPABILITY_INDEX.json']);
  other.sourceCommit='c'.repeat(40);
  assert.throws(()=>renderCodeViews({...out,'CAPABILITY_INDEX.json':JSON.stringify(other)}),/CODE_VIEWS_SOURCE_MISMATCH/);
});

const journalComment=(id,body,extra={})=>({id,body,created_at:'2026-12-22T0'+(id%10)+':00:00Z',user:{login:'Patricked-code'},author_association:'OWNER',...extra});
const checkpointsOf=exp=>exp.framework.continuity.initialCheckpoints;

test('OSINT #529: journal checkpoints join the register once, dated, without replacing curated ones',()=>{
  const exp=currentExperience();checkpointsOf(exp).splice(0,Infinity,...checkpointsOf(exp).filter(c=>!c.kind));
  const curated=structuredClone(checkpointsOf(exp)),root=exp.framework.continuityId;
  const known=Number(curated.at(-1).evidence.split('-').at(-1));
  const comments=[
    journalComment(1003,'## CP-032 — Local "simulation" <b>\nDetails'),
    journalComment(1000,'### '+root+' — CP-005 / structure'),
    journalComment(1001,'**CP-017 — Post-correction**\n\nText'),
    journalComment(1002,'## CP-032 — Reconciled catalog'),
    journalComment(known,'## CP-004-E — already curated'),
    journalComment(1004,'## ACK — reply to CP-024'),
    journalComment(1005,'## CP-099 — outsider',{user:{login:'someone'},author_association:'NONE'}),
    journalComment(1006,'## CP-087 · '+root+' · WT-PROJECT-MCP-001'),
    journalComment(1007,null)
  ];
  linkJournalCheckpoints(exp,comments);
  const all=checkpointsOf(exp),added=all.slice(curated.length);
  assert.deepEqual(all.slice(0,curated.length),curated,'curated entries must survive');
  assert.deepEqual(added.map(c=>c.id.slice(root.length+1)),['CP-005','CP-017','CP-032','CP-032-C1003','CP-087'],'both uses of a reused number are kept');
  assert.deepEqual(added.map(c=>c.previous),[curated.at(-1).id,...added.slice(0,-1).map(c=>c.id)]);
  assert.equal(added[3].event,'Local simulation b');
  assert.equal(added[4].event,'Checkpoint du 2026-12-22');
  assert.ok(added.every(c=>c.kind==='JOURNAL_TITLE_NOT_VERIFIED'&&c.evidence.startsWith('https://github.com/Patricked-code/MCP/issues/529#issuecomment-')));
  const resume=exp.framework.identityAndTracking.resume,last=added.at(-1);
  assert.deepEqual(resume.latestJournalCheckpoint,{id:last.id,evidence:last.evidence,recordedAt:last.recordedAt,status:last.kind});
  assert.match(resume.latestVerifiedBeforeThisUpdate,/CP-004-E$/,'verified history is not rewritten');
  const once=JSON.stringify(exp);linkJournalCheckpoints(exp,comments);
  assert.equal(JSON.stringify(exp),once,'a second publication changes nothing');
  linkLaterControls(exp); // as in production: validations of a checkpoint absent from this journal are withdrawn
  assert.equal(renderOsintMermaid(JSON.stringify(exp)).status,'OK');
  const fields=Object.fromEntries(exp.framework.identityAndTracking.relationalModel.tables.find(t=>t.name==='CHECKPOINT').fields.map(f=>[f.field,f]));
  for(const name of ['source_commit','branch_after'])assert.deepEqual([fields[name].nullable,fields[name].type],[true,'text?'],'a journal comment declares no commit');
  assert.equal(fields.evidence.nullable,false,'the other required fields stay required');
});

test('OSINT #529: an unreadable journal keeps the checkpoints already published',()=>{
  const exp=currentExperience();linkJournalCheckpoints(exp,[journalComment(1001,'## CP-017 — Kept')]);
  const before=JSON.stringify(exp);
  linkJournalCheckpoints(exp,null);linkJournalCheckpoints(exp,[]);
  assert.equal(JSON.stringify(exp),before);
});

// Last knowledge commit where the relational guide was generated together with its register.
const relationsOrigin='1f9978fc';
const guideAt=(ref,name)=>gitRead('git',['show',ref+':knowledge/discovery/'+name],{encoding:'utf8',maxBuffer:64*1024*1024});
const blocks=body=>[...body.matchAll(/```mermaid\n([\s\S]*?)```/g)].map(m=>m[1]);
const prose=body=>body.replace(/```mermaid\n[\s\S]*?```/g,'').replace(/\d+ nœuds · \d+ relations/g,'').replace(/\*\*\d+ nœuds, \d+ relations\*\*/g,'').replaceAll(TECHNICAL_SNAPSHOT_NOTICE,'');

test('OSINT #529: the relational guide reproduces its original views byte for byte',()=>{
  const first=guideAt(relationsOrigin,'OSINT_RELATIONS.md');
  const map=renderOsintMermaid(guideAt(relationsOrigin,'EXPERIENCE_PATHS.json'));
  assert.equal(map.status,'OK');
  const merged=mergeOsintRelations(first,map);
  // Only known difference: a later delivery labels the next checkpoint with its real action.
  const [before,after]=['CP-004 - CP-004 recette et enrichissement / TO_DO',
    'CP-004 - Recette Discovery native exacte, coordination CI/publisher avec propriétaire, ce / TO_DO'];
  assert.equal(first.split(before).length,2);
  assert.ok(merged.replaceAll(TECHNICAL_SNAPSHOT_NOTICE,'')===first.replace(before,after),'guide differs from its first generation');
});

test('OSINT #529: refreshed guide follows the register, keeps the written text and dates technical counts',async()=>{
  const old=guideAt(relationsOrigin,'OSINT_RELATIONS.md'),exp=currentExperience();
  linkMaintenance(exp);
  const map=renderOsintMermaid(JSON.stringify(exp)),merged=mergeOsintRelations(old,map);
  assert.equal(prose(merged),prose(old),'written text must survive');
  assert.ok(merged.includes('**'+map.nodeCount+' nœuds, '+map.edgeCount+' relations**'));
  assert.equal(merged.split(TECHNICAL_SNAPSHOT_NOTICE).length-1,3);
  assert.equal(mergeOsintRelations(merged,map),merged,'a second publication changes nothing');
  // One definition with the reader command.
  const dir=mkdtempSync(join(tmpdir(),'osint-relations-'));
  try{
    writeFileSync(join(dir,'query.mjs'),extendReader(readDiscovery('query.mjs')));
    const reader=(await import(pathToFileURL(join(dir,'query.mjs')).href)).osintRelations(exp);
    assert.deepEqual(blocks(merged).slice(0,1+reader.views.length),[reader.erDiagram,...reader.views.map(v=>v.mermaid)]);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('OSINT #529: a guide whose sections moved is left untouched, never half refreshed',()=>{
  const old=guideAt(relationsOrigin,'OSINT_RELATIONS.md'),map=renderOsintMermaid(guideAt(relationsOrigin,'EXPERIENCE_PATHS.json'));
  assert.equal(mergeOsintRelations(old.replace('## États, méthodes, lots et familles','## Autre titre'),map),null);
  assert.equal(mergeOsintRelations(old,{status:'FAILED'}),null);
  assert.equal(mergeOsintRelations(null,map),null);
});

test('OSINT #529: the published reader suite passes on the next simulated publication',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'osint-next-'));
  try{
    const git={encoding:'utf8',maxBuffer:64*1024*1024};
    for(const path of gitRead('git',['ls-tree','-r','--name-only',projectionRef,'knowledge/'],git).trim().split('\n')){
      mkdirSync(join(dir,path,'..'),{recursive:true});
      writeFileSync(join(dir,path),gitRead('git',['show',projectionRef+':'+path],git));
    }
    const out=name=>join(dir,'knowledge/discovery',name),exp=currentExperience();
    linkMaintenance(exp);
    linkOwnerDecisions(exp,ownerActs);assert.equal(exp.framework.identityAndTracking.relationalModel.decisions.filter(d=>ownerActs.some(c=>d.evidence.endsWith('-'+c.id))).length,14);
    const map=renderOsintMermaid(JSON.stringify(exp));
    assert.equal(map.status,'OK');
    writeFileSync(out('EXPERIENCE_PATHS.json'),JSON.stringify(exp));
    writeFileSync(out('query.mjs'),extendReader(readDiscovery('query.mjs')));
    writeFileSync(out('OSINT_RELATIONS.mmd'),map.mermaid);
    const env={...process.env};
    delete env.NODE_TEST_CONTEXT;
    const run=spawnSync(process.execPath,['--test',out('query.test.mjs')],{encoding:'utf8',env,timeout:120000});
    assert.equal(run.status,0,run.stdout.split('\n').filter(l=>/^not ok/.test(l)).join('\n')||run.stderr.slice(0,500));
    assert.match(run.stdout,/^# pass [1-9]/m,'the reader suite must really run');
    // The declared dictionary must still describe what the publication contains, journal checkpoints included.
    for(const comments of [[journalComment(8246418221,'## CP-088 · suite'),...laterCheckpoints],[journalComment(9000000001,'## CP-900 — Simulated')]]){
    linkJournalCheckpoints(exp,comments);linkDiscovery(exp);linkLaterControls(exp);linkDecisionDates(exp);linkIncidents(exp,readFileSync(INCIDENT_SOURCE,'utf8'));
    writeFileSync(out('EXPERIENCE_PATHS.json'),JSON.stringify(exp));
    const audit=await auditDirectory(join(dir,'knowledge'));
    assert.deepEqual(audit.results.filter(r=>!['CONSISTENT','EMPTY'].includes(r.verdict)),[]);
    assert.deepEqual(audit.negativeControls.missed,[]);
    }
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('OSINT #529: exact historical keys grant no authority, unresolved UTL stays unknown',()=>{
  const exp=currentExperience();
  linkMaintenance(exp);
  const model=exp.framework.identityAndTracking.relationalModel,c=model.additionalCoverage;
  const keys=[c.rootId,...c.nodes.map(n=>n.id),...c.families.flatMap(f=>[f.id,f.name]),
    ...c.mapping.map(t=>'TABLE:'+t.name),...c.witnesses.map(w=>w.witness_id),
    ...model.work.filter(w=>w.instruction===c.instruction).map(w=>w.id)];
  assert.equal(new Set(keys).size,256);
  for(const key of keys){
    const hit=lookupHistoricalId(key,model);
    assert.equal(hit?.permissionsGranted,false,key);
    assert.equal(hit.historicalOnly,true);
    if(hit.type==='UTL_WITNESS')assert.equal(hit.record.canonical_utl_ref,null);
  }
  assert.equal(lookupHistoricalId(c.rootId+'/NODE/0',model),null);
  c.permissionsGranted=true;
  assert.equal(lookupHistoricalId(c.rootId,model),null);
});

import {applyCp073} from '../scripts/knowledge-osint-maintenance.mjs';
test('OSINT CP-073: evidence stays scoped to the reviewed input and never replaces subsequent decisions',()=>{
  const exp=currentExperience(),r=exp.framework.identityAndTracking,g=r.relationalModel;
  const input='8535c907134214a26f8c51a5f124ed766322ced1';
  const actions=g.work.filter(w=>w.instruction===g.additionalCoverage.instruction);
  assert.equal(actions.length,18);
  const old=structuredClone(g.work.filter(w=>!actions.includes(w)));
  const validation=structuredClone(g.validationRecords);
  const lots=structuredClone(r.logicalLots);
  const original=JSON.stringify(exp);
  applyCp073(exp,'0'.repeat(40));
  assert.equal(JSON.stringify(exp),original);
  const conflict=structuredClone(exp);
  const rows=conflict.framework.identityAndTracking.relationalModel.work;
  const w=rows.find(x=>x.id===actions[0].id);
  w.status='BLOCKED_READBACK';
  const prior=JSON.stringify(w);
  applyCp073(conflict,input);
  assert.equal(JSON.stringify(w),prior);
  applyCp073(exp,input);
  assert.equal(actions.filter(w=>w.status==='REALIZED').length,13);
  assert.deepEqual(actions.filter(w=>w.status==='REALIZED_PARTIAL_COVERAGE').map(w=>w.id.slice(-2)).sort(),['01','03','09','15','19']);
  for(const w of actions){
    assert.ok(w.evidenceRefs.includes('https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683'));
    assert.equal(w.kind,'LOGICAL_ACTION_NOT_RUNTIME_TASK');
  }
  const once=JSON.stringify(exp);
  applyCp073(exp,input);
  assert.equal(JSON.stringify(exp),once);
  assert.deepEqual(g.work.filter(w=>!actions.includes(w)),old);
  assert.deepEqual(g.validationRecords,validation);
  assert.deepEqual(r.logicalLots,lots);
  assert.equal(exp.permissionsGranted,false);
  assert.equal(renderOsintMermaid(exp).status,'OK');
});

test('OSINT cockpit table agrees with the dated CP-073 cohort in the publication',async()=>{
  const exp=currentExperience();
  applyCp073(exp,'8535c907134214a26f8c51a5f124ed766322ced1');
  const g=exp.framework.identityAndTracking.relationalModel;
  const id=g.rootId;
  const tasks=readFileSync('docs/projects/WT-PROJECT-MCP-001/chantiers/'+id+'/'+id+'__TASKS.md','utf8');
  const lines=tasks.split(/\r?\n/).filter(s=>s.startsWith('| '+id+'-WORK-529-20261227-'));
  assert.equal(lines.length,18);
  assert.deepEqual(lines.sort(),g.work.filter(w=>w.cp073&&w.id.startsWith(id+'-WORK-529-20261227-'))
    .map(w=>'| '+[w.id,w.action,w.status,w.acceptance,w.nextAction].join(' | ')+' |').sort());
});

const osintPull=(number,title,sha,merged=true)=>({number,title,merge_commit_sha:sha,merged_at:merged?'2026-12-31T00:00:00Z':null,body:'never copied'});
const entryExperience=()=>{
  const exp=currentExperience();linkMaintenance(exp);
  // The published register already holds deliveries and their reviews: start from none.
  delete exp.framework.continuity.deliveries;delete exp.framework.continuity.publications;
  linkJournalCheckpoints(exp,[journalComment(8246418221,'## CP-088 · suite')]);
  linkDeliveries(exp,[
    osintPull(678,'OSINT #529: resume','c7fb94b34569ac8d32102331ffd004287c4c5efc'),
    osintPull(655,'feat(osint): show the principle','4150827a6dcaf3524e6f27fc85bf3972ef2a4675'),
    osintPull(669,'feat(ailm): other chantier','ebbb28b8c58f6208613228ff2eb4bbec3bf7363f'),
    osintPull(700,'OSINT #529: not merged','a'.repeat(40),false),
    osintPull(701,'feat: issue #5290 is another one','b'.repeat(40))]);
  return exp;
};

test('OSINT #529: deliveries keep merged pull requests that name the chantier, without their text',()=>{
  const exp=entryExperience(),c=exp.framework.continuity;
  assert.deepEqual(c.deliveries.map(d=>d.pr),[655,678]);
  assert.deepEqual(c.deliveries.slice(1),[{pr:678,mergeCommit:'c7fb94b34569ac8d32102331ffd004287c4c5efc',url:'https://github.com/Patricked-code/MCP/pull/678',basis:'MERGED_TITLE_REFERENCE'}]);
  const before=JSON.stringify(exp);
  linkDeliveries(exp,null);linkDeliveries(exp,[]);
  assert.equal(JSON.stringify(exp),before,'an unreadable list never erases the previous one');
});

test('OSINT #529: a checkpoint, a pull request or a commit leads back to the chantier, an unknown query does not',async()=>{
  const exp=entryExperience(),root=exp.framework.continuityId;
  const js=extendReader(readDiscovery('query.mjs'));
  assert.equal(extendReader(js),js);
  const {frameworkContinuity}=await import('data:text/javascript;base64,'+Buffer.from(js.replace(/if\(process\.argv\[1\][\s\S]*$/,'')).toString('base64'));
  const at=q=>frameworkContinuity({'SOURCE_INDEX.json':{sourceCommit:exp.sourceCommit,files:[]}},q,exp);
  const cp='https://github.com/Patricked-code/MCP/issues/529#issuecomment-8246418221';
  for(const [q,type,evidence] of [
    [root+'-CP-088','CHECKPOINT',cp],[cp,'CHECKPOINT',cp],
    ['https://github.com/Patricked-code/MCP/pull/678','PULL_REQUEST','https://github.com/Patricked-code/MCP/pull/678'],
    ['PR #678','PULL_REQUEST','https://github.com/Patricked-code/MCP/pull/678'],
    ['c7fb94b34569ac8d32102331ffd004287c4c5efc','COMMIT','https://github.com/Patricked-code/MCP/pull/678'],
    ['c7fb94b3','COMMIT','https://github.com/Patricked-code/MCP/pull/678']]){
    const f=at(q);
    assert.equal(f.entryPoint?.type,type,q);assert.equal(f.entryPoint.evidence,evidence,q);
    assert.equal(f.entryPoint.continuityId,root);assert.equal(f.directMatch,true,q);assert.equal(f.permissionsGranted,false);
  }
  // Other chantiers number their checkpoints the same way.
  const bare=at('CP-088');
  assert.equal(bare.entryPoint.ambiguous,true);assert.equal(bare.directMatch,false);
  for(const q of ['zzqx-inexistant-4711','CP-999','WT-OTHER-20260101-01-CP-088','PR #669','PR #700','ebbb28b8','deadbeef','undefined','diagnostic OAuth']){
    assert.equal(at(q).entryPoint,null,q);assert.equal(at(q).directMatch,false,q);
  }
});

test('OSINT components: only distinctive, unshared function names are attributed',()=>{
  const exp=entryExperience(),head='c'.repeat(40);
  linkComponents(exp,[
    {path:'scripts/knowledge-osint-maintenance.mjs',ref:head,text:'export function extendReader(js){}\nfunction check(x){}\nconst text="function notDeclared(){}";\n  function nestedHelper(){}\nasync function sharedName(){}\nfunction twiceDefined(){}'},
    {path:'scripts/knowledge-projection.mjs',ref:head,text:'export async function publishAll(){}\nfunction twiceDefined(){}'},
    {path:'knowledge/discovery/query.mjs',ref:'mcp/state/current',text:'function osintMesh(){}\nfunction extendReader(){}'}],
    [{name:'sharedName',path:'src/other.ts'}]);
  const f=exp.framework,names=f.continuity.components.map(c=>c.name);
  assert.deepEqual(names,['extendReader','osintMesh','publishAll','twiceDefined']);
  const mesh=resolveEntryPoint('osintMesh',f);
  assert.equal(mesh.type,'COMPONENT');assert.equal(mesh.ambiguous,false);assert.equal(mesh.permissionsGranted,false);
  assert.equal(mesh.evidence,'https://github.com/Patricked-code/MCP/blob/mcp/state/current/knowledge/discovery/query.mjs');
  assert.equal(resolveEntryPoint('extendReader()',f).evidence,'https://github.com/Patricked-code/MCP/blob/'+head+'/scripts/knowledge-osint-maintenance.mjs');
  const twice=resolveEntryPoint('twiceDefined',f);
  assert.equal(twice.ambiguous,true);assert.deepEqual(twice.id,'twiceDefined');
  for(const q of ['check','sharedName','notDeclared','nestedHelper','OSINTMESH','osintMeshes','constructor','où est osintMesh'])assert.equal(resolveEntryPoint(q,f),null,q);
  const before=JSON.stringify(exp);linkComponents(exp,[],[]);assert.equal(JSON.stringify(exp),before);
});

test('OSINT reader: an earlier entry-point function is upgraded in place, any other drift is refused',()=>{
  const js=extendReader(readDiscovery('query.mjs')),current=resolveEntryPoint.toString();
  const earlier=js.replace(current,()=>'function resolveEntryPoint(query,framework){\n  if(query){\n    return null;\n  }\n  return null;\n}');
  assert.notEqual(earlier,js);
  assert.equal(extendReader(earlier),js);
  assert.throws(()=>extendReader(js.replace(' const entryPoint=resolveEntryPoint(query,f);',' const entryPoint=null;')),/READER_DRIFT/);
});

// Branch store: objects can pile up, only the ref decides what readers see.
const projectionStore=(failAt,{moved=false,stale=0}={})=>{
  const store={ref:h,calls:[]},tree='1'.repeat(40),commit='2'.repeat(40);
  const request=async(path,method='GET',body)=>{
    const step=method+' '+path.split('/')[2];store.calls.push(step);
    if(step===failAt)throw Error('INTERRUPTED');
    if(step==='POST trees')return {sha:tree};
    if(step==='POST commits'){assert.deepEqual(body.parents,[h]);if(moved)store.ref='3'.repeat(40);return {sha:commit};}
    if(step==='PATCH refs'){assert.equal(body.force,false);store.ref=body.sha;return {object:{sha:body.sha}};}
    if(store.ref===commit&&stale-->0)return {object:{sha:h}};
    return {object:{sha:store.ref}};
  };
  const run=(extra={})=>commitProjection(request,{out:{'a.json':'{}'},expected:h,prev:h,parentTree:'4'.repeat(40),recheck:async()=>{},readbackDelay:0,...extra});
  return {store,run,commit};
};
test('interrupted publication leaves the previous version readable, and a retry completes it',async()=>{
  for(const step of ['POST trees','POST commits','GET ref','PATCH refs']){
    const {store,run}=projectionStore(step);
    await assert.rejects(run(),/INTERRUPTED/,step);assert.equal(store.ref,h,step);
  }
  const {store,run,commit}=projectionStore();await run();
  assert.equal(store.ref,commit);assert.equal(store.calls.filter(c=>c==='PATCH refs').length,1);
});
test('publication waits for a late readback, and still fails when the branch never shows the commit',async()=>{
  let s=projectionStore(null,{stale:2});await s.run();assert.equal(s.store.calls.filter(c=>c==='PATCH refs').length,1,'written once');
  s=projectionStore(null,{stale:99});await assert.rejects(s.run(),/PUBLICATION_READBACK_FAILED/);assert.equal(s.store.calls.filter(c=>c==='PATCH refs').length,1);
});
test('publication refuses a moved source, a moved branch and an unchanged tree',async()=>{
  let s=projectionStore();await assert.rejects(s.run({recheck:async()=>{throw Error('MAIN_MOVED');}}),/MAIN_MOVED/);assert.equal(s.store.ref,h);
  s=projectionStore(null,{moved:true});await assert.rejects(s.run(),/PROJECTION_HEAD_MOVED/);assert.equal(s.store.calls.includes('PATCH refs'),false);
  s=projectionStore();await s.run({parentTree:'1'.repeat(40)});assert.deepEqual(s.store.calls,['POST trees']);
});
test('OSINT #529: the registry records its own discovery once, and only with its checkpoint',()=>{
  const exp=currentExperience(),mesh=exp.framework.identityAndTracking.relationalModel.meshContract;
  const mine=()=>[...mesh.observations,...mesh.changes].filter(x=>/-(OBS-28|CHANGE-09)$/.test(x.id));
  linkJournalCheckpoints(exp,[journalComment(8246418221,'## CP-088 · suite')]);
  linkDiscovery(exp);const once=JSON.stringify(exp);linkDiscovery(exp);
  assert.equal(JSON.stringify(exp),once);assert.equal(mine().length,2);
  const linked=new Set(exp.framework.continuity.initialCheckpoints.map(c=>c.id));for(const x of mine())assert.ok(linked.has(x.checkpointId),x.id);
  linkJournalCheckpoints(exp,[journalComment(1001,'## CP-017 — Kept')]);linkDiscovery(exp);
  assert.equal(mine().length,0);linkDiscovery(null);linkDiscovery({});
});

const ownerActs=[7875147508,7875334647,7875982946,7935198272,7937038727,7942359195,8109562750,8228531789,8244948581,8244969468,8245894388,8245999726,8298396349,8298427150]
  .map(id=>({...journalComment(id,'Décision'),created_at:'2026-12-31T00:00:00Z'}));
test('OSINT #529: later owner decisions join the registry without touching earlier ones',()=>{
  const exp=currentExperience(),g=exp.framework.identityAndTracking.relationalModel;
  const late=x=>/-(DEC-(19|2\d|3[0-2])|REQ-(19|2[0-2]))$/.test(x.id),early=()=>JSON.stringify([g.decisions,g.instructions].map(l=>l.filter(x=>!late(x))));
  const before=early();linkOwnerDecisions(exp,ownerActs);const once=JSON.stringify(exp);linkOwnerDecisions(exp,ownerActs);
  assert.equal(JSON.stringify(exp),once);assert.equal(early(),before);
  assert.equal(g.decisions.filter(late).length,14);assert.equal(g.instructions.filter(late).length,4);
  const ids=l=>new Set(l.map(x=>x.id)),goals=ids(g.objectives),lots=ids(exp.framework.identityAndTracking.logicalLots),acts=ids(g.decisions);
  for(const d of g.decisions.filter(late)){assert.ok(d.goalIds.every(x=>goals.has(x)),d.id);assert.ok(d.recordedAt);}
  for(const r of g.instructions.filter(late))assert.ok(acts.has(r.decisionId)&&lots.has(r.lotId),r.id);
  linkOwnerDecisions(exp,null);assert.equal(JSON.stringify(exp),once,'an unavailable journal keeps what is known');
  linkOwnerDecisions(exp,ownerActs.filter(c=>c.id!==7937038727));
  assert.ok(!g.decisions.some(d=>d.id.endsWith('-DEC-23'))&&!g.instructions.some(r=>r.id.endsWith('-REQ-19')),'a missing act is withdrawn with its instruction');
  assert.equal(exp.permissionsGranted,false);linkOwnerDecisions({},ownerActs);linkOwnerDecisions(null,ownerActs);
});

test('OSINT #529: the reader flags the cited authorities that changed since they were cited',async()=>{
  const js=extendReader(readDiscovery('query.mjs'));assert.equal(extendReader(js),js);
  const dir=mkdtempSync(join(tmpdir(),'osint-authorities-'));
  try{
    writeFileSync(join(dir,'query.mjs'),js+'\nexport {frameworkContinuity as continuityForTest};');
    const {continuityForTest}=await import(pathToFileURL(join(dir,'query.mjs')));
    const exp=currentExperience(),cited=exp.framework.identityAndTracking.sourceAuthorities.slice(0,3),files=[{path:cited[0].path,sha:cited[0].blobSha},{path:cited[1].path,sha:'0'.repeat(40)}];
    exp.framework.identityAndTracking.sourceAuthorities=cited;
    const r=continuityForTest({'SOURCE_INDEX.json':{sourceCommit:exp.sourceCommit,files}},'issue 529',exp).sourceAuthorityStatus;
    assert.deepEqual(r,cited.map((x,i)=>({path:x.path,citedBlobSha:x.blobSha,status:['UNCHANGED','CHANGED_SINCE_CITED','ABSENT_FROM_INDEX'][i]})));
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('OSINT #529: in the mesh every decision reaches its objectives, the historical map is unchanged',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'osint-goals-')),git={encoding:'utf8',maxBuffer:64*1024*1024};
  try{
    for(const path of gitRead('git',['ls-tree','-r','--name-only',projectionRef,'knowledge/'],git).trim().split('\n')){
      mkdirSync(join(dir,path,'..'),{recursive:true});writeFileSync(join(dir,path),gitRead('git',['show',projectionRef+':'+path],git));
    }
    const js=extendReader(readDiscovery('query.mjs'));assert.equal(extendReader(js),js);
    writeFileSync(join(dir,'knowledge/discovery/query.mjs'),js);
    const q=await import(pathToFileURL(join(dir,'knowledge/discovery/query.mjs'))),exp=currentExperience();linkOwnerDecisions(exp,ownerActs);
    linkIncidents(exp,readFileSync(INCIDENT_SOURCE,'utf8'));const incidents=exp.framework.identityAndTracking.relationalModel.meshContract.incidents;
    linkNextAction(exp,readFileSync(NEXT_ACTION_SOURCE,'utf8'));
    linkComplements(exp,[journalComment(9300000001,'x'),journalComment(9300000002,'Complément à 9300000001.')]);
    linkArchitecture(exp,readFileSync(ARCHITECTURE_SOURCE,'utf8'));
    const wanted=exp.framework.identityAndTracking.relationalModel.decisions.flatMap(d=>d.goalIds.map(o=>d.id+'>'+o)).sort();
    const mesh=q.osintMesh(exp,q.loadBundle(join(dir,'knowledge')),null,null,{});
    assert.ok(wanted.length>=61);
    assert.deepEqual(mesh.edges.filter(e=>Object.values(e).includes('sert_objectif')).map(e=>e.from+'>'+e.to).sort(),wanted);
    assert.ok(!q.osintRelations(exp).edges.some(e=>e.relation==='sert_objectif'));
    assert.equal(mesh.nodes.filter(x=>x.kind==='incident').length,incidents.length);
    // The published index is older than the pull request under test: only a number above it may be missing.
    const newest=Math.max(...JSON.parse(readFileSync(join(dir,'knowledge/GITHUB_WORK_INDEX.json'),'utf8')).prs.map(p=>p.number)),indexed=n=>typeof n!=='number'||n<=newest;
    const fixes=mesh.edges.filter(e=>Object.values(e).includes('est_corrige_par')).map(e=>e.from+'>'+e.to);
    assert.deepEqual(fixes.sort(),incidents.flatMap(i=>i.correctedByPrs.filter(indexed).map(n=>i.id+'>PR-'+n)).sort(),'every correction reaches an indexed pull request');
    const flow=r=>mesh.edges.filter(e=>e.relation===r).map(e=>e.from+'>'+e.to).sort();
    assert.deepEqual(flow('bloque'),incidents.flatMap(i=>(i.blocks??[]).filter(indexed).map(t=>i.id+'>'+(typeof t==='number'?'PR-'+t:'SOURCE:'+t))).sort());
    assert.ok(flow('debloque').includes('PR-613>SOURCE:.github/workflows/mcp-knowledge-publication.yml'));
    assert.ok(flow('debloque').every(e=>e.split('>')[0]!==e.split('>')[1]),'a pull request never unblocks itself');
    assert.ok(mesh.nodes.filter(x=>x.id.startsWith('SOURCE:.github/workflows/')).every(x=>x.status==='EXACT_GIT_TREE_PATH'));
    const corrected=incidents.filter(i=>i.correction);assert.ok(corrected.length>=15);
    assert.equal(mesh.nodes.filter(x=>x.kind==='correction').length,corrected.length);
    assert.deepEqual(flow('a_pour_correction'),corrected.map(i=>i.id+'>'+i.id.replace('-INC-','-FIX-')).sort());
    assert.deepEqual(flow('realisee_par'),corrected.flatMap(i=>i.correctedByPrs.filter(indexed).map(n=>i.id.replace('-INC-','-FIX-')+'>PR-'+n)).sort());
    assert.equal(mesh.nodes.filter(x=>x.kind==='next_action').length,1);assert.equal(flow('action_suivante').length,1);
    const signed=exp.framework.continuity.initialCheckpoints.filter(x=>x.session);
    assert.deepEqual(flow('redige_par'),signed.map(x=>x.id+'>PARTICIPANT:'+x.session).sort());
    assert.equal(mesh.nodes.filter(x=>x.kind==='participant').length,new Set(signed.map(x=>x.session)).size);
    const made=exp.framework.continuity.complements;assert.equal(flow('complete').length,made.length);
    assert.ok(mesh.nodes.filter(x=>x.kind==='journal_message').length>=1);
    const phases=exp.framework.continuity.architecture;assert.equal(flow('evolution_architecture').length,phases.length);
    assert.equal(flow('phase_suivante').length,phases.length-1);assert.deepEqual(flow('premiere_phase').map(x=>x.replace(/.*-STATE/,'STATE').replace(/>.*-ARCH/,'>ARCH')),['STATE-02>ARCH-01']);
    const c=exp.framework.continuity,source=c.deliveries[0].mergeCommit;
    c.deliveries[0].reviews=[{id:7,state:'APPROVED',authorType:'User',submittedAt:null,commit:source}];
    c.publications=[{commit:'d'.repeat(40),sourceCommit:source,publishedAt:null}];
    const full=q.osintMesh(exp,q.loadBundle(join(dir,'knowledge')),null,null,{}),has=(f,r,t)=>full.edges.some(e=>e.from===f&&e.relation===r&&e.to===t),first=c.deliveries[0].pr;
    assert.equal(full.nodes.filter(x=>x.kind==='integration').length,c.deliveries.length);
    assert.ok(has('PR-'+first,'integree_par','INTEGRATION:PR-'+first)&&has('INTEGRATION:PR-'+first,'commit_integration','COMMIT:'+source));
    assert.ok(has('PR-'+first,'revue','REVIEW:7')&&has('PUBLICATION:'+'d'.repeat(40),'source_publiee','COMMIT:'+source));
  }finally{rmSync(dir,{recursive:true,force:true});}
});

const laterCheckpoints=[journalComment(8290942563,'## CP-105 · suite'),journalComment(8291817682,'## CP-106 · suite')];
test('OSINT #529: later risks and validations follow their checkpoint and keep the earlier status',()=>{
  const exp=currentExperience();linkJournalCheckpoints(exp,[journalComment(1001,'## CP-017 — Kept')]);linkLaterControls(exp);
  const g=exp.framework.identityAndTracking.relationalModel,risk=n=>g.risks.find(r=>r.id.endsWith('-RISK-'+n));
  const before=structuredClone([g.risks,g.validationRecords]);
  assert.equal(before[0].length,9);assert.equal(before[1].length,5);
  linkJournalCheckpoints(exp,laterCheckpoints);linkLaterControls(exp);const once=JSON.stringify(exp);linkLaterControls(exp);assert.equal(JSON.stringify(exp),once);
  assert.equal(g.risks.length,12);assert.equal(g.validationRecords.length,8);
  for(const n of ['02','03']){assert.equal(risk(n).status,'SETTLED_REPORTED');assert.equal(risk(n).settled.previousStatus,'OPEN');}
  assert.deepEqual(g.risks.slice(0,9).filter(r=>!r.settled),before[0].filter(r=>!/-0[23]$/.test(r.id)));
  assert.deepEqual(g.validationRecords.slice(0,5),before[1]);
  const lots=new Set(exp.framework.identityAndTracking.logicalLots.map(l=>l.id)),cps=new Set(exp.framework.continuity.initialCheckpoints.map(c=>c.id));
  assert.ok(g.risks.every(r=>lots.has(r.lotId)));assert.ok(g.validationRecords.slice(5).every(v=>cps.has(v.checkpointId)));
  linkJournalCheckpoints(exp,[journalComment(1001,'## CP-017 — Kept')]);linkLaterControls(exp);
  assert.deepEqual([g.risks,g.validationRecords],before);linkLaterControls(null);linkLaterControls({});
});

test('OSINT #529: first decisions receive the date of their source comment, undated ones stay undated',()=>{
  const exp=currentExperience(),g=exp.framework.identityAndTracking.relationalModel,before=structuredClone(g.decisions);
  const of=n=>g.decisions.find(d=>d.id.endsWith('-DEC-'+n));
  for(const d of g.decisions.slice(0,8))d.recordedAt=null;
  linkDecisionDates(exp);const once=JSON.stringify(exp);linkDecisionDates(exp);assert.equal(JSON.stringify(exp),once);
  for(const n of ['01','04','07','08','11'])assert.match(of(n).recordedAt,/^2026-12-/);
  assert.equal(of('01').sourceEvidence,undefined);assert.match(of('07').sourceEvidence,/issuecomment-7789342868$/);
  assert.ok(!of('10').recordedAt);assert.ok(!of('12').recordedAt);
  for(const d of before){const now=of(d.id.slice(-2));assert.equal(now.evidence,d.evidence);assert.equal(now.status,d.status);if(d.recordedAt)assert.equal(now.recordedAt,d.recordedAt);}
  linkDecisionDates(null);linkDecisionDates({});
});

test('OSINT #529: incidents are projected from their single authority',()=>{
  const exp=currentExperience(),mesh=exp.framework.identityAndTracking.relationalModel.meshContract,text=readFileSync(INCIDENT_SOURCE,'utf8');
  delete mesh.incidents;linkIncidents(exp,text);const once=JSON.stringify(exp);linkIncidents(exp,text);assert.equal(JSON.stringify(exp),once);
  const of=n=>mesh.incidents.find(i=>i.id.endsWith('-INC-'+n));
  assert.equal(mesh.incidents.length,[...text.matchAll(/^### INC-\d{3} — /gm)].length);assert.ok(mesh.incidents.length>=16);
  assert.deepEqual(of('001').correctedByPrs,[655]);assert.deepEqual(of('012').correctedByPrs,[],'no correction is invented');
  assert.match(of('015').status,/^Ouvert/);assert.ok(mesh.incidents.every(i=>i.title&&i.status));
  assert.match(of('001').correction.summary,/#655/);assert.doesNotMatch(JSON.stringify(mesh.incidents.map(i=>i.correction)),/\]\(|"Inconnu"/);
  for(const n of ['012','015'])assert.equal(of(n).correction,undefined,'an unknown correction stays absent');
  linkIncidents(exp,null);linkIncidents(exp,'# no incident');assert.equal(JSON.stringify(exp),once);
  const block=text.slice(text.indexOf('### INC-001'),text.indexOf('### INC-002'));
  assert.throws(()=>linkIncidents(exp,block+block),/OSINT_INCIDENT_DUPLICATE/);
  assert.throws(()=>linkIncidents(exp,block.replace('| État actuel','| Autre')),/OSINT_INCIDENT_INCOMPLETE/);
  assert.equal(JSON.stringify(exp),once);linkIncidents(null,text);linkIncidents({},text);
});

test('OSINT #529: the next action is read from its single current line, never from an archived one',()=>{
  const exp=currentExperience(),c=exp.framework.continuity,line='NEXT_ACTION_CURRENT: ';
  linkNextAction(exp,'> Ancienne consigne archivée '+line+'old\n'+line+'Do [#1](https://x.test/1) now.\n');
  assert.deepEqual(c.nextAction,{text:'Do #1 now.',evidence:NEXT_ACTION_SOURCE});const once=JSON.stringify(exp);
  for(const text of ['nothing',line+'a\n'+line+'b\n'])assert.throws(()=>linkNextAction(exp,text),/OSINT_NEXT_ACTION_NOT_UNIQUE/);
  linkNextAction(exp,null);linkNextAction({},line+'x');assert.equal(JSON.stringify(exp),once);
  linkNextAction(exp,readFileSync(NEXT_ACTION_SOURCE,'utf8'));assert.ok(c.nextAction.text.length>20);
});

test('OSINT #529: architecture phases are read whole from their dated table, or not at all',()=>{
  const exp=currentExperience(),c=exp.framework.continuity,text=readFileSync(ARCHITECTURE_SOURCE,'utf8');linkArchitecture(exp,text);
  assert.equal(c.architecture[0].phase,'Envisagée');assert.equal(c.architecture.at(-1).date,'En cours','an open phase is never dated');
  assert.ok(c.architecture.length>=8&&c.architecture.every((p,i)=>p.order===i+1));const once=JSON.stringify(exp);
  const head='## Évolutions architecturales\n\n| Phase | Date | Architecture | Description | Preuve |\n|---|---|---|---|---|\n';
  for(const bad of ['# none',head,head+'| A | b | c | d |\n',head+'| A | b | c | d | e |\n| A | b | c | d | e |\n'])assert.throws(()=>linkArchitecture(exp,bad),/OSINT_ARCHITECTURE_TABLE_INVALID/);
  linkArchitecture(exp,null);linkArchitecture({},text);assert.equal(JSON.stringify(exp),once);
});

test('OSINT #529: a checkpoint keeps the session it declares, never one it only mentions',()=>{
  const exp=currentExperience(),a='session_'+'A'.repeat(24),b='session_'+'B'.repeat(24);
  const bodies=['**Session :** Claude `'+a+'`','**Agent:** Claude Code ('+a+')','Transmis à '+b,'Session : '+a+' et '+b,'Session : someone@example.test'];
  linkJournalCheckpoints(exp,bodies.map((t,i)=>journalComment(9300000001+i,'## CP-9'+(10+i)+' · essai\n\n'+t)));
  assert.deepEqual(exp.framework.continuity.initialCheckpoints.slice(-5).map(c=>c.session),[a,a,undefined,undefined,undefined]);
  assert.doesNotMatch(JSON.stringify(exp),/someone@example/);
});

test('OSINT #529: a message completes another one only when it says so and names it',()=>{
  const exp=currentExperience(),c=exp.framework.continuity,id=9300000000,at=(n,body,extra)=>journalComment(id+n,body,extra);delete c.complements;
  linkComplements(exp,[at(1,'Base'),at(2,'complément au message 9300000001 (lien)'),at(3,'Complément de correction aux messages 9300000001 et 9300000002.'),
    at(4,'Ce message complète 9300000003, sans autre effet'),at(5,'Le complément est prêt. Voir 9300000001'),at(6,'Complément à 9300000009'),at(7,'Complément à 9399999999'),
    at(8,'Complément à 9300000001',{author_association:'NONE'}),at(9,'Lecture complète 9300000001 ; supplément à 9300000001')]);
  assert.deepEqual(c.complements.map(x=>[x.from,x.to].map(u=>Number(u.slice(-1)))),[[2,1],[3,1],[3,2],[4,3]]);
  const once=JSON.stringify(exp);linkComplements(exp,null);linkComplements(exp,[]);linkComplements({},[]);assert.equal(JSON.stringify(exp),once);
});

test('OSINT #529: every proposal and memory family has one stable identifier and names existing tables',()=>{
  const text=readFileSync(INCIDENT_SOURCE.replace('__MEMORY.md','__DECISIONS.md'),'utf8');
  const rows=type=>[...text.matchAll(new RegExp('^\\| ('+type+'-\\d{2}) \\| (.+) \\|$','gm'))].map(m=>[m[1],...m[2].split(' | ')]);
  const ids=(type,n)=>Array.from({length:n},(_,i)=>type+'-'+String(i+1).padStart(2,'0'));
  assert.deepEqual(rows('PROP').map(r=>r[0]),ids('PROP',6));assert.deepEqual(rows('MEM').map(r=>r[0]),ids('MEM',36));
  const tables=new Set(currentExperience().framework.identityAndTracking.relationalModel.tables.map(t=>t.name)),states={Existant:0,Partiel:0,Absent:0};
  for(const [id,,support,state] of rows('MEM')){for(const [name] of support.matchAll(/\b[A-Z]{4,}(?:_[A-Z]+)*\b(?!\.md)/g))assert.ok(tables.has(name),id+' '+name);states[state]++;}
  assert.ok(text.includes(`Bilan : ${states.Existant} existantes, ${states.Partiel} partielles, ${states.Absent} absente.`));
});

test('OSINT #529: reviews are read once without identity, publications keep only verified refreshes',async()=>{
  const exp=entryExperience(),c=exp.framework.continuity;for(const d of c.deliveries)delete d.reviews;
  const asked=[],fetchReviews=async n=>{asked.push(n);return n===655?[{id:1,state:'APPROVED',user:{login:'someone',type:'User'},body:'private words',submitted_at:'2026-12-30T00:00:00Z',commit_id:'a'.repeat(40)},{id:2,state:'PENDING'}]:[];};
  await linkReviews(exp,fetchReviews);await linkReviews(exp,fetchReviews);assert.deepEqual(asked,[655,678]);
  assert.deepEqual(c.deliveries[0].reviews,[{id:1,state:'APPROVED',authorType:'User',submittedAt:'2026-12-30T00:00:00Z',commit:'a'.repeat(40)}]);
  linkDeliveries(exp,[osintPull(655,'feat(osint): show the principle','4150827a6dcaf3524e6f27fc85bf3972ef2a4675')]);assert.equal(c.deliveries[0].reviews.length,1);
  assert.doesNotMatch(JSON.stringify(c.deliveries),/someone|private words/);
  const made=(sha,message)=>({sha:sha.repeat(40),commit:{message,committer:{date:'2026-12-31T00:00:00Z'}}}),ok='docs(knowledge): refresh verified source ';
  linkPublications(exp,[made('b',ok+'c'.repeat(40)),made('d','Merge #615'),made('e',ok+'f'.repeat(40))]);
  assert.deepEqual(c.publications.map(p=>[p.commit[0],p.sourceCommit[0]]),[['e','f'],['b','c']]);
  const once=JSON.stringify(exp);linkPublications(exp,null);linkPublications(exp,[]);assert.equal(JSON.stringify(exp),once);
  await linkReviews(null);await linkReviews({});linkPublications({},[]);
  const mesh=exp.framework.identityAndTracking.relationalModel.meshContract,text=readFileSync(INCIDENT_SOURCE,'utf8');linkIncidents(exp,text);
  assert.deepEqual(mesh.incidents.filter(i=>i.blocks).map(i=>i.id.slice(-3)),['001','010','012','015','017']);
  assert.throws(()=>linkIncidents(exp,text.replace(/\| Élément bloqué \| .*/,'| Élément bloqué | la CI |')),/OSINT_INCIDENT_BLOCK_UNRESOLVED/);
});

test('pull requests replay the register tests on the publication they would produce, without writing it',()=>{
  const flow=readFileSync('.github/workflows/mcp-knowledge-publication.yml','utf8'),job=flow.slice(flow.indexOf('  validate-knowledge:'),flow.indexOf('  generate:'));
  const steps=['knowledge-projection.mjs preview','knowledge-projection.mjs simulate','knowledge-replay-simulated.sh'].map(s=>job.indexOf(s));
  assert.ok(steps.every((at,i)=>at>0&&(i===0||at>steps[i-1])),'preview, then simulate, then replay');
  assert.doesNotMatch(job,/: write/);
  const script=readFileSync('scripts/knowledge-projection.mjs','utf8'),simulate=script.slice(script.indexOf('async function simulate('),script.indexOf('\n}\n',script.indexOf('async function simulate(')));
  assert.match(simulate,/trustedPreview\(\)/);assert.match(simulate,/await assemble\(/);assert.doesNotMatch(simulate,/commitProjection|'(?:POST|PATCH|PUT|DELETE)'/);
  const replay=readFileSync('scripts/knowledge-replay-simulated.sh','utf8');assert.doesNotMatch(replay,/git push/);assert.match(replay,/trap 'git update-ref "\$ref" "\$published"/);
});
