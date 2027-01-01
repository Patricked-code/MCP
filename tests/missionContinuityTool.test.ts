import test from 'node:test';
import assert from 'node:assert/strict';
import type { GithubContinuityReader } from '../src/tools/missionContinuity.js';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-20261122-registry-p2';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { recoverMissionFromGithub, applyObservedMissionLiveState, applyNativeTaskReferences,
  applyProjectRegistryEvidence } = await import('../src/tools/missionContinuity.js');

const SHA='7f0ae4d35daec8d85a430b5280abd16eda6a42c8';
const P='WT-MCP-REGISTRY-RESOLUTION-20261121-01';
const C='WT-MCP-AUTONOMY-24X7-20261121-01';
const ROOT='docs/projects/WT-PROJECT-MCP-001/chantiers/'+P+'/';
const child=ROOT+'subchantiers/'+C+'/';
const old=[
  {path: ROOT+P+'__MISSION.md',content:'# Mission R01-R07\n'},
  {path: ROOT+P+'__DECISIONS.md',content:'# Décisions\n## D32 — History (21/11/2026)\n\nRecorded\n## D35 — Intake (22/11/2026)\n'},
  {path: ROOT+P+'__CONTINUITY.md',content:'# Continuity\n## NEXT_ACTION_CURRENT\nP2: inspect GitRegistry/CUG coverage\n'},
  {path: ROOT+P+'__ROADMAP.md',content:'# Roadmap\n'},
  {path: ROOT+P+'__IMPLEMENTATION_PLAN.md',content:'# Operations\nRG-001 to RG-056\n'},
  {path: child+C+'__MEMORY.md',content:'# Child memory should never bleed into parent\n'},
  {path: child+C+'__CONTINUITY.md',content:'# Child continuity\n**NEXT_ACTION** : child independent action\n'},
  {path: child+C+'__SUIVI.md',content:'# Child suivi\nNo action marker in this file\n'},
  {path: child+C+'__TASKS.md',content:'# Child tasks\n'}
];
function reader(files=old, privateRepo=false, comments: Record<string, unknown>[]=[]): GithubContinuityReader {
  return async endpoint => {
    if(endpoint==='/repos/Patricked-code/MCP') {
      return {ok:true,status:200,json:{id:1285534440,private:privateRepo,full_name:'Patricked-code/MCP'}};
    }
    if(endpoint==='/repos/Patricked-code/MCP/git/ref/heads/main') {
      return {ok:true,status:200,json:{object:{sha:SHA}}};
    }
    if(endpoint.startsWith('/repos/Patricked-code/MCP/issues/430/comments?')) {
      const page=Number(new URL('https://example.invalid'+endpoint).searchParams.get('page')||'1');
      return {ok:true,status:200,json:page===1?comments:[]};
    }
    const prefix='/repos/Patricked-code/MCP/contents/';
    if(endpoint.startsWith(prefix)) {
      const path=endpoint.slice(prefix.length).split('?ref=')[0]!.split('/').map(decodeURIComponent).join('/');
      let content: string | null = path==='docs/governance/markdown-inventory.json'
        ? JSON.stringify({schemaVersion:1,entries:files.map(x=>({path:x.path,category:'documentation'}))})
        : files.find(x=>x.path===path)?.content??null;
      if(content===null)return {ok:false,status:404,json:null};
      const bytes=Buffer.from(content);
      return {ok:true,status:200,json:{
        type:'file',encoding:'base64',size:bytes.length,sha:'stub-blob-'+path.length,
        content:bytes.toString('base64'),path
      }};
    }
    throw new Error('Unexpected test endpoint: '+endpoint);
  };
}
test('only canonical ID retrieves parent docs and dated decisions from an exact HEAD',async()=>{
  const result=await recoverMissionFromGithub(P,reader(),{observedAt:'2026-11-22T03:00:00.000Z'});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.continuityId,P);
  assert.equal(result.projectUid,'WT-PROJECT-MCP-001');
  assert.equal(result.parentContinuityId,null);
  assert.equal(result.sourceCommitSha,SHA);
  assert.equal(result.documentationIndex.length,5);
  assert.deepEqual(result.historicalDecisions.map(x=>x.id),['D32','D35']);
  assert.match(result.documentaryNextAction?.text??'',/NEXT_ACTION_CURRENT/);
  assert.equal(result.projectId,null);
  assert.deepEqual(result.realTaskIds,[]);
  assert.equal(result.automaticExecutionAuthorized,false);
  assert.ok(result.blockers.includes('CUG_INSTALLATION_NOT_ATTESTED'));
});
test('child lookup does not absorb parent decisions and has parent reference',async()=>{
  const result=await recoverMissionFromGithub(C,reader(),{observedAt:'2026-11-22T03:00:00.000Z'});
  assert.equal(result.parentContinuityId,P);
  assert.equal(result.documentationIndex.length,4);
  assert.deepEqual(result.historicalDecisions,[]);
  assert.ok(!result.documentationIndex.some(x=>x.path.includes(P+'__DECISIONS')));
  assert.match(result.documentaryNextAction?.text??'',/child independent action/);
  assert.ok(result.documentaryNextAction?.source.includes('__CONTINUITY.md'));
});
test('pagination replays same decision references without changing records',async()=>{
  const a=await recoverMissionFromGithub(P,reader(),{historyLimit:1,observedAt:'2026-11-22T03:00:00.000Z'});
  const b=await recoverMissionFromGithub(P,reader(),{historyLimit:1,historyOffset:1,observedAt:'2026-11-22T03:00:00.000Z'});
  assert.deepEqual(a.historicalDecisions.map(x=>x.id),['D32']);
  assert.equal(a.historyNextOffset,1);
  assert.deepEqual(b.historicalDecisions.map(x=>x.id),['D35']);
  assert.equal(b.historyNextOffset,null);
  assert.deepEqual(a,await recoverMissionFromGithub(P,reader(),{historyLimit:1,observedAt:'2026-11-22T03:00:00.000Z'}));
});
test('real-format bullet decisions D01–D31 and grouped D32–D34 are all indexed without losing successors',async()=>{
  const decisionText=[
    '# Mission decisions',
    '## Décisions portées par le mandat',
    '- D01 — Mission stable',
    '- D02 — Repository boundaries',
    '## Décisions additionnelles',
    '- **D09 — One mission.** Original mandate preserved',
    '## D32–D34 — reprise historique (21/11/2026)',
    '- **D32 — Anchor immutable**',
    '- **D33 — G1 not certified by document alone**',
    '- **D34 — E2 journal preserved**',
    '## D35 — Capture (22/11/2026)'
  ].join('\n');
  const docs=old.map(x=>x.path.endsWith(P+'__DECISIONS.md')
    ? {...x,content:decisionText}:x);
  const result=await recoverMissionFromGithub(P,reader(docs),{
    observedAt:'2026-11-22T03:00:00.000Z'
  });
  assert.deepEqual(result.historicalDecisions.map(x=>x.id),[
    'D01','D02','D09','D32','D33','D34','D35'
  ]);
  assert.match(result.historicalDecisions.find(x=>x.id==='D32')?.heading??'',/Anchor immutable/);
  assert.ok(result.historicalDecisions.every(x=>x.source.includes('#L')));
});

test('private repository is rejected even with server token to avoid cross-client data leakage',async()=>{
  await assert.rejects(()=>recoverMissionFromGithub(P,reader(old,true)),/CONTINUITY_REPOSITORY_AUTHORITY_UNVERIFIED/);
});
test('unknown ID is not invented; stays NOT_FOUND with no authority or task',async()=>{
  const result=await recoverMissionFromGithub('OTHER-UNKNOWN-CONT-001',reader());
  assert.equal(result.status,'NOT_FOUND');
  assert.equal(result.projectUid,null);
  assert.equal(result.automaticExecutionAuthorized,false);
});
test('two conflicting path ownership claims are rejected, not mapped by name',async()=>{
  const duplicated=[
    ...old,
    {path:'docs/projects/ANOTHER-UID/chantiers/'+P+'/'+P+'__MEMORY.md',content:'bad alias'}
  ];
  await assert.rejects(()=>recoverMissionFromGithub(P,reader(duplicated)),/CONTINUITY_DOCUMENT_IDENTITY_CONFLICT/);
});
test('missing or forbidden sources never produce successful recovery',async()=>{
  const bad: GithubContinuityReader=async endpoint => endpoint.endsWith('/contents/'+encodeURIComponent('docs/governance/markdown-inventory.json')+'?ref='+SHA)
    ? {ok:false,status:403,json:null}: {ok:false,status:403,json:null};
  await assert.rejects(()=>recoverMissionFromGithub(P,bad),/CONTINUITY_GITHUB_INACCESSIBLE/);
});
test('invalid offset and Continuity ID are rejected before any network requests',async()=>{
  const deny: GithubContinuityReader=async()=>{throw new Error('UNEXPECTED_NETWORK_REQUEST');};
  await assert.rejects(()=>recoverMissionFromGithub('../bad',deny),/CONTINUITY_ID_INVALID/);
  await assert.rejects(()=>recoverMissionFromGithub(P,deny,{historyLimit:101}),/CONTINUITY_HISTORY_PAGE_INVALID/);
});


