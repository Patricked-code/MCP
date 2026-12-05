import assert from 'node:assert/strict';
import test from 'node:test';
import { projectGithubCredentialAccess } from '../src/github/credentialAccessProjection.js';
import type { DurableGithubIdentityObservation } from '../src/github/identityResolution.js';

// Match the existing githubConnectionObservation test bootstrap. The collector
// uses injected dependencies; no real server, key or provider token is needed.
process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { collectDurableGithubCredentialAccessProjection } = await import('../src/tools/durableAccounts.js');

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
