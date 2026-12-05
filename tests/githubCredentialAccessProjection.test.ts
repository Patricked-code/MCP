import assert from 'node:assert/strict';
import test from 'node:test';
import { projectGithubCredentialAccess, projectGithubCredentialResources, type CredentialRepositoryTarget, type CredentialRepositoryEvidence } from '../src/github/credentialAccessProjection.js';
import type { DurableGithubRepositoryObservation } from '../src/github/repositoryResolution.js';
import type { DurableGithubIdentityObservation } from '../src/github/identityResolution.js';

// Match the existing githubConnectionObservation test bootstrap. The collector
// uses injected dependencies; no real server, key or provider token is needed.
process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { collectDurableGithubCredentialAccessProjection, collectDurableGithubCredentialResourceInventory } = await import('../src/tools/durableAccounts.js');

const NOW = '2026-12-05T22:00:00.000Z';
const primary = {owner:'alice',type:'user',tokenFile:'/app/secrets/fixture_primary',
  credentialRef:'WT-CRED-FIXTURE-PRIMARY'};
const org = {...primary,owner:'example-org',type:'organization'};
const secondary = {owner:'bob',type:'user',tokenFile:'/app/secrets/fixture_secondary',
  credentialRef:'WT-CRED-FIXTURE-SECONDARY'};
const dedicated = {...primary,e2JournalTokenFile:'/app/secrets/fixture_e2',
  e2JournalCredentialRef:'WT-CRED-FIXTURE-E2'};
function observation(owner='alice',type:'user'|'organization'='user',login='alice',id=10): DurableGithubIdentityObservation {
  return {owner,type,configuredStatus:'active',authenticationContextId:'batch-context-'+id,
    accountVerified:true,principal:{status:'VERIFIED',observedAt:NOW,freshness:'CURRENT',
      login,githubUserId:id,accountType:'user',reasonCode:null}};
}
const project = (a:Parameters<typeof projectGithubCredentialAccess>[0],
  o:DurableGithubIdentityObservation[]=[])=>projectGithubCredentialAccess(a,o,NOW);

test('one shared slot, two account contexts, separate principal and no grants',()=>{
  const r=project([primary,org,secondary],[observation(),observation('example-org','organization'),observation('bob','user','bob',11)]);
  assert.equal(r.status,'OBSERVED'); assert.equal(r.credentials.length,2);
  assert.equal(r.bindings.length,3); assert.ok(r.bindings.every(x=>x.status==='VERIFIED'&&x.effectivePermissions==='UNVERIFIED'));
  assert.equal(r.bindings.find(x=>x.owner==='example-org')?.principal?.login,'alice');
  assert.equal(r.grantsPermission,false); assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/fixture_primary|fixture_secondary|batch-context/);
});
test('dedicated E2 slot is not verified by primary evidence',()=>{
  const r=project([dedicated,org],[observation(),observation('example-org','organization')]);
  assert.equal(r.status,'PARTIAL'); assert.equal(r.credentials.length,2);
  const x=r.bindings.find(x=>x.purpose==='e2_journal');
  assert.equal(x?.status,'DECLARED_ONLY'); assert.equal(x?.principal,null);
  assert.doesNotMatch(JSON.stringify(r),/fixture_e2|\/app\/secrets/);
});
test('legacy account without metadata is partial, not implicitly granted',()=>{
  const r=project([{owner:'alice',type:'user',tokenFile:primary.tokenFile}],[observation()]);
  assert.equal(r.status,'PARTIAL'); assert.equal(r.credentials.length,0);
});
test('duplicate account aliases are conflicts',()=>{
  assert.equal(project([primary,{...primary,owner:'Alice'}]).status,'CONFLICT');
});
test('one reference cannot identify two files',()=>{
  assert.equal(project([primary,{...secondary,credentialRef:primary.credentialRef}]).status,'CONFLICT');
});
test('one file cannot alias two distinct references',()=>{
  assert.equal(project([primary,{...secondary,tokenFile:primary.tokenFile}]).status,'CONFLICT');
});
test('dedicated file cannot share the primary reference or path',()=>{
  assert.equal(project([{...dedicated,e2JournalCredentialRef:primary.credentialRef}]).status,'CONFLICT');
  assert.equal(project([{...dedicated,e2JournalTokenFile:primary.tokenFile}]).status,'CONFLICT');
});
test('unsafe references and paths fail without exposing supplied values',()=>{
  for(const a of [{...primary,credentialRef:'bad-reference'},{...primary,tokenFile:'/app/secrets/../outside'}]){
    const r=project([a]); assert.equal(r.status,'CONFLICT'); assert.equal(r.credentials.length,0);
    assert.doesNotMatch(JSON.stringify(r),/bad-reference|outside/);
  }
});
test('stale, invalid, future or missing-ID evidence does not verify a slot',()=>{
  const o=observation();
  for(const p of [{...o.principal,observedAt:'2026-12-05T21:50:00.000Z'},
    {...o.principal,observedAt:'2026-12-05T22:01:00.000Z'},
    {...o.principal,freshness:'STALE' as const},{...o.principal,githubUserId:undefined},
    {...o.principal,status:'INVALID' as const}]){
    const r=project([primary],[{...o,principal:p}]);
    assert.equal(r.bindings[0]?.status,'UNVERIFIED'); assert.equal(r.bindings[0]?.principal,null);
  }
});
test('user mismatch and unverified organization remain unverified',()=>{
  const r=project([primary,org],[observation('alice','user','bob',11),
    {...observation('example-org','organization'),accountVerified:false}]);
  assert.ok(r.bindings.every(x=>x.status==='UNVERIFIED'));
});
test('duplicate and unbound evidence fail closed',()=>{
  assert.equal(project([primary],[observation(),observation()]).status,'CONFLICT');
  assert.equal(project([primary],[observation('bob','user','bob',11)]).status,'CONFLICT');
});
test('inconsistent authenticated IDs for one shared reference fail closed',()=>{
  assert.equal(project([primary,org],[observation(),observation('example-org','organization','other',12)]).status,'CONFLICT');
});
test('unknown or over-limit input is never fully observed',()=>{
  assert.equal(project([],[]).status,'PARTIAL');
  assert.equal(project(Array.from({length:101},()=>primary)).status,'CONFLICT');
  assert.equal(projectGithubCredentialAccess([primary],[],'bad-date').status,'CONFLICT');
});