test('child A24-01…A24-10 decisions, local mandate and inherited parent authorities remain separate',async()=>{
  const localTypes=[
    'AGENTS','ARCHITECTURE','CARTOGRAPHY','CONTINUITY','DECISIONS',
    'EVIDENCE_INDEX','MANDATE','MEMORY','ROADMAP','SOURCE_OF_TRUTH',
    'SUIVI','TASKS','TODO'
  ];
  const docs=[
    ...old.filter(x=>x.path.startsWith(ROOT)&&!x.path.includes('/subchantiers/')),
    {path:ROOT+P+'__DOCUMENT_AUTHORITIES.md',content:'# Parent document authorities'},
    ...localTypes.map(type=>({path:child+C+'__'+type+'.md',content:
      type==='DECISIONS'
        ? '# Child decisions\n'+Array.from({length:10},(_,i)=>
            '- A24-'+String(i+1).padStart(2,'0')+' — Child-only decision').join('\n')
        : type==='TASKS'
        ? '| Groupe documentaire | Références parent |\n|---|---|\n| HOST_PREPARATION | RG-046–047 |\n'
        : type==='CONTINUITY'
        ? '# Child continuity\n**NEXT_ACTION** : audit isolation U02\n'
        : '# '+type+'\n'}))
  ].filter((x,i,a)=>a.findIndex(y=>y.path===x.path)===i);
  const parent=await recoverMissionFromGithub(P,reader(docs),{observedAt:'2026-11-22T03:00:00.000Z'});
  const result=await recoverMissionFromGithub(C,reader(docs),{observedAt:'2026-11-22T03:00:00.000Z'});
  assert.equal(result.parentContinuityId,P);
  assert.equal(result.documentationIndex.length,13);
  assert.deepEqual(result.historicalDecisions.map(x=>x.id),
    Array.from({length:10},(_,i)=>'A24-'+String(i+1).padStart(2,'0')));
  assert.ok(result.historicalDecisions.every(x=>x.source.includes('/subchantiers/')));
  assert.equal(result.inheritedDocumentationIndex.length,3);
  assert.ok(result.inheritedDocumentationIndex.every(x=>x.ownerContinuityId===P&&x.inherited));
  assert.ok(result.inheritedDocumentationIndex.every(x=>!x.path.includes('/subchantiers/')));
  assert.ok(!result.missingAuthorities.some(x=>x.startsWith('DOCUMENT_MISSING:')));
  assert.deepEqual(result.workPackages.map(x=>x.id),['HOST_PREPARATION']);
  assert.ok(parent.historicalDecisions.every(x=>x.id.startsWith('D')));
  assert.ok(parent.documentationIndex.every(x=>!x.path.includes('/subchantiers/')));
  assert.match(result.documentaryNextAction?.text??'',/audit isolation U02/);
  assert.equal(result.projectId,null);
  assert.deepEqual(result.realTaskIds,[]);
  assert.equal(result.automaticExecutionAuthorized,false);
});

test('NEXT_ACTION_CURRENT marker defeats historical comparison tables',async()=>{
  const suivi=[
    '# Mission SUIVI',
    '## Variations de priorité et historique',
    '| Ancienne prochaine action | Nouvelle prochaine action |',
    '|---|---|',
    '| G1 | P2 |',
    '',
    '## NEXT_ACTION_CURRENT — scope mission',
    '**Opération :** vérifier Project Binding/CUG, puis recette de continuité.',
    '',
    '## Protocole de tenue',
    'historique'
  ].join('\n');
  const docs=[...old,{path:ROOT+P+'__SUIVI.md',content:suivi}];
  const result=await recoverMissionFromGithub(P,reader(docs),{
    observedAt:'2026-11-22T03:00:00.000Z'
  });
  assert.match(result.documentaryNextAction?.text??'',/NEXT_ACTION_CURRENT/);
  assert.match(result.documentaryNextAction?.text??'',/Project Binding\/CUG/);
  assert.ok(!result.documentaryNextAction?.text.includes('Ancienne prochaine action'));
  assert.ok(result.documentaryNextAction?.source.endsWith('__SUIVI.md#L7'));
  assert.equal(result.documentaryNextAction?.verification,'DECLARED');
});

test('canonical #430 source checkpoint is verified but its claims stay DECLARED',async()=>{
  const checkpoint={
    id:7073160993,created_at:'2026-11-22T02:50:11Z',
    user:{login:'Patricked-code'},
    body:'### Checkpoint final D39 — WT-MCP-REGISTRY-RESOLUTION-20261121-01\n'
      +'**NEXT_ACTION_CURRENT** : découvrir Project Binding et CUG avant toute écriture'
  };
  const spoof={...checkpoint,id:7074000000,user:{login:'unknown-user'}};
  const docsWithoutCurrentAction=old.map(x=>x.path.endsWith(P+'__CONTINUITY.md')
    ? {...x,content:'# Continuity without a current-action marker'}:x);
  const result=await recoverMissionFromGithub(P,reader(docsWithoutCurrentAction,false,[checkpoint,spoof]),{
    observedAt:'2026-11-22T03:00:00.000Z'
  });
  assert.equal(result.latestVerifiedCheckpoint?.id,'7073160993');
  assert.equal(result.checkpointHistory.length,1);
  assert.equal(result.latestVerifiedCheckpoint?.sourceVerification,'VERIFIED');
  assert.equal(result.latestVerifiedCheckpoint?.claimsVerification,'DECLARED');
  assert.equal(result.documentaryNextAction?.verification,'DECLARED');
  assert.match(result.documentaryNextAction?.text??'',/découvrir Project Binding/);
  assert.ok(!result.blockers.includes('VERIFIED_CHECKPOINT_MISSING'));
  const childResult=await recoverMissionFromGithub(C,reader(old,false,[checkpoint]),{
    observedAt:'2026-11-22T03:00:00.000Z'
  });
  assert.equal(childResult.latestVerifiedCheckpoint,null);
  assert.equal(childResult.checkpointHistory.length,0);
});

test('live state clears NOT_OBSERVED on readback, never promotes task or action permissions',async()=>{
  const result=await recoverMissionFromGithub(P,reader(),{
    observedAt:'2026-11-22T03:00:00.000Z'
  });
  assert.ok(result.missingAuthorities.includes('LIVE_STATE_NOT_OBSERVED'));
  const current={
    stateVersion:1458,observedAt:'2026-11-22T02:55:00.000Z',
    freshness:'CURRENT',alignment:'FULLY_ALIGNED',
    githubHead:SHA,s1Head:SHA,runtimeRevision:SHA,runtimeHealth:'healthy'
  };
  const merged=applyObservedMissionLiveState(result,current);
  assert.ok(!merged.missingAuthorities.includes('LIVE_STATE_NOT_OBSERVED'));
  assert.ok(!merged.blockers.includes('LIVE_STATE_NOT_OBSERVED'));
  assert.equal(merged.liveState?.stateVersion,1458);
  assert.equal(merged.documentaryNextAction?.verification,'DECLARED');
  assert.equal(merged.projectId,null);
  assert.deepEqual(merged.realTaskIds,[]);
  assert.equal(merged.automaticExecutionAuthorized,false);
  const stale=applyObservedMissionLiveState(result,{
    ...current,freshness:'STALE',githubHead:'a'.repeat(40)
  });
  assert.ok(stale.blockers.includes('LIVE_STATE_STALE'));
  assert.ok(stale.blockers.includes('GITHUB_LIVE_SHA_MISMATCH'));
  assert.equal(stale.automaticExecutionAuthorized,false);
});

test('native tasks naming the exact continuity are listed as declared references, never as a binding or a right',async()=>{
  const result=await recoverMissionFromGithub(P,reader(),{observedAt:'2026-11-22T03:00:00.000Z'});
  const task=(taskId:string,intentKey:string,more={})=>({taskId,intentKey,repository:'Patricked-code/MCP',
    status:'READY',updatedAt:'2026-11-22T01:00:00.000Z',ownerGovernedSessionId:null as string|null,...more});
  const key=P.toLowerCase();
  const seen=applyNativeTaskReferences(result,[
    task('TASK-20261122-001',key+':rec-03',{ownerGovernedSessionId:'41be8f93-f7ee-4a0f-95f8-4e5e8a7718a7'}),
    task('TASK-20261122-002',key),
    task('TASK-20261122-003',key+'-suite:rec'),
    task('TASK-20261122-004','autre:'+key),
    task('TASK-20261122-005',key+':rec',{repository:'Patricked-code/Autre'})
  ]);
  assert.equal(seen.nativeTaskReferences.status,'OBSERVED');
  assert.deepEqual(seen.nativeTaskReferences.tasks.map(x=>[x.taskId,x.ownerPresent]),
    [['TASK-20261122-001',true],['TASK-20261122-002',false]]);
  assert.ok(!JSON.stringify(seen).includes('41be8f93'),'an owner session ID must not leak');
  for(const x of [seen,applyNativeTaskReferences(result,[]),applyNativeTaskReferences(result,null)]){
    assert.deepEqual(x.realTaskIds,[]);
    assert.ok(x.missingAuthorities.includes('TASK_SCOPE_BINDINGS_NOT_ATTESTED'));
    assert.equal(x.automaticExecutionAuthorized,false);
  }
  assert.equal(applyNativeTaskReferences(result,[]).nativeTaskReferences.status,'NONE_FOUND');
  assert.equal(applyNativeTaskReferences(result,null).nativeTaskReferences.status,'QUEUE_NOT_OBSERVED');
});

test('project registry evidence explains the project reservation and never lifts it',()=>{
  const result={projectUid:'WT-PROJECT-MCP-001',projectId:null,missingAuthorities:['PROJECT_BINDING_NOT_ATTESTED']};
  const mapping=(repositoryId:string,mappingId:string)=>({mappingId,repositoryId,projectId:'p',projectUid:null,componentRole:null});
  const project=(projectUid:string)=>({projectId:'x',projectUid});
  const registry=(projects:{projectId:string;projectUid:string}[],more={})=>({available:true,
    sourceSchemaVersion:1 as 1|2|null,digest:'d'.repeat(64) as string|null,projects,
    mappings:[mapping('github:patricked-code/mcp','a'),mapping('github:Patricked-code/Autre','b')],...more});
  const read=(value:Parameters<typeof applyProjectRegistryEvidence>[1])=>{
    const x=applyProjectRegistryEvidence(result,value);
    assert.deepEqual(x.missingAuthorities,['PROJECT_BINDING_NOT_ATTESTED']);
    assert.equal(x.projectId,null);
    return x.projectBindingEvidence;
  };
  const missing=read(registry([project('CS-AFRICAFUNDS-001')]));
  assert.equal(missing.status,'PROJECT_RECORD_MISSING');
  assert.equal(missing.repositoryMappings,1);
  assert.equal(missing.registrySchemaVersion,1);
  assert.equal(read(registry([project('WT-PROJECT-MCP-001')])).status,'PROJECT_RECORD_FOUND_NOT_ATTESTED');
  assert.equal(read(registry([project('WT-PROJECT-MCP-001'),project('WT-PROJECT-MCP-001')])).status,'PROJECT_RECORD_AMBIGUOUS');
  assert.equal(read(registry([project('WT-PROJECT-MCP-001')],{available:false})).status,'REGISTRY_NOT_OBSERVED');
  assert.equal(read(null).status,'REGISTRY_NOT_OBSERVED');
});

test('scoped SUIVI current action takes precedence over an older checkpoint declaration',async()=>{
  const checkpoint={
    id:7073160993,created_at:'2026-11-22T02:50:11Z',user:{login:'Patricked-code'},
    body:'### Checkpoint D39 — WT-MCP-REGISTRY-RESOLUTION-20261121-01\n'
      +'**NEXT_ACTION_CURRENT** : historical action only'
  };
  const files=[...old,{path:ROOT+P+'__SUIVI.md',
    content:'# SUIVI\n## NEXT_ACTION_CURRENT — current scope\n'
      +'**Opération :** latest scoped action (no Task admission)\n'}];
  const result=await recoverMissionFromGithub(P,reader(files,false,[checkpoint]),{
    observedAt:'2026-11-22T03:00:00.000Z'
  });
  assert.equal(result.latestVerifiedCheckpoint?.id,'7073160993');
  assert.match(result.documentaryNextAction?.text??'',/latest scoped action/);
  assert.ok(!result.documentaryNextAction?.text.includes('historical action only'));
  assert.equal(result.documentaryNextAction?.verification,'DECLARED');
});

// CC-29: the selector is a documentary attachment to the existing root,
// not a child task, a new registry or a grant. Use the real reader contract.
const SELECTOR=P+'::CONTINUITE-CONNEXIONS';
const PROGRAM=7631556428, CURRENT=7632698969;
const OBSERVED='2026-12-12T01:00:00.000Z';
const OPEN_MARK='<!-- MCP_CONTINUITY_SELECTOR_V1 ';
function selectorMarker(selector=SELECTOR, initial=PROGRAM, current=CURRENT) {
  return OPEN_MARK+JSON.stringify({selector,programCommentId:initial,currentCommentId:current})+' -->';
}
function withSelector(marker=selectorMarker()) {
  return old.map(f=>f.path===ROOT+P+'__CONTINUITY.md'
    ? {...f,content:f.content+'\n'+marker+'\n'}:f);
}
const JOURNAL='https://api.github.com/repos/Patricked-code/MCP/issues/430';
function programComment(id:number, body:string, overrides:Record<string, unknown>={}) {
  return {id,issue_url:JOURNAL,user:{login:'Patricked-code',id:270385782},
    created_at:'2026-12-11T18:00:00Z',updated_at:'2026-12-11T19:00:00Z',body,...overrides};
}
const initialProgram=programComment(PROGRAM,'# CC-V1\n**Identifiant unique d’entrée :** '+SELECTOR);
const currentProgram=programComment(CURRENT,'# CC-V2\n**Identifiant d’entrée inchangé : '+SELECTOR+'.**\n'
  +'**NEXT_ACTION_CURRENT (CC-V2, prévaut sur V1) :** qualifier le candidat OAuth existant, sans ressusciter A3.2.');
const successor=programComment(7633000001,'### Checkpoint — '+SELECTOR+'\n'
  +'**PROGRAMME_CURRENT_ID** : '+CURRENT+'\n'
  +'**NEXT_ACTION_CURRENT** : reprendre le premier contrôle CC encore admissible.',{
    created_at:'2026-12-11T19:10:00Z',updated_at:'2026-12-11T19:10:00Z'
  });
function scopedReader(files=withSelector(),prog=[initialProgram,currentProgram],checkpoints:Record<string,unknown>[]=[]):GithubContinuityReader {
  const upstream=reader(files,false,checkpoints);
  return async endpoint=>{
    // Content reads must stay at the same canonical main SHA.
    if(endpoint.includes('/contents/'))assert.ok(endpoint.endsWith('?ref='+SHA));
    const comment=/^\/repos\/Patricked-code\/MCP\/issues\/comments\/(\d+)$/.exec(endpoint);
    if(comment){
      const match=prog.find(x=>x.id===Number(comment[1]));
      return match?{ok:true,status:200,json:match}:{ok:false,status:404,json:null};
    }
    return upstream(endpoint);
  };
}

test('registered CC selector reads both exact journal references and its own action, never root authority',async()=>{
  const result=await recoverMissionFromGithub(SELECTOR,scopedReader(),{observedAt:OBSERVED});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.continuityId,P);
  assert.equal(result.requestedSelector,SELECTOR);
  assert.equal(result.sourceCommitSha,SHA);
  assert.equal(result.documentarySelection?.selector,SELECTOR);
  assert.deepEqual(result.documentarySelection?.programReferences.map(x=>x.id),
    ['7631556428','7632698969']);
  assert.ok(result.documentarySelection?.programReferences.every(x=>x.sourceVerification==='VERIFIED'&&x.claimsVerification==='DECLARED'));
  assert.match(result.documentaryNextAction?.text??'',/qualifier le candidat OAuth existant/);
  assert.ok(result.documentaryNextAction?.source.endsWith('#issuecomment-7632698969'));
  assert.equal(result.documentaryNextAction?.verification,'DECLARED');
  assert.equal(result.automaticExecutionAuthorized,false);
  assert.equal(result.projectId,null);
  assert.deepEqual(result.realTaskIds,[]);
  assert.ok(result.blockers.includes('PROJECT_BINDING_NOT_ATTESTED'));
});
test('unknown documentary selector never falls back to root action or root tasks',async()=>{
  const result=await recoverMissionFromGithub(P+'::NON-INSCRIT',scopedReader(),{observedAt:OBSERVED});
  assert.equal(result.status,'NOT_FOUND');
  assert.equal(result.requestedSelector,P+'::NON-INSCRIT');
  assert.equal(result.documentaryNextAction,null);
  assert.equal(result.automaticExecutionAuthorized,false);
  assert.deepEqual(result.realTaskIds,[]);
  assert.equal(result.documentarySelection,undefined);
});
test('unregistered selector, including a valid-looking selector with no marker, keeps all scoped authority absent',async()=>{
  const result=await recoverMissionFromGithub(SELECTOR,scopedReader(old),{observedAt:OBSERVED});
  assert.equal(result.status,'NOT_FOUND');
  assert.equal(result.documentaryNextAction,null);
  assert.equal(result.documentationIndex.length,0);
});
test('ambiguous registrations are not resolved by first or last match',async()=>{
  const files=withSelector(selectorMarker()+'\n'+selectorMarker(SELECTOR,PROGRAM,CURRENT+1));
  await assert.rejects(()=>recoverMissionFromGithub(SELECTOR,scopedReader(files),{observedAt:OBSERVED}),/CONTINUITY_SELECTOR_CONFLICT/);
});
test('malformed selectors are rejected without any GitHub requests',async()=>{
  const deny:GithubContinuityReader=async()=>{throw Error('UNEXPECTED_NETWORK_REQUEST');};
  for(const bad of [P+'::../CHILD',P+'::OTHER::SCOPE',P+'::',P+'::'+'A'.repeat(65),P+'::A%2fB']){
    await assert.rejects(()=>recoverMissionFromGithub(bad,deny,{observedAt:OBSERVED}),/CONTINUITY_ID_INVALID/);
  }
});
test('unverified initial or current program cannot produce a scoped next action',async()=>{
  const examples=[
    [currentProgram],
    [initialProgram,{...currentProgram,issue_url:'https://api.github.com/repos/Patricked-code/MCP/issues/441'}],
    [initialProgram,{...currentProgram,user:{login:'unrelated',id:1}}],
    [initialProgram,{...currentProgram,updated_at:'2027-01-01T00:00:00Z'}],
    [initialProgram,{...currentProgram,body:'# Unrelated program '+P}],
    [initialProgram,{...currentProgram,body:currentProgram.body+'-EXTRA\n**NEXT_ACTION_CURRENT** : ambiguous action'}]
  ];
  for(const bad of examples){
    await assert.rejects(()=>recoverMissionFromGithub(SELECTOR,scopedReader(withSelector(),bad),{observedAt:OBSERVED}),
      /CONTINUITY_SELECTOR_(?:JOURNAL_UNVERIFIED|ACTION_INVALID)/);
  }
});
test('new exact-scope checkpoint advances only this program; parent and native child do not inherit it',async()=>{
  const foreign={...successor,id:7633000002,body:successor.body.replace(SELECTOR,P+'::OTHER-SCOPE')};
  const oldVersion={...successor,id:7633000003,body:successor.body.replace(String(CURRENT),String(PROGRAM))};
  const spoof={...successor,id:7633000004,user:{login:'unknown-user'}};
  const repoReader=scopedReader(withSelector(),[initialProgram,currentProgram],[successor,foreign,oldVersion,spoof]);
  const selected=await recoverMissionFromGithub(SELECTOR,repoReader,{observedAt:OBSERVED});
  assert.equal(selected.latestVerifiedCheckpoint?.id,'7633000001');
  assert.deepEqual(selected.checkpointHistory.map(x=>x.id),['7633000001']);
  assert.match(selected.documentaryNextAction?.text??'',/premier contrôle CC/);
  const root=await recoverMissionFromGithub(P,repoReader,{observedAt:OBSERVED});
  assert.equal(root.requestedSelector,undefined);
  assert.equal(root.documentarySelection,undefined);
  assert.equal(root.latestVerifiedCheckpoint,null);
  assert.match(root.documentaryNextAction?.text??'',/P2: inspect GitRegistry/);
  const childResult=await recoverMissionFromGithub(C,repoReader,{observedAt:OBSERVED});
  assert.match(childResult.documentaryNextAction?.text??'',/child independent action/);
  assert.equal(childResult.latestVerifiedCheckpoint,null);
  assert.equal(childResult.automaticExecutionAuthorized,false);
});