test('ephemeral context must not identify two credential slots',()=>{
  const bob = {...observation('bob','user','bob',11),authenticationContextId:'batch-context-10'};
  assert.equal(project([primary,secondary],[observation(),bob]).status,'CONFLICT');
});
test('one slot cannot be attested by unrelated observation contexts',()=>{
  const o = {...observation('example-org','organization'),authenticationContextId:'different-context'};
  assert.equal(project([primary,org],[observation(),o]).status,'CONFLICT');
});

test('integrated collector reuses one read per shared account slot and never reads E2',async()=>{
  const reads:string[]=[];
  const r=await collectDurableGithubCredentialAccessProjection([dedicated,org,secondary],{
    now:()=>new Date(NOW),
    readToken:async path=>{reads.push(path);return path===primary.tokenFile?'fixture-a':'fixture-b';},
    observePrincipal:async value=>value==='fixture-a'?observation().principal:observation('bob','user','bob',11).principal,
    verifyAccountContext:async()=>true
  });
  assert.deepEqual(reads.sort(),[primary.tokenFile,secondary.tokenFile].sort());
  assert.equal(r.bindings.filter(x=>x.status==='VERIFIED').length,3);
  assert.equal(r.bindings.find(x=>x.purpose==='e2_journal')?.status,'DECLARED_ONLY');
  assert.equal(r.grantsPermission,false);
});
test('collector never invokes readers on conflicting declarations',async()=>{
  let reads=0;
  const r=await collectDurableGithubCredentialAccessProjection([primary,{...primary,owner:'Alice'}],{
    now:()=>new Date(NOW),readToken:async()=>{reads++;return null;}
  });
  assert.equal(r.status,'CONFLICT');assert.equal(reads,0);
});


// IAM-06: provider ID deduplication retains every independent context.
const resourceTarget = (accountOwner='alice',accountType:'user'|'organization'='user',
  credentialRef=primary.credentialRef,repositoryFullName='example-org/repo'):CredentialRepositoryTarget =>
  ({accountOwner,accountType,credentialRef,repositoryFullName});
function repoObservation(fullName='example-org/repo',id=99):DurableGithubRepositoryObservation {
  const [owner,name] = fullName.split('/') as [string,string];
  return {status:'VERIFIED',observedAt:NOW,freshness:'CURRENT',requestedFullName:fullName,
    repository:{githubRepositoryId:id,owner,ownerType:owner==='example-org'?'organization':'user',
      name,fullName,defaultBranch:'main',visibility:'private',archived:false,fork:false},reasonCode:null};
}
const resourceEvidence = (target=resourceTarget(),observation=repoObservation(),
  principalGithubUserId:number|null=10):CredentialRepositoryEvidence => ({target,observation,principalGithubUserId});
const resourceAccess = () => project([primary,org,secondary],
  [observation(),observation('example-org','organization'),observation('bob','user','bob',11)]);
const resources = (rows:CredentialRepositoryEvidence[])=>projectGithubCredentialResources(resourceAccess(),rows,NOW);

test('IAM-06 deduplicates stable repository IDs, not account context or credential',()=>{
  const r=resources([resourceEvidence(),resourceEvidence(resourceTarget('example-org','organization')),
    resourceEvidence(resourceTarget('bob','user',secondary.credentialRef),repoObservation(),11)]);
  assert.equal(r.status,'OBSERVED'); assert.equal(r.coverage,'EXPLICIT_TARGETS_ONLY');
  assert.deepEqual(r.resources,[{githubRepositoryId:99,fullName:'example-org/repo'}]);
  assert.equal(r.observations.length,3); assert.ok(r.observations.every(x=>x.effectivePermissions==='UNVERIFIED'));
  assert.equal(r.grantsPermission,false); assert.equal(r.writesPerformed,false);
});
test('IAM-06 rejects same full name with conflicting IDs and same ID with conflicting names',()=>{
  assert.equal(resources([resourceEvidence(),resourceEvidence(resourceTarget('example-org','organization'),
    repoObservation('example-org/repo',100))]).status,'CONFLICT');
  assert.equal(resources([resourceEvidence(),resourceEvidence(resourceTarget('alice','user',primary.credentialRef,'alice/other'),
    repoObservation('alice/other',99))]).status,'CONFLICT');
});
test('IAM-06 retains refusal independently of successful visibility and does not infer a grant',()=>{
  const denied:DurableGithubRepositoryObservation={...repoObservation(),status:'PERMISSION_DENIED',
    freshness:'UNKNOWN',repository:null,reasonCode:'GITHUB_REPOSITORY_PERMISSION_DENIED'};
  const r=resources([resourceEvidence(),resourceEvidence(resourceTarget('bob','user',secondary.credentialRef),denied,11)]);
  assert.equal(r.status,'PARTIAL');assert.equal(r.resources.length,1);
  assert.equal(r.observations.find(x=>x.accountOwner==='bob')?.status,'DENIED');
  assert.equal(r.observations.find(x=>x.accountOwner==='bob')?.githubRepositoryId,null);
});
test('IAM-06 refuses conflicting principals, requested names and provider identities',()=>{
  assert.equal(resources([resourceEvidence(resourceTarget(),repoObservation(),11)]).status,'CONFLICT');
  assert.equal(resources([resourceEvidence(resourceTarget(),repoObservation('alice/other'))]).status,'CONFLICT');
  const o=repoObservation();assert.equal(resources([resourceEvidence(resourceTarget(),{...o,
    repository:{...o.repository!,githubRepositoryId:0}})]).status,'CONFLICT');
});
test('IAM-06 stale, future or temporally unordered evidence cannot verify visibility',()=>{
  for(const observedAt of ['2026-12-05T21:50:00.000Z','2026-12-05T22:01:00.000Z','2026-12-05T21:59:59.000Z']){
    const r=resources([resourceEvidence(resourceTarget(),{...repoObservation(),observedAt})]);
    assert.equal(r.status,'PARTIAL');assert.equal(r.resources.length,0);
  }
});
test('IAM-06 preflight rejects duplicate, unbound, dedicated, traversal or excessive targets',async()=>{
  let reads=0;
  const invalid=[
    [resourceTarget(),resourceTarget('ALICE')],
    [resourceTarget('nobody')],
    [resourceTarget('alice','user',dedicated.e2JournalCredentialRef)],
    [resourceTarget('alice','user',primary.credentialRef,'alice/..')],
    Array.from({length:101},(_,i)=>resourceTarget('alice','user',primary.credentialRef,'alice/repo-'+i))
  ];
  for(const targets of invalid){
    const r=await collectDurableGithubCredentialResourceInventory([dedicated,org,secondary],targets,
      {now:()=>new Date(NOW),readToken:async()=>{reads++;return null;}});
    assert.equal(r.inventory.status,'CONFLICT');
  }
  assert.equal(reads,0);
});
test('IAM-06 integrated observer shares one read per slot and explicit repository request',async()=>{
  const reads:string[]=[];const requests:string[]=[];
  const r=await collectDurableGithubCredentialResourceInventory([dedicated,org,secondary],
    [resourceTarget(),resourceTarget('example-org','organization')],{
      now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
      observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true,
      requestJson:async (_value,endpoint)=>{requests.push(endpoint);return {ok:true,status:200,
        json:{id:99,owner:{login:'example-org',type:'Organization'},name:'repo',full_name:'example-org/repo',
          default_branch:'main',visibility:'private',archived:false,fork:false},oauthScopes:[],tokenExpiresAt:null};}
    });
  assert.deepEqual(reads,[primary.tokenFile]);assert.deepEqual(requests,['/repos/example-org/repo']);
  assert.equal(r.inventory.resources.length,1);assert.equal(r.inventory.observations.length,2);
  assert.equal(r.inventory.status,'OBSERVED');assert.doesNotMatch(JSON.stringify(r.inventory),/fixture-a|\/app\/secrets|durable-authentication-context/);
});
test('IAM-06 denial never triggers fallback to a different declared slot',async()=>{
  const reads:string[]=[];let requests=0;
  const r=await collectDurableGithubCredentialResourceInventory([primary,secondary],[resourceTarget()],{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true,
    requestJson:async()=>{requests++;return {ok:false,status:403,json:null,oauthScopes:[],tokenExpiresAt:null};}
  });
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests,1);
  assert.equal(r.inventory.observations[0]?.status,'DENIED');assert.equal(r.inventory.resources.length,0);
});