test('marker in a fenced Markdown example is not an authoritative selector declaration',async()=>{
  const examples=withSelector('```md\n'+selectorMarker()+'\n```');
  const result=await recoverMissionFromGithub(SELECTOR,scopedReader(examples),{observedAt:OBSERVED});
  assert.equal(result.status,'NOT_FOUND');
  assert.equal(result.documentaryNextAction,null);
});
test('a native child cannot use its parent journal through a composed selector',async()=>{
  const childSelector=C+'::CONTINUITE-CONNEXIONS';
  await assert.rejects(()=>recoverMissionFromGithub(childSelector,scopedReader(),{observedAt:OBSERVED}),
    /CONTINUITY_SELECTOR_PARENT_REQUIRED/);
});
test('unavailable scoped checkpoint source preserves verified program references but not a stale recommended action',async()=>{
  const upstream=scopedReader();
  const failed:GithubContinuityReader=async endpoint=>endpoint.includes('/issues/430/comments?')
    ? {ok:false,status:403,json:null}:upstream(endpoint);
  const result=await recoverMissionFromGithub(SELECTOR,failed,{observedAt:OBSERVED});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.documentarySelection?.programReferences.length,2);
  assert.equal(result.documentaryNextAction,null);
  assert.ok(result.blockers.includes('CHECKPOINT_SOURCE_INACCESSIBLE'));
  assert.equal(result.automaticExecutionAuthorized,false);
});
test('exact-scope successor with an ambiguous next action fails closed instead of falling back',async()=>{
  const bad={...successor,body:successor.body+'\n**NEXT_ACTION_CURRENT** : wrong second action'};
  const result=await recoverMissionFromGithub(SELECTOR,scopedReader(withSelector(),[initialProgram,currentProgram],[bad]),{observedAt:OBSERVED});
  assert.equal(result.documentaryNextAction,null);
  assert.ok(result.blockers.includes('CONTINUITY_SELECTOR_ACTION_INVALID'));
  assert.equal(result.automaticExecutionAuthorized,false);
});
test('example NEXT_ACTION inside a fenced block cannot supersede the live documentary action',async()=>{
  const sample={...currentProgram,body:currentProgram.body+'\n```md\n**NEXT_ACTION_CURRENT** : example only\n```\n'};
  const result=await recoverMissionFromGithub(SELECTOR,scopedReader(withSelector(),[initialProgram,sample]),{observedAt:OBSERVED});
  assert.match(result.documentaryNextAction?.text??'',/qualifier le candidat OAuth existant/);
  assert.ok(!result.documentaryNextAction?.text.includes('example only'));
});

test('current-action heading followed by a conventional Markdown blank line returns the action body',async()=>{
  const files=[...old,{path:ROOT+P+'__SUIVI.md',
    content:'# SUIVI\n## NEXT_ACTION_CURRENT — D39 successor\n\n**Opération :** vérifier la recette froide puis les jointures.\n\n## Archive\nNever select this.'}];
  const result=await recoverMissionFromGithub(P,reader(files),{observedAt:OBSERVED});
  assert.match(result.documentaryNextAction?.text??'',/vérifier la recette froide puis les jointures/);
  assert.ok(!result.documentaryNextAction?.text.includes('Never select this'));
});

test('actual registered MCP tool accepts the exact documentary selector via SDK and never grants execution',async()=>{
  const {McpServer}=await import('@modelcontextprotocol/sdk/server/mcp.js');
  const {Client}=await import('@modelcontextprotocol/sdk/client/index.js');
  const {InMemoryTransport}=await import('@modelcontextprotocol/sdk/inMemory.js');
  const {registerMissionContinuityReadTools}=await import('../src/tools/missionContinuity.js');
  const server=new McpServer({name:'continuity-reader-fixture',version:'1.0.0'});
  const client=new Client({name:'continuity-client-fixture',version:'1.0.0'});
  const pair=InMemoryTransport.createLinkedPair();
  registerMissionContinuityReadTools(server,scopedReader());
  try{
    await server.connect(pair[0]);
    await client.connect(pair[1]);
    const listed=await client.listTools();
    const contract=listed.tools.find(tool=>tool.name==='mcp_rejoin_continuity');
    assert.ok(contract,'existing native tool must be registered');
    assert.equal(contract.annotations?.readOnlyHint,true);
    const response=await client.callTool({name:'mcp_rejoin_continuity',
      arguments:{continuityId:SELECTOR,historyLimit:5}});
    assert.notEqual(response.isError,true);
    const blocks=response.content as Array<{type:string;text?:string}>;
    const answer=JSON.parse(blocks[0]!.text!);
    assert.equal(answer.continuityId,P);
    assert.equal(answer.requestedSelector,SELECTOR);
    assert.equal(answer.automaticExecutionAuthorized,false);
    assert.deepEqual(answer.realTaskIds,[]);
    assert.match(answer.documentaryNextAction.text,/qualifier le candidat OAuth existant/);
  }finally{
    await client.close();
    await server.close();
  }
});


test('OSINT exact root reads #529 only and preserves declared claims and no grants',async()=>{
  const id='WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01';
  const work=id+'-WORK-529-20261227-01';
  const docs=[{path:'docs/projects/WT-PROJECT-MCP-001/chantiers/'+id+'/'+id+'__TASKS.md',
    content:['| '+work+' | Comparer |','| '+work+' | doublon |','| '+id+'-WORK-529-20261227-99 | interdit |'].join('\n')}];
  const upstream=reader(docs);
  const checkpoint={id:7859286576,created_at:'2026-12-19T02:29:50Z',user:{login:'Patricked-code'},body:'### Checkpoint — '+id+'\nNEXT_ACTION_CURRENT — certify publisher'};
  const calls:string[]=[];
  const scoped:GithubContinuityReader=async endpoint=>{
    calls.push(endpoint);
    if(endpoint.startsWith('/repos/Patricked-code/MCP/issues/529/comments?'))return {ok:true,status:200,json:[checkpoint,{...checkpoint,id:7859286577,user:{login:'unknown-user'}}]};
    return upstream(endpoint);
  };
  const result=await recoverMissionFromGithub(id,scoped,{observedAt:'2026-12-19T03:00:00Z'});
  assert.deepEqual(result.workPackages.map(w=>w.id),[work]);
  assert.equal(result.workPackages[0]?.classification,'DOCUMENTARY_ONLY');
  assert.match(result.latestVerifiedCheckpoint?.documentaryNextAction??'',/certify publisher/);
  assert.equal(result.latestVerifiedCheckpoint?.id,'7859286576');
  assert.equal(result.checkpointHistory.length,1);
  assert.match(result.latestVerifiedCheckpoint?.source??'',/issues\/529#issuecomment-/);
  assert.equal(result.latestVerifiedCheckpoint?.claimsVerification,'DECLARED');
  assert.ok(!result.blockers.includes('VERIFIED_CHECKPOINT_MISSING'));
  assert.ok(!calls.some(x=>x.includes('/issues/430/comments?')));
  assert.equal(result.automaticExecutionAuthorized,false);
});

const REJOIN_ID='WT-MCP-REJOIN-CONTINUITY-20261219-01';
const REJOIN_DIR='docs/projects/WT-PROJECT-MCP-001/chantiers/'+REJOIN_ID+'/';
const rejoinFiles=[
  {path:REJOIN_DIR+REJOIN_ID+'__CONTINUITY.md',content:'# Continuity\n<!-- MCP_CONTINUITY_SELECTOR_V1 {"selector":"'+REJOIN_ID+'::COMMUNICATION","programCommentId":7874351288,"currentCommentId":7945183680} -->\n## NEXT_ACTION\nFusionner PR 559 et vérifier résolution Rejoin ID\n'},
  {path:REJOIN_DIR+REJOIN_ID+'__SUIVI.md',content:'# Suivi\n## 2026-12-19\nCP-000 to CP-004 documented\n'}
];
test('Rejoin Continuity ID resolves once indexed in inventory',async()=>{
  const result=await recoverMissionFromGithub(REJOIN_ID,reader(rejoinFiles),{observedAt:'2026-12-22T09:00:00Z'});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.continuityId,REJOIN_ID);
  assert.equal(result.projectUid,'WT-PROJECT-MCP-001');
  assert.equal(result.parentContinuityId,null);
  assert.equal(result.documentationIndex.length,2);
  assert.ok(result.documentationIndex.some(x=>x.type==='CONTINUITY'));
  assert.ok(result.documentationIndex.some(x=>x.type==='SUIVI'));
  assert.match(result.documentaryNextAction?.text??'',/Fusionner PR 559/);
  assert.equal(result.automaticExecutionAuthorized,false);
});
test('Rejoin selector ::COMMUNICATION resolves from CONTINUITY doc',async()=>{
  const selectorToken=REJOIN_ID+'::COMMUNICATION';
  const baseReader=reader(rejoinFiles);
  const selectorReader:GithubContinuityReader=async(endpoint)=>{
    if(endpoint==='/repos/Patricked-code/MCP/issues/comments/7874351288')
      return {ok:true,status:200,json:{id:7874351288,issue_url:'https://api.github.com/repos/Patricked-code/MCP/issues/430',
        user:{login:'Patricked-code',id:270385782},created_at:'2026-12-19T10:00:00Z',updated_at:'2026-12-19T10:00:00Z',
        body:'CP-000 '+selectorToken+' constitution documentaire\nNEXT_ACTION_CURRENT: initial setup'}};
    if(endpoint==='/repos/Patricked-code/MCP/issues/comments/7945183680')
      return {ok:true,status:200,json:{id:7945183680,issue_url:'https://api.github.com/repos/Patricked-code/MCP/issues/430',
        user:{login:'Patricked-code',id:270385782},created_at:'2026-12-22T09:21:00Z',updated_at:'2026-12-22T09:21:00Z',
        body:'REJOIN-CP-009 '+selectorToken+' ACK REJOIN-ENV-ROUNDTRIP-20261222-01\nNEXT_ACTION_CURRENT: merge PR 559 and verify resolution'}};
    return baseReader(endpoint);
  };
  const result=await recoverMissionFromGithub(selectorToken,selectorReader,{observedAt:'2026-12-22T10:00:00Z'});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.continuityId,REJOIN_ID);
  assert.ok(result.documentationIndex.length>=1);
});

test('alias resolution redirects short ID to canonical continuity ID', async () => {
  const REJOIN_ID = 'WT-MCP-REJOIN-CONTINUITY-20261219-01';
  const ALIAS = 'REJOIN-CONTINUITY-2';
  const rejoinRoot = 'docs/projects/WT-PROJECT-MCP-001/chantiers/' + REJOIN_ID + '/';
  const rejoinFiles = [
    {
      path: rejoinRoot + REJOIN_ID + '__CONTINUITY.md',
      content: '# Continuity\n<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"' + REJOIN_ID + '","aliases":["REJOIN-CONTINUITY-2","WT-REJOIN-2"]} -->\n## NEXT_ACTION\nAlias test action\n'
    },
    {
      path: rejoinRoot + REJOIN_ID + '__SUIVI.md',
      content: '# Suivi\n'
    }
  ];
  const aliasReader = reader(rejoinFiles);
  const result = await recoverMissionFromGithub(ALIAS, aliasReader, { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(result.status, 'PARTIAL');
  assert.equal(result.continuityId, REJOIN_ID);
  assert.ok(result.documentationIndex.length >= 1);
  assert.match(result.documentaryNextAction?.text ?? '', /Alias test action/);
});

test('unknown alias returns NOT_FOUND', async () => {
  const result = await recoverMissionFromGithub('UNKNOWN-ALIAS-99', reader(), { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(result.status, 'NOT_FOUND');
});

test('self-alias cycle guard prevents infinite recursion', async () => {
  const cycleRoot = 'docs/projects/WT-PROJECT-MCP-001/chantiers/WT-CYCLE-TEST-20261222-01/';
  const cycleFiles = [
    {
      path: cycleRoot + 'WT-CYCLE-TEST-20261222-01__CONTINUITY.md',
      content: '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"SELF-LOOP-ALIAS","aliases":["SELF-LOOP-ALIAS"]} -->\n# Continuity\n'
    }
  ];
  const r = await recoverMissionFromGithub('SELF-LOOP-ALIAS', reader(cycleFiles), { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(r.status, 'NOT_FOUND');
});

test('ambiguous alias with multiple targets returns NOT_FOUND with AMBIGUOUS reason', async () => {
  const root1 = 'docs/projects/WT-PROJECT-MCP-001/chantiers/WT-TARGET-A-20261222-01/';
  const root2 = 'docs/projects/WT-PROJECT-MCP-001/chantiers/WT-TARGET-B-20261222-01/';
  const ambiguousFiles = [
    {
      path: root1 + 'WT-TARGET-A-20261222-01__CONTINUITY.md',
      content: '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"WT-TARGET-A-20261222-01","aliases":["AMBIG-ALIAS"]} -->\n# Continuity\n'
    },
    {
      path: root2 + 'WT-TARGET-B-20261222-01__CONTINUITY.md',
      content: '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"WT-TARGET-B-20261222-01","aliases":["AMBIG-ALIAS"]} -->\n# Continuity\n'
    },
    {
      path: root1 + 'WT-TARGET-A-20261222-01__SUIVI.md',
      content: '# Suivi A\n'
    },
    {
      path: root2 + 'WT-TARGET-B-20261222-01__SUIVI.md',
      content: '# Suivi B\n'
    }
  ];
  const r = await recoverMissionFromGithub('AMBIG-ALIAS', reader(ambiguousFiles), { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(r.status, 'NOT_FOUND');
  assert.ok(r.missingAuthorities.some(a => a.includes('AMBIGUOUS')));
});

test('alias recursion depth limited to 1', async () => {
  // A→B: CHAIN-START aliases to PHANTOM-TARGET-A which doesn't exist as a path
  // PHANTOM-TARGET-A aliases to PHANTOM-TARGET-B — depth would be 2, triggering cycle guard
  const rootA = 'docs/projects/WT-PROJECT-MCP-001/chantiers/WT-CHAIN-HOST-A-20261222-01/';
  const rootB = 'docs/projects/WT-PROJECT-MCP-001/chantiers/WT-CHAIN-HOST-B-20261222-01/';
  const chainFiles = [
    {
      path: rootA + 'WT-CHAIN-HOST-A-20261222-01__CONTINUITY.md',
      content: '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"PHANTOM-TARGET-A-20261222","aliases":["CHAIN-START-TEST"]} -->\n# Continuity\n'
    },
    {
      path: rootB + 'WT-CHAIN-HOST-B-20261222-01__CONTINUITY.md',
      content: '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"PHANTOM-TARGET-B-20261222","aliases":["PHANTOM-TARGET-A-20261222"]} -->\n# Continuity\n'
    }
  ];
  await assert.rejects(
    () => recoverMissionFromGithub('CHAIN-START-TEST', reader(chainFiles), { observedAt: '2026-12-22T10:00:00Z' }),
    { message: 'CONTINUITY_ALIAS_CYCLE_DETECTED' }
  );
});

test('journal override from MCP_CONTINUITY_JOURNAL_V1 routes checkpoint reads to declared issue', async () => {
  const REJOIN_ID = 'WT-MCP-REJOIN-CONTINUITY-20261219-01';
  const rejoinRoot = 'docs/projects/WT-PROJECT-MCP-001/chantiers/' + REJOIN_ID + '/';
  const rejoinFiles = [
    {
      path: rejoinRoot + REJOIN_ID + '__CONTINUITY.md',
      content: '# Continuity\n<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":430} -->\n## NEXT_ACTION\nJournal test\n'
    },
    {
      path: rejoinRoot + REJOIN_ID + '__SUIVI.md',
      content: '# Suivi\n'
    }
  ];
  const journalComments = [{
    id: 9999001, user: { login: 'Patricked-code', id: 270385782 },
    created_at: '2026-12-22T08:00:00Z', updated_at: '2026-12-22T08:00:00Z',
    body: '# checkpoint ' + REJOIN_ID + '\nNEXT_ACTION_CURRENT: journal override verified'
  }];
  let journalIssueHit = false;
  const journalReader: GithubContinuityReader = async endpoint => {
    if (endpoint.startsWith('/repos/Patricked-code/MCP/issues/430/comments?')) {
      journalIssueHit = true;
      const page = Number(new URL('https://x.invalid' + endpoint).searchParams.get('page') || '1');
      return { ok: true, status: 200, json: page === 1 ? journalComments : [] };
    }
    return reader(rejoinFiles)(endpoint);
  };
  const result = await recoverMissionFromGithub(REJOIN_ID, journalReader, { observedAt: '2026-12-22T10:00:00Z' });
  assert.ok(journalIssueHit, 'should read checkpoints from issue 430');
  assert.equal(result.status, 'PARTIAL');
  assert.equal(result.checkpointHistory.length, 1);
  assert.match(result.checkpointHistory[0]!.documentaryNextAction ?? '', /journal override verified/);
});

test('cold restart Rejoin Continuity: full pipeline with selector, alias, journal and checkpoint', async () => {
  const REJOIN_ID = 'WT-MCP-REJOIN-CONTINUITY-20261219-01';
  const SELECTOR = REJOIN_ID + '::COMMUNICATION';
  const root = 'docs/projects/WT-PROJECT-MCP-001/chantiers/' + REJOIN_ID + '/';
  const files = [
    {
      path: root + REJOIN_ID + '__CONTINUITY.md',
      content: [
        '# Rejoin Continuity 2 — Canonical Resume',
        '<!-- MCP_CONTINUITY_SELECTOR_V1 {"selector":"' + SELECTOR + '","programCommentId":7874351288,"currentCommentId":9900001} -->',
        '<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"' + REJOIN_ID + '","aliases":["REJOIN-CONTINUITY-2","WT-REJOIN-2"]} -->',
        '<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":430} -->',
        '## NEXT_ACTION',
        'Cold restart: verify selector resolution and checkpoint extraction',
      ].join('\n')
    },
    {
      path: root + REJOIN_ID + '__SUIVI.md',
      content: '# Suivi Rejoin\n## État courant\n2T/11PE/19A au CP-010\n'
    }
  ];
  const programComment = {
    id: 7874351288, user: { login: 'Patricked-code', id: 270385782 },
    created_at: '2026-12-19T10:00:00Z', updated_at: '2026-12-19T10:00:00Z',
    body: '### Checkpoint — ' + SELECTOR + '\n**PROGRAMME_CURRENT_ID** : 7874351288\nNEXT_ACTION_CURRENT: Initial program setup\n',
    issue_url: 'https://api.github.com/repos/Patricked-code/MCP/issues/430'
  };
  const currentComment = {
    id: 9900001, user: { login: 'Patricked-code', id: 270385782 },
    created_at: '2026-12-22T09:00:00Z', updated_at: '2026-12-22T09:00:00Z',
    body: '### Checkpoint — ' + SELECTOR + '\n**PROGRAMME_CURRENT_ID** : 9900001\nNEXT_ACTION_CURRENT: Resume from CP-010\n',
    issue_url: 'https://api.github.com/repos/Patricked-code/MCP/issues/430'
  };
  const rootCheckpoint = {
    id: 9900002, user: { login: 'Patricked-code', id: 270385782 },
    created_at: '2026-12-22T08:30:00Z', updated_at: '2026-12-22T08:30:00Z',
    body: '# checkpoint ' + REJOIN_ID + '\nNEXT_ACTION_CURRENT: Merge PR 559 and verify resolution'
  };
  const commentById: Record<number, unknown> = { 7874351288: programComment, 9900001: currentComment };
  const coldReader: GithubContinuityReader = async endpoint => {
    const singleMatch = endpoint.match(/\/repos\/Patricked-code\/MCP\/issues\/comments\/(\d+)$/);
    if (singleMatch) {
      const c = commentById[Number(singleMatch[1])];
      return c ? { ok: true, status: 200, json: c } : { ok: false, status: 404, json: null };
    }
    if (endpoint.startsWith('/repos/Patricked-code/MCP/issues/430/comments?')) {
      const page = Number(new URL('https://x.invalid' + endpoint).searchParams.get('page') || '1');
      return { ok: true, status: 200, json: page === 1 ? [rootCheckpoint, currentComment] : [] };
    }
    return reader(files)(endpoint);
  };

  // 1. Direct resolution by canonical ID
  const direct = await recoverMissionFromGithub(REJOIN_ID, coldReader, { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(direct.status, 'PARTIAL');
  assert.equal(direct.continuityId, REJOIN_ID);
  assert.ok(direct.documentationIndex.length >= 2, 'should index CONTINUITY + SUIVI');
  assert.ok(direct.checkpointHistory.length >= 1, 'should extract root checkpoint');
  assert.match(direct.documentaryNextAction?.text ?? '', /Cold restart.*selector/);

  // 2. Alias resolution redirects to canonical
  const aliased = await recoverMissionFromGithub('REJOIN-CONTINUITY-2', coldReader, { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(aliased.status, 'PARTIAL');
  assert.equal(aliased.continuityId, REJOIN_ID);

  // 3. Selector resolution
  const selected = await recoverMissionFromGithub(SELECTOR, coldReader, { observedAt: '2026-12-22T10:00:00Z' });
  assert.equal(selected.status, 'PARTIAL');
  assert.equal(selected.continuityId, REJOIN_ID);
  assert.match(selected.documentaryNextAction?.text ?? '', /Resume from CP-010/);
});

test('#606 a declared issue keeps its own checkpoint URL without inheriting PR #430', async () => {
  const id = 'WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01';
  const base = reader([{path:'docs/projects/WT-PROJECT-MCP-001/chantiers/'+id+'/'+id+'__CONTINUITY.md',
    content:'# Mission\n<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":606} -->\n'}]);
  const read: GithubContinuityReader = async endpoint => {
    assert.ok(!endpoint.includes('/issues/430/'));
    if (!endpoint.startsWith('/repos/Patricked-code/MCP/issues/606/comments?')) return base(endpoint);
    return {ok:true,status:200,json:[{id:123,user:{login:'Patricked-code'},created_at:'2026-12-26T19:00:00Z',
      body:'# Checkpoint — '+id+'\nNEXT_ACTION_CURRENT: vérifier la revue'}]};
  };
  const result = await recoverMissionFromGithub(id, read, {observedAt:'2026-12-27T00:00:00Z'});
  assert.equal(result.latestVerifiedCheckpoint?.source, 'https://github.com/Patricked-code/MCP/issues/606#issuecomment-123');
  assert.equal(result.latestVerifiedCheckpoint?.claimsVerification, 'DECLARED');
  assert.equal(result.automaticExecutionAuthorized, false);
});

test('OSINT full dossier, pinned GitHub read, web guard, headers and outage',async()=>{
  const {readFileSync,readdirSync}=await import('node:fs');
  const {once}=await import('node:events');
  const {default:express}=await import('express');
  const {readOsintTasks}=await import('../src/tools/missionContinuity.js');
  const {createCockpitRouter}=await import('../src/web/cockpitRoutes.js');
  const id='WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01';
  const base='docs/projects/WT-PROJECT-MCP-001/chantiers/'+id+'/';
  const docs=readdirSync(base).filter(n=>n.endsWith('.md')).map(name=>({
    path:base+name,content:readFileSync(base+name,'utf8')
  }));
  const upstream=reader(docs);
  const scope:GithubContinuityReader=async endpoint=>endpoint.includes('/issues/529/comments?')
    ?{ok:true,status:200,json:[]}:upstream(endpoint);
  const result=await recoverMissionFromGithub(id,scope);
  assert.deepEqual(result.documentationIndex.map(d=>d.path.slice((base+id+'__').length,-3)).sort(),['AGENTS','CONTINUITY','DECISIONS',
    'DOCUMENT_AUTHORITIES','EVIDENCE_INDEX','IMPLEMENTATION_PLAN','INTENTIONS','MEMORY','MISSION','ROADMAP',
    'SOURCE_OF_TRUTH','START_HERE','SUIVI','TASKS','TODO'],'dossier: 14 required types plus the entry point');
  assert.equal(result.workPackages.length,18);
  assert.match(result.documentaryNextAction?.text??'',/NEXT_ACTION_CURRENT:/);
  assert.equal(result.automaticExecutionAuthorized,false);
  await assert.rejects(readOsintTasks(reader(docs,true)),/AUTHORITY_UNVERIFIED/);
  let reads=0, allow=false, outage=false;
  const app=express();
  app.use(createCockpitRouter({
    getInventory:async()=>null,
    requireWebLogin:(_req,res,next)=>{if(allow)next();else res.sendStatus(401);},
    getOsintTasks:async()=>{
      reads++;
      if(outage)throw Error('internal detail');
      return readOsintTasks(async endpoint=>{
        if(endpoint.includes('/contents/'))assert.ok(
          ['TASKS','INTENTIONS'].some(t=>endpoint.endsWith('/'+id+'__'+t+'.md?ref='+SHA)),'unexpected document or revision');
        return upstream(endpoint);
      });
    }
  }));
  const server=app.listen(0,'127.0.0.1');
  try {
    await once(server,'listening');
    const address=server.address();
    assert.ok(address&&typeof address!=='string');
    const url='http://127.0.0.1:'+address.port+'/cockpit/osint';
    assert.equal((await fetch(url)).status,401);
    assert.equal(reads,0);
    allow=true;
    const ok=await fetch(url+'?q=CCKM&state=partial');
    assert.equal(ok.status,200);
    assert.match(ok.headers.get('cache-control')??'',/no-store/);
    assert.match(ok.headers.get('content-security-policy')??'',/default-src 'none'/);
    const page=await ok.text();
    assert.match(page,/1 \/ 18 travaux/);
    assert.match(page,/<details[^>]*id="pccpp"/);
    assert.equal((await fetch(url,{method:'POST'})).status,404);
    assert.equal(reads,1);
    outage=true;
    const bad=await fetch(url);
    assert.equal(bad.status,503);
    assert.doesNotMatch(await bad.text(),/internal detail/);
  } finally {
    server.close();
    server.closeAllConnections();
  }
});

test('PCCPP and UNIMAP resolve to #529 with their own kind and authority, never as a chantier',async()=>{
  const {readFileSync,readdirSync}=await import('node:fs');
  const id='WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01';
  const base='docs/projects/WT-PROJECT-MCP-001/chantiers/'+id+'/';
  const docs=readdirSync(base).filter(n=>n.endsWith('.md')).map(name=>({
    path:base+name,content:readFileSync(base+name,'utf8')
  }));
  const upstream=reader(docs);
  const scope:GithubContinuityReader=async endpoint=>endpoint.includes('/issues/529/comments?')
    ?{ok:true,status:200,json:[]}:upstream(endpoint);
  for(const [alias,kind,authority] of [
    ['WT-PRINCIPLE-PCCPP-001','PRINCIPLE','issues/529#issuecomment-8228531789'],
    ['WT-OSINT-UNIMAP-20261228-01','COMPONENT','issues/633']
  ] as const){
    const r=await recoverMissionFromGithub(alias,scope);
    assert.equal(r.continuityId,id);
    assert.equal(r.requestedAlias?.id,alias);
    assert.equal(r.requestedAlias?.kind,kind);
    assert.equal(r.requestedAlias?.authority,'https://github.com/Patricked-code/MCP/'+authority);
    assert.equal(r.requestedAlias?.verification,'DECLARED');
    assert.match(r.requestedAlias?.source??'',/__CONTINUITY\.md#L\d+$/);
    assert.equal(r.automaticExecutionAuthorized,false);
    assert.deepEqual(r.realTaskIds,[]);
  }
  assert.equal((await recoverMissionFromGithub(id,scope)).requestedAlias,undefined);
});

test('alias qualification is optional and an unsafe authority is dropped, not returned',async()=>{
  const make=(extra:string)=>reader([{path:'docs/projects/WT-PROJECT-MCP-001/chantiers/WT-TARGET-A-20261222-01/WT-TARGET-A-20261222-01__CONTINUITY.md',
    content:'# C\n<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"WT-TARGET-A-20261222-01","aliases":["PLAIN-ALIAS"]'+extra+'} -->\n'}]);
  const plain=await recoverMissionFromGithub('PLAIN-ALIAS',make(''));
  assert.equal(plain.requestedAlias?.id,'PLAIN-ALIAS');
  assert.equal(plain.requestedAlias?.kind,null);
  const bad=await recoverMissionFromGithub('PLAIN-ALIAS',
    make(',"qualifications":[{"id":"PLAIN-ALIAS","kind":"PRINCIPLE","authority":"https://evil.example/x"}]'));
  assert.equal(bad.requestedAlias?.kind,null);
  assert.equal(bad.requestedAlias?.authority,null);
});

test('AILM resolves by its own identity from the committed dossier, under its PLESK parent',async()=>{
  // The committed files, not fixtures: this fails if the dossier or its index entry disappears.
  const {readFileSync}=await import('node:fs');
  const parentId='PLESK-FREEBOX-BACKUP-20261120-01',ailm='WT-MCP-AILM-20261127-01';
  const root='docs/projects/WT-PROJECT-MCP-001/chantiers/'+parentId+'/';
  const inventory=JSON.parse(readFileSync('docs/governance/markdown-inventory.json','utf8')) as {entries:{path:string}[]};
  const files=inventory.entries.filter(x=>x.path.startsWith(root)).map(x=>({path:x.path,content:readFileSync(x.path,'utf8')}));
  const observedAt='2026-12-31T00:00:00.000Z';
  const result=await recoverMissionFromGithub(ailm,reader(files),{observedAt});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.parentContinuityId,parentId);
  assert.ok(!result.missingAuthorities.some(x=>x.startsWith('DOCUMENT_MISSING:')),result.missingAuthorities.join());
  assert.ok(result.documentationIndex.every(x=>x.path.startsWith(root+'subchantiers/'+ailm+'/')));
  assert.equal(result.inheritedDocumentationIndex.length,3);
  assert.ok(result.historicalDecisions.length>0);
  assert.match(result.documentaryNextAction?.text??'',/AILM/);
  assert.equal(result.automaticExecutionAuthorized,false);
  const parent=await recoverMissionFromGithub(parentId,reader(files),{observedAt});
  assert.equal(parent.parentContinuityId,null);
  assert.equal(parent.documentationIndex.length,14);
  assert.ok(parent.documentationIndex.every(x=>!x.path.includes('/subchantiers/')));
});

test('the reader keeps the work rows when only the PCCPP source fails',async()=>{
  const {readOsintTasks}=await import('../src/tools/missionContinuity.js');
  const sha='a'.repeat(40),source='| tasks |\n';
  const read=async(endpoint:string)=>{
    if(endpoint.endsWith('/git/ref/heads/main'))return {ok:true,status:200,json:{object:{sha}}};
    if(!endpoint.includes('/contents/'))return {ok:true,status:200,json:{private:false,id:1285534440,full_name:'Patricked-code/MCP'}};
    if(endpoint.includes('__INTENTIONS'))return {ok:false,status:404,json:null};
    const path=decodeURIComponent(endpoint.split('/contents/')[1]!.split('?')[0]!);
    return {ok:true,status:200,json:{type:'file',path,sha,size:Buffer.byteLength(source),encoding:'base64',content:Buffer.from(source).toString('base64')}};
  };
  const doc=await readOsintTasks(read as Parameters<typeof readOsintTasks>[0]);
  assert.equal(doc.text,source);
  assert.equal(doc.intentions,null);
});

// D03 (#235): a project root dossier may anchor a documentary selector whose
// journal is another issue. The issue is read from the document on main, never
// from the caller, and #430 stays the journal when the document declares none.
const PROJECT_ROOT='WT-PROJECT-MCP-001';
const P5=PROJECT_ROOT+'::PROJECT5-FEDERATION';
const P5_ENTRY=8230574586, P5_CURRENT=8244286979;
const P5_OBSERVED='2026-12-31T07:00:00.000Z';
const JOURNAL_235='<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":235} -->';
function projectRootFiles(journal=JOURNAL_235,path='docs/projects/'+PROJECT_ROOT+'/'+PROJECT_ROOT+'__CONTINUITY.md'){
  return [...old,{path,content:'# Racine\n'+selectorMarker(P5,P5_ENTRY,P5_CURRENT)+'\n'+journal+'\n'}];
}
function p5Comment(id:number,body:string,overrides:Record<string,unknown>={}){
  return {id,issue_url:'https://api.github.com/repos/Patricked-code/MCP/issues/235',
    user:{login:'Patricked-code',id:270385782},created_at:'2026-12-30T18:26:36Z',updated_at:'2026-12-30T18:26:36Z',body,...overrides};
}
const p5Entry=p5Comment(P5_ENTRY,'## Point d\'entrée documentaire — '+P5+' — V001');
const p5Current=p5Comment(P5_CURRENT,'## D03\nPérimètre exact : '+P5+'. Suite additive.\nNEXT_ACTION_CURRENT : réattester puis matérialiser le RED.',
  {created_at:'2026-12-31T04:34:11Z',updated_at:'2026-12-31T04:34:11Z'});
function p5Reader(files=projectRootFiles(),program=[p5Entry,p5Current],checkpoints:Record<string,unknown>[]=[],calls:string[]=[]):GithubContinuityReader{
  const upstream=scopedReader(files,program);
  return async endpoint=>{
    calls.push(endpoint);
    if(endpoint.startsWith('/repos/Patricked-code/MCP/issues/235/comments?')){
      return {ok:true,status:200,json:endpoint.endsWith('&page=1')?checkpoints:[]};
    }
    return upstream(endpoint);
  };
}
test('D03: project root selector resolves its entry, current state and action from the declared journal only',async()=>{
  const calls:string[]=[];
  const result=await recoverMissionFromGithub(P5,p5Reader(undefined,undefined,[],calls),{observedAt:P5_OBSERVED});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.continuityId,PROJECT_ROOT);
  assert.equal(result.requestedSelector,P5);
  assert.equal(result.projectUid,PROJECT_ROOT);
  assert.equal(result.parentContinuityId,null);
  assert.deepEqual(result.documentarySelection?.programReferences.map(x=>x.source),[P5_ENTRY,P5_CURRENT]
    .map(id=>'https://github.com/Patricked-code/MCP/issues/235#issuecomment-'+id));
  assert.match(result.documentaryNextAction?.text??'',/matérialiser le RED/);
  // Documentary comments are never promoted to a native checkpoint.
  assert.equal(result.latestVerifiedCheckpoint,null);
  assert.ok(result.blockers.includes('VERIFIED_CHECKPOINT_MISSING'),'missing checkpoint must stay explicit');
  assert.ok(result.blockers.includes('PROJECT_BINDING_NOT_ATTESTED'),'binding must stay unattested');
  assert.equal(result.automaticExecutionAuthorized,false);
  assert.equal(calls.some(x=>x.includes('/issues/430/')),false);
});
test('D03: a later exact-scope checkpoint is read from the declared journal',async()=>{
  const next=p5Comment(8250000001,'### Checkpoint — '+P5+'\n**PROGRAMME_CURRENT_ID** : '+P5_CURRENT
    +'\n**NEXT_ACTION_CURRENT** : poursuivre D03.',{created_at:'2026-12-31T06:00:00Z',updated_at:'2026-12-31T06:00:00Z'});
  const foreign={...next,id:8250000002,issue_url:JOURNAL};
  const result=await recoverMissionFromGithub(P5,p5Reader(undefined,undefined,[next,foreign]),{observedAt:P5_OBSERVED});
  assert.deepEqual(result.checkpointHistory.map(x=>x.source),
    ['https://github.com/Patricked-code/MCP/issues/235#issuecomment-8250000001']);
  assert.match(result.documentaryNextAction?.text??'',/poursuivre D03/);
});
test('D03: a journal that is absent, invalid, duplicated or not the declared one is refused',async()=>{
  const sample='```md\n'+JOURNAL_235+'\n```';
  for(const journal of ['',sample,'<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":441} -->']){
    await assert.rejects(()=>recoverMissionFromGithub(P5,p5Reader(projectRootFiles(journal)),{observedAt:P5_OBSERVED}),
      /CONTINUITY_SELECTOR_JOURNAL_UNVERIFIED/);
  }
  for(const journal of [JOURNAL_235+'\n'+JOURNAL_235,'<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":"235"} -->',
    '<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":0} -->','<!-- MCP_CONTINUITY_JOURNAL_V1 {broken} -->']){
    await assert.rejects(()=>recoverMissionFromGithub(P5,p5Reader(projectRootFiles(journal)),{observedAt:P5_OBSERVED}),
      /CONTINUITY_JOURNAL_DECLARATION_INVALID/);
  }
  for(const bad of [{user:{login:'Patricked-code',id:1}},{user:{login:'other',id:270385782}},
    {issue_url:JOURNAL},{body:'## D03\n'+P5+'-AUTRE\nNEXT_ACTION_CURRENT : non.'}]){
    await assert.rejects(()=>recoverMissionFromGithub(P5,p5Reader(undefined,[p5Entry,{...p5Current,...bad}]),{observedAt:P5_OBSERVED}),
      /CONTINUITY_SELECTOR_JOURNAL_UNVERIFIED/);
  }
});
test('D03: the project root path is exact and an undeclared selector stays NOT_FOUND',async()=>{
  for(const path of ['docs/projects/OTHER/'+PROJECT_ROOT+'__CONTINUITY.md','docs/'+PROJECT_ROOT+'__CONTINUITY.md',
    'docs/projects/'+PROJECT_ROOT+'/notes/'+PROJECT_ROOT+'__CONTINUITY.md']){
    const result=await recoverMissionFromGithub(P5,p5Reader(projectRootFiles(JOURNAL_235,path)),{observedAt:P5_OBSERVED});
    assert.equal(result.status,'NOT_FOUND',path);
  }
  const other=await recoverMissionFromGithub(PROJECT_ROOT+'::AUTRE',p5Reader(),{observedAt:P5_OBSERVED});
  assert.equal(other.status,'NOT_FOUND');
  assert.deepEqual(other.missingAuthorities,['CONTINUITY_SELECTOR_NOT_INDEXED']);
});
test('D03: the bare project ID never adopts the checkpoints of the work sharing its journal',async()=>{
  const foreign=p5Comment(8250000003,'## Checkpoint — autre chantier de '+PROJECT_ROOT+'\nNEXT_ACTION_CURRENT: action étrangère');
  const result=await recoverMissionFromGithub(PROJECT_ROOT,p5Reader(undefined,undefined,[foreign]),{observedAt:P5_OBSERVED});
  assert.equal(result.status,'PARTIAL');
  assert.deepEqual(result.checkpointHistory,[]);
  assert.equal(result.latestVerifiedCheckpoint,null);
  assert.equal(result.documentaryNextAction,null);
  assert.ok(result.blockers.includes('VERIFIED_CHECKPOINT_MISSING'),'missing checkpoint must stay explicit');
});
test('D03: a dossier whose own continuity equals its project UID keeps its #430 checkpoints',async()=>{
  const id='WT-LEGACY-SAME-ID-01';
  const legacy={path:'docs/projects/'+id+'/chantiers/'+id+'/'+id+'__CONTINUITY.md',content:'# Historique\n'};
  const checkpoint={id:8250000010,user:{login:'Patricked-code',id:270385782},created_at:'2026-12-11T18:00:00Z',
    updated_at:'2026-12-11T18:00:00Z',body:'## Checkpoint — '+id+'\nNEXT_ACTION_CURRENT: reprendre'};
  const root={path:'docs/projects/'+id+'/'+id+'__MISSION.md',content:'# Racine\n'};
  for(const files of [[...old,legacy],[...old,root,legacy]]){
    const result=await recoverMissionFromGithub(id,reader(files,false,[checkpoint]),{observedAt:P5_OBSERVED});
    assert.deepEqual(result.checkpointHistory.map(x=>x.id),['8250000010'],files.length+' files');
  }
  const rootOnly=await recoverMissionFromGithub(id,reader([...old,root],false,[checkpoint]),{observedAt:P5_OBSERVED});
  assert.deepEqual(rootOnly.checkpointHistory,[]);
});
test('D03: an edited, re-scoped or foreign comment cannot redirect the declared journal',async()=>{
  const next=p5Comment(8250000001,'### Checkpoint — '+P5+'\n**PROGRAMME_CURRENT_ID** : '+P5_CURRENT
    +'\n**NEXT_ACTION_CURRENT** : poursuivre D03.',{created_at:'2026-12-31T06:00:00Z',updated_at:'2026-12-31T06:00:00Z'});
  const read=(program:Record<string,unknown>[],checkpoints:Record<string,unknown>[])=>
    recoverMissionFromGithub(P5,p5Reader(undefined,program,checkpoints),{observedAt:P5_OBSERVED});
  const body=String(next.body);
  for(const [label,edited] of Object.entries({
    'edited after the observation':{...next,updated_at:'2026-12-31T08:00:00Z'},
    'edited to another scope':{...next,body:body.replace(P5,P5+'-AUTRE')},
    'edited to another programme':{...next,body:body.replace(String(P5_CURRENT),'1')},
    'programme stated twice':{...next,body:body+'\n**PROGRAMME_CURRENT_ID** : '+P5_CURRENT},
    'another author':{...next,user:{login:'other',id:1}}
  })){
    const result=await read([p5Entry,p5Current],[edited]);
    assert.deepEqual(result.checkpointHistory,[],label);
    assert.match(result.documentaryNextAction?.text??'',/matérialiser le RED/,label);
  }
  // A programme rewritten after a checkpoint supersedes it instead of mixing both.
  const rewritten=await read([p5Entry,{...p5Current,updated_at:'2026-12-31T06:30:00Z'}],[next]);
  assert.deepEqual(rewritten.checkpointHistory,[]);
  const marker=(selector:string)=>({path:'docs/projects/'+PROJECT_ROOT+'/'+PROJECT_ROOT+'__CONTINUITY.md',
    content:selectorMarker(selector,P5_ENTRY,P5_CURRENT)+'\n'+JOURNAL_235+'\n'});
  await assert.rejects(()=>recoverMissionFromGithub(P5,p5Reader([...old,marker('WT-AUTRE-PROJET-01::PROJECT5-FEDERATION')]),
    {observedAt:P5_OBSERVED}),/CONTINUITY_SELECTOR_DECLARATION_INVALID/);
  const twice=marker(P5);twice.content+=selectorMarker(P5,P5_ENTRY,P5_CURRENT+1)+'\n';
  await assert.rejects(()=>recoverMissionFromGithub(P5,p5Reader([...old,twice]),{observedAt:P5_OBSERVED}),
    /CONTINUITY_SELECTOR_CONFLICT/);
});
