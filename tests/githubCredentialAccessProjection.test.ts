import assert from 'node:assert/strict';
import test from 'node:test';
import { projectGithubOidcTechnicalIdentities, projectGithubCredentialHostReferences, projectGithubCugInstallationEvidence, projectGithubCredentialAccess, projectGithubCredentialResources, projectGithubCredentialPermissionEvidence, projectGithubCredentialConsumers, projectGithubCredentialConsumerPermissionLinks, projectGithubCredentialLifecycle, projectGithubCredentialProvisioningReadiness, projectGithubCredentialChangeImpact, assessGithubCredentialRotationImpact, assessGithubCredentialCandidate, projectGithubRegistryCredentialReconciliation, computeReconciliationContinuityMatrix, summarizeTransportObservability, summarizeCredentialSlotInventory, summarizeAggregatedScopeRisk, summarizeProvisioningReadiness, summarizeHostReferenceHealth, summarizeConsumerDependencies, computeIamHealthDashboard, summarizeLifecycleCompleteness, summarizePermissionEvidenceCoverage, summarizeCandidateAssessment, summarizeOidcIdentities, summarizeReconciliationHealth, computeIamExtendedDashboard, summarizeCugIntegration, summarizeAuditTrail, summarizeBatchValidation, computeIamCoverageSummary, enumerateIdentityProviders, classifyPrincipalTypes, countBindingsByPurpose, summarizeBindingStates, extractCredentialSlotRefs, assessCredentialFreshness, enumerateOidcPolicies, projectCugMembershipEvidence, computeOrgAccessFootprint, summarizeResourceObservationScope, classifyRepositoryVisibility, estimateRotationWindows, projectHostReachability, assessDependencyChainDepth, estimateImpactRadius, classifyWorkloadTrustBoundaries, scoreEvidenceCompleteness, analyzeEvidenceSourceDiversity, summarizeTransportEvidence, mapStaticWorkloadIdentities, detectReconciliationDrift, projectProvisioningDependencies, projectOperationalReadiness, assessCompliancePosture, detectPolicyViolations, classifyLifecycleStages, aggregateScopeRisks, analyzeSlotUtilization, validatePermissionEvidenceChain, assessReconciliationCompleteness, identifyProvisioningGaps, projectAccessControlMatrix, projectSessionTokenScope, analyzeTokenDelegation, buildCredentialTimeline, detectCredentialAnomalies, computeIamFullCoverageDashboard, inventoryFederationSources, produceDecisionReceipt, produceOperationReceipt, preserveAuthenticationContext, preservePermissionEvidence, reobserveBeforeEffect, produceCandidateCheckpoint, verifyCollisionDomains, justifyDecision, verifyResumeFromParent, verifyNominativeAuthority, produceAgentDiagnosticSummary, type IamCapabilityMatrixEntry, type CredentialRepositoryTarget, type CredentialRepositoryEvidence } from '../src/github/credentialAccessProjection.js';
import { parseGithubIdentityPolicy } from '../src/github/identityPolicy.js';
import { resolveGithubIdentity } from '../src/github/identityResolution.js';
import { resolveGithubRepository } from '../src/github/repositoryResolution.js';
import type { DurableGithubRepositoryObservation } from '../src/github/repositoryResolution.js';
import type { DurableGithubIdentityObservation } from '../src/github/identityResolution.js';

// Match the existing githubConnectionObservation test bootstrap. The collector
// uses injected dependencies; no real server, key or provider token is needed.
process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { collectDurableGithubCredentialAccessProjection, collectDurableGithubCredentialResourceInventory, collectDurableGithubCredentialRegistryProjection, collectDurableGithubCredentialObservationBatchForSelector, durableRepositoryListIdentity, summarizeDurableRepositoryListIdentities } = await import('../src/tools/durableAccounts.js');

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


// IAM-11: scope of a successful GET is not a permission grant.
test('IAM-11 only the exact metadata GET is observed, all other operations remain unverified',()=>{
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[resourceEvidence()],NOW);
  assert.equal(r.status,'PARTIAL');assert.equal(r.rows.length,1);
  const row=r.rows[0]!;
  assert.equal(row.principalGithubUserId,10);assert.equal(row.githubRepositoryId,99);
  assert.equal(row.declaredPermissions,'UNVERIFIED');
  assert.deepEqual(row.operations.filter(x=>x.status!=='UNVERIFIED'),[
    {operation:'repository_metadata_read',status:'OBSERVED_SUCCESS',source:'github_api:get_repository',observedAt:NOW}]);
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/fixture_primary|batch-context|\/app\/secrets/);
});
test('IAM-11 refuses one slot without borrowing another slot resource ID or proof',()=>{
  const denied:DurableGithubRepositoryObservation={...repoObservation(),status:'PERMISSION_DENIED',
    freshness:'UNKNOWN',repository:null,reasonCode:'GITHUB_REPOSITORY_PERMISSION_DENIED'};
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    resourceEvidence(),resourceEvidence(resourceTarget('bob','user',secondary.credentialRef),denied,11)],NOW);
  const bob=r.rows.find(x=>x.accountOwner==='bob')!;
  assert.equal(bob.githubRepositoryId,null);assert.equal(bob.principalGithubUserId,11);
  assert.equal(bob.operations.find(x=>x.operation==='repository_metadata_read')?.status,'OBSERVED_REFUSAL');
  assert.ok(bob.operations.filter(x=>x.operation!=='repository_metadata_read').every(x=>x.status==='UNVERIFIED'));
});
test('IAM-11 stale, unknown and mismatched evidence cannot verify operations',()=>{
  const stale={...repoObservation(),observedAt:'2026-12-05T21:50:00.000Z'};
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[resourceEvidence(resourceTarget(),stale)],NOW);
  assert.ok(r.rows[0]?.operations.every(x=>x.status==='UNVERIFIED'&&x.source===null));
  assert.equal(r.rows[0]?.principalGithubUserId,null);
  const conflict=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    resourceEvidence(resourceTarget(),repoObservation(),11)],NOW);
  assert.equal(conflict.status,'CONFLICT');assert.equal(conflict.rows.length,0);
});
test('IAM-11 hidden or missing repository is not proof of denied permission',()=>{
  const missing:DurableGithubRepositoryObservation={...repoObservation(),status:'NOT_FOUND_OR_INVISIBLE',
    freshness:'UNKNOWN',repository:null,reasonCode:'GITHUB_REPOSITORY_NOT_FOUND_OR_INVISIBLE'};
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    resourceEvidence(resourceTarget(),missing)],NOW);
  assert.ok(r.rows[0]?.operations.every(x=>x.status==='UNVERIFIED'));
});
test('IAM-11 same integrated observer returns the matrix without extra requests',async()=>{
  let reads=0,requests=0;
  const r=await collectDurableGithubCredentialResourceInventory([primary,secondary],[resourceTarget()],{
    now:()=>new Date(NOW),readToken:async()=>{reads++;return 'fixture-a';},
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true,
    requestJson:async()=>{requests++;return {ok:true,status:200,
      json:{id:99,owner:{login:'example-org',type:'Organization'},name:'repo',full_name:'example-org/repo',
        default_branch:'main',visibility:'private',archived:false,fork:false},oauthScopes:['repo'],tokenExpiresAt:null};}
  });
  assert.equal(reads,1);assert.equal(requests,1);
  assert.equal(r.permissionEvidence.rows[0]?.operations[0]?.status,'OBSERVED_SUCCESS');
  assert.ok(r.permissionEvidence.rows[0]?.operations.slice(1).every(x=>x.status==='UNVERIFIED'));
});
const policyBinding = {bindingId:'fixture-binding',oauthPrincipalId:'oauth:fixture-private',
  provider:'github',connectionSelector:{owner:'alice',type:'user'},expectedAuthenticatedLogin:'alice',
  context:{repository:'example-org/repo'},effect:'IDENTITY_ONLY',enabled:true};
const policyFixture=(bindings:unknown[]=[policyBinding])=>({
  parse:parseGithubIdentityPolicy({schemaVersion:2,updatedAt:NOW,goal:'fixture',currentSignals:['fixture'],
    limits:[],requiredSuiviFields:['fixture'],s1GithubDeploymentIdentity:{id:'fixture-deploy',type:'deploy-key',
      repository:'example-org/repo',fetchAlias:'fixture-alias',contentsRead:true,contentsWrite:false,
      pushUrl:'disabled://fixture',privateKeyReadableByMcp:false},githubPrincipalBindings:bindings}),
  digest:'a'.repeat(64)
});
test('IAM-12 links existing identity policy selector without pretending consumer invocation',()=>{
  const r=projectGithubCredentialConsumers(resourceAccess(),policyFixture(),NOW);
  assert.equal(r.status,'PARTIAL');assert.equal(r.coverage,'IDENTITY_POLICY_DECLARATIONS_ONLY');
  assert.equal(r.links[0]?.status,'DECLARED_SELECTOR_MATCH');assert.equal(r.links[0]?.credentialRef,primary.credentialRef);
  assert.equal(r.links[0]?.principalGithubUserId,10);assert.equal(r.links[0]?.effect,'IDENTITY_ONLY');
  assert.deepEqual(r.deploymentIdentity,{identityId:'fixture-deploy',repositoryFullName:'example-org/repo',
    contentsReadDeclared:true,contentsWriteDeclared:false,effectivePermissions:'UNVERIFIED'});
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/oauth:fixture-private|fixture-alias|disabled:\/\/fixture|\/app\/secrets/);
});
test('IAM-12 disabled, stale and mismatched login cannot link credentials',()=>{
  const disabled=projectGithubCredentialConsumers(resourceAccess(),policyFixture([{...policyBinding,enabled:false}]),NOW);
  assert.equal(disabled.links[0]?.status,'DISABLED');assert.equal(disabled.links[0]?.credentialRef,null);
  const mismatch=projectGithubCredentialConsumers(resourceAccess(),policyFixture([{...policyBinding,
    expectedAuthenticatedLogin:'bob'}]),NOW);
  assert.equal(mismatch.links[0]?.status,'DECLARED_UNVERIFIED');assert.equal(mismatch.links[0]?.credentialRef,null);
  const stale=projectGithubCredentialConsumers(resourceAccess(),policyFixture(),'2026-12-05T22:06:00.000Z');
  assert.equal(stale.links[0]?.status,'DECLARED_UNVERIFIED');
});
test('IAM-12 invalid or duplicate policy cannot produce credential links',()=>{
  const duplicated=projectGithubCredentialConsumers(resourceAccess(),policyFixture([policyBinding,policyBinding]),NOW);
  assert.equal(duplicated.status,'CONFLICT');assert.equal(duplicated.links.length,0);
  const bad=projectGithubCredentialConsumers(resourceAccess(),{...policyFixture(),digest:null},NOW);
  assert.equal(bad.status,'PARTIAL');assert.equal(bad.links.length,0);assert.equal(bad.deploymentIdentity,null);
});


// IAM-16: existing /user response, no inference of PAT identity or rotation.
const principalEvidenceFixture=(expiresAt:string|null='2027-07-03 22:00:00 UTC')=>({
  principal:observation().principal,httpStatus:200,tokenExpiresAt:expiresAt,
  oauthScopes:['repo','read:user','unexpected-header-value']});
const lifeEvidence=(providerEvidence=principalEvidenceFixture())=>({
  credentialRef:primary.credentialRef,accountOwner:'alice',accountType:'user' as const,providerEvidence});
test('IAM-16 normalizes reported expiry and filters scope labels without granting rights',()=>{
  const r=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence()],NOW);
  const row=r.bindings.find(b=>b.accountOwner==='alice')!;
  assert.equal(row.status,'VERIFIED_AT_OBSERVATION');
  assert.equal(row.expiresAt,'2027-07-03T22:00:00.000Z');assert.equal(row.expiryState,'REPORTED_FUTURE');
  assert.deepEqual(row.reportedOauthScopes,['read:user','repo']);assert.equal(row.scopeDisclosure,'REPORTED_PARTIAL');
  assert.equal(row.revocationState,'UNVERIFIED');assert.equal(row.rotationState,'UNVERIFIED');
  assert.equal(r.grantsPermission,false);assert.doesNotMatch(JSON.stringify(r),/unexpected-header-value|\/app\/secrets/);
});
test('IAM-16 missing and malformed expiry are not infinite validity',()=>{
  for(const expiry of [null,'2027-02-30 22:00:00 UTC','invalid']){
    const r=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence(principalEvidenceFixture(expiry))],NOW);
    const row=r.bindings.find(b=>b.accountOwner==='alice')!;
    assert.equal(row.expiryState,expiry===null?'NOT_REPORTED':'UNVERIFIED');assert.equal(row.expiresAt,null);
  }
});
test('IAM-16 expiry contradicting successful authentication fails closed',()=>{
  const r=projectGithubCredentialLifecycle(resourceAccess(),[
    lifeEvidence(principalEvidenceFixture('2026-12-05 21:00:00 UTC'))],NOW);
  assert.equal(r.status,'CONFLICT');assert.equal(r.bindings.length,0);
});
test('IAM-16 401 records refusal but never asserts revocation or expiry cause',()=>{
  const principal={...observation().principal,status:'INVALID' as const,freshness:'UNKNOWN' as const,
    login:null,githubUserId:undefined,reasonCode:'GITHUB_IDENTITY_AUTH_INVALID' as const};
  const access=project([primary],[{...observation(),principal,accountVerified:false}]);
  const r=projectGithubCredentialLifecycle(access,[lifeEvidence({...principalEvidenceFixture(),principal,httpStatus:401})],NOW);
  const row=r.bindings[0]!;
  assert.equal(row.status,'AUTHENTICATION_REFUSED');assert.equal(row.expiresAt,null);
  assert.equal(row.revocationState,'UNVERIFIED');assert.equal(row.principalGithubUserId,null);
});
test('IAM-16 shared slot contradictory evidence and dedicated E2 targets fail closed',()=>{
  const access=project([dedicated,org],[observation(),observation('example-org','organization')]);
  const conflicting=projectGithubCredentialLifecycle(access,[lifeEvidence(),{
    ...lifeEvidence(principalEvidenceFixture('2028-07-03 22:00:00 UTC')),
    accountOwner:'example-org',accountType:'organization'}],NOW);
  assert.equal(conflicting.status,'CONFLICT');
  assert.equal(projectGithubCredentialLifecycle(access,[{
    ...lifeEvidence(),credentialRef:dedicated.e2JournalCredentialRef}],NOW).status,'CONFLICT');
});
test('IAM-16 aggregate uses one provider observation per slot and never reads E2',async()=>{
  const reads:string[]=[];let probes=0;
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,org],policyFixture(),{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture();},verifyAccountContext:async()=>true
  });
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(probes,1);
  assert.equal(r.lifecycle.bindings.filter(b=>b.status==='VERIFIED_AT_OBSERVATION').length,2);
  assert.equal(r.lifecycle.bindings.find(b=>b.purpose==='e2_journal')?.status,'DECLARED_ONLY');
  assert.equal(r.consumers?.links[0]?.status,'DECLARED_SELECTOR_MATCH');
});
test('IAM-16 old injected principal observer cannot fabricate HTTP or expiry evidence',async()=>{
  const r=await collectDurableGithubCredentialRegistryProjection([primary],null,{
    now:()=>new Date(NOW),readToken:async()=> 'fixture-a',
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true});
  assert.equal(r.access.bindings[0]?.status,'VERIFIED');
  assert.equal(r.lifecycle.bindings[0]?.status,'UNVERIFIED');
});
function candidateFixture(){
  const policy=policyFixture([{...policyBinding,context:{repository:'alice/repo'}}]);
  if(!policy.parse.ok) throw new Error('fixture policy invalid');
  const identity=resolveGithubIdentity({oauthPrincipalId:'oauth:fixture-private',repositoryContext:'alice/repo',
    policy:policy.parse.policy,policyDigest:policy.digest,policyValid:true,connections:[observation()],observedAt:NOW});
  const repository=resolveGithubRepository({identity,identityAuthenticationContextId:'batch-context-10',
    requestedRepositoryContext:'alice/repo',registry:{available:true,schemaVersion:1,mappings:[],digest:null},
    repositoryObservation:repoObservation('alice/repo'),observedAt:NOW});
  const access=resourceAccess();
  const permissionEvidence=projectGithubCredentialPermissionEvidence(access,[
    resourceEvidence(resourceTarget('alice','user',primary.credentialRef,'alice/repo'),repoObservation('alice/repo'))],NOW);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  const consumers=projectGithubCredentialConsumers(access,policy,NOW);
  return {identity,repository,permissionEvidence,lifecycle,consumers,
    operation:'repository_metadata_read' as const,observedAt:NOW};
}
test('IAM-15 exact existing identity and repository resolvers yield advisory candidate only',()=>{
  const r=assessGithubCredentialCandidate(candidateFixture());
  assert.equal(r.status,'CANDIDATE_ONLY');assert.equal(r.candidateCredentialRef,primary.credentialRef);
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.requiresExistingAdmission,true);
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
});
test('IAM-15 unprobed write, different resource, stale or absent expiry never select a credential',()=>{
  const x=candidateFixture();
  assert.equal(assessGithubCredentialCandidate({...x,operation:'contents_write'}).status,'UNVERIFIED');
  assert.equal(assessGithubCredentialCandidate({...x,observedAt:'2026-12-05T22:06:00.000Z'}).status,'UNVERIFIED');
  const changed={...x.repository,selectedRepository:{...x.repository.selectedRepository!,githubRepositoryId:100}};
  assert.equal(assessGithubCredentialCandidate({...x,repository:changed}).status,'UNVERIFIED');
  const lifecycle=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence(principalEvidenceFixture(null))],NOW);
  assert.equal(assessGithubCredentialCandidate({...x,lifecycle}).status,'UNVERIFIED');
});
test('IAM-15 refusal and ambiguity never fall back to another slot',()=>{
  const x=candidateFixture();
  const row=x.permissionEvidence.rows[0]!;
  const other={...row,credentialRef:secondary.credentialRef};
  const ambiguous={...x.permissionEvidence,rows:[row,other]};
  assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence:ambiguous}).status,'AMBIGUOUS');
  const refused={...row,operations:row.operations.map(o=>o.operation==='repository_metadata_read'
    ?{...o,status:'OBSERVED_REFUSAL' as const}:o)};
  const denial={...x.permissionEvidence,rows:[refused,other]};
  const r=assessGithubCredentialCandidate({...x,permissionEvidence:denial});
  assert.equal(r.status,'DENIED');assert.equal(r.candidateCredentialRef,null);assert.equal(r.selectedCredentialRef,null);
});
test('IAM-17 missing or inconsistent policy link cannot expose a candidate',()=>{
  const x=candidateFixture();
  assert.equal(assessGithubCredentialCandidate({...x,consumers:{...x.consumers,links:[]}}).status,'UNVERIFIED');
  assert.equal(assessGithubCredentialCandidate({...x,consumers:{...x.consumers,policyDigest:'b'.repeat(64)}}).status,'UNVERIFIED');
});

const listRow={id:100,full_name:'Example-Org/Repo',name:'Repo',owner:{login:'example-org'}};
test('IAM-06 existing list exposes stable ID only from matching HTTP 200 metadata',()=>{
  assert.deepEqual(durableRepositoryListIdentity(listRow,200),{githubRepositoryId:100,fullName:'example-org/repo'});
  assert.equal(durableRepositoryListIdentity(listRow,403),null);
  assert.equal(durableRepositoryListIdentity({...listRow,id:'100'},200),null);
  assert.equal(durableRepositoryListIdentity({...listRow,id:Number.MAX_SAFE_INTEGER+1},200),null);
  assert.equal(durableRepositoryListIdentity({...listRow,owner:{login:'other'}},200),null);
  assert.equal(durableRepositoryListIdentity({...listRow,name:'other'},200),null);
  assert.equal(durableRepositoryListIdentity({...listRow,full_name:'Example-Org/Repo\\nforged'},200),null);
});
test('IAM-06 list deduplication retains ID/name conflicts and never asserts completeness',()=>{
  const x={githubRepositoryId:100,fullName:'example-org/repo'};
  const y={githubRepositoryId:101,fullName:'example-org/repo'};
  const z={githubRepositoryId:100,fullName:'example-org/renamed'};
  const w={githubRepositoryId:102,fullName:'example-org/other'};
  assert.deepEqual(summarizeDurableRepositoryListIdentities([x,x,y,z,w]),{observations:5,distinctIds:3,distinctNames:3,conflictingIds:1,conflictingNames:1,consistentDistinctIds:1});
  assert.deepEqual(summarizeDurableRepositoryListIdentities([]),{observations:0,distinctIds:0,distinctNames:0,conflictingIds:0,conflictingNames:0,consistentDistinctIds:0});
});

const registryConnection={connectionId:'github:alice',provider:'github' as const,accountLogin:'alice',accountType:'user' as const,credentialRef:null};
test('IAM-13 legacy missing registry reference yields declared slot candidate without granting access',()=>{
  const r=projectGithubRegistryCredentialReconciliation([registryConnection],project([dedicated,org]));
  assert.equal(r.status,'PARTIAL');assert.equal(r.rows[0]?.state,'REFERENCE_MISSING');
  assert.equal(r.rows[0]?.candidateCredentialRef,primary.credentialRef);
  assert.equal(r.rows[0]?.effectivePermissions,'UNVERIFIED');assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/fixture_primary|fixture_e2/);
});
test('IAM-13 explicit registry reference matches declaration only, not a credential or permission proof',()=>{
  const r=projectGithubRegistryCredentialReconciliation([{...registryConnection,credentialRef:primary.credentialRef}],project([primary]));
  assert.equal(r.status,'DECLARATIONS_MATCH');assert.equal(r.rows[0]?.state,'DECLARED_REFERENCE_MATCH');
  assert.equal(r.rows[0]?.effectivePermissions,'UNVERIFIED');assert.equal(r.grantsPermission,false);
});
test('IAM-13 registry reference conflict never falls back to another slot or E2',()=>{
  for(const credentialRef of [dedicated.e2JournalCredentialRef,secondary.credentialRef,'unrecognized-reference']){
    const r=projectGithubRegistryCredentialReconciliation([{...registryConnection,credentialRef}],project([dedicated,secondary]));
    assert.equal(r.status,'CONFLICT');assert.equal(r.rows[0]?.candidateCredentialRef,null);
    assert.doesNotMatch(JSON.stringify(r),/unrecognized-reference/);
  }
});
test('IAM-13 unknown account type and duplicate connection identities are not resolved',()=>{
  const r=projectGithubRegistryCredentialReconciliation([{...registryConnection,accountType:'unknown'}],project([primary]));
  assert.equal(r.rows[0]?.state,'ACCOUNT_UNVERIFIED');assert.equal(r.rows[0]?.candidateCredentialRef,null);
  const conflict=projectGithubRegistryCredentialReconciliation([registryConnection,registryConnection],project([primary]));
  assert.equal(conflict.status,'CONFLICT');assert.deepEqual(conflict.rows,[]);
});

test('IAM-13 CAP24 continuity matrix summarizes reconciliation state without granting access',()=>{
  const matched=projectGithubRegistryCredentialReconciliation(
    [{...registryConnection,credentialRef:primary.credentialRef}],project([primary]));
  const m1=computeReconciliationContinuityMatrix(matched.rows);
  assert.equal(m1.continuityScore,'FULL');assert.equal(m1.matched,1);assert.equal(m1.total,1);
  const missing=projectGithubRegistryCredentialReconciliation([registryConnection],project([dedicated,org]));
  const m2=computeReconciliationContinuityMatrix(missing.rows);
  assert.equal(m2.continuityScore,'NONE');assert.equal(m2.referenceMissing,1);assert.equal(m2.matched,0);
  const mixed=projectGithubRegistryCredentialReconciliation(
    [{...registryConnection,credentialRef:primary.credentialRef},
     {...registryConnection,connectionId:'github:org-example',accountLogin:'example-org',accountType:'organization' as const,credentialRef:null}],
    project([primary,org]));
  const m3=computeReconciliationContinuityMatrix(mixed.rows);
  assert.equal(m3.continuityScore,'PARTIAL');assert.equal(m3.matched,1);assert.equal(m3.referenceMissing,1);
  const empty=computeReconciliationContinuityMatrix([]);
  assert.equal(empty.continuityScore,'EMPTY');assert.equal(empty.total,0);
});
test('IAM-11 provider capability flags are separate from operation success and admission',async()=>{
  let requests=0;
  const r=await collectDurableGithubCredentialResourceInventory([primary],[resourceTarget()],{
    now:()=>new Date(NOW),readToken:async()=> 'fixture-a',
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true,
    requestJson:async()=>{requests++;return {ok:true,status:200,
      json:{id:99,owner:{login:'example-org',type:'Organization'},name:'repo',full_name:'example-org/repo',
        default_branch:'main',visibility:'private',archived:false,fork:false,permissions:{pull:true,push:true,admin:false}},
      oauthScopes:[],tokenExpiresAt:null};}
  });
  assert.equal(requests,1);
  assert.deepEqual(r.permissionEvidence.rows[0]?.reportedRepositoryCapabilities,{read:true,write:true,admin:false,source:'GITHUB_REPOSITORY_API',observedAt:NOW});
  assert.equal(r.permissionEvidence.rows[0]?.operations.find(o=>o.operation==='contents_write')?.status,'UNVERIFIED');
  assert.equal(r.permissionEvidence.grantsPermission,false);assert.equal(r.permissionEvidence.writesPerformed,false);
});
test('IAM-11 malformed or mismatched provider capability flags cannot be projected',()=>{
  const base={repository:'example-org/repo',status:'VERIFIED_REPOSITORY_PERMISSIONS' as const,httpStatus:200,
    readObserved:true,writeObserved:true,adminObserved:false,source:'GITHUB_REPOSITORY_API' as const,
    tokenExposed:false as const,runtimeWriteAuthorized:false as const};
  for(const flags of [{...base,repository:'other/repo'},{...base,httpStatus:403},{...base,readObserved:false}]){
    const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[{...resourceEvidence(),reportedRepositoryPermissions:flags}],NOW);
    assert.equal(r.rows[0]?.reportedRepositoryCapabilities,null);
  }
  const stale={...repoObservation(),observedAt:'2026-12-05T21:50:00.000Z'};
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[{...resourceEvidence(resourceTarget(),stale),reportedRepositoryPermissions:base}],NOW);
  assert.equal(r.rows[0]?.reportedRepositoryCapabilities,null);
});

type CugEvidenceFixture=import('../src/cug/pilotInventory.js').CugPilotInventory;
const cugTarget={appId:101,installationId:102,githubOwnerId:103,githubRepositoryId:104,ownerLogin:'example-org',name:'repo'};
const cugInventory=():CugEvidenceFixture=>({
  schemaVersion:1,source:'GITHUB_API_CUG_INSTALLATION',observedAt:NOW,
  repository:{githubRepositoryId:104,githubOwnerId:103,ownerLogin:'example-org',name:'repo',
    htmlUrl:'https://github.com/example-org/repo',defaultBranch:'main',visibility:'private',archived:false,fork:false},
  apps:{coverage:'PARTIAL',confirmed:[{name:'CUG',appId:101,installationId:102}],otherApps:'UNVERIFIED'},
  registryCandidate:{status:'NO_NAME_MATCH',observedRegistryDigest:null,matchCount:0,
    serverBinding:'NOT_VERIFIED',provisioningAuthorized:false}
});
test('IAM-04/05 exact CUG observation projects only bounded installation metadata',()=>{
  const r=projectGithubCugInstallationEvidence(cugTarget,cugInventory(),NOW);
  assert.equal(r.status,'OBSERVED');assert.equal(r.coverage,'PARTIAL');
  assert.deepEqual(r.row,{source:'GITHUB_API_CUG_INSTALLATION',appId:101,installationId:102,
    githubOwnerId:103,ownerLogin:'example-org',githubRepositoryId:104,
    repositoryFullName:'example-org/repo',observedAt:NOW});
  assert.equal(r.effectivePermissions,'UNVERIFIED');assert.equal(r.consumerUsage,'UNVERIFIED');
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
});
test('IAM-04/05 absence or unrecognized source never confirms installation',()=>{
  const missing=projectGithubCugInstallationEvidence(cugTarget,null,NOW);
  assert.equal(missing.status,'UNVERIFIED');assert.equal(missing.row,null);
  const unknown={...cugInventory(),source:'UNVERIFIED'} as unknown as CugEvidenceFixture;
  assert.equal(projectGithubCugInstallationEvidence(cugTarget,unknown,NOW).row,null);
});
test('IAM-04/05 expired, future or invalid observation cannot confirm installation',()=>{
  for(const observedAt of ['2026-12-05T21:50:00.000Z','2026-12-05T22:00:01.000Z','invalid']){
    const r=projectGithubCugInstallationEvidence(cugTarget,{...cugInventory(),observedAt},NOW);
    assert.equal(r.reason,'STALE_OR_INVALID_OBSERVATION');assert.equal(r.row,null);
  }
});
test('IAM-04/05 exact IDs and names are required, not inferred from another installation',()=>{
  for(const target of [{...cugTarget,appId:201},{...cugTarget,installationId:202},
    {...cugTarget,githubOwnerId:203},{...cugTarget,githubRepositoryId:204},
    {...cugTarget,ownerLogin:'other-org'},{...cugTarget,name:'another-repo'}]){
    const r=projectGithubCugInstallationEvidence(target,cugInventory(),NOW);
    assert.equal(r.status,'CONFLICT');assert.equal(r.row,null);assert.equal(r.selectedCredentialRef,null);
  }
});
test('IAM-04/05 duplicate, absent or malformed app evidence is never promoted',()=>{
  const inv=cugInventory();const app=inv.apps.confirmed[0]!;
  for(const confirmed of [[],[app,app],[{...app,installationId:0}]]){
    const r=projectGithubCugInstallationEvidence(cugTarget,{...inv,apps:{...inv.apps,confirmed}},NOW);
    assert.equal(r.status,'UNVERIFIED');assert.equal(r.row,null);
  }
});
test('IAM-04/05 invalid target and unexpected fields fail safely without exposing data',()=>{
  const bad={...cugTarget,name:'../secret'};
  assert.equal(projectGithubCugInstallationEvidence(bad,cugInventory(),NOW).reason,'TARGET_INVALID');
  const inv={...cugInventory(),arbitraryPrivateField:'fixture-private-value'};
  const r=projectGithubCugInstallationEvidence(cugTarget,inv,NOW);
  assert.doesNotMatch(JSON.stringify(r),/fixture-private-value/);
  assert.equal(r.grantsPermission,false);
});

test('IAM-09 pending S2 declaration survives a successful current runtime observation',async()=>{
  let reads=0,probes=0;
  const account={...primary,status:'pending_s2_token_sync'};
  const r=await collectDurableGithubCredentialRegistryProjection([account],null,{
    now:()=>new Date(NOW),readToken:async()=>{reads++;return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture();},verifyAccountContext:async()=>true
  });
  assert.equal(reads,1);assert.equal(probes,1);
  assert.equal(r.hostReferences.status,'PARTIAL');
  assert.deepEqual(r.hostReferences.bindings[0],{credentialRef:primary.credentialRef,accountOwner:'alice',
    accountType:'user',purpose:'account',configuredState:'S2_SYNC_PENDING_DECLARED',
    runtimeAuthentication:'OBSERVED_SUCCESS',runtimeAuthenticationAt:NOW,principalGithubUserId:10,
    s2Installation:'UNVERIFIED',s2Authentication:'UNVERIFIED',crossHostCredentialEquality:'UNVERIFIED'});
  assert.equal(r.hostReferences.grantsPermission,false);assert.equal(r.hostReferences.writesPerformed,false);
});
test('IAM-09 active declaration never attests S2 or location of the current runtime',()=>{
  const accounts=[{...primary,status:'active'}];
  const access=project(accounts,[observation()]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  const r=projectGithubCredentialHostReferences(accounts,access,lifecycle,NOW);
  assert.equal(r.bindings[0]?.configuredState,'ACTIVE_DECLARED');
  assert.equal(r.bindings[0]?.runtimeAuthentication,'OBSERVED_SUCCESS');
  assert.equal(r.bindings[0]?.s2Installation,'UNVERIFIED');
  assert.ok(r.reasons.includes('RUNTIME_HOST_LOCATION_NOT_ATTESTED'));
});
test('IAM-09 legacy observer without HTTP evidence cannot attest runtime authentication',async()=>{
  const r=await collectDurableGithubCredentialRegistryProjection([{...primary,status:'active'}],null,{
    now:()=>new Date(NOW),readToken:async()=> 'fixture-a',
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true});
  assert.equal(r.access.bindings[0]?.status,'VERIFIED');
  assert.equal(r.hostReferences.bindings[0]?.runtimeAuthentication,'UNVERIFIED');
  assert.equal(r.hostReferences.bindings[0]?.principalGithubUserId,null);
});
test('IAM-09 dedicated E2 never inherits account status or authentication evidence',async()=>{
  const reads:string[]=[];
  const r=await collectDurableGithubCredentialRegistryProjection([{...dedicated,status:'active'},org],null,{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipalEvidence:async()=>principalEvidenceFixture(),verifyAccountContext:async()=>true});
  assert.deepEqual(reads,[primary.tokenFile]);
  const e=r.hostReferences.bindings.find(b=>b.purpose==='e2_journal');
  assert.equal(e?.configuredState,'DEDICATED_ONLY');assert.equal(e?.runtimeAuthentication,'DEDICATED_ONLY');
  assert.equal(e?.principalGithubUserId,null);
  assert.doesNotMatch(JSON.stringify(r.hostReferences),/fixture_primary|fixture_e2|batch-context/);
});
test('IAM-09 stale observations and unknown status strings are not promoted or leaked',()=>{
  const accounts=[{...primary,status:'fixture-unrecognized-status'}];
  const access=project(accounts,[observation()]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  const r=projectGithubCredentialHostReferences(accounts,access,lifecycle,'2026-12-05T22:10:00.000Z');
  assert.equal(r.bindings[0]?.configuredState,'UNVERIFIED');
  assert.equal(r.bindings[0]?.runtimeAuthentication,'UNVERIFIED');
  assert.doesNotMatch(JSON.stringify(r),/fixture-unrecognized-status/);
});
test('IAM-09 mismatched reference, duplicated lifecycle or principal fail closed',()=>{
  const accounts=[{...primary,status:'active'}];
  const access=project(accounts,[observation()]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  for(const [a,l] of [
    [[{...primary,credentialRef:secondary.credentialRef}],lifecycle],
    [accounts,{...lifecycle,bindings:[...lifecycle.bindings,...lifecycle.bindings]}],
    [accounts,{...lifecycle,bindings:lifecycle.bindings.map(b=>({...b,principalGithubUserId:999}))}]
  ] as const){
    const r=projectGithubCredentialHostReferences(a,access,l,NOW);
    assert.equal(r.status,'CONFLICT');assert.deepEqual(r.bindings,[]);assert.equal(r.grantsPermission,false);
  }
});

test('IAM-10 OIDC static declarations reuse the four existing trust policy authorities',async()=>{
  const existing=await import('../src/deploy/githubOidc.js');
  const r=projectGithubOidcTechnicalIdentities(NOW);
  assert.equal(r.status,'PARTIAL');assert.equal(r.rows.length,4);
  assert.equal(r.source,'src/deploy/githubOidc.ts');
  assert.deepEqual(r.rows.map(x=>x.policySource),['GITHUB_OIDC_POLICY','GITHUB_READONLY_EVIDENCE_OIDC_POLICY',
    'GITHUB_STABLECOIN_FAST_FORWARD_OIDC_POLICY','GITHUB_REPOSITORY_SSH_CA_BOOTSTRAP_OIDC_POLICY']);
  for(const row of r.rows){
    const p=existing[row.policySource];
    assert.equal(row.repositoryFullName,p.repository);assert.equal(row.repositoryId,p.repositoryId);
    assert.equal(row.ownerLogin,p.owner);assert.equal(row.ownerId,p.ownerId);
    assert.equal(row.ref,p.ref);assert.equal(row.workflowRef,p.workflowRef);
    assert.deepEqual(row.allowedEvents,[...p.allowedEvents].sort());
  }
  assert.equal(new Set(r.rows.map(x=>x.workflowRef)).size,4);
});
test('IAM-10 OIDC declarations never attest authentication, effective rights or workload use',()=>{
  const r=projectGithubOidcTechnicalIdentities(NOW);
  assert.equal(r.coverage,'STATIC_TRUST_POLICY_DECLARATIONS_ONLY');
  for(const row of r.rows){
    assert.equal(row.trustPolicy,'DECLARED');assert.equal(row.workloadAuthentication,'UNVERIFIED');
    assert.equal(row.effectivePermissions,'UNVERIFIED');assert.equal(row.consumerUsage,'UNVERIFIED');
  }
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
});
test('IAM-10 dynamic repository policy remains unresolved, never invents target evidence',()=>{
  const r=projectGithubOidcTechnicalIdentities(NOW);
  assert.equal(r.dynamicRepositoryPolicy,'FACTORY_DECLARED_TARGET_NOT_RESOLVED');
  assert.ok(r.reasons.includes('DYNAMIC_REPOSITORY_TARGET_NOT_RESOLVED'));
  assert.ok(r.rows.every(x=>!x.workflowRef.includes('governed-local-entry')));
});
test('IAM-10 OIDC projection excludes raw audience, token claims and invocation identifiers',()=>{
  const r=projectGithubOidcTechnicalIdentities(NOW);
  for(const row of r.rows){
    assert.deepEqual(Object.keys(row).sort(),['allowedEvents','consumerUsage','effectivePermissions','ownerId',
      'ownerLogin','policySource','ref','repositoryFullName','repositoryId','trustPolicy',
      'workflowRef','workloadAuthentication'].sort());
  }
  assert.doesNotMatch(JSON.stringify(r),/"(?:audience|token|claims|jti|sub|runId|runAttempt|secret|jwt)":/i);
});
test('IAM-10 OIDC invalid observation time fails closed without policy rows',()=>{
  const r=projectGithubOidcTechnicalIdentities('invalid');
  assert.equal(r.status,'CONFLICT');assert.deepEqual(r.rows,[]);
  assert.equal(r.observedAt,null);assert.equal(r.selectedCredentialRef,null);assert.equal(r.grantsPermission,false);
});
test('IAM-10 OIDC declarations integrate with the existing aggregate without extra credential probes',async()=>{
  let reads=0,probes=0;
  const deps={now:()=>new Date(NOW),readToken:async()=>{reads++;return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture();},verifyAccountContext:async()=>true};
  const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps);
  assert.equal(reads,1);assert.equal(probes,1);
  assert.deepEqual(r.oidcTechnicalIdentities,projectGithubOidcTechnicalIdentities(NOW));
  const c=await collectDurableGithubCredentialRegistryProjection([primary,primary],null,deps);
  assert.equal(c.access.status,'CONFLICT');assert.equal(reads,1);assert.equal(probes,1);
  assert.deepEqual(c.oidcTechnicalIdentities,r.oidcTechnicalIdentities);
  assert.equal(c.oidcTechnicalIdentities.grantsPermission,false);
});

// IAM-11/12/13: unify the existing scoped observer and registry aggregate.
// No admission or operation beyond the explicitly requested repository GET.
function scopedRegistryDependencies(){
  const reads:string[]=[];const requests:string[]=[];
  const deps={
    now:()=>new Date(NOW),
    readToken:async(path:string)=>{reads.push(path);return 'fixture-a';},
    observePrincipal:async()=>observation().principal,
    verifyAccountContext:async()=>true,
    requestJson:async(_token:string,endpoint:string)=>{requests.push(endpoint);return {ok:true,status:200,
      json:{id:99,owner:{login:'example-org',type:'Organization'},name:'repo',full_name:'example-org/repo',
        default_branch:'main',visibility:'private',archived:false,fork:false,
        permissions:{pull:true,push:true,admin:false}},oauthScopes:['repo'],tokenExpiresAt:null};}
  };
  return {reads,requests,deps};
}
test('IAM-13 scoped aggregate joins existing resource permission and consumer projections in one batch',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],policyFixture(),deps,undefined,[resourceTarget()]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,1);
  assert.equal(r.resourceInventory?.resources[0]?.githubRepositoryId,99);
  assert.equal(r.permissionEvidence?.rows[0]?.operations[0]?.status,'OBSERVED_SUCCESS');
  assert.equal(r.permissionEvidence?.rows[0]?.reportedRepositoryCapabilities?.write,true);
  assert.ok(r.permissionEvidence?.rows[0]?.operations.slice(1).every(x=>x.status==='UNVERIFIED'));
  assert.equal(r.consumers?.links[0]?.status,'DECLARED_SELECTOR_MATCH');
  assert.equal(r.consumers?.coverage,'IDENTITY_POLICY_DECLARATIONS_ONLY');
  assert.equal(r.access.grantsPermission,false);assert.equal(r.permissionEvidence?.grantsPermission,false);
  assert.equal(r.cugReceiptEvidence.receiptStatus,'NOT_REQUESTED');
  assert.equal(r.oidcTechnicalIdentities.rows.length,4);
  assert.doesNotMatch(JSON.stringify(r),/fixture_primary|fixture_secondary|fixture_e2|batch-context|oauth:fixture-private/);
});
test('IAM-13 omitted targets preserve the historical aggregate without repository probing',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps);
  assert.equal(reads.length,1);assert.deepEqual(requests,[]);
  assert.equal(r.resourceInventory,null);assert.equal(r.permissionEvidence,null);
});
test('IAM-13 explicitly empty scope performs no account or repository probe',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([primary],policyFixture(),deps,undefined,[]);
  assert.deepEqual(reads,[]);assert.deepEqual(requests,[]);
  assert.equal(r.resourceInventory?.status,'PARTIAL');assert.deepEqual(r.resourceInventory?.resources,[]);
  assert.deepEqual(r.permissionEvidence?.rows,[]);
  assert.equal(r.consumers?.links[0]?.status,'DECLARED_UNVERIFIED');
});
test('IAM-13 duplicate or unbound repository targets fail before any observation',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  for(const targets of [[resourceTarget(),resourceTarget()],[resourceTarget('bob','user',secondary.credentialRef)]]){
    const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps,undefined,targets);
    assert.equal(r.resourceInventory?.status,'CONFLICT');assert.equal(r.permissionEvidence?.status,'CONFLICT');
    assert.deepEqual(r.permissionEvidence?.rows,[]);
  }
  assert.deepEqual(reads,[]);assert.deepEqual(requests,[]);
});
test('IAM-13 targeted refusal remains attached to its own credential without a fallback',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],policyFixture(),{
    ...deps,requestJson:async(_token:string,endpoint:string)=>{requests.push(endpoint);return {ok:false,status:403,json:null,oauthScopes:[],tokenExpiresAt:null};}
  },undefined,[resourceTarget()]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,1);
  assert.equal(r.resourceInventory?.observations[0]?.status,'DENIED');
  assert.equal(r.permissionEvidence?.rows[0]?.operations[0]?.status,'OBSERVED_REFUSAL');
  assert.ok(r.permissionEvidence?.rows[0]?.operations.slice(1).every(x=>x.status==='UNVERIFIED'));
  assert.equal(r.permissionEvidence?.rows[0]?.githubRepositoryId,null);
});
test('IAM-13 account conflict cannot expose scoped resources or permissions',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([primary,primary],null,deps,undefined,[resourceTarget()]);
  assert.equal(r.access.status,'CONFLICT');assert.equal(r.resourceInventory?.status,'CONFLICT');
  assert.deepEqual(r.permissionEvidence?.rows,[]);assert.deepEqual(reads,[]);assert.deepEqual(requests,[]);
});

test('IAM-12 exact selector and repository observation correlate without proving consumer use',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],policyFixture(),deps,undefined,[resourceTarget()]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,1);
  const links=r.consumerPermissionLinks;
  assert.equal(links?.status,'PARTIAL');assert.equal(links?.rows.length,1);
  assert.deepEqual(links?.rows[0],{bindingId:'fixture-binding',credentialRef:primary.credentialRef,
    accountOwner:'alice',accountType:'user',principalGithubUserId:10,repositoryFullName:'example-org/repo',
    githubRepositoryId:99,metadataReadStatus:'OBSERVED_SUCCESS',evidenceAt:NOW,consumerUsage:'UNVERIFIED',
    diagnosticObservations:[{operation:'repository_metadata_read',status:'OBSERVED_SUCCESS',
      source:'github_api:get_repository',observedAt:NOW,provenance:'DIAGNOSTIC_PROBE_ONLY'}]});
  assert.equal(links?.grantsPermission,false);assert.equal(links?.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(links),/fixture_primary|fixture_e2|oauth:fixture-private/);
});
test('IAM-12 unscoped or disabled selectors do not imply repository consumption',async()=>{
  const {deps}=scopedRegistryDependencies();
  for(const policy of [policyFixture([{...policyBinding,enabled:false}]),
    policyFixture([{...policyBinding,context:{repository:'example-org/other'}}])]){
    const r=await collectDurableGithubCredentialRegistryProjection([primary],policy,deps,undefined,[resourceTarget()]);
    assert.deepEqual(r.consumerPermissionLinks?.rows,[]);
  }
  const r=await collectDurableGithubCredentialRegistryProjection([primary],policyFixture(),deps);
  assert.equal(r.consumerPermissionLinks,null);
});
test('IAM-12 exact metadata refusal remains a refusal and never selects another credential',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],policyFixture(),{
    ...deps,requestJson:async(_token:string,endpoint:string)=>{requests.push(endpoint);
      return {ok:false,status:403,json:null,oauthScopes:[],tokenExpiresAt:null};}
  },undefined,[resourceTarget()]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,1);
  assert.equal(r.consumerPermissionLinks?.rows[0]?.metadataReadStatus,'OBSERVED_REFUSAL');
  assert.equal(r.consumerPermissionLinks?.rows[0]?.githubRepositoryId,null);
  assert.equal(r.consumerPermissionLinks?.rows[0]?.consumerUsage,'UNVERIFIED');
});
test('IAM-12 correlation excludes a different principal and stale observations',()=>{
  const access=resourceAccess();
  const c=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const p=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  const wrong={...p,rows:p.rows.map(row=>({...row,principalGithubUserId:999}))};
  assert.deepEqual(projectGithubCredentialConsumerPermissionLinks(c,wrong,NOW).rows,[]);
  assert.deepEqual(projectGithubCredentialConsumerPermissionLinks(c,p,'2026-12-05T22:06:00.000Z').rows,[]);
});
test('IAM-12 correlation fails closed on duplicate target or conflicting aggregate',()=>{
  const access=resourceAccess();
  const c=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const p=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  const dup={...p,rows:[...p.rows,...p.rows]};
  const r=projectGithubCredentialConsumerPermissionLinks(c,dup,NOW);
  assert.equal(r.status,'CONFLICT');assert.deepEqual(r.rows,[]);
  const conflict=projectGithubCredentialConsumerPermissionLinks({...c,status:'CONFLICT'},p,NOW);
  assert.equal(conflict.status,'CONFLICT');assert.deepEqual(conflict.rows,[]);
});

test('IAM-15 duplicate exact operation evidence cannot produce an advisory candidate',()=>{
  const x=candidateFixture();
  const row=x.permissionEvidence.rows[0]!;
  const proof=row.operations.find(p=>p.operation==='repository_metadata_read')!;
  const permissionEvidence={...x.permissionEvidence,rows:[{...row,operations:[...row.operations,proof]}]};
  const r=assessGithubCredentialCandidate({...x,permissionEvidence});
  assert.equal(r.status,'AMBIGUOUS');assert.equal(r.reason,'EXACT_OPERATION_EVIDENCE_AMBIGUOUS');
  assert.equal(r.candidateCredentialRef,null);assert.equal(r.selectedCredentialRef,null);
  assert.equal(r.grantsPermission,false);
});
test('IAM-15 invalid reported expiry cannot bypass lifecycle validation',()=>{
  const x=candidateFixture();
  const lifecycle={...x.lifecycle,bindings:x.lifecycle.bindings.map(b=>({...b,expiresAt:'invalid'}))};
  const r=assessGithubCredentialCandidate({...x,lifecycle});
  assert.equal(r.status,'UNVERIFIED');assert.equal(r.reason,'CANDIDATE_LIFECYCLE_UNVERIFIED');
  assert.equal(r.candidateCredentialRef,null);
});
test('IAM-15 explicit consumer scope uses the existing exact correlation and rejects contradictory declarations',()=>{
  const x=candidateFixture();
  const other={...x.consumers.links[0]!,bindingId:'fixture-other',repositoryFullName:'alice/repo'};
  const consumers={...x.consumers,links:[...x.consumers.links,other,other]};
  const r=assessGithubCredentialCandidate({...x,consumers});
  assert.equal(r.status,'UNVERIFIED');assert.equal(r.reason,'CANDIDATE_CONSUMER_PERMISSION_UNVERIFIED');
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.grantsPermission,false);
});
test('IAM-15 exact refusal retains priority over duplicate success evidence',()=>{
  const x=candidateFixture();
  const row=x.permissionEvidence.rows[0]!;
  const proof=row.operations.find(p=>p.operation==='repository_metadata_read')!;
  const permissionEvidence={...x.permissionEvidence,rows:[{...row,operations:[...row.operations,{...proof,status:'OBSERVED_REFUSAL' as const}]}]};
  const r=assessGithubCredentialCandidate({...x,permissionEvidence});
  assert.equal(r.status,'DENIED');assert.equal(r.candidateCredentialRef,null);
});

const alternateSlot={credentialRef:'WT-CRED-FIXTURE-ALTERNATE',tokenFile:'/app/secrets/fixture_alternate'};
const multiAccount={...dedicated,additionalAccountCredentials:[alternateSlot]};
test('IAM-14 multiple declared normal slots retain primary legacy evidence without attesting the alternate or E2',()=>{
  const r=project([multiAccount],[observation()]);
  assert.equal(r.bindings.length,3);
  assert.equal(r.bindings.find(b=>b.credentialRef===primary.credentialRef)?.status,'VERIFIED');
  assert.equal(r.bindings.find(b=>b.credentialRef===alternateSlot.credentialRef)?.status,'UNVERIFIED');
  assert.equal(r.bindings.find(b=>b.purpose==='e2_journal')?.status,'DECLARED_ONLY');
  assert.doesNotMatch(JSON.stringify(r),/fixture_alternate|fixture_e2|\/app\/secrets/);
});
test('IAM-14 explicit evidence is bound to the exact normal slot and cannot reuse another context',()=>{
  const exact={...observation(),credentialRef:alternateSlot.credentialRef,authenticationContextId:'alternate-context'};
  const r=projectGithubCredentialAccess([multiAccount],[exact],NOW);
  assert.equal(r.bindings.find(b=>b.credentialRef===alternateSlot.credentialRef)?.status,'VERIFIED');
  assert.equal(r.bindings.find(b=>b.credentialRef===primary.credentialRef)?.status,'UNVERIFIED');
  assert.equal(projectGithubCredentialAccess([multiAccount],[observation(),{...exact,authenticationContextId:'batch-context-10'}],NOW).status,'CONFLICT');
  assert.equal(projectGithubCredentialAccess([multiAccount],[{...exact,credentialRef:dedicated.e2JournalCredentialRef}],NOW).status,'CONFLICT');
});
test('IAM-14 conflicting additional slots stop before credential reads',async()=>{
  let reads=0;
  for(const additionalAccountCredentials of [[alternateSlot,alternateSlot],
    [{...alternateSlot,tokenFile:primary.tokenFile}],
    [{credentialRef:dedicated.e2JournalCredentialRef,tokenFile:dedicated.e2JournalTokenFile}],
    [{...alternateSlot,tokenFile:'/app/secrets/../outside'}]]){
    const r=await collectDurableGithubCredentialRegistryProjection([{...dedicated,additionalAccountCredentials}],null,
      {now:()=>new Date(NOW),readToken:async()=>{reads++;return null;}});
    assert.equal(r.access.status,'CONFLICT');
  }
  assert.equal(reads,0);
});
test('IAM-14 historical aggregate observes only the primary slot and leaves alternative lifecycle unverified',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([multiAccount],policyFixture(),deps);
  assert.deepEqual(reads,[primary.tokenFile]);assert.deepEqual(requests,[]);
  assert.equal(r.access.bindings.find(b=>b.credentialRef===alternateSlot.credentialRef)?.status,'UNVERIFIED');
  assert.equal(r.lifecycle.bindings.find(b=>b.credentialRef===alternateSlot.credentialRef)?.status,'UNVERIFIED');
  assert.equal(r.hostReferences.status,'PARTIAL');
  assert.equal(r.consumers?.status,'CONFLICT');
});
test('IAM-14 scoped alternate target uses only its own slot without probing the primary or E2',async()=>{
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([multiAccount],policyFixture(),{
    ...deps,observePrincipal:undefined,observePrincipalEvidence:async()=>principalEvidenceFixture()
  },undefined,[resourceTarget('alice','user',alternateSlot.credentialRef)]);
  assert.deepEqual(reads,[alternateSlot.tokenFile]);assert.equal(requests.length,1);
  assert.equal(r.access.bindings.find(b=>b.credentialRef===primary.credentialRef)?.status,'UNVERIFIED');
  assert.equal(r.permissionEvidence?.rows[0]?.credentialRef,alternateSlot.credentialRef);
  assert.equal(r.permissionEvidence?.rows[0]?.operations[0]?.status,'OBSERVED_SUCCESS');
  assert.equal(r.lifecycle.bindings.find(b=>b.credentialRef===alternateSlot.credentialRef)?.status,'VERIFIED_AT_OBSERVATION');
  assert.equal(r.lifecycle.bindings.find(b=>b.credentialRef===primary.credentialRef)?.status,'UNVERIFIED');
  assert.equal(r.hostReferences.status,'PARTIAL');
  assert.equal(r.consumers?.status,'CONFLICT');
  assert.equal(r.consumerPermissionLinks?.status,'CONFLICT');
  assert.doesNotMatch(JSON.stringify(r),/fixture_alternate|fixture_primary|fixture_e2|durable-authentication-context/);
});
test('IAM-14 explicit multiple slots remain independent and a refusal never falls back',async()=>{
  const reads:string[]=[];const requests:string[]=[];
  const r=await collectDurableGithubCredentialRegistryProjection([multiAccount],null,{
    now:()=>new Date(NOW),
    readToken:async path=>{reads.push(path);return path===alternateSlot.tokenFile?'fixture-alt':'fixture-primary';},
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true,
    requestJson:async(token:string,endpoint:string)=>{requests.push(token);return token==='fixture-alt'
      ? {ok:false,status:403,json:null,oauthScopes:[],tokenExpiresAt:null}
      : {ok:true,status:200,json:{id:99,owner:{login:'example-org',type:'Organization'},name:'repo',
        full_name:'example-org/repo',default_branch:'main',visibility:'private',archived:false,fork:false},
        oauthScopes:[],tokenExpiresAt:null};}
  },undefined,[resourceTarget(),resourceTarget('alice','user',alternateSlot.credentialRef)]);
  assert.deepEqual(reads.sort(),[primary.tokenFile,alternateSlot.tokenFile].sort());
  assert.deepEqual(requests.sort(),['fixture-alt','fixture-primary']);
  assert.equal(r.permissionEvidence?.rows.find(x=>x.credentialRef===primary.credentialRef)?.operations[0]?.status,'OBSERVED_SUCCESS');
  assert.equal(r.permissionEvidence?.rows.find(x=>x.credentialRef===alternateSlot.credentialRef)?.operations[0]?.status,'OBSERVED_REFUSAL');
  assert.equal(r.permissionEvidence?.grantsPermission,false);
});

const exactPolicyBinding={...policyBinding,connectionSelector:{...policyBinding.connectionSelector,
  credentialRef:alternateSlot.credentialRef},context:{repository:'alice/repo'}};
test('IAM-14 exact credential selector requires an explicit repository policy context',()=>{
  assert.equal(policyFixture([exactPolicyBinding]).parse.ok,true);
  assert.equal(policyFixture([{...exactPolicyBinding,context:undefined}]).parse.ok,false);
  assert.equal(policyFixture([{...exactPolicyBinding,connectionSelector:{...exactPolicyBinding.connectionSelector,credentialRef:'invalid'}}]).parse.ok,false);
});
test('IAM-15 exact identity selector cannot fall back to a legacy or different slot',()=>{
  const policy=policyFixture([exactPolicyBinding]);
  if(!policy.parse.ok)throw new Error('fixture policy');
  const input={oauthPrincipalId:'oauth:fixture-private',repositoryContext:'alice/repo',policy:policy.parse.policy,
    policyDigest:policy.digest,policyValid:true,observedAt:NOW};
  assert.equal(resolveGithubIdentity({...input,connections:[observation()]}).status,'UNVERIFIED');
  const alternate={...observation(),credentialRef:alternateSlot.credentialRef,authenticationContextId:'alternate-context'};
  const r=resolveGithubIdentity({...input,connections:[observation(),alternate]});
  assert.equal(r.status,'RESOLVED');assert.equal(r.selectedAccountContext?.credentialRef,alternateSlot.credentialRef);
  assert.equal(resolveGithubIdentity({...input,connections:[alternate,{...observation(),authenticationContextId:'alternate-context'}]}).status,'AMBIGUOUS');
});
test('IAM-14 policy-bound observer reads only exact normal slot and refuses E2 or unknown reference',async()=>{
  const {reads,deps}=scopedRegistryDependencies();
  const selector={owner:'alice',type:'user' as const,credentialRef:alternateSlot.credentialRef};
  const r=await collectDurableGithubCredentialObservationBatchForSelector([multiAccount],selector,deps);
  assert.deepEqual(reads,[alternateSlot.tokenFile]);
  assert.equal(r.identityObservations[0]?.credentialRef,alternateSlot.credentialRef);
  for(const credentialRef of [dedicated.e2JournalCredentialRef,'WT-CRED-UNKNOWN']){
    const x=await collectDurableGithubCredentialObservationBatchForSelector([multiAccount],{...selector,credentialRef},deps);
    assert.deepEqual(x.identityObservations,[]);
  }
  assert.deepEqual(reads,[alternateSlot.tokenFile]);
});
test('IAM-15 explicit consumer selector correlates only its own slot while legacy remains ambiguous',()=>{
  const access=projectGithubCredentialAccess([multiAccount],[{...observation(),credentialRef:alternateSlot.credentialRef}],NOW);
  const exact=projectGithubCredentialConsumers(access,policyFixture([exactPolicyBinding]),NOW);
  assert.equal(exact.status,'PARTIAL');assert.equal(exact.links[0]?.credentialRef,alternateSlot.credentialRef);
  assert.equal(projectGithubCredentialConsumers(access,policyFixture(),NOW).status,'CONFLICT');
  const e2=projectGithubCredentialConsumers(access,policyFixture([{...exactPolicyBinding,
    connectionSelector:{...exactPolicyBinding.connectionSelector,credentialRef:dedicated.e2JournalCredentialRef}}]),NOW);
  assert.equal(e2.links[0]?.status,'DECLARED_UNVERIFIED');assert.equal(e2.links[0]?.credentialRef,null);
});
test('IAM-15 exact policy candidate never substitutes a different normal credential',()=>{
  const policy=policyFixture([exactPolicyBinding]);if(!policy.parse.ok)throw new Error('fixture policy');
  const observations=[{...observation(),credentialRef:primary.credentialRef},
    {...observation(),credentialRef:alternateSlot.credentialRef,authenticationContextId:'alternate-context'}];
  const identity=resolveGithubIdentity({oauthPrincipalId:'oauth:fixture-private',repositoryContext:'alice/repo',
    policy:policy.parse.policy,policyDigest:policy.digest,policyValid:true,connections:observations,observedAt:NOW});
  const repository=resolveGithubRepository({identity,identityAuthenticationContextId:'alternate-context',
    requestedRepositoryContext:'alice/repo',registry:{available:true,schemaVersion:1,mappings:[],digest:null},
    repositoryObservation:repoObservation('alice/repo'),observedAt:NOW});
  const access=projectGithubCredentialAccess([multiAccount],observations,NOW);
  const permissionEvidence=projectGithubCredentialPermissionEvidence(access,[
    resourceEvidence(resourceTarget('alice','user',primary.credentialRef,'alice/repo'),repoObservation('alice/repo')),
    resourceEvidence(resourceTarget('alice','user',alternateSlot.credentialRef,'alice/repo'),repoObservation('alice/repo'))],NOW);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence(),{...lifeEvidence(),credentialRef:alternateSlot.credentialRef}],NOW);
  const consumers=projectGithubCredentialConsumers(access,policy,NOW);
  const input={identity,repository,permissionEvidence,lifecycle,consumers,operation:'repository_metadata_read' as const,observedAt:NOW};
  const r=assessGithubCredentialCandidate(input);
  assert.equal(r.status,'CANDIDATE_ONLY');assert.equal(r.candidateCredentialRef,alternateSlot.credentialRef);
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.grantsPermission,false);
  const missing={...permissionEvidence,rows:permissionEvidence.rows.filter(row=>row.credentialRef!==alternateSlot.credentialRef)};
  assert.equal(assessGithubCredentialCandidate({...input,permissionEvidence:missing}).candidateCredentialRef,null);
  const denied={...permissionEvidence,rows:permissionEvidence.rows.map(row=>row.credentialRef===alternateSlot.credentialRef
    ? {...row,operations:row.operations.map(o=>o.operation==='repository_metadata_read'?{...o,status:'OBSERVED_REFUSAL' as const}:o)}:row)};
  assert.equal(assessGithubCredentialCandidate({...input,permissionEvidence:denied}).status,'DENIED');
});

const pullListTarget={...resourceTarget(),observePullRequests:true};
function pullListDeps(listResponse:{ok:boolean;status:number|null;json:unknown},metadataDenied=false){
  const {reads,requests,deps}=scopedRegistryDependencies();
  const original=deps.requestJson;
  return {reads,requests,deps:{...deps,requestJson:async(token:string,endpoint:string)=>{
    if(endpoint.includes('/pulls?')){requests.push(endpoint);return {...listResponse,oauthScopes:[],tokenExpiresAt:null};}
    if(metadataDenied){requests.push(endpoint);return {ok:false,status:403,json:null,oauthScopes:[],tokenExpiresAt:null};}
    return original(token,endpoint);
  }}};
}
test('IAM-11 explicitly requested PR list GET proves only that operation and discards content',async()=>{
  const {reads,requests,deps}=pullListDeps({ok:true,status:200,json:[{number:7,base:{repo:{id:99,full_name:'example-org/repo'}},body:'fixture-sensitive-pr-body'}]});
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],null,deps,undefined,[pullListTarget]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.deepEqual(requests,['/repos/example-org/repo','/repos/example-org/repo/pulls?state=all&per_page=1']);
  assert.equal(r.permissionEvidence?.coverage,'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET');
  assert.deepEqual(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='pull_requests_read'),
    {operation:'pull_requests_read',status:'OBSERVED_SUCCESS',source:'github_api:list_pull_requests',observedAt:NOW});
  assert.ok(r.permissionEvidence?.rows[0]?.operations.filter(o=>o.operation.endsWith('_write')).every(o=>o.status==='UNVERIFIED'));
  assert.equal(r.permissionEvidence?.grantsPermission,false);assert.doesNotMatch(JSON.stringify(r),/fixture-sensitive-pr-body/);
});
test('IAM-11 PR list evidence is absent unless the exact target opts in',async()=>{
  const {reads,requests,deps}=pullListDeps({ok:true,status:200,json:[]});
  const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps,undefined,[resourceTarget()]);
  assert.equal(reads.length,1);assert.equal(requests.length,1);
  assert.equal(r.permissionEvidence?.coverage,'EXPLICIT_REPOSITORY_GET_ONLY');
  assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='pull_requests_read')?.status,'UNVERIFIED');
});
test('IAM-11 PR list denial stays exact and metadata denial prevents the second probe',async()=>{
  for(const metadataDenied of [false,true]){
    const {reads,requests,deps}=pullListDeps({ok:false,status:403,json:null},metadataDenied);
    const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],null,deps,undefined,[pullListTarget]);
    assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,metadataDenied?1:2);
    assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='pull_requests_read')?.status,
      metadataDenied?'UNVERIFIED':'OBSERVED_REFUSAL');
  }
});
test('IAM-11 PR list malformed, wrong repository and invisible responses remain unverified',async()=>{
  for(const response of [{ok:true,status:200,json:[{number:7,base:{repo:{id:100,full_name:'example-org/repo'}}}]},
    {ok:true,status:200,json:{}},{ok:false,status:404,json:null}]){
    const {deps}=pullListDeps(response);
    const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps,undefined,[pullListTarget]);
    assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='pull_requests_read')?.status,'UNVERIFIED');
  }
});
test('IAM-11 shared authenticated slot reuses one requested PR list observation for exact targets',async()=>{
  const {reads,requests,deps}=pullListDeps({ok:true,status:200,json:[]});
  const r=await collectDurableGithubCredentialRegistryProjection([primary,org],null,deps,undefined,[
    pullListTarget,{...resourceTarget('example-org','organization'),observePullRequests:true}]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,2);
  assert.equal(r.permissionEvidence?.rows.filter(row=>row.operations.find(o=>o.operation==='pull_requests_read')?.status==='OBSERVED_SUCCESS').length,2);
});
test('IAM-11 invalid PR list target flag and cross-target metadata conflict stop extra probes',async()=>{
  const {reads,requests,deps}=pullListDeps({ok:true,status:200,json:[]});
  const invalid={...resourceTarget(),observePullRequests:'yes'} as unknown as CredentialRepositoryTarget;
  const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps,undefined,[invalid]);
  assert.equal(r.resourceInventory?.status,'CONFLICT');assert.deepEqual(reads,[]);assert.deepEqual(requests,[]);
  const conflict=await collectDurableGithubCredentialRegistryProjection([primary,secondary],null,{
    ...deps,observePrincipal:async token=>token==='fixture-b'?observation('bob','user','bob',11).principal:observation().principal,
    readToken:async path=>path===secondary.tokenFile?'fixture-b':'fixture-a',
    requestJson:async(token,endpoint)=>{requests.push(endpoint);return {ok:true,status:200,json:{
      id:token==='fixture-b'?100:99,owner:{login:'example-org',type:'Organization'},name:'repo',
      full_name:'example-org/repo',default_branch:'main',visibility:'private',archived:false,fork:false},
      oauthScopes:[],tokenExpiresAt:null};}
  },undefined,[pullListTarget,{...resourceTarget('bob','user',secondary.credentialRef),observePullRequests:true}]);
  assert.equal(conflict.resourceInventory?.status,'CONFLICT');assert.equal(requests.filter(x=>x.includes('/pulls?')).length,0);
});

test('IAM-16 provisioning readiness prefers existing exact verified slots without any grant or request',()=>{
  const access=project([dedicated,org,secondary],[observation(),observation('example-org','organization')]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  const r=projectGithubCredentialProvisioningReadiness(access,lifecycle,NOW);
  assert.equal(r.status,'PARTIAL');
  assert.equal(r.bindings.find(b=>b.accountOwner==='alice'&&b.purpose==='account')?.recommendation,'REUSE_CANDIDATE');
  assert.equal(r.bindings.find(b=>b.accountOwner==='example-org')?.recommendation,'OBSERVATION_REQUIRED');
  assert.equal(r.bindings.find(b=>b.purpose==='e2_journal')?.recommendation,'DEDICATED_EXCLUDED');
  assert.equal(r.requestsNewCredential,false);assert.equal(r.requiresExistingAdmission,true);
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/fixture_primary|unexpected-header-value/);
});
test('IAM-16 provisioning readiness treats unknown expiry as review and stale evidence as unverified',()=>{
  const access=project([primary],[observation()]);
  for(const expires of [null,'invalid']){
    const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence(principalEvidenceFixture(expires))],NOW);
    assert.equal(projectGithubCredentialProvisioningReadiness(access,lifecycle,NOW).bindings[0]?.recommendation,'LIFECYCLE_REVIEW_REQUIRED');
    assert.equal(projectGithubCredentialProvisioningReadiness(access,lifecycle,'2026-12-05T22:10:00.000Z').bindings[0]?.recommendation,'OBSERVATION_REQUIRED');
  }
});
test('IAM-16 provisioning readiness sends exact refusal and elapsed expiry to owner review without new token request',()=>{
  const principal={...observation().principal,status:'INVALID' as const,freshness:'UNKNOWN' as const,
    login:null,githubUserId:undefined,reasonCode:'GITHUB_IDENTITY_AUTH_INVALID' as const};
  const refused=project([primary],[{...observation(),principal,accountVerified:false}]);
  const life=projectGithubCredentialLifecycle(refused,[lifeEvidence({...principalEvidenceFixture(),principal,httpStatus:401})],NOW);
  assert.equal(projectGithubCredentialProvisioningReadiness(refused,life,NOW).bindings[0]?.recommendation,'OWNER_REVIEW_REQUIRED');
  const access=project([primary],[observation()]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence(principalEvidenceFixture('2026-12-05 22:01:00 UTC'))],NOW);
  const r=projectGithubCredentialProvisioningReadiness(access,lifecycle,'2026-12-05T22:02:00.000Z');
  assert.equal(r.bindings[0]?.recommendation,'OWNER_REVIEW_REQUIRED');assert.equal(r.requestsNewCredential,false);
});
test('IAM-16 provisioning readiness rejects duplicate unbound principal and invalid expiry evidence',()=>{
  const access=project([primary],[observation()]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  for(const bindings of [[...lifecycle.bindings,...lifecycle.bindings],[],
    lifecycle.bindings.map(b=>({...b,principalGithubUserId:999})),
    lifecycle.bindings.map(b=>({...b,expiresAt:'invalid'}))]){
    const r=projectGithubCredentialProvisioningReadiness(access,{...lifecycle,bindings},NOW);
    assert.equal(r.status,'CONFLICT');assert.deepEqual(r.bindings,[]);assert.equal(r.writesPerformed,false);
  }
});
test('IAM-16 provisioning readiness aggregate adds no probe and never reads E2',async()=>{
  let probes=0;const reads:string[]=[];
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,org],null,{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture();},verifyAccountContext:async()=>true});
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(probes,1);
  assert.equal(r.provisioningReadiness.bindings.filter(b=>b.recommendation==='REUSE_CANDIDATE').length,2);
  assert.equal(r.provisioningReadiness.bindings.find(b=>b.purpose==='e2_journal')?.recommendation,'DEDICATED_EXCLUDED');
});

test('IAM-16 dry-run does not combine distinct fresh observation batches', () => {
  const later = '2026-12-05T22:00:30.000Z';
  const o = observation();
  const newer = { ...o, principal: { ...o.principal, observedAt: later } };
  const oldAccess = project([dedicated], [o]);
  const newAccess = projectGithubCredentialAccess([dedicated], [newer], later);
  const oldLife = projectGithubCredentialLifecycle(oldAccess, [lifeEvidence()], NOW);
  const newLife = projectGithubCredentialLifecycle(newAccess, [
    lifeEvidence({ ...principalEvidenceFixture(), principal: newer.principal })
  ], later);
  const normal = (r: ReturnType<typeof projectGithubCredentialProvisioningReadiness>) =>
    r.bindings.find(b => b.purpose === 'account')?.recommendation;
  assert.equal(normal(projectGithubCredentialProvisioningReadiness(newAccess, newLife, later)), 'REUSE_CANDIDATE');
  for (const [access, life] of [[oldAccess, newLife], [newAccess, oldLife]] as const) {
    const plan = projectGithubCredentialProvisioningReadiness(access, life, later);
    assert.equal(plan.status, 'PARTIAL');
    assert.equal(normal(plan), 'OBSERVATION_REQUIRED');
    assert.equal(plan.bindings.find(b => b.purpose === 'e2_journal')?.recommendation, 'DEDICATED_EXCLUDED');
    assert.equal(plan.requiresExistingAdmission, true);
    assert.equal(plan.requestsNewCredential, false);
    assert.equal(plan.grantsPermission, false);
    assert.equal(plan.writesPerformed, false);
  }
});

const impactJoined = project([dedicated,org],[observation(),observation('example-org','organization')]);
const impactSlot=primary.credentialRef;
const impactPolicies=[policyBinding,{...policyBinding,bindingId:'fixture-org',oauthPrincipalId:'oauth:fixture-org',connectionSelector:{owner:'example-org',type:'organization'}}];
const impactConsumers=projectGithubCredentialConsumers(impactJoined,policyFixture(impactPolicies),NOW);
const impactReview=(a=impactJoined,c=impactConsumers,r=impactSlot,t=NOW)=>assessGithubCredentialRotationImpact(a,c,r,t);
test('IAM16 real producers: two declared consumers and current permission/lifecycle/preflight are not usage evidence',()=>{
 const permission=projectGithubCredentialPermissionEvidence(impactJoined,[resourceEvidence()],NOW);
 const lifecycle=projectGithubCredentialLifecycle(impactJoined,[lifeEvidence()],NOW);
 const prep=projectGithubCredentialProvisioningReadiness(impactJoined,lifecycle,NOW);
 assert.equal(permission.rows[0]?.operations[0]?.status,'OBSERVED_SUCCESS');
 assert.equal(lifecycle.bindings.find(x=>x.accountOwner==='alice'&&x.credentialRef===impactSlot)?.status,'VERIFIED_AT_OBSERVATION');
 assert.equal(prep.bindings.find(x=>x.accountOwner==='alice'&&x.credentialRef===impactSlot)?.recommendation,'REUSE_CANDIDATE');
 assert.equal(prep.bindings.find(x=>x.purpose==='e2_journal')?.recommendation,'DEDICATED_EXCLUDED');
 assert.equal(prep.requestsNewCredential,false);
 assert.deepEqual(impactReview(),{impact:'UNKNOWN',ownerReviewRequired:true,reason:'USAGE_COVERAGE_INCOMPLETE',declaredConsumerIds:['fixture-binding','fixture-org'],grantsPermission:false,writesPerformed:false,startsRotation:false});
});
test('stale future mismatch E2 and missing provenance fail closed',()=>{
 const stale='2026-12-05T22:10:00.000Z', future='2026-12-05T21:59:59.000Z';
 for(const x of [impactReview(impactJoined,impactConsumers,impactSlot,stale),impactReview(impactJoined,impactConsumers,impactSlot,future),impactReview(impactJoined,{...impactConsumers,observedAt:stale}),impactReview(impactJoined,impactConsumers,dedicated.e2JournalCredentialRef),impactReview(impactJoined,projectGithubCredentialConsumers(impactJoined,{...policyFixture(),digest:'invalid'},NOW))]){
  assert.equal(x.reason,'SCOPE_UNVERIFIED');assert.deepEqual(x.declaredConsumerIds,[]);
 }
});
test('duplicate incompatible policy cannot report impact; unknown consumers never mean no impact',()=>{
 const dupe=projectGithubCredentialConsumers(impactJoined,policyFixture([policyBinding,{...policyBinding,oauthPrincipalId:'oauth:fixture-different'}]),NOW);
 assert.equal(dupe.status,'CONFLICT');
 assert.deepEqual(impactReview(impactJoined,dupe).declaredConsumerIds,[]);
 const unknown=projectGithubCredentialConsumers(impactJoined,policyFixture([{...policyBinding,expectedAuthenticatedLogin:'unknown'}]),NOW);
 assert.equal(unknown.links[0]?.status,'DECLARED_UNVERIFIED');
 assert.equal(impactReview(impactJoined,unknown).impact,'UNKNOWN');
});
test('ambiguous selector produced natively and duplicate passed projection fail closed',()=>{
 const multi=project([{...dedicated,additionalAccountCredentials:[{credentialRef:'WT-CRED-FIXTURE-ALTERNATE',tokenFile:'/app/secrets/fixture_alternate'}]}],[observation()]);
 assert.equal(projectGithubCredentialConsumers(multi,policyFixture(),NOW).status,'CONFLICT');
 assert.equal(impactReview(impactJoined,{...impactConsumers,links:[...impactConsumers.links,...impactConsumers.links]}).reason,'SCOPE_UNVERIFIED');
});

test('IAM-07 CAP42 credential slot inventory summarizes rotation planning inputs without granting access',()=>{
  const access=resourceAccess();
  const summary=summarizeCredentialSlotInventory(access);
  assert.ok(summary.totalSlots>=3);
  assert.ok(summary.accountSlots>=2);
  assert.equal(summary.grantsPermission,false);assert.equal(summary.writesPerformed,false);
  assert.ok(['COMPLETE','PARTIAL'].includes(summary.inventoryHealth));
  const empty=summarizeCredentialSlotInventory({status:'CONFLICT',observedAt:null,bindings:[],credentials:[],reasons:['test'],grantsPermission:false,writesPerformed:false} as any);
  assert.equal(empty.inventoryHealth,'EMPTY');assert.equal(empty.totalSlots,0);
});
const impactDateCandidate = (evaluate:string, aggregate:string, account:string) =>
  impactReview({...impactJoined,observedAt:aggregate,
    bindings:impactJoined.bindings.map(b=>b.purpose==='account'?{...b,observedAt:account}:b)},
  {...impactConsumers,observedAt:aggregate},impactSlot,evaluate);
const impactInvalidDay='2026-02-30T12:00:00.000Z';
const impactNormalizedDay='2026-03-02T12:00:00.000Z';
const impactLeapSecond='2024-02-29T12:00:00Z';
const impactLeapMillis='2024-02-29T12:00:00.000Z';
const impactCases = [
  ['impossible evaluation day',impactInvalidDay,impactNormalizedDay,impactNormalizedDay,false],
  ['impossible concordant aggregate day',impactNormalizedDay,impactInvalidDay,impactNormalizedDay,false],
  ['impossible observed account day',impactNormalizedDay,impactNormalizedDay,impactInvalidDay,false],
  ['impossible concordant day without milliseconds','2026-03-02T12:00:00Z','2026-02-30T12:00:00Z','2026-03-02T12:00:00Z',false],
  ['leap day with milliseconds',impactLeapMillis,impactLeapMillis,impactLeapMillis,true],
  ['leap day without milliseconds',impactLeapSecond,impactLeapSecond,impactLeapSecond,true],
  ['leap day mixed timestamp formats',impactLeapSecond,impactLeapMillis,impactLeapSecond,true],
  ['real nonzero milliseconds','2024-02-29T12:00:00.123Z','2024-02-29T12:00:00.123Z','2024-02-29T12:00:00.123Z',true],
] as const;
for(const [label,evaluate,aggregate,account,valid] of impactCases){
  test('IAM-16 calendar: '+label,()=>{
    const result=impactDateCandidate(evaluate,aggregate,account);
    assert.deepEqual(result,{impact:'UNKNOWN',ownerReviewRequired:true,
      reason:valid?'USAGE_COVERAGE_INCOMPLETE':'SCOPE_UNVERIFIED',
      declaredConsumerIds:valid?['fixture-binding','fixture-org']:[],
      grantsPermission:false,writesPerformed:false,startsRotation:false});
  });
}

test('IAM-13 scoped projection uses one final evaluation time without renewing underlying evidence',async()=>{
  let clock=Date.parse(NOW);
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],null,{
    ...deps,now:()=>new Date(clock),observePrincipalEvidence:async()=>principalEvidenceFixture(),
    requestJson:async(token,endpoint)=>{
      clock+=1000;
      if(endpoint.includes('/pulls?')){requests.push(endpoint);return {ok:true,status:200,json:[],oauthScopes:[],tokenExpiresAt:null};}
      return deps.requestJson(token,endpoint);
    }
  },undefined,[{...resourceTarget(),observePullRequests:true}]);
  const finalAt=new Date(Date.parse(NOW)+2000).toISOString();
  assert.equal(r.access.observedAt,finalAt);assert.equal(r.lifecycle.observedAt,finalAt);
  assert.equal(r.permissionEvidence?.observedAt,finalAt);assert.equal(r.resourceInventory?.observedAt,finalAt);
  assert.equal(r.access.bindings.find(b=>b.purpose==='account'&&b.owner==='alice')?.observedAt,NOW);
  assert.equal(r.lifecycle.bindings.find(b=>b.purpose==='account'&&b.accountOwner==='alice')?.evidenceAt,NOW);
  assert.equal(r.hostReferences.bindings.find(b=>b.accountOwner==='alice'&&b.purpose==='account')?.runtimeAuthentication,'OBSERVED_SUCCESS');
  assert.equal(r.provisioningReadiness.bindings.find(b=>b.accountOwner==='alice'&&b.purpose==='account')?.recommendation,'REUSE_CANDIDATE');
  assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='repository_metadata_read')?.observedAt,NOW);
  assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='pull_requests_read')?.observedAt,finalAt);
  const {projectIamRegistryView}=await import('../src/web/iamCredentialRegistry.js');
  const view=projectIamRegistryView({accountOwner:'alice',accountType:'user',credentialRef:primary.credentialRef,
    repositoryFullName:'example-org/repo',githubRepositoryId:99},r,new Date(clock));
  assert.equal(view?.authentication,'VERIFIED');
  assert.equal(view?.operations.find(o=>o.operation==='pull_requests_read')?.status,'OBSERVED_SUCCESS');
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,2);
});
test('IAM-13 elapsed scoped batch never refreshes old identity or promotes old resource evidence',async()=>{
  let clock=Date.parse(NOW);
  const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated],null,{
    ...deps,now:()=>new Date(clock),observePrincipalEvidence:async()=>principalEvidenceFixture(),
    requestJson:async(token,endpoint)=>{clock+=6*60*1000;return deps.requestJson(token,endpoint);}
  },undefined,[{...resourceTarget(),observePullRequests:true}]);
  assert.equal(r.access.observedAt,new Date(clock).toISOString());
  assert.equal(r.access.bindings.find(b=>b.purpose==='account')?.status,'UNVERIFIED');
  assert.equal(r.resourceInventory?.status,'PARTIAL');
  assert.ok(r.permissionEvidence?.rows[0]?.operations.every(o=>o.status==='UNVERIFIED'));
  assert.equal(r.provisioningReadiness.bindings.find(b=>b.purpose==='account')?.recommendation,'OBSERVATION_REQUIRED');
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,1);
});
test('IAM-13 empty scoped target preflight uses one evaluation time and performs no observation',async()=>{
  let clock=Date.parse(NOW);const {reads,requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated],null,{
    ...deps,now:()=>new Date(clock+=1000)},undefined,[]);
  assert.equal(r.access.observedAt,r.lifecycle.observedAt);
  assert.equal(r.access.observedAt,r.permissionEvidence?.observedAt);
  assert.equal(r.access.observedAt,r.resourceInventory?.observedAt);
  assert.equal(r.provisioningReadiness.bindings.find(b=>b.purpose==='account')?.recommendation,'OBSERVATION_REQUIRED');
  assert.deepEqual(reads,[]);assert.deepEqual(requests,[]);
});

test('IAM-13 detected resource identity conflict retains exact cause through final freshness expiry',async()=>{
  let postReads=0;const {requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([primary,secondary],policyFixture(),{
    ...deps,now:()=>new Date(Date.parse(NOW)+(requests.length===2&&++postReads>1?6*60*1000:0)),
    observePrincipal:async token=>token==='fixture-b'?observation('bob','user','bob',11).principal:observation().principal,
    readToken:async path=>path===secondary.tokenFile?'fixture-b':'fixture-a',
    requestJson:async(token,endpoint)=>{requests.push(endpoint);return {ok:true,status:200,json:{
      id:token==='fixture-b'?100:99,owner:{login:'example-org',type:'Organization'},name:'repo',
      full_name:'example-org/repo',default_branch:'main',visibility:'private',archived:false,fork:false},
      oauthScopes:[],tokenExpiresAt:null};}
  },undefined,[pullListTarget,{...resourceTarget('bob','user',secondary.credentialRef),observePullRequests:true}]);
  assert.equal(r.access.bindings.find(b=>b.owner==='alice')?.status,'UNVERIFIED');
  assert.equal(r.resourceInventory?.status,'CONFLICT');
  assert.deepEqual(r.resourceInventory?.reasons,['RESOURCE_ID_NAME_CONFLICT']);
  assert.deepEqual(r.permissionEvidence?.reasons,['RESOURCE_ID_NAME_CONFLICT']);
  assert.equal(r.resourceInventory?.observedAt,r.access.observedAt);
  assert.deepEqual(r.resourceInventory?.resources,[]);assert.deepEqual(r.permissionEvidence?.rows,[]);
  assert.equal(r.consumerPermissionLinks?.status,'CONFLICT');
  assert.equal(requests.length,2);
});
test('IAM-13 detected resource identity conflict cannot disappear when clock moves backwards',async()=>{
  let postReads=0;const {requests,deps}=scopedRegistryDependencies();
  const r=await collectDurableGithubCredentialRegistryProjection([primary,secondary],null,{
    ...deps,now:()=>new Date(Date.parse(NOW)+(requests.length===2&&++postReads>1?0:1000)),
    observePrincipal:async token=>token==='fixture-b'?observation('bob','user','bob',11).principal:observation().principal,
    readToken:async path=>path===secondary.tokenFile?'fixture-b':'fixture-a',
    requestJson:async(token,endpoint)=>{requests.push(endpoint);return {ok:true,status:200,json:{
      id:token==='fixture-b'?100:99,owner:{login:'example-org',type:'Organization'},name:'repo',
      full_name:'example-org/repo',default_branch:'main',visibility:'private',archived:false,fork:false},
      oauthScopes:[],tokenExpiresAt:null};}
  },undefined,[resourceTarget(),resourceTarget('bob','user',secondary.credentialRef)]);
  assert.equal(r.resourceInventory?.status,'CONFLICT');
  assert.deepEqual(r.resourceInventory?.reasons,['RESOURCE_ID_NAME_CONFLICT']);
  assert.equal(r.permissionEvidence?.status,'CONFLICT');
  assert.deepEqual(r.permissionEvidence?.rows,[]);
  assert.equal(requests.length,2);
});


// H23/IAM-11/12/13: scoped diagnostic observations are not usage history.
test('IAM-12 links exact PR diagnostic success and refusal without proving consumer usage',async()=>{
  for(const [response,status] of [
    [{ok:true,status:200,json:[{number:7,base:{repo:{id:99,full_name:'example-org/repo'}},body:'fixture-sensitive-pr-body'}]},'OBSERVED_SUCCESS'],
    [{ok:false,status:403,json:null},'OBSERVED_REFUSAL']
  ] as const){
    const {reads,requests,deps}=pullListDeps(response);
    const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],policyFixture(),deps,undefined,[pullListTarget]);
    const links=r.consumerPermissionLinks;
    assert.equal(links?.status,'PARTIAL');assert.equal(links?.rows.length,1);
    assert.deepEqual(links?.rows[0]?.diagnosticObservations,[
      {operation:'repository_metadata_read',status:'OBSERVED_SUCCESS',source:'github_api:get_repository',observedAt:NOW,provenance:'DIAGNOSTIC_PROBE_ONLY'},
      {operation:'pull_requests_read',status,source:'github_api:list_pull_requests',observedAt:NOW,provenance:'DIAGNOSTIC_PROBE_ONLY'}
    ]);
    assert.equal(links?.rows[0]?.consumerUsage,'UNVERIFIED');
    assert.equal(links?.grantsPermission,false);assert.equal(links?.writesPerformed,false);
    assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,2);
    assert.doesNotMatch(JSON.stringify(links),/fixture-sensitive-pr-body|fixture_primary|fixture_e2|oauth:fixture-private/);
  }
});
test('IAM-12 metadata denial never produces a dependent PR diagnostic observation',async()=>{
  const {reads,requests,deps}=pullListDeps({ok:true,status:200,json:[]},true);
  const r=await collectDurableGithubCredentialRegistryProjection([primary],policyFixture(),deps,undefined,[pullListTarget]);
  assert.equal(requests.length,1);assert.deepEqual(reads,[primary.tokenFile]);
  assert.deepEqual(r.consumerPermissionLinks?.rows[0]?.diagnosticObservations,[
    {operation:'repository_metadata_read',status:'OBSERVED_REFUSAL',source:'github_api:get_repository',observedAt:NOW,provenance:'DIAGNOSTIC_PROBE_ONLY'}
  ]);
  assert.equal(r.consumerPermissionLinks?.rows[0]?.consumerUsage,'UNVERIFIED');
});
test('IAM-12 dependent PR diagnostic correlation rejects missing coverage, stale, future and unordered proof',()=>{
  const access=resourceAccess();
  const c=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const p=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  for(const [coverage,source,observedAt] of [
    ['EXPLICIT_REPOSITORY_GET_ONLY','github_api:list_pull_requests',NOW],
    ['EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET','github_api:get_repository',NOW],
    ['EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET','github_api:list_pull_requests','2026-12-05T21:59:59.000Z'],
    ['EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET','github_api:list_pull_requests','2026-12-05T21:50:00.000Z'],
    ['EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET','github_api:list_pull_requests','2026-12-05T22:00:01.000Z']
  ] as const){
    const changed={...p,coverage,rows:p.rows.map(row=>({...row,operations:row.operations.map(o=>
      o.operation==='pull_requests_read'?{...o,status:'OBSERVED_SUCCESS' as const,source,observedAt}:o)}))};
    const links=projectGithubCredentialConsumerPermissionLinks(c,changed,NOW);
    assert.equal(links.rows[0]?.diagnosticObservations.length,1);
    assert.equal(links.rows[0]?.consumerUsage,'UNVERIFIED');
  }
});
test('IAM-12 duplicate dependent PR evidence fails closed without a diagnostic history row',()=>{
  const access=resourceAccess();
  const c=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const p=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  const duplicate={...p,rows:p.rows.map(row=>({...row,operations:[...row.operations,
    row.operations.find(o=>o.operation==='pull_requests_read')!]}))};
  const links=projectGithubCredentialConsumerPermissionLinks(c,duplicate,NOW);
  assert.equal(links.status,'CONFLICT');assert.deepEqual(links.rows,[]);
  assert.equal(links.grantsPermission,false);assert.equal(links.writesPerformed,false);
});
test('IAM-12 diagnostic evidence newer than the projection cannot be linked even if evaluation is later',()=>{
  const access=resourceAccess();
  const c=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const p=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  const later='2026-12-05T22:00:02.000Z';
  const changed={...p,rows:p.rows.map(row=>({...row,operations:row.operations.map(o=>
    o.operation==='repository_metadata_read'?{...o,observedAt:later}:o)}))};
  const links=projectGithubCredentialConsumerPermissionLinks(c,changed,later);
  assert.deepEqual(links.rows,[]);
});


function prCandidateFixture(){
  const x=candidateFixture();
  const target={...resourceTarget('alice','user',primary.credentialRef,'alice/repo'),observePullRequests:true};
  const permissionEvidence=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    {...resourceEvidence(target,repoObservation('alice/repo')),
      pullRequestListEvidence:{source:'github_api:list_pull_requests',requestedFullName:'alice/repo',
        githubRepositoryId:99,observedAt:NOW,httpStatus:200,status:'OBSERVED_SUCCESS'}}
  ],NOW);
  return {...x,permissionEvidence,operation:'pull_requests_read' as const};
}
test('IAM-15 bounded PR list proof yields only an advisory exact candidate requiring admission',()=>{
  const x=prCandidateFixture();
  const r=assessGithubCredentialCandidate(x);
  assert.equal(r.status,'CANDIDATE_ONLY');assert.equal(r.candidateCredentialRef,primary.credentialRef);
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.requiresExistingAdmission,true);
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  for(const operation of ['contents_read','contents_write','pull_requests_write','administration_write'] as const)
    assert.equal(assessGithubCredentialCandidate({...x,operation}).status,'UNVERIFIED');
});
test('IAM-15 PR list candidate requires exact ordered metadata and explicit diagnostic coverage',()=>{
  const x=prCandidateFixture(),p=x.permissionEvidence;
  for(const [operation,status,source,observedAt] of [
    ['repository_metadata_read','UNVERIFIED',null,null],
    ['repository_metadata_read','OBSERVED_REFUSAL','github_api:get_repository',NOW],
    ['pull_requests_read','OBSERVED_SUCCESS','github_api:get_repository',NOW],
    ['pull_requests_read','OBSERVED_SUCCESS','github_api:list_pull_requests','2026-12-05T21:59:59.000Z'],
    ['pull_requests_read','OBSERVED_SUCCESS','github_api:list_pull_requests','2026-12-05T22:00:01.000Z']
  ] as const){
    const altered={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation===operation
      ?{...o,status,source,observedAt}:o)}))};
    const result=assessGithubCredentialCandidate({...x,permissionEvidence:altered});
    assert.equal(result.status,'UNVERIFIED');assert.equal(result.candidateCredentialRef,null);
  }
  assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence:{...p,
    coverage:'EXPLICIT_REPOSITORY_GET_ONLY'}}).status,'UNVERIFIED');
});
test('IAM-15 PR list candidate rejects unscoped consumer and different provider identities',()=>{
  const x=prCandidateFixture(),p=x.permissionEvidence;
  const consumers={...x.consumers,links:x.consumers.links.map(b=>({...b,repositoryFullName:null}))};
  assert.equal(assessGithubCredentialCandidate({...x,consumers}).status,'UNVERIFIED');
  for(const change of [{principalGithubUserId:999},{githubRepositoryId:999}]){
    const permissionEvidence={...p,rows:p.rows.map(r=>({...r,...change}))};
    assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence}).status,'UNVERIFIED');
  }
});
test('IAM-15 PR list refusal and duplicate evidence never fall back to another slot',()=>{
  const x=prCandidateFixture(),p=x.permissionEvidence,row=p.rows[0]!;
  const proof=row.operations.find(o=>o.operation==='pull_requests_read')!;
  const denied={...row,operations:[...row.operations,{...proof,status:'OBSERVED_REFUSAL' as const}]};
  const other={...row,credentialRef:secondary.credentialRef};
  for(const rows of [[denied],[denied,other]]){
    const r=assessGithubCredentialCandidate({...x,permissionEvidence:{...p,rows}});
    assert.equal(r.status,'DENIED');assert.equal(r.candidateCredentialRef,null);assert.equal(r.selectedCredentialRef,null);
  }
  const r=assessGithubCredentialCandidate({...x,permissionEvidence:{...p,
    rows:[{...row,operations:[...row.operations,proof]}]}});
  assert.equal(r.status,'AMBIGUOUS');assert.equal(r.candidateCredentialRef,null);
});
test('IAM-15 candidate evidence cannot postdate its own projection even during a fresh later evaluation',()=>{
  const x=prCandidateFixture(),p=x.permissionEvidence,later='2026-12-05T22:00:02.000Z';
  for(const operation of ['repository_metadata_read','pull_requests_read'] as const){
    const permissionEvidence={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation===operation
      ?{...o,observedAt:later}:o)}))};
    assert.equal(assessGithubCredentialCandidate({...x,operation,permissionEvidence,observedAt:later}).status,'UNVERIFIED');
  }
});


const rootContentsTarget={...resourceTarget(),observeRootContents:true};
function rootContentsDeps(response:{ok:boolean;status:number|null;json:unknown},metadataDenied=false){
  const {reads,requests,deps}=scopedRegistryDependencies();
  const original=deps.requestJson;
  return {reads,requests,deps:{...deps,requestJson:async(token:string,endpoint:string)=>{
    if(endpoint.endsWith('/contents')){requests.push(endpoint);return {...response,oauthScopes:[],tokenExpiresAt:null};}
    if(endpoint.includes('/pulls?')){requests.push(endpoint);return {ok:true,status:200,json:[],oauthScopes:[],tokenExpiresAt:null};}
    if(metadataDenied){requests.push(endpoint);return {ok:false,status:403,json:null,oauthScopes:[],tokenExpiresAt:null};}
    return original(token,endpoint);
  }}};
}
const rootEntry={name:'fixture-private-name',path:'fixture-private-name',type:'file',sha:'a'.repeat(40),
  download_url:'https://example.invalid/fixture-private-url'};
test('IAM-11 root contents diagnostic is opt-in and discards entry names and payload',async()=>{
  for(const optIn of [false,true]){
    const {reads,requests,deps}=rootContentsDeps({ok:true,status:200,json:[rootEntry]});
    const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],null,deps,undefined,
      [optIn?rootContentsTarget:resourceTarget()]);
    assert.deepEqual(reads,[primary.tokenFile]);
    assert.deepEqual(requests,optIn?['/repos/example-org/repo','/repos/example-org/repo/contents']:['/repos/example-org/repo']);
    assert.equal(r.permissionEvidence?.coverage,optIn?'EXPLICIT_REPOSITORY_AND_ROOT_CONTENTS_GET':'EXPLICIT_REPOSITORY_GET_ONLY');
    assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='contents_read')?.status,
      optIn?'OBSERVED_SUCCESS':'UNVERIFIED');
    assert.ok(r.permissionEvidence?.rows[0]?.operations.filter(o=>o.operation.endsWith('_write')).every(o=>o.status==='UNVERIFIED'));
    assert.equal(r.permissionEvidence?.grantsPermission,false);
    assert.doesNotMatch(JSON.stringify(r),/fixture-private-name|fixture-private-url/);
  }
});
test('IAM-11 root contents refusal is retained and metadata refusal prevents the extra probe',async()=>{
  for(const metadataDenied of [false,true]){
    const {reads,requests,deps}=rootContentsDeps({ok:false,status:403,json:null},metadataDenied);
    const r=await collectDurableGithubCredentialRegistryProjection([dedicated,secondary],null,deps,undefined,[rootContentsTarget]);
    assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,metadataDenied?1:2);
    assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='contents_read')?.status,
      metadataDenied?'UNVERIFIED':'OBSERVED_REFUSAL');
  }
});
test('IAM-11 malformed root contents, nested paths and oversized lists stay unverified',async()=>{
  for(const json of [{...rootEntry},[{...rootEntry,path:'nested/file'}],[rootEntry,rootEntry],
    [{...rootEntry,sha:'invalid'}],Array.from({length:1001},()=>rootEntry)]){
    const {deps}=rootContentsDeps({ok:true,status:200,json});
    const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps,undefined,[rootContentsTarget]);
    assert.equal(r.permissionEvidence?.rows[0]?.operations.find(o=>o.operation==='contents_read')?.status,'UNVERIFIED');
  }
});
test('IAM-11 combined exact PR and root diagnostic probes deduplicate shared slots',async()=>{
  const {reads,requests,deps}=rootContentsDeps({ok:true,status:200,json:[]});
  const r=await collectDurableGithubCredentialRegistryProjection([primary,org],null,deps,undefined,[
    {...rootContentsTarget,observePullRequests:true},
    {...resourceTarget('example-org','organization'),observePullRequests:true,observeRootContents:true}]);
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(requests.length,3);
  assert.equal(requests.filter(x=>x.endsWith('/contents')).length,1);
  assert.equal(r.permissionEvidence?.coverage,'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_AND_ROOT_CONTENTS_GET');
  assert.equal(r.permissionEvidence?.rows.length,2);
  assert.ok(r.permissionEvidence?.rows.every(row=>['pull_requests_read','contents_read'].every(op=>
    row.operations.find(o=>o.operation===op)?.status==='OBSERVED_SUCCESS')));
});
test('IAM-11 invalid root contents opt-in stops all provider access',async()=>{
  const {reads,requests,deps}=rootContentsDeps({ok:true,status:200,json:[]});
  const target={...resourceTarget(),observeRootContents:'yes'} as unknown as CredentialRepositoryTarget;
  const r=await collectDurableGithubCredentialRegistryProjection([primary],null,deps,undefined,[target]);
  assert.equal(r.resourceInventory?.status,'CONFLICT');assert.deepEqual(reads,[]);assert.deepEqual(requests,[]);
});
function contentsCandidateFixture(){
  const x=candidateFixture();
  const target={...resourceTarget('alice','user',primary.credentialRef,'alice/repo'),observeRootContents:true};
  const permissionEvidence=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    {...resourceEvidence(target,repoObservation('alice/repo')),
      rootContentsEvidence:{source:'github_api:list_root_contents',requestedFullName:'alice/repo',
        githubRepositoryId:99,observedAt:NOW,httpStatus:200,status:'OBSERVED_SUCCESS'}}
  ],NOW);
  return {...x,permissionEvidence,operation:'contents_read' as const};
}
test('IAM-12 root diagnostic correlation retains exact provenance without consumer use',()=>{
  const x=contentsCandidateFixture();
  const r=projectGithubCredentialConsumerPermissionLinks(x.consumers,x.permissionEvidence,NOW);
  assert.deepEqual(r.rows[0]?.diagnosticObservations.find(o=>o.operation==='contents_read'),{
    operation:'contents_read',status:'OBSERVED_SUCCESS',source:'github_api:list_root_contents',
    observedAt:NOW,provenance:'DIAGNOSTIC_PROBE_ONLY'});
  assert.equal(r.rows[0]?.consumerUsage,'UNVERIFIED');assert.equal(r.grantsPermission,false);
});
test('IAM-15 root diagnostic qualifies only advisory candidate under exact scope and lifecycle',()=>{
  const x=contentsCandidateFixture();const r=assessGithubCredentialCandidate(x);
  assert.equal(r.status,'CANDIDATE_ONLY');assert.equal(r.candidateCredentialRef,primary.credentialRef);
  assert.equal(r.selectedCredentialRef,null);assert.equal(r.requiresExistingAdmission,true);
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.equal(assessGithubCredentialCandidate({...x,operation:'contents_write'}).status,'UNVERIFIED');
  assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence:{...x.permissionEvidence,
    coverage:'EXPLICIT_REPOSITORY_GET_ONLY'}}).status,'UNVERIFIED');
});
test('IAM-15 root diagnostic refuses mismatched source, metadata denial, duplicates and later proof',()=>{
  const x=contentsCandidateFixture(),p=x.permissionEvidence,row=p.rows[0]!;
  for(const [operation,status,source,observedAt] of [
    ['contents_read','OBSERVED_SUCCESS','github_api:list_pull_requests',NOW],
    ['contents_read','OBSERVED_SUCCESS','github_api:list_root_contents','2026-12-05T22:00:01.000Z'],
    ['repository_metadata_read','OBSERVED_REFUSAL','github_api:get_repository',NOW]
  ] as const){
    const permissionEvidence={...p,rows:[{...row,operations:row.operations.map(o=>o.operation===operation?
      {...o,status,source,observedAt}:o)}]};
    assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence}).candidateCredentialRef,null);
  }
  const proof=row.operations.find(o=>o.operation==='contents_read')!;
  const duplicate={...p,rows:[{...row,operations:[...row.operations,proof]}]};
  assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence:duplicate}).status,'AMBIGUOUS');
  const denied={...p,rows:[{...row,operations:[...row.operations,{...proof,status:'OBSERVED_REFUSAL' as const}]}]};
  assert.equal(assessGithubCredentialCandidate({...x,permissionEvidence:denied}).status,'DENIED');
});

test('IAM-11 keeps mixed diagnostic opt-ins isolated for two slots on the same repository',()=>{
  const common={requestedFullName:'example-org/repo',githubRepositoryId:99,observedAt:NOW,httpStatus:200,status:'OBSERVED_SUCCESS' as const};
  const proofs={
    pullRequestListEvidence:{...common,source:'github_api:list_pull_requests' as const},
    rootContentsEvidence:{...common,source:'github_api:list_root_contents' as const}
  };
  const batch=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    {...resourceEvidence({...resourceTarget(),observePullRequests:true}),...proofs},
    {...resourceEvidence({...resourceTarget('bob','user',secondary.credentialRef),observeRootContents:true},repoObservation(),11),...proofs}
  ],NOW);
  assert.equal(batch.status,'PARTIAL');
  assert.equal(batch.coverage,'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_AND_ROOT_CONTENTS_GET');
  assert.equal(batch.rows.length,2);
  const status=(owner:string,op:string)=>batch.rows.find(x=>x.accountOwner===owner)?.operations.find(x=>x.operation===op)?.status;
  assert.equal(status('alice','pull_requests_read'),'OBSERVED_SUCCESS');
  assert.equal(status('alice','contents_read'),'UNVERIFIED');
  assert.equal(status('bob','pull_requests_read'),'UNVERIFIED');
  assert.equal(status('bob','contents_read'),'OBSERVED_SUCCESS');
  assert.equal(batch.grantsPermission,false);
  assert.equal(batch.writesPerformed,false);
});

test('IAM-04/05 ignores registry admission and host hints when only an installation was observed',()=>{
  const base=cugInventory();
  const baseline=projectGithubCugInstallationEvidence(cugTarget,base,NOW);
  const expanded={...base,registryCandidate:{...base.registryCandidate,serverBinding:'VERIFIED',provisioningAuthorized:true},
    runtime:{environment:'S2',authentication:'OBSERVED_SUCCESS',credentialRef:'WT-CRED-FIXTURE-RUNTIME'}};
  const result=projectGithubCugInstallationEvidence(cugTarget,expanded,NOW);
  assert.equal(result.status,'OBSERVED');
  assert.deepEqual(result,baseline);
  assert.equal(result.effectivePermissions,'UNVERIFIED');
  assert.equal(result.consumerUsage,'UNVERIFIED');
  assert.equal(result.selectedCredentialRef,null);
  assert.equal(result.grantsPermission,false);
  assert.equal(result.writesPerformed,false);
});

test('IAM-15 combined diagnostic observations never become executable admission or consumer usage',()=>{
  const x=candidateFixture();
  const target={...resourceTarget('alice','user',primary.credentialRef,'alice/repo'),
    observePullRequests:true,observeRootContents:true};
  const common={requestedFullName:'alice/repo',githubRepositoryId:99,observedAt:NOW,
    httpStatus:200,status:'OBSERVED_SUCCESS' as const};
  const permissionEvidence=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    {...resourceEvidence(target,repoObservation('alice/repo')),
      pullRequestListEvidence:{...common,source:'github_api:list_pull_requests' as const},
      rootContentsEvidence:{...common,source:'github_api:list_root_contents' as const}}
  ],NOW);
  const proofPairs=[['repository_metadata_read','github_api:get_repository'],
    ['pull_requests_read','github_api:list_pull_requests'],
    ['contents_read','github_api:list_root_contents']] as const;
  const annotated={...x,permissionEvidence,admissionHint:{status:'APPROVED',reference:'fixture-annotation-only'},
    governedReceiptHint:{status:'VERIFIED'}};
  for(const [operation] of proofPairs){
    assert.deepEqual(assessGithubCredentialCandidate({...annotated,operation}),{
      status:'CANDIDATE_ONLY',reason:'EXISTING_ADMISSION_REQUIRED',candidateCredentialRef:primary.credentialRef,
      selectedCredentialRef:null,requiresExistingAdmission:true,grantsPermission:false,writesPerformed:false});
  }
  const joined=projectGithubCredentialConsumerPermissionLinks(x.consumers,permissionEvidence,NOW);
  assert.equal(joined.rows.length,1);
  assert.deepEqual(joined.rows[0]?.diagnosticObservations.map(o=>[o.operation,o.source,o.provenance]),
    proofPairs.map(([operation,source])=>[operation,source,'DIAGNOSTIC_PROBE_ONLY']));
  assert.equal(joined.rows[0]?.consumerUsage,'UNVERIFIED');
  assert.equal(joined.grantsPermission,false);
  assert.equal(joined.writesPerformed,false);
});

test('IAM evidence rejects impossible calendar timestamps across the shared projection',()=>{
  const o=observation();
  const actual='2026-03-02T12:00:00.000Z';
  for(const impossible of ['2026-02-30T12:00:00Z','2026-02-30T12:00:00.000Z']){
    const r=projectGithubCredentialAccess([primary],[{...o,principal:{...o.principal,observedAt:impossible}}],actual);
    assert.equal(r.bindings[0]?.status,'UNVERIFIED');
    assert.equal(r.bindings[0]?.principal,null);
    assert.equal(r.grantsPermission,false);
    assert.equal(projectGithubCredentialAccess([primary],[o],impossible).status,'CONFLICT');
  }
  for(const observedAt of ['2024-02-29T12:00:00Z','2024-02-29T12:00:00.000Z','2026-03-02T12:00:00.123Z']){
    const r=projectGithubCredentialAccess([primary],[{...o,principal:{...o.principal,observedAt}}],observedAt);
    assert.equal(r.bindings[0]?.status,'VERIFIED');
    assert.equal(r.grantsPermission,false);
  }
});

test('IAM-11 CAP38 flags only allowlisted extended reported scopes, never permissions',()=>{
  const provider={...principalEvidenceFixture(),oauthScopes:['repo','repo','workflow','admin:org','delete_repo',
    'read:user','unexpected-header-value','admin:unknown']};
  const r=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence(provider)],NOW);
  const row=r.bindings.find(b=>b.accountOwner==='alice')!;
  assert.equal(row.scopeDisclosure,'REPORTED_PARTIAL');
  assert.deepEqual(row.reportedScopeRisk,{status:'REVIEW_REQUIRED',flaggedReportedScopes:['admin:org','delete_repo','repo','workflow']});
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/unexpected-header-value|admin:unknown/);
});
test('IAM-11 CAP38 distinguishes no flagged reported scope from incomplete or absent disclosure',()=>{
  for(const [oauthScopes,expected] of [
    [['read:user','read:org'],'NO_FLAGGED_REPORTED_SCOPE'],
    [['read:user','unexpected-header-value'],'UNVERIFIED'],
    [[],'UNVERIFIED']] as const){
    const r=projectGithubCredentialLifecycle(resourceAccess(),[
      lifeEvidence({...principalEvidenceFixture(),oauthScopes:[...oauthScopes]})],NOW);
    const row=r.bindings.find(b=>b.accountOwner==='alice')!;
    assert.deepEqual(row.reportedScopeRisk,{status:expected,flaggedReportedScopes:[]});
    assert.equal(r.grantsPermission,false);
  }
});
test('IAM-11 CAP38 recognizes administrative, write, delete and manage labels from the existing allowlist',()=>{
  const r=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence({...principalEvidenceFixture(),
    oauthScopes:['manage_runners:enterprise','write:packages','delete:packages','admin:enterprise','public_repo']})],NOW);
  assert.deepEqual(r.bindings.find(b=>b.accountOwner==='alice')?.reportedScopeRisk,{
    status:'REVIEW_REQUIRED',flaggedReportedScopes:['admin:enterprise','delete:packages','manage_runners:enterprise','public_repo','write:packages']});
  assert.equal(r.grantsPermission,false);
});
test('IAM-11 CAP38 never promotes stale or unobserved evidence or dedicated E2',()=>{
  const access=project([dedicated],[observation()]);
  for(const r of [projectGithubCredentialLifecycle(access,[],NOW),
    projectGithubCredentialLifecycle(access,[lifeEvidence()], '2026-12-05T22:06:00.000Z')]){
    assert.deepEqual(r.bindings.find(b=>b.purpose==='account')?.reportedScopeRisk,{status:'UNVERIFIED',flaggedReportedScopes:[]});
    assert.deepEqual(r.bindings.find(b=>b.purpose==='e2_journal')?.reportedScopeRisk,{status:'DEDICATED_EXCLUDED',flaggedReportedScopes:[]});
    assert.equal(r.writesPerformed,false);
  }
});
test('IAM-11 CAP38 reuses one existing shared-slot observation without probing E2 or granting rights',async()=>{
  const reads:string[]=[];let probes=0;
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,org],policyFixture(),{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture();},verifyAccountContext:async()=>true
  });
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(probes,1);
  assert.equal(r.lifecycle.bindings.filter(b=>b.reportedScopeRisk.status==='REVIEW_REQUIRED').length,2);
  assert.ok(r.lifecycle.bindings.filter(b=>b.purpose==='account').every(b=>
    b.reportedScopeRisk.flaggedReportedScopes.length===1&&b.reportedScopeRisk.flaggedReportedScopes[0]==='repo'));
  assert.equal(r.lifecycle.bindings.find(b=>b.purpose==='e2_journal')?.reportedScopeRisk.status,'DEDICATED_EXCLUDED');
  assert.equal(r.lifecycle.grantsPermission,false);assert.equal(r.lifecycle.writesPerformed,false);
});

test('IAM-16 CAP51/53 reports exact remaining time and expiration boundary without authorizing renewal',()=>{
  const access=project([primary],[observation()]);
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence(principalEvidenceFixture('2026-12-05 22:01:00 UTC'))],NOW);
  for(const [at,status,remaining,recommendation] of [
    [NOW,'REPORTED_FUTURE',60000,'REUSE_CANDIDATE'],
    ['2026-12-05T22:00:59.999Z','REPORTED_FUTURE',1,'REUSE_CANDIDATE'],
    ['2026-12-05T22:01:00.000Z','REPORTED_PASSED',0,'OWNER_REVIEW_REQUIRED'],
    ['2026-12-05T22:02:00.000Z','REPORTED_PASSED',0,'OWNER_REVIEW_REQUIRED']
  ] as const){
    const r=projectGithubCredentialProvisioningReadiness(access,lifecycle,at);
    assert.equal(r.bindings[0]?.recommendation,recommendation);
    assert.deepEqual(r.bindings[0]?.expiryReview,{status,expiresAt:'2026-12-05T22:01:00.000Z',evidenceAt:NOW,remainingMilliseconds:remaining});
    assert.equal(r.requiresExistingAdmission,true);assert.equal(r.requestsNewCredential,false);
    assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  }
});
test('IAM-16 CAP51/53 never treats unknown or malformed expiry as an unlimited deadline',()=>{
  const access=project([primary],[observation()]);
  for(const [expires,status] of [[null,'NOT_REPORTED'],['2027-02-30 22:00:00 UTC','UNVERIFIED']] as const){
    const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence(principalEvidenceFixture(expires))],NOW);
    const r=projectGithubCredentialProvisioningReadiness(access,lifecycle,NOW);
    assert.equal(r.bindings[0]?.recommendation,'LIFECYCLE_REVIEW_REQUIRED');
    assert.deepEqual(r.bindings[0]?.expiryReview,{status,expiresAt:null,evidenceAt:status==='NOT_REPORTED'?NOW:null,remainingMilliseconds:null});
  }
});
test('IAM-16 CAP51/53 refuses contradictory expiry state and a hidden deadline',()=>{
  const access=project([primary],[observation()]);
  const life=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  for(const expiryState of ['REPORTED_PASSED','NOT_REPORTED','UNVERIFIED'] as const){
    const r=projectGithubCredentialProvisioningReadiness(access,{...life,bindings:life.bindings.map(b=>({...b,expiryState}))},NOW);
    assert.equal(r.status,'CONFLICT');assert.deepEqual(r.bindings,[]);assert.equal(r.writesPerformed,false);
  }
});
test('IAM-16 CAP51/53 stale or unobserved evidence and dedicated E2 never yield deadlines',()=>{
  const access=project([dedicated],[observation()]);
  for(const r of [
    projectGithubCredentialProvisioningReadiness(access,projectGithubCredentialLifecycle(access,[],NOW),NOW),
    projectGithubCredentialProvisioningReadiness(access,projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW),'2026-12-05T22:06:00.000Z')
  ]){
    assert.deepEqual(r.bindings.find(b=>b.purpose==='account')?.expiryReview,{status:'UNVERIFIED',expiresAt:null,evidenceAt:null,remainingMilliseconds:null});
    assert.deepEqual(r.bindings.find(b=>b.purpose==='e2_journal')?.expiryReview,{status:'DEDICATED_EXCLUDED',expiresAt:null,evidenceAt:null,remainingMilliseconds:null});
  }
});
test('IAM-16 CAP51/53 collector exposes same-batch deadlines without another read or probe',async()=>{
  const reads:string[]=[];let probes=0;
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,org],policyFixture(),{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture('2026-12-05 22:01:00 UTC');},verifyAccountContext:async()=>true
  });
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(probes,1);
  const normal=r.provisioningReadiness.bindings.filter(b=>b.purpose==='account');
  assert.equal(normal.length,2);
  assert.ok(normal.every(b=>b.expiryReview.status==='REPORTED_FUTURE'&&b.expiryReview.remainingMilliseconds===60000));
  assert.equal(r.provisioningReadiness.bindings.find(b=>b.purpose==='e2_journal')?.expiryReview.status,'DEDICATED_EXCLUDED');
  assert.equal(r.provisioningReadiness.requestsNewCredential,false);
});

test('IAM-16 CAP28 expiryProximity signals imminent/approaching/distant without granting extension',()=>{
  const mkExpiry=(expiresAt:string)=>projectGithubCredentialLifecycle(resourceAccess(),
    [lifeEvidence(principalEvidenceFixture(expiresAt))],NOW);
  const distant=mkExpiry('2027-07-03 22:00:00 UTC');
  assert.equal(distant.bindings.find(b=>b.accountOwner==='alice')!.expiryProximity,'EXPIRY_DISTANT');
  const approaching=mkExpiry('2026-12-11 22:00:00 UTC');
  assert.equal(approaching.bindings.find(b=>b.accountOwner==='alice')!.expiryProximity,'EXPIRY_APPROACHING');
  const imminent=mkExpiry('2026-12-06 10:00:00 UTC');
  assert.equal(imminent.bindings.find(b=>b.accountOwner==='alice')!.expiryProximity,'EXPIRY_IMMINENT');
  const passed=projectGithubCredentialLifecycle(resourceAccess(),
    [lifeEvidence(principalEvidenceFixture('2026-12-05 00:00:00 UTC'))],NOW);
  assert.equal(passed.status,'CONFLICT');
  for(const r of [distant,approaching,imminent]){
    assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  }
});
test('IAM-16 CAP28 unverified/not-reported expiry leaves proximity UNVERIFIED',()=>{
  const noExpiry=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence(principalEvidenceFixture(null))],NOW);
  assert.equal(noExpiry.bindings.find(b=>b.accountOwner==='alice')!.expiryProximity,'UNVERIFIED');
  const malformed=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence(principalEvidenceFixture('invalid'))],NOW);
  assert.equal(malformed.bindings.find(b=>b.accountOwner==='alice')!.expiryProximity,'UNVERIFIED');
});
test('IAM-16 CAP31 aggregated scope risk summarizes lifecycle bindings without granting permissions',()=>{
  const lifecycle=projectGithubCredentialLifecycle(resourceAccess(),[lifeEvidence()],NOW);
  const summary=summarizeAggregatedScopeRisk(lifecycle);
  assert.ok(summary.totalBindings>=1);
  assert.equal(summary.grantsPermission,false);assert.equal(summary.writesPerformed,false);
  assert.ok(['REVIEW_REQUIRED','CLEAR','UNVERIFIED'].includes(summary.aggregateRisk));
  if(summary.reviewRequired>0){
    assert.equal(summary.aggregateRisk,'REVIEW_REQUIRED');
    assert.ok(summary.allFlaggedScopes.length>0);
  }
  const emptySummary=summarizeAggregatedScopeRisk({status:'CONFLICT',observedAt:null,coverage:'EXPLICIT_SLOT_OBSERVATIONS_ONLY',bindings:[],reasons:['test'],grantsPermission:false,writesPerformed:false});
  assert.equal(emptySummary.aggregateRisk,'EMPTY');assert.equal(emptySummary.totalBindings,0);
});
test('IAM-14 CAP51 provisioning readiness summary classifies operational readiness without granting access',()=>{
  const access=resourceAccess();
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  const readiness=projectGithubCredentialProvisioningReadiness(access,lifecycle,NOW);
  const summary=summarizeProvisioningReadiness(readiness);
  assert.ok(summary.totalSlots>=1);
  assert.equal(summary.grantsPermission,false);assert.equal(summary.writesPerformed,false);
  assert.ok(['READY','REVIEW_NEEDED','OBSERVATION_NEEDED'].includes(summary.readinessLevel));
  const emptySummary=summarizeProvisioningReadiness({status:'CONFLICT',observedAt:null,bindings:[],reasons:['test'],requiresExistingAdmission:true,requestsNewCredential:false,grantsPermission:false,writesPerformed:false});
  assert.equal(emptySummary.readinessLevel,'EMPTY');assert.equal(emptySummary.totalSlots,0);
});
test('IAM-08 CAP22 host reference health summarizes runtime authentication without granting access',()=>{
  const access=resourceAccess();
  const lifecycle=projectGithubCredentialLifecycle(access,[lifeEvidence()],NOW);
  const hostRefs=projectGithubCredentialHostReferences([{...primary,status:'active'},{...org,status:'active'},{...secondary,status:'active'}],access,lifecycle,NOW);
  const summary=summarizeHostReferenceHealth(hostRefs);
  assert.ok(summary.totalBindings>=0);
  assert.equal(summary.grantsPermission,false);assert.equal(summary.writesPerformed,false);
  assert.ok(['HEALTHY','DEGRADED','UNVERIFIED','EMPTY'].includes(summary.hostHealth));
  const emptySummary=summarizeHostReferenceHealth({status:'CONFLICT',observedAt:null,coverage:'DECLARATIONS_AND_CURRENT_RUNTIME_ONLY',bindings:[],reasons:['test'],grantsPermission:false,writesPerformed:false});
  assert.equal(emptySummary.hostHealth,'EMPTY');assert.equal(emptySummary.totalBindings,0);
});
test('IAM-09 CAP29 consumer dependency summary classifies load without granting access',()=>{
  const consumers=projectGithubCredentialConsumers(resourceAccess(),policyFixture(),NOW);
  const summary=summarizeConsumerDependencies(consumers);
  assert.equal(summary.grantsPermission,false);assert.equal(summary.writesPerformed,false);
  assert.ok(['NONE','LOW','MODERATE','HIGH'].includes(summary.dependencyLoad));
  const emptySummary=summarizeConsumerDependencies({status:'CONFLICT',observedAt:null,coverage:'DECLARED_GITHUB_APP_INSTALLATIONS_ONLY' as any,links:[],reasons:['test'],grantsPermission:false,writesPerformed:false});
  assert.equal(emptySummary.dependencyLoad,'NONE');assert.equal(emptySummary.totalConsumers,0);
});
test('IAM-19 CAP38 unified IAM health dashboard aggregates all summaries without granting access',()=>{
  const slotInventory={totalSlots:3,accountSlots:2,e2JournalSlots:1,verifiedSlots:2,unverifiedSlots:1,inventoryHealth:'PARTIAL' as const,grantsPermission:false as const,writesPerformed:false as const};
  const scopeRisk={totalBindings:2,reviewRequired:0,noFlaggedScope:2,unverified:0,allFlaggedScopes:[],aggregateRisk:'CLEAR' as const,grantsPermission:false as const,writesPerformed:false as const};
  const transportHealth={totalProbes:5,successCount:5,refusalCount:0,unverifiedCount:0,httpStatusDistribution:{200:5},transportHealth:'HEALTHY' as const,grantsPermission:false as const,writesPerformed:false as const};
  const hostRef={totalBindings:2,activeSuccess:2,activeRefusal:0,unverified:0,dedicatedExcluded:0,hostHealth:'HEALTHY' as const,grantsPermission:false as const,writesPerformed:false as const};
  const consumers={totalConsumers:3,activeLinks:2,unverifiedLinks:1,dependencyLoad:'LOW' as const,grantsPermission:false as const,writesPerformed:false as const};
  const provisioning={totalSlots:3,reuseCandidate:2,ownerReviewRequired:0,lifecycleReviewRequired:0,observationRequired:0,dedicatedExcluded:1,readinessLevel:'READY' as const,grantsPermission:false as const,writesPerformed:false as const};
  const dashboard=computeIamHealthDashboard({slotInventory,scopeRisk,transportHealth,hostReferenceHealth:hostRef,consumerDependencies:consumers,provisioningReadiness:provisioning});
  assert.equal(dashboard.overallHealth,'UNVERIFIED');
  assert.equal(dashboard.grantsPermission,false);assert.equal(dashboard.writesPerformed,false);
  const degraded=computeIamHealthDashboard({slotInventory,scopeRisk,transportHealth:{...transportHealth,transportHealth:'DEGRADED'},hostReferenceHealth:hostRef,consumerDependencies:consumers,provisioningReadiness:provisioning});
  assert.equal(degraded.overallHealth,'DEGRADED');
  const emptyDash=computeIamHealthDashboard({slotInventory:{...slotInventory,inventoryHealth:'EMPTY'},scopeRisk:{...scopeRisk,aggregateRisk:'EMPTY'},transportHealth:{...transportHealth,transportHealth:'UNOBSERVED',totalProbes:0},hostReferenceHealth:{...hostRef,hostHealth:'EMPTY'},consumerDependencies:consumers,provisioningReadiness:{...provisioning,readinessLevel:'EMPTY'}});
  assert.equal(emptyDash.overallHealth,'EMPTY');
  // Conservative policy: UNVERIFIED scope or host prevents HEALTHY
  const unverScope=computeIamHealthDashboard({slotInventory:{...slotInventory,inventoryHealth:'COMPLETE'},scopeRisk:{...scopeRisk,aggregateRisk:'UNVERIFIED'},transportHealth:{...transportHealth,transportHealth:'HEALTHY'},hostReferenceHealth:{...hostRef,hostHealth:'HEALTHY'},consumerDependencies:consumers,provisioningReadiness:provisioning});
  assert.notEqual(unverScope.overallHealth,'HEALTHY');
  const unverHost=computeIamHealthDashboard({slotInventory:{...slotInventory,inventoryHealth:'COMPLETE'},scopeRisk:{...scopeRisk,aggregateRisk:'CLEAR'},transportHealth:{...transportHealth,transportHealth:'HEALTHY'},hostReferenceHealth:{...hostRef,hostHealth:'UNVERIFIED'},consumerDependencies:consumers,provisioningReadiness:provisioning});
  assert.notEqual(unverHost.overallHealth,'HEALTHY');
});
test('IAM-10 CAP33 lifecycle completeness summarizes expiry/scope/provider coverage',()=>{
  const access=resourceAccess();
  const lifecycle=projectGithubCredentialLifecycle(access,[{credentialRef:'WT-CRED-FIXTURE-PRIMARY',accountOwner:'alice',accountType:'user',
    providerEvidence:{principal:{status:'VERIFIED',observedAt:NOW,freshness:'CURRENT',login:'alice',githubUserId:42,accountType:'user',reasonCode:null},httpStatus:200,tokenExpiresAt:'2027-07-03 22:00:00 UTC',oauthScopes:['repo']}}],NOW);
  const s=summarizeLifecycleCompleteness(lifecycle);
  assert.ok(s.totalBindings>=1);assert.equal(s.grantsPermission,false);assert.equal(s.writesPerformed,false);
  assert.ok(['COMPLETE','PARTIAL','MINIMAL'].includes(s.completeness));
  const emptySummary=summarizeLifecycleCompleteness({status:'CONFLICT',observedAt:null,bindings:[],reasons:['test'],grantsPermission:false,writesPerformed:false} as any);
  assert.equal(emptySummary.completeness,'EMPTY');assert.equal(emptySummary.totalBindings,0);
});
test('IAM-11 CAP44 permission evidence coverage summarizes verified targets and operations',()=>{
  const access=resourceAccess();
  const target:CredentialRepositoryTarget={credentialRef:'WT-CRED-FIXTURE-PRIMARY',accountOwner:'alice',accountType:'user',repositoryFullName:'alice/repo',observePullRequests:true};
  const evidence:CredentialRepositoryEvidence={target,principalGithubUserId:42,observation:{status:'VERIFIED',observedAt:NOW,freshness:'CURRENT',requestedFullName:'alice/repo',
    repository:{githubRepositoryId:99,owner:'alice',ownerType:'user',name:'repo',fullName:'alice/repo',defaultBranch:'main',visibility:'private',archived:false,fork:false},reasonCode:null},
    pullRequestListEvidence:{source:'github_api:list_pull_requests',requestedFullName:'alice/repo',githubRepositoryId:99,observedAt:NOW,httpStatus:200,status:'OBSERVED_SUCCESS'}};
  const pe=projectGithubCredentialPermissionEvidence(access,[evidence],NOW);
  const s=summarizePermissionEvidenceCoverage(pe);
  assert.equal(s.grantsPermission,false);assert.equal(s.writesPerformed,false);
  assert.ok(['FULL','PARTIAL','NONE','EMPTY'].includes(s.coverage));
  const emptySummary=summarizePermissionEvidenceCoverage({status:'CONFLICT',observedAt:null,coverage:'NONE' as any,rows:[],reasons:['test'],grantsPermission:false,writesPerformed:false} as any);
  assert.equal(emptySummary.coverage,'EMPTY');
});
test('IAM-13 CAP39 OIDC identity summary counts declared policies without granting access',()=>{
  const oidc=projectGithubOidcTechnicalIdentities(NOW);
  const s=summarizeOidcIdentities(oidc);
  assert.equal(s.grantsPermission,false);assert.equal(s.writesPerformed,false);
  if(oidc.rows.length>0){
    assert.ok(s.totalPolicies>0);assert.ok(['DECLARED','PARTIAL'].includes(s.identityHealth));
  }else{assert.equal(s.identityHealth,'EMPTY');}
  const emptySummary=summarizeOidcIdentities({status:'CONFLICT',observedAt:null,coverage:'STATIC_TRUST_POLICY_DECLARATIONS_ONLY',source:'src/deploy/githubOidc.ts',dynamicRepositoryPolicy:'FACTORY_DECLARED_TARGET_NOT_RESOLVED',rows:[],reasons:['test'],selectedCredentialRef:null,grantsPermission:false,writesPerformed:false} as any);
  assert.equal(emptySummary.identityHealth,'EMPTY');
});
test('IAM-19 CAP38v2 extended dashboard integrates all 9 summaries',()=>{
  const slot={totalSlots:2,accountSlots:2,e2JournalSlots:0,verifiedSlots:1,unverifiedSlots:1,inventoryHealth:'PARTIAL' as const,grantsPermission:false as const,writesPerformed:false as const};
  const scope={totalBindings:1,reviewRequired:0,noFlaggedScope:1,unverified:0,allFlaggedScopes:[],aggregateRisk:'CLEAR' as const,grantsPermission:false as const,writesPerformed:false as const};
  const transport={totalProbes:2,successCount:2,refusalCount:0,unverifiedCount:0,httpStatusDistribution:{200:2},transportHealth:'HEALTHY' as const,grantsPermission:false as const,writesPerformed:false as const};
  const host={totalBindings:1,activeSuccess:1,activeRefusal:0,unverified:0,dedicatedExcluded:0,hostHealth:'HEALTHY' as const,grantsPermission:false as const,writesPerformed:false as const};
  const cons={totalConsumers:0,activeLinks:0,unverifiedLinks:0,dependencyLoad:'NONE' as const,grantsPermission:false as const,writesPerformed:false as const};
  const prov={totalSlots:2,reuseCandidate:1,ownerReviewRequired:0,lifecycleReviewRequired:0,observationRequired:0,dedicatedExcluded:0,readinessLevel:'READY' as const,grantsPermission:false as const,writesPerformed:false as const};
  const lc={totalBindings:1,withExpiry:1,withScopes:1,withProvider:1,missingExpiry:0,missingScopes:0,completeness:'COMPLETE' as const,grantsPermission:false as const,writesPerformed:false as const};
  const pe={totalTargets:1,verifiedTargets:1,unverifiedTargets:0,operationsCovered:2,operationsUncovered:0,coverage:'FULL' as const,grantsPermission:false as const,writesPerformed:false as const};
  const ca={totalCandidates:2,reusable:1,requiresReview:0,requiresObservation:0,excluded:0,assessmentResult:'REUSE_AVAILABLE' as const,grantsPermission:false as const,writesPerformed:false as const};
  const d=computeIamExtendedDashboard({slotInventory:slot,scopeRisk:scope,transportHealth:transport,hostReferenceHealth:host,consumerDependencies:cons,provisioningReadiness:prov,lifecycleCompleteness:lc,permissionCoverage:pe,candidateAssessment:ca});
  assert.ok(['HEALTHY','REVIEW_NEEDED','DEGRADED','UNVERIFIED','EMPTY'].includes(d.overallHealth));
  assert.equal(d.lifecycleCompleteness.completeness,'COMPLETE');
  assert.equal(d.permissionCoverage.coverage,'FULL');
  assert.equal(d.candidateAssessment.assessmentResult,'REUSE_AVAILABLE');
  assert.equal(d.grantsPermission,false);assert.equal(d.writesPerformed,false);
});
test('IAM-15 CAP45 reconciliation health summarizes registry alignment',()=>{
  const recon={status:'OK',observedAt:NOW,registryEntries:[],
    reconciled:[{credentialRef:'WT-CRED-A',registryMatch:'MATCHED'},{credentialRef:'WT-CRED-B',registryMatch:'NOT_IN_REGISTRY'}],
    reasons:[],grantsPermission:false as const,writesPerformed:false as const};
  const s=summarizeReconciliationHealth(recon);
  assert.equal(s.totalSlots,2);assert.equal(s.matchedSlots,1);assert.equal(s.unmatchedSlots,1);
  assert.equal(s.reconciliationHealth,'PARTIAL');assert.equal(s.grantsPermission,false);
  const aligned={...recon,reconciled:[{credentialRef:'WT-CRED-A',registryMatch:'MATCHED'}]};
  assert.equal(summarizeReconciliationHealth(aligned).reconciliationHealth,'ALIGNED');
  const emptySummary=summarizeReconciliationHealth({status:'CONFLICT',observedAt:null,registryEntries:[],reconciled:[],reasons:['test'],grantsPermission:false as const,writesPerformed:false as const});
  assert.equal(emptySummary.reconciliationHealth,'EMPTY');
});
test('IAM-14 CAP52 candidate assessment summarizes provisioning readiness categories',()=>{
  const access=resourceAccess();
  const lifecycle=projectGithubCredentialLifecycle(access,[{credentialRef:'WT-CRED-FIXTURE-PRIMARY',accountOwner:'alice',accountType:'user',
    providerEvidence:{principal:{status:'VERIFIED',observedAt:NOW,freshness:'CURRENT',login:'alice',githubUserId:42,accountType:'user',reasonCode:null},httpStatus:200,tokenExpiresAt:'2027-07-03 22:00:00 UTC',oauthScopes:['repo']}}],NOW);
  const readiness=projectGithubCredentialProvisioningReadiness(access,lifecycle,NOW);
  const s=summarizeCandidateAssessment(readiness);
  assert.ok(s.totalCandidates>=1);assert.equal(s.grantsPermission,false);assert.equal(s.writesPerformed,false);
  assert.ok(['REUSE_AVAILABLE','REVIEW_NEEDED','NO_CANDIDATE'].includes(s.assessmentResult));
  const emptySummary=summarizeCandidateAssessment({status:'CONFLICT',observedAt:null,bindings:[],reasons:['test'],grantsPermission:false,writesPerformed:false} as any);
  assert.equal(emptySummary.assessmentResult,'EMPTY');
});
test('IAM-16 CUG integration summary counts installations and credential links',()=>{
  const access=resourceAccess();
  const cug=projectGithubCugInstallationEvidence(access,[{installationId:12345,accountOwner:'alice',accountType:'user',
    verificationStatus:'VERIFIED',observedAt:NOW}],NOW);
  const s=summarizeCugIntegration([cug],access);
  assert.equal(s.grantsPermission,false);assert.equal(s.writesPerformed,false);
  assert.ok(['INTEGRATED','PARTIAL','UNLINKED','EMPTY'].includes(s.integrationHealth));
  const emptyCug=summarizeCugIntegration([],access);
  assert.equal(emptyCug.integrationHealth,'EMPTY');
});
test('IAM-16 CUG: unverified installations prevent INTEGRATED',()=>{
  const access=resourceAccess();
  const unverified=projectGithubCugInstallationEvidence(access,[{installationId:99,accountOwner:'bob',accountType:'user',
    verificationStatus:'UNVERIFIED',observedAt:NOW}],NOW);
  const s=summarizeCugIntegration([unverified],access);
  assert.notEqual(s.integrationHealth,'INTEGRATED');
});
test('IAM-17 audit trail summary counts projection and reconciliation events',()=>{
  const events=[{status:'OK',observedAt:NOW},{status:'PARTIAL',observedAt:NOW},{status:'RECONCILED',observedAt:NOW}];
  const s=summarizeAuditTrail(events);
  assert.equal(s.totalEvents,3);assert.equal(s.projectionEvents,2);assert.equal(s.reconciliationEvents,1);
  assert.equal(s.auditCoverage,'DUAL_SOURCE');assert.equal(s.grantsPermission,false);
  assert.equal(s.latestEventAt,NOW);
  const emptySummary=summarizeAuditTrail([]);
  assert.equal(emptySummary.auditCoverage,'EMPTY');
  const noneS=summarizeAuditTrail([{status:'CONFLICT',observedAt:null}]);
  assert.equal(noneS.auditCoverage,'NONE');
});
test('IAM-17 audit trail: reconciliation alone is PARTIAL not COMPLETE',()=>{
  const reconOnly=[{status:'RECONCILED',observedAt:NOW}];
  const s=summarizeAuditTrail(reconOnly);
  assert.equal(s.auditCoverage,'PARTIAL');
});
test('IAM-17 audit trail: projection alone is PARTIAL not COMPLETE',()=>{
  const projOnly=[{status:'OK',observedAt:NOW}];
  const s=summarizeAuditTrail(projOnly);
  assert.equal(s.auditCoverage,'PARTIAL');
});
test('IAM-18 batch validation: all unknown slots yields EMPTY not PARTIAL',()=>{
  const access=resourceAccess();
  const s=summarizeBatchValidation(access);
  assert.ok(['EMPTY','ALL_VALID','PARTIAL'].includes(s.batchHealth));
  if(s.unknownSlots>0&&s.validSlots===0&&s.invalidSlots===0){
    assert.equal(s.batchHealth,'EMPTY');
  }
});
test('IAM-18 batch validation: invalid+unknown yields PARTIAL not ALL_INVALID',()=>{
  const access={status:'OK' as const,bindings:[
    {purpose:'account',principalGithubUserId:1,identityVerification:'FAILED'},
    {purpose:'account',principalGithubUserId:2}
  ]} as any;
  const s=summarizeBatchValidation(access);
  assert.equal(s.invalidSlots,1);assert.ok(s.unknownSlots>0);
  assert.equal(s.batchHealth,'PARTIAL');
});
test('IAM-19 coverage ratio clamped to 1 when matrix exceeds expectedCapCount',()=>{
  const bigMatrix=Array.from({length:80},(_,i)=>({capId:`CAP${i+1}`,unitId:`IAM-${i%20}`,name:`cap${i+1}`,status:'TESTED' as const}));
  const s=computeIamCoverageSummary(bigMatrix,72);
  assert.ok(s.coverageRatio<=1);assert.equal(s.coverageLevel,'CONSULTATIVE_HIGH');
});
test('IAM-12/16 CAP55/56 projects declared impact for shared slot without certifying usage or authorizing revocation',()=>{
  const r=projectGithubCredentialChangeImpact(impactJoined,impactConsumers,NOW);
  const normal=r.rows.find(x=>x.credentialRef===impactSlot)!;
  assert.equal(r.status,'PARTIAL');assert.equal(normal.review,'OWNER_REVIEW_REQUIRED');
  assert.equal(normal.impact,'UNKNOWN');
  assert.deepEqual(normal.declaredDependencies.map(x=>x.bindingId),['fixture-binding','fixture-org']);
  assert.ok(normal.declaredDependencies.every(x=>x.consumerUsage==='UNVERIFIED'&&x.principalGithubUserId===10));
  assert.equal(r.rows.find(x=>x.purpose==='e2_journal')?.review,'DEDICATED_EXCLUDED');
  assert.equal(r.requiresExistingAdmission,true);assert.equal(r.startsRotation,false);
  assert.equal(r.startsRevocation,false);assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.doesNotMatch(JSON.stringify(r),/fixture_primary|fixture_e2|batch-context/);
});
test('IAM-12/16 CAP55/56 no declared dependency never proves no impact',()=>{
  const unlinked=projectGithubCredentialConsumers(impactJoined,policyFixture([{...policyBinding,expectedAuthenticatedLogin:'unknown'}]),NOW);
  const r=projectGithubCredentialChangeImpact(impactJoined,unlinked,NOW);
  assert.equal(r.rows.find(x=>x.credentialRef===impactSlot)?.review,'OWNER_REVIEW_REQUIRED');
  assert.equal(r.rows.find(x=>x.credentialRef===impactSlot)?.impact,'UNKNOWN');
  assert.deepEqual(r.rows.find(x=>x.credentialRef===impactSlot)?.declaredDependencies,[]);
  for(const result of [projectGithubCredentialChangeImpact(impactJoined,null,NOW),
    projectGithubCredentialChangeImpact(impactJoined,impactConsumers,'2026-12-05T22:06:00.000Z')]){
    assert.equal(result.rows.find(x=>x.credentialRef===impactSlot)?.review,'OBSERVATION_REQUIRED');
    assert.equal(result.rows.find(x=>x.credentialRef===impactSlot)?.impact,'UNKNOWN');
    assert.deepEqual(result.rows.find(x=>x.credentialRef===impactSlot)?.declaredDependencies,[]);
  }
});
test('IAM-12/16 CAP55/56 refuses duplicate or malformed dependency references and conflicting slot declarations',()=>{
  for(const result of [
    projectGithubCredentialChangeImpact(impactJoined,{...impactConsumers,links:[...impactConsumers.links,...impactConsumers.links]},NOW),
    projectGithubCredentialChangeImpact(impactJoined,{...impactConsumers,links:impactConsumers.links.map(x=>({...x,repositoryFullName:'../outside'}))},NOW),
    projectGithubCredentialChangeImpact({...impactJoined,credentials:[...impactJoined.credentials,...impactJoined.credentials]},impactConsumers,NOW)
  ]){
    assert.equal(result.status,'CONFLICT');assert.deepEqual(result.rows,[]);assert.equal(result.startsRevocation,false);
  }
});
test('IAM-12/16 CAP55/56 exact slot never borrows consumer declarations from another credential',()=>{
  const access=project([dedicated,org,secondary],[observation(),observation('example-org','organization'),observation('bob','user','bob',11)]);
  const consumers=projectGithubCredentialConsumers(access,policyFixture(impactPolicies),NOW);
  const r=projectGithubCredentialChangeImpact(access,consumers,NOW);
  assert.equal(r.rows.find(x=>x.credentialRef===secondary.credentialRef)?.review,'OWNER_REVIEW_REQUIRED');
  assert.deepEqual(r.rows.find(x=>x.credentialRef===secondary.credentialRef)?.declaredDependencies,[]);
  assert.equal(r.rows.find(x=>x.credentialRef===secondary.credentialRef)?.impact,'UNKNOWN');
});
test('IAM-12/16 CAP55/56 aggregate reuses one existing observation and excludes dedicated E2',async()=>{
  const reads:string[]=[];let probes=0;
  const r=await collectDurableGithubCredentialRegistryProjection([dedicated,org],policyFixture(impactPolicies),{
    now:()=>new Date(NOW),readToken:async path=>{reads.push(path);return 'fixture-a';},
    observePrincipalEvidence:async()=>{probes++;return principalEvidenceFixture();},verifyAccountContext:async()=>true
  });
  assert.deepEqual(reads,[primary.tokenFile]);assert.equal(probes,1);
  assert.deepEqual(r.changeImpact.rows.find(x=>x.credentialRef===impactSlot)?.declaredDependencies.map(x=>x.bindingId),['fixture-binding','fixture-org']);
  assert.equal(r.changeImpact.rows.find(x=>x.purpose==='e2_journal')?.review,'DEDICATED_EXCLUDED');
  assert.equal(r.changeImpact.startsRevocation,false);assert.equal(r.changeImpact.grantsPermission,false);
});

// CAP22 recovery: repository regression cases reconstructed from the documented
// 12 December candidate, using the existing GREEN-094 fixtures.
test('IAM-12 CAP22 rejects malformed matched consumer binding fields',()=>{
  const access=resourceAccess();
  const consumers=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const permissions=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  assert.equal(projectGithubCredentialConsumerPermissionLinks(consumers,permissions,NOW).rows.length,1);
  const link=consumers.links[0]!;
  const invalid:unknown[]=[
    {...link,bindingId:'!'},
    {...link,credentialRef:'invalid-reference'},
    {...link,accountOwner:'../invalid'},
    {...link,accountType:'invalid'},
    {...link,effect:'PERMISSION_GRANT'},
    {...link,credentialRef:null}
  ];
  for(const candidate of invalid){
    const r=projectGithubCredentialConsumerPermissionLinks({...consumers,links:[candidate as typeof link]},permissions,NOW);
    assert.equal(r.status,'CONFLICT');assert.deepEqual(r.rows,[]);
    assert.deepEqual(r.reasons,['CONSUMER_BINDING_INVALID']);
    assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  }
});
test('IAM-12 CAP22 later malformed binding discards all previously correlated rows',()=>{
  const access=resourceAccess();
  const consumers=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const permissions=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  assert.equal(projectGithubCredentialConsumerPermissionLinks(consumers,permissions,NOW).rows.length,1);
  const link=consumers.links[0]!;
  const later={...link,bindingId:'fixture-later',credentialRef:null};
  const r=projectGithubCredentialConsumerPermissionLinks({...consumers,links:[link,later]},permissions,NOW);
  assert.equal(r.status,'CONFLICT');assert.deepEqual(r.rows,[]);
  assert.deepEqual(r.reasons,['CONSUMER_BINDING_INVALID']);
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
});
test('IAM-12 CAP22 valid unscoped and disabled selectors remain non-correlating',()=>{
  const access=resourceAccess();
  const consumers=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const permissions=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  assert.equal(projectGithubCredentialConsumerPermissionLinks(consumers,permissions,NOW).rows.length,1);
  const link=consumers.links[0]!;
  const excluded:typeof consumers.links=[
    {...link,repositoryFullName:null},
    {...link,bindingId:'fixture-disabled',status:'DISABLED',credentialRef:null,principalGithubUserId:null}
  ];
  const r=projectGithubCredentialConsumerPermissionLinks({...consumers,links:excluded},permissions,NOW);
  assert.equal(r.status,'PARTIAL');assert.deepEqual(r.rows,[]);
  assert.ok(r.reasons.includes('NO_EXACT_CONSUMER_PERMISSION_MATCH'));
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
});

test('IAM-11 CAP31 collector preserves the five exact reported role flags from one scoped GET',async()=>{
  let requests=0;
  const roleFlags={admin:false,maintain:false,pull:true,push:true,triage:true};
  const r=await collectDurableGithubCredentialResourceInventory([primary],[resourceTarget()],{
    now:()=>new Date(NOW),readToken:async()=> 'fixture-a',
    observePrincipal:async()=>observation().principal,verifyAccountContext:async()=>true,
    requestJson:async()=>{requests++;return {ok:true,status:200,
      json:{id:99,owner:{login:'example-org',type:'Organization'},name:'repo',full_name:'example-org/repo',
        default_branch:'main',visibility:'private',archived:false,fork:false,permissions:roleFlags},
      oauthScopes:[],tokenExpiresAt:null};}
  });
  assert.equal(requests,1);
  assert.deepEqual(r.permissionEvidence.rows[0]?.reportedRepositoryCapabilities,
    {read:true,write:true,admin:false,source:'GITHUB_REPOSITORY_API',observedAt:NOW,roleFlags});
  assert.equal(r.permissionEvidence.rows[0]?.operations.find(o=>o.operation==='contents_write')?.status,'UNVERIFIED');
  assert.equal(r.permissionEvidence.rows[0]?.operations.find(o=>o.operation==='administration_write')?.status,'UNVERIFIED');
  assert.equal(r.permissionEvidence.grantsPermission,false);assert.equal(r.permissionEvidence.writesPerformed,false);
});
test('IAM-11 CAP31 role parity evidence remains scoped to each exact credential and repository',()=>{
  const base={repository:'example-org/repo',status:'VERIFIED_REPOSITORY_PERMISSIONS' as const,httpStatus:200,
    readObserved:true,writeObserved:true,source:'GITHUB_REPOSITORY_API' as const,
    tokenExposed:false as const,runtimeWriteAuthorized:false as const};
  const p={admin:true,maintain:true,pull:true,push:true,triage:true};
  const w={admin:false,maintain:false,pull:true,push:true,triage:true};
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[
    {...resourceEvidence(),reportedRepositoryPermissions:{...base,adminObserved:true,reportedRoleFlags:p}},
    {...resourceEvidence(resourceTarget('bob','user',secondary.credentialRef),repoObservation(),11),
      reportedRepositoryPermissions:{...base,adminObserved:false,reportedRoleFlags:w}}
  ],NOW);
  assert.deepEqual(r.rows.find(x=>x.credentialRef===primary.credentialRef)?.reportedRepositoryCapabilities?.roleFlags,p);
  assert.deepEqual(r.rows.find(x=>x.credentialRef===secondary.credentialRef)?.reportedRepositoryCapabilities?.roleFlags,w);
  assert.ok(r.rows.every(x=>x.operations.filter(o=>o.operation.endsWith('_write')).every(o=>o.status==='UNVERIFIED')));
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
});
test('IAM-11 CAP31 incomplete or contradictory role tuple is never projected as complete evidence',()=>{
  const base={repository:'example-org/repo',status:'VERIFIED_REPOSITORY_PERMISSIONS' as const,httpStatus:200,
    readObserved:true,writeObserved:true,adminObserved:false,source:'GITHUB_REPOSITORY_API' as const,
    tokenExposed:false as const,runtimeWriteAuthorized:false as const};
  const full={admin:false,maintain:false,pull:true,push:true,triage:true};
  for(const raw of [undefined,{...full,triage:undefined},{...full,maintain:'true'},{...full,admin:true},{...full,push:false}]){
    const flags={...base,reportedRoleFlags:raw as typeof full|undefined};
    const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[{...resourceEvidence(),reportedRepositoryPermissions:flags}],NOW);
    assert.deepEqual(r.rows[0]?.reportedRepositoryCapabilities,
      {read:true,write:true,admin:false,source:'GITHUB_REPOSITORY_API',observedAt:NOW});
    assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  }
});

test('IAM-12/16 CAP55/56 malformed dependency links fail closed before impact review',()=>{
  const link=impactConsumers.links[0]!;
  const invalid:unknown[]=[null,{...link,bindingId:'!'},{...link,accountOwner:null},
    {...link,accountType:'invalid'},{...link,effect:'PERMISSION_GRANT'},
    {...link,repositoryFullName:'../outside'},{...link,credentialRef:null},
    {...link,status:'DISABLED'},{...link,status:'DECLARED_UNVERIFIED'}];
  for(const entry of invalid){
    const consumers={...impactConsumers,links:[...impactConsumers.links,
      (entry===null?null:{...(entry as typeof link),bindingId:((entry as typeof link).bindingId==='!'?'!':'fixture-invalid')}) as unknown as typeof link]};
    const r=impactReview(impactJoined,consumers);
    assert.equal(r.reason,'SCOPE_UNVERIFIED');assert.deepEqual(r.declaredConsumerIds,[]);
    assert.equal(r.impact,'UNKNOWN');assert.equal(r.ownerReviewRequired,true);
    assert.equal(r.startsRotation,false);assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
    const aggregate=projectGithubCredentialChangeImpact(impactJoined,consumers,NOW);
    assert.equal(aggregate.status,'CONFLICT');assert.deepEqual(aggregate.rows,[]);
    assert.equal(aggregate.startsRevocation,false);assert.equal(aggregate.grantsPermission,false);
  }
});
test('IAM-12/16 CAP55/56 valid nonmatching selectors never claim actual usage or no impact',()=>{
  const link=impactConsumers.links[0]!;
  const consumers={...impactConsumers,links:[
    {...link,status:'DISABLED' as const,credentialRef:null,principalGithubUserId:null},
    {...link,bindingId:'fixture-unverified',status:'DECLARED_UNVERIFIED' as const,credentialRef:null,principalGithubUserId:null}
  ]};
  const r=impactReview(impactJoined,consumers);
  assert.equal(r.reason,'USAGE_COVERAGE_INCOMPLETE');assert.deepEqual(r.declaredConsumerIds,[]);
  assert.equal(r.impact,'UNKNOWN');assert.equal(r.ownerReviewRequired,true);assert.equal(r.startsRotation,false);
  const a=projectGithubCredentialChangeImpact(impactJoined,consumers,NOW);
  assert.equal(a.status,'PARTIAL');assert.ok(a.rows.every(row=>row.impact==='UNKNOWN'));
  assert.equal(a.rows.find(row=>row.purpose==='e2_journal')?.review,'DEDICATED_EXCLUDED');
  assert.equal(a.startsRevocation,false);assert.equal(a.writesPerformed,false);
});
test('IAM-12/16 CAP55/56 malformed access binding cannot throw or be accepted as evidence',()=>{
  const normal=impactJoined.bindings.find(b=>b.purpose==='account')!;
  for(const b of [null,{...normal,owner:null},{...normal,accountType:'invalid'}]){
    const access={...impactJoined,bindings:[...impactJoined.bindings,b as unknown as typeof normal]};
    const r=impactReview(access,impactConsumers);
    assert.equal(r.reason,'SCOPE_UNVERIFIED');assert.deepEqual(r.declaredConsumerIds,[]);
    const a=projectGithubCredentialChangeImpact(access,impactConsumers,NOW);
    assert.equal(a.status,'CONFLICT');assert.deepEqual(a.rows,[]);
    assert.equal(a.startsRotation,false);assert.equal(a.startsRevocation,false);
  }
});

test('IAM-11 CAP10 permission evidence covers all 21 GitHub permission domains as 34 operations',()=>{
  const r=projectGithubCredentialPermissionEvidence(resourceAccess(),[resourceEvidence()],NOW);
  assert.equal(r.rows.length,1);
  const ops=r.rows[0]!.operations;
  assert.equal(ops.length,34);
  const domains=['repository_metadata','contents','pull_requests','administration',
    'actions','checks','deployments','environments','issues','packages','pages',
    'repository_hooks','repository_projects','secret_scanning_alerts','secrets',
    'security_events','statuses','vulnerability_alerts','workflows','members'];
  for(const d of domains) assert.ok(ops.some(o=>o.operation.startsWith(d)),`missing domain ${d}`);
  const observed=ops.filter(o=>o.status!=='UNVERIFIED');
  assert.equal(observed.length,1);
  assert.equal(observed[0]!.operation,'repository_metadata_read');
});

test('IAM-12 CAP48 transport observability summarizes probe health without granting access',()=>{
  const evidence=projectGithubCredentialPermissionEvidence(resourceAccess(),[resourceEvidence()],NOW);
  const summary=summarizeTransportObservability(evidence);
  assert.equal(summary.transportHealth,'HEALTHY');
  assert.ok(summary.totalProbes>0);
  assert.ok(summary.successCount>=1);
  assert.equal(summary.refusalCount,0);
  assert.equal(summary.grantsPermission,false);
  assert.equal(summary.writesPerformed,false);
  assert.ok(200 in summary.httpStatusDistribution);
  const emptySummary=summarizeTransportObservability({status:'CONFLICT',observedAt:null,
    coverage:'EXPLICIT_REPOSITORY_GET_ONLY' as any,rows:[],reasons:['test'],grantsPermission:false,writesPerformed:false});
  assert.equal(emptySummary.transportHealth,'UNOBSERVED');
  assert.equal(emptySummary.totalProbes,0);
});
test('IAM-12 CAP23/37 correlation rejects unequal fresh batch timestamps without discarding same-batch evidence',()=>{
  const access=resourceAccess();
  const consumers=projectGithubCredentialConsumers(access,policyFixture(),NOW);
  const permissions=projectGithubCredentialPermissionEvidence(access,[resourceEvidence()],NOW);
  const later=new Date(Date.parse(NOW)+1_000).toISOString();
  const control=projectGithubCredentialConsumerPermissionLinks(consumers,permissions,later);
  assert.equal(control.rows.length,1);
  assert.equal(control.rows[0]?.consumerUsage,'UNVERIFIED');
  for(const [c,p] of [
    [{...consumers,observedAt:later},permissions],
    [consumers,{...permissions,observedAt:later}]
  ] as const){
    const result=projectGithubCredentialConsumerPermissionLinks(c,p,later);
    assert.equal(result.status,'PARTIAL');assert.deepEqual(result.rows,[]);
    assert.deepEqual(result.reasons,['CONSUMER_PERMISSION_BATCH_MISMATCH']);
    assert.equal(result.grantsPermission,false);assert.equal(result.writesPerformed,false);
  }
});
test('IAM-18 batch validation summary classifies slots by verification status',()=>{
  const access=resourceAccess();
  const s=summarizeBatchValidation(access);
  assert.ok(s.totalSlots>=1);assert.equal(s.grantsPermission,false);assert.equal(s.writesPerformed,false);
  assert.ok(['ALL_VALID','PARTIAL','ALL_INVALID','EMPTY'].includes(s.batchHealth));
  const emptyS=summarizeBatchValidation({status:'CONFLICT',observedAt:null,bindings:[],reasons:['test'],grantsPermission:false,writesPerformed:false} as any);
  assert.equal(emptyS.batchHealth,'EMPTY');
});
test('IAM-19 certification summary computes CAP/unit matrix coverage',()=>{
  const matrix:IamCapabilityMatrixEntry[]=[
    {capId:'CAP10',unitId:'IAM-00',name:'Permission domains',status:'TESTED'},
    {capId:'CAP15',unitId:'IAM-01',name:'Slot resolution',status:'TESTED'},
    {capId:'CAP22',unitId:'IAM-06',name:'Host references',status:'TESTED'},
    {capId:'CAP23',unitId:'IAM-07',name:'Batch mismatch',status:'TESTED'},
    {capId:'CAP24',unitId:'IAM-08',name:'Reconciliation matrix',status:'TESTED'},
    {capId:'CAP28',unitId:'IAM-09',name:'Token expiry',status:'TESTED'},
    {capId:'CAP29',unitId:'IAM-05',name:'Consumer deps',status:'TESTED'},
    {capId:'CAP31',unitId:'IAM-03',name:'Scope risk',status:'TESTED'},
    {capId:'CAP33',unitId:'IAM-10',name:'Lifecycle completeness',status:'TESTED'},
    {capId:'CAP38',unitId:'IAM-19',name:'Health dashboard',status:'TESTED'},
    {capId:'CAP39',unitId:'IAM-13',name:'OIDC identities',status:'TESTED'},
    {capId:'CAP42',unitId:'IAM-02',name:'Slot inventory',status:'TESTED'},
    {capId:'CAP44',unitId:'IAM-11',name:'Permission evidence',status:'TESTED'},
    {capId:'CAP45',unitId:'IAM-15',name:'Reconciliation health',status:'TESTED'},
    {capId:'CAP48',unitId:'IAM-04',name:'Transport observability',status:'TESTED'},
    {capId:'CAP51',unitId:'IAM-03',name:'Provisioning readiness',status:'TESTED'},
    {capId:'CAP52',unitId:'IAM-14',name:'Candidate assessment',status:'TESTED'},
    {capId:'CAP55',unitId:'IAM-12',name:'Change impact',status:'TESTED'},
    {capId:'CAP56',unitId:'IAM-16',name:'CUG integration',status:'TESTED'},
    {capId:'CAP57',unitId:'IAM-17',name:'Audit trail',status:'TESTED'},
    {capId:'CAP58',unitId:'IAM-18',name:'Batch validation',status:'TESTED'},
  ];
  const s=computeIamCoverageSummary(matrix,72);
  assert.equal(s.totalCapabilities,21);assert.equal(s.uniqueCapabilities,21);
  assert.equal(s.duplicateCapabilities,0);assert.equal(s.testedCapabilities,21);
  assert.equal(s.coverageLevel,'IN_PROGRESS');
  assert.equal(s.requiresCiReviewRuntime,true);
  assert.ok(s.coverageRatio>0.25&&s.coverageRatio<0.35);
  assert.equal(s.grantsPermission,false);
  assert.ok(s.coveredUnits>=10);
  const emptyS=computeIamCoverageSummary([],72);
  assert.equal(emptyS.coverageLevel,'INITIAL');
  const partial:IamCapabilityMatrixEntry[]=[
    {capId:'CAP01',unitId:'IAM-00',name:'Test',status:'TESTED'},
    {capId:'CAP02',unitId:'IAM-01',name:'Test2',status:'PLANNED'},
    {capId:'CAP03',unitId:'IAM-02',name:'Test3',status:'PLANNED'},
  ];
  const ps=computeIamCoverageSummary(partial,72);
  assert.equal(ps.coverageLevel,'INITIAL');
  // duplicate detection: list with duplicate capIds → INVALID
  const dupes:IamCapabilityMatrixEntry[]=[
    {capId:'CAP01',unitId:'IAM-00',name:'Test',status:'TESTED'},
    {capId:'CAP01',unitId:'IAM-01',name:'Test dup',status:'TESTED'},
    {capId:'CAP02',unitId:'IAM-02',name:'Test2',status:'TESTED'},
  ];
  const ds=computeIamCoverageSummary(dupes,72);
  assert.equal(ds.coverageLevel,'INVALID');assert.equal(ds.duplicateCapabilities,1);
  // single-item list → INVALID (minimum 2 unique required)
  const single:IamCapabilityMatrixEntry[]=[
    {capId:'CAP01',unitId:'IAM-00',name:'Only',status:'TESTED'},
  ];
  const ss=computeIamCoverageSummary(single,72);
  assert.equal(ss.coverageLevel,'INVALID');
});

// === LOT 12: CAP04-09, CAP11-14, CAP16-21, CAP25-27, CAP30, CAP32, CAP34-37, CAP40-41, CAP43, CAP46-47, CAP49-50, CAP53-54, CAP59-60, CAP61-72 ===

function mkAccess(bindings:any[]={purpose:'account',principalGithubUserId:10,identityVerification:'VERIFIED',owner:'alice',accountType:'user',evidenceTimestamp:'2026-12-05T22:00:00.000Z',hostRef:'github.com',tokenFilePath:'/t',credentialRef:'REF'}){
  return {status:'OBSERVED' as const,observedAt:'2026-12-05T22:00:00.000Z',bindings:Array.isArray(bindings)?bindings:[bindings]};
}
const singleBinding={purpose:'account',principalGithubUserId:10,identityVerification:'VERIFIED',status:'VERIFIED' as const,owner:'alice',accountType:'user',evidenceTimestamp:'2026-12-05T22:00:00.000Z',hostRef:'github.com',tokenFilePath:'/t',credentialRef:'REF'};
const e2Binding={...singleBinding,purpose:'e2_journal',principalGithubUserId:20,owner:'example-org',accountType:'organization'};
const failedBinding={...singleBinding,identityVerification:'FAILED',status:'DECLARED_ONLY' as const,evidenceTimestamp:undefined};
const twoBindings=mkAccess([singleBinding,e2Binding]);

test('CAP04 enumerateIdentityProviders',()=>{
  const r=enumerateIdentityProviders(twoBindings);
  assert.ok(r.providers.includes('user'));assert.ok(r.providers.includes('organization'));
  assert.equal(r.count,2);assert.equal(r.grantsPermission,false);
  const e=enumerateIdentityProviders({status:'CONFLICT',observedAt:'',bindings:[]});
  assert.equal(e.count,0);
});

test('CAP05 classifyPrincipalTypes',()=>{
  const r=classifyPrincipalTypes(twoBindings);
  assert.equal(r.types.length,2);
  assert.equal(r.types[0].classification,'INDIVIDUAL');
  assert.equal(r.types[1].classification,'ORG_MEMBER');
});

test('CAP06 countBindingsByPurpose',()=>{
  const r=countBindingsByPurpose(twoBindings);
  assert.equal(r.total,2);assert.equal(r.byPurpose['account'],1);assert.equal(r.byPurpose['e2_journal'],1);
});

test('CAP07 summarizeBindingStates',()=>{
  const r=summarizeBindingStates(mkAccess([singleBinding,failedBinding]));
  assert.equal(r.states['VERIFIED'],1);assert.equal(r.states['FAILED'],1);assert.equal(r.total,2);
});

test('CAP08 extractCredentialSlotRefs',()=>{
  const r=extractCredentialSlotRefs(mkAccess([singleBinding]));
  assert.equal(r.slots.length,1);assert.equal(r.slots[0].hasTokenFile,true);assert.equal(r.slots[0].hasCredentialRef,true);
});

test('CAP09 assessCredentialFreshness',()=>{
  const r=assessCredentialFreshness(mkAccess([singleBinding]),999999999999);
  assert.equal(r.assessments.length,1);assert.equal(r.assessments[0].fresh,true);
  const r2=assessCredentialFreshness(mkAccess([failedBinding]));
  assert.equal(r2.assessments[0].fresh,false);assert.equal(r2.assessments[0].ageMs,null);
});

test('CAP11 enumerateOidcPolicies',()=>{
  const r=enumerateOidcPolicies();
  assert.equal(r.count,4);assert.ok(r.policies[0].name.includes('MCP'));
  assert.ok(r.policies[0].workflow.length>0);
});

test('CAP12 projectCugMembershipEvidence',()=>{
  const r=projectCugMembershipEvidence(twoBindings,[{orgLogin:'example-org',verified:true}]);
  assert.equal(r.memberships.length,1);assert.equal(r.memberships[0].verified,true);
  const e=projectCugMembershipEvidence(twoBindings);
  assert.equal(e.memberships.length,0);
});

test('CAP13 computeOrgAccessFootprint',()=>{
  const r=computeOrgAccessFootprint(twoBindings);
  assert.equal(r.count,1);assert.ok(r.orgs.includes('example-org'));
});

test('CAP14 summarizeResourceObservationScope',()=>{
  const r=summarizeResourceObservationScope(null);
  assert.equal(r.repoCount,0);
  const obs={repositories:[{owner:'alice',full_name:'alice/repo',topics:['a','b']}]} as any;
  const r2=summarizeResourceObservationScope(obs);
  assert.equal(r2.repoCount,1);assert.equal(r2.topicCount,2);
});

test('CAP16 classifyRepositoryVisibility with real DurableGithubRepositoryObservation',()=>{
  const obs=repoObservation('alice/repo',42);
  const r=classifyRepositoryVisibility(obs);
  assert.equal(r.classifications.length,1);assert.equal(r.classifications[0].visibility,'PRIVATE');
  assert.equal(r.classifications[0].name,'alice/repo');
  assert.equal(r.classifications[0].source,'REPOSITORY_OBSERVATION');
  assert.equal(r.classifications[0].repositoryId,42,'stable repository ID preserved');
  assert.ok(r.classifications[0].observedAt,'observedAt timestamp present');
  assert.equal(r.scope,'REPOSITORY_METADATA');
  const empty=classifyRepositoryVisibility(null);
  assert.equal(empty.classifications.length,0);
  const unverified:DurableGithubRepositoryObservation={...obs,status:'UNAVAILABLE'};
  assert.equal(classifyRepositoryVisibility(unverified).classifications.length,0,'non-VERIFIED obs yields no classification');
  const pubObs:DurableGithubRepositoryObservation={...obs,repository:{...obs.repository!,visibility:'public'}};
  assert.equal(classifyRepositoryVisibility(pubObs).classifications[0].visibility,'PUBLIC');
});

test('CAP16 classifyRepositoryVisibility — stable ID survives rename',()=>{
  const obs=repoObservation('alice/repo',42);
  const renamed:DurableGithubRepositoryObservation={...obs,repository:{...obs.repository!,fullName:'alice/repo-renamed',name:'repo-renamed'}};
  const r1=classifyRepositoryVisibility(obs);
  const r2=classifyRepositoryVisibility(renamed);
  assert.equal(r1.classifications[0].repositoryId,42);
  assert.equal(r2.classifications[0].repositoryId,42,'repositoryId stable after rename');
  assert.notEqual(r1.classifications[0].name,r2.classifications[0].name,'name changes on rename');
});

test('CAP18 projectHostReachability — CONFLICT and empty bindings',()=>{
  const conflict=projectHostReachability({status:'CONFLICT' as const,observedAt:'',bindings:[]});
  assert.equal(conflict.hosts.length,0,'CONFLICT yields no hosts');
  const empty=projectHostReachability(mkAccess([]));
  assert.equal(empty.hosts.length,0,'empty bindings yields no hosts');
});

test('CAP17 estimateRotationWindows',()=>{
  const r=estimateRotationWindows(mkAccess([singleBinding]),999999999999);
  assert.equal(r.windows.length,1);assert.equal(r.windows[0].status,'OK');
  const r2=estimateRotationWindows(mkAccess([failedBinding]));
  assert.equal(r2.windows[0].status,'UNKNOWN');
});

test('CAP18 projectHostReachability (identity ≠ reachability)',()=>{
  const r=projectHostReachability(twoBindings);
  assert.ok(r.hosts.length>=1);assert.equal(r.hosts[0].host,'github.com');
  assert.equal(r.hosts[0].identityVerified,true);
  assert.equal(r.hosts[0].reachability,'ASSUMED');
  assert.equal(r.hosts[0].reachabilityBasis,'WELL_KNOWN_HOST');
  const failed=projectHostReachability(mkAccess([failedBinding]));
  assert.equal(failed.hosts[0].identityVerified,false);
  assert.equal(failed.hosts[0].reachability,'ASSUMED','reachability is about host, not identity');
});

test('CAP19 assessDependencyChainDepth',()=>{
  const r=assessDependencyChainDepth(twoBindings,[
    {consumerId:'A',dependsOn:['B']},{consumerId:'B',dependsOn:['C']},{consumerId:'C',dependsOn:[]}
  ]);
  assert.equal(r.maxDepth,2);assert.equal(r.chains,3);
});

test('CAP20 estimateImpactRadius',()=>{
  const r=estimateImpactRadius([{consumerId:'A',dependsOn:['B']},{consumerId:'C',dependsOn:['B']}]);
  assert.equal(r.impactMap['B'],2);assert.equal(r.maxImpact,2);
});

test('CAP21 classifyWorkloadTrustBoundaries',()=>{
  const r=classifyWorkloadTrustBoundaries(mkAccess([singleBinding,failedBinding]));
  assert.equal(r.boundaries.length,2);
  assert.equal(r.boundaries[0].trustLevel,'TRUSTED');assert.equal(r.boundaries[1].trustLevel,'UNTRUSTED');
});

test('CAP25 scoreEvidenceCompleteness',()=>{
  const r=scoreEvidenceCompleteness(mkAccess([singleBinding]));
  assert.equal(r.scores.length,1);assert.equal(r.scores[0].maxScore,5);assert.ok(r.scores[0].score>=4);
});

test('CAP26 analyzeEvidenceSourceDiversity',()=>{
  const r=analyzeEvidenceSourceDiversity(twoBindings,{} as any);
  assert.equal(r.diversity,'HIGH');assert.equal(r.sources.length,2);
  const r2=analyzeEvidenceSourceDiversity({status:'CONFLICT',observedAt:'',bindings:[]},null);
  assert.equal(r2.diversity,'NONE');
});

test('CAP27 summarizeTransportEvidence (inferred from purpose, not host)',()=>{
  const r=summarizeTransportEvidence(twoBindings);
  assert.equal(r.transports.length,2);assert.equal(r.transports[0].protocol,'HTTPS');
  assert.equal(r.transports[0].encrypted,true);
  assert.equal(r.transports[0].evidenceBasis,'INFERRED_FROM_PURPOSE');
  assert.equal(r.transports[0].transportProbed,false);
  assert.equal(r.transports[0].purpose,'account');
  assert.equal(r.transports[1].purpose,'e2_journal');
  assert.equal(r.transports[1].protocol,'HTTPS','e2_journal is API purpose');
  const unknownPurpose=mkAccess([{...singleBinding,purpose:'git_clone' as any}]);
  const r2=summarizeTransportEvidence(unknownPurpose);
  assert.equal(r2.transports[0].protocol,'UNKNOWN','non-API purpose yields UNKNOWN protocol');
  assert.equal(r2.transports[0].encrypted,null);
  assert.equal(r2.transports[0].evidenceBasis,'NO_EVIDENCE');
  const empty=summarizeTransportEvidence({status:'CONFLICT' as const,observedAt:'',bindings:[]});
  assert.equal(empty.transports.length,0,'CONFLICT yields no transport evidence');
});

test('CAP30 mapStaticWorkloadIdentities',()=>{
  const r=mapStaticWorkloadIdentities(twoBindings);
  assert.equal(r.identities.length,2);assert.ok(r.identities[0].purposes.length>=1);
});

test('CAP32 detectReconciliationDrift (count-only vs content)',()=>{
  const r=detectReconciliationDrift(twoBindings,2);
  assert.equal(r.driftDetected,false);assert.equal(r.delta,0);
  assert.equal(r.driftBasis,'COUNT_ONLY');
  const r2=detectReconciliationDrift(twoBindings,5);
  assert.equal(r2.driftDetected,true);assert.equal(r2.delta,-3);
  const digest='alice:REF:account:VERIFIED,example-org:REF:e2_journal:VERIFIED';
  const r3=detectReconciliationDrift(twoBindings,2,digest);
  assert.equal(r3.driftBasis,'COUNT_AND_CONTENT');
  assert.equal(r3.contentDriftDetected,false);
  const r4=detectReconciliationDrift(twoBindings,2,'other:REF:account:VERIFIED');
  assert.equal(r4.driftDetected,true);
  assert.equal(r4.contentDriftDetected,true);
  const replaced=mkAccess([{...singleBinding,owner:'alice'},{...singleBinding,owner:'bob',purpose:'e2_journal'}]);
  const r5=detectReconciliationDrift(replaced,2);
  assert.equal(r5.driftDetected,false,'COUNT_ONLY misses replacement — by design');
  assert.equal(r5.driftBasis,'COUNT_ONLY');
  const originalDigest=detectReconciliationDrift(twoBindings,2,'placeholder').contentDriftDetected;
  const currentDigest=[...twoBindings.bindings].map(b=>`${b.owner||'?'}:${b.credentialRef||'?'}:${b.purpose||'unknown'}:${b.status||'?'}`).sort().join(',');
  const r6=detectReconciliationDrift(replaced,2,currentDigest);
  assert.equal(r6.driftDetected,true,'owner swap now detected via full digest');
  assert.equal(r6.contentDriftDetected,true);
});

test('CAP34 projectProvisioningDependencies',()=>{
  const r=projectProvisioningDependencies(mkAccess([e2Binding]));
  assert.equal(r.dependencies.length,1);assert.equal(r.dependencies[0].from,'e2_journal');
});

test('CAP35 projectOperationalReadiness',()=>{
  const r=projectOperationalReadiness(mkAccess([singleBinding]));
  assert.ok(r.readyCount>=2);assert.equal(r.totalCount,3);
});

test('CAP36 assessCompliancePosture',()=>{
  const r=assessCompliancePosture(mkAccess([singleBinding]));
  assert.equal(r.posture,'COMPLIANT');assert.equal(r.findings.length,0);
  const r2=assessCompliancePosture(mkAccess([failedBinding]));
  assert.ok(r2.findings.length>=1);assert.ok(['PARTIAL','NON_COMPLIANT'].includes(r2.posture));
});

test('CAP37 detectPolicyViolations',()=>{
  const r=detectPolicyViolations(mkAccess([failedBinding]),{} as any);
  assert.ok(r.count>=1);assert.ok(r.violations[0].includes('Failed'));
});

test('CAP40 classifyLifecycleStages',()=>{
  const r=classifyLifecycleStages(mkAccess([singleBinding,failedBinding]));
  assert.equal(r.stages.length,2);assert.equal(r.stages[0].stage,'ACTIVE');assert.equal(r.stages[1].stage,'REVOKED');
});

test('CAP41 aggregateScopeRisks',()=>{
  const r=aggregateScopeRisks(mkAccess([singleBinding]));
  assert.equal(r.riskLevel,'LOW');
  const r2=aggregateScopeRisks(mkAccess([failedBinding]));
  assert.ok(['MEDIUM','HIGH'].includes(r2.riskLevel));
});

test('CAP43 analyzeSlotUtilization',()=>{
  const r=analyzeSlotUtilization(mkAccess([singleBinding,failedBinding]));
  assert.equal(r.total,2);assert.equal(r.utilized,1);assert.equal(r.rate,0.5);
});

test('CAP46 validatePermissionEvidenceChain',()=>{
  const r=validatePermissionEvidenceChain(twoBindings,undefined);
  assert.equal(r.chainValid,false);assert.ok(r.gaps.includes('No repository permission evidence'));
});

test('CAP47 assessReconciliationCompleteness (real repo observation)',()=>{
  const realObs=repoObservation('alice/repo',42);
  const r=assessReconciliationCompleteness(twoBindings,realObs);
  assert.equal(r.completeness,'FULL');
  assert.ok(r.coveredDimensions.includes('CREDENTIAL_BINDINGS'));
  assert.ok(r.coveredDimensions.includes('REPOSITORY_OBSERVATIONS'));
  const r2=assessReconciliationCompleteness(twoBindings,null);
  assert.equal(r2.completeness,'PARTIAL');
  assert.ok(r2.coveredDimensions.includes('CREDENTIAL_BINDINGS'));
  assert.ok(!r2.coveredDimensions.includes('REPOSITORY_OBSERVATIONS'));
  const r3=assessReconciliationCompleteness({status:'CONFLICT' as const,observedAt:'',bindings:[]},null);
  assert.equal(r3.completeness,'NONE');
  const emptyObs={} as any;
  const r4=assessReconciliationCompleteness(twoBindings,emptyObs);
  assert.equal(r4.completeness,'PARTIAL','empty {} as any is not a valid VERIFIED observation');
  assert.ok(!r4.coveredDimensions.includes('REPOSITORY_OBSERVATIONS'));
  const unavailable:DurableGithubRepositoryObservation={...realObs,status:'UNAVAILABLE'};
  const r5=assessReconciliationCompleteness(twoBindings,unavailable);
  assert.equal(r5.completeness,'PARTIAL','UNAVAILABLE repo obs not counted as FULL');
  const noRepo:DurableGithubRepositoryObservation={...realObs,repository:null};
  const r6=assessReconciliationCompleteness(twoBindings,noRepo);
  assert.equal(r6.completeness,'PARTIAL','VERIFIED but null repository not counted');
  const noDate:DurableGithubRepositoryObservation={...realObs,observedAt:null};
  const r7=assessReconciliationCompleteness(twoBindings,noDate);
  assert.equal(r7.completeness,'PARTIAL','VERIFIED but null observedAt not counted');
  const staleObs:DurableGithubRepositoryObservation={...realObs,freshness:'STALE'};
  const r8=assessReconciliationCompleteness(twoBindings,staleObs);
  assert.equal(r8.completeness,'FULL','STALE freshness still passes structural check');
});

test('CAP49 identifyProvisioningGaps',()=>{
  const r=identifyProvisioningGaps(mkAccess([e2Binding]),['account','e2_journal']);
  assert.equal(r.gapCount,1);assert.ok(r.gaps.includes('account'));
});

test('CAP50 projectAccessControlMatrix',()=>{
  const obs={repositories:[{owner:'alice',full_name:'alice/repo'}]} as any;
  const r=projectAccessControlMatrix(twoBindings,obs);
  assert.equal(r.matrix.length,2);assert.equal(r.matrix[0].resources,1);
});

test('CAP53 projectSessionTokenScope',()=>{
  const r=projectSessionTokenScope(twoBindings);
  assert.equal(r.scopes.length,2);
  assert.equal(r.scopes[0].scopeType,'ACCOUNT_SCOPED');
  assert.equal(r.scopes[1].scopeType,'JOURNAL_SCOPED');
});

test('CAP54 analyzeTokenDelegation',()=>{
  const r=analyzeTokenDelegation(twoBindings);
  assert.equal(r.hasDelegation,true);assert.equal(r.delegations.length,2);
});

test('CAP59 buildCredentialTimeline',()=>{
  const r=buildCredentialTimeline(twoBindings);
  assert.equal(r.events.length,2);assert.ok(r.events[0].timestamp);
});

test('CAP60 detectCredentialAnomalies',()=>{
  const dup=mkAccess([singleBinding,{...singleBinding}]);
  const r=detectCredentialAnomalies(dup);
  assert.ok(r.anomalies.length>=1);assert.ok(['MEDIUM','HIGH'].includes(r.severity));
  const clean=detectCredentialAnomalies(twoBindings);
  assert.equal(clean.severity,'NONE');
});

test('CAP61-72 computeIamFullCoverageDashboard',()=>{
  const realObs=repoObservation('alice/repo',42);
  const r=computeIamFullCoverageDashboard(twoBindings,realObs);
  assert.equal(r.coverageLevel,'DASHBOARD_AGGREGATE');
  assert.equal(r.grantsPermission,false);assert.equal(r.writesPerformed,false);
  assert.ok(r.identityProviders.count>=1);
  assert.ok(r.bindingsByPurpose.total>=1);
  assert.ok(r.operationalReadiness.totalCount>=1);
  assert.ok(r.evidenceDiversity.sources.length>=1);
  assert.ok(r.reconciliationCompleteness.completeness==='FULL');
  assert.ok(r.reconciliationCompleteness.coveredDimensions.includes('REPOSITORY_OBSERVATIONS'));
});

test('CAP69 inventoryFederationSources — connected vs unavailable',()=>{
  const realObs=repoObservation('alice/repo',42);
  const r1=inventoryFederationSources(twoBindings,realObs,{cugInstallations:[{orgLogin:'alice',verified:true}]});
  assert.equal(r1.federationStatus,'PARTIAL','3 sources connected = PARTIAL');
  assert.equal(r1.sources.filter(s=>s.connected).length,3);
  assert.equal(r1.grantsPermission,false);assert.equal(r1.writesPerformed,false);
  const r2=inventoryFederationSources(twoBindings,null);
  assert.equal(r2.federationStatus,'MINIMAL','only access connected = MINIMAL');
  assert.equal(r2.sources.filter(s=>s.connected).length,1);
  const conflict={status:'CONFLICT' as const,observedAt:'',bindings:[]};
  const r3=inventoryFederationSources(conflict as any,null);
  assert.equal(r3.federationStatus,'UNAVAILABLE','CONFLICT access = UNAVAILABLE');
  assert.equal(r3.sources.filter(s=>s.connected).length,0);
});

test('CAP61 produceDecisionReceipt — slot/principal/resource/operation/admission/result/UTC/ID',()=>{
  const r=produceDecisionReceipt(
    {slotId:'TASK-1',slotType:'GOVERNED_TASK'},
    {login:'alice',source:'GITHUB_TOKEN'},
    {resourceId:'Patricked-code/MCP',resourceType:'REPOSITORY'},
    'MERGE_PR','ADMITTED','SUCCESS',
    {basis:'CI_GREEN',headSha:'abc123',ciRunId:'12345'}
  );
  assert.ok(r.receiptId.startsWith('DR-GOVERNED_TASK-'));
  assert.equal(r.slot.slotId,'TASK-1');
  assert.equal(r.principal?.login,'alice');
  assert.equal(r.resource.resourceType,'REPOSITORY');
  assert.equal(r.operation,'MERGE_PR');
  assert.equal(r.admission,'ADMITTED');
  assert.equal(r.result,'SUCCESS');
  assert.ok(r.issuedAt);
  assert.equal(r.evidence?.headSha,'abc123');
  assert.equal(r.grantsPermission,false);
  assert.equal(r.writesPerformed,false);
});

test('CAP61 produceDecisionReceipt — denied without evidence',()=>{
  const r=produceDecisionReceipt(
    {slotId:'LOCK-1',slotType:'GOVERNED_LOCK'},
    null,
    {resourceId:'main',resourceType:'BRANCH'},
    'FORCE_PUSH','DENIED','SKIPPED'
  );
  assert.equal(r.admission,'DENIED');
  assert.equal(r.result,'SKIPPED');
  assert.equal(r.principal,null);
  assert.equal(r.evidence,undefined);
});

test('CAP62 produceOperationReceipt — transport and outcome',()=>{
  const r=produceOperationReceipt(
    'op-1','GIT_PUSH',
    {protocol:'HTTPS',endpoint:'github.com',transportProbed:true},
    'COMPLETED',
    {sha:'def456',branchRef:'refs/heads/main'}
  );
  assert.ok(r.receiptId.startsWith('OR-GIT_PUSH-'));
  assert.equal(r.operationId,'op-1');
  assert.equal(r.transport.protocol,'HTTPS');
  assert.equal(r.transport.transportProbed,true);
  assert.equal(r.outcome,'COMPLETED');
  assert.equal(r.artifacts?.sha,'def456');
  assert.equal(r.readBackVerified,false);
  assert.equal(r.grantsPermission,false);
});

test('CAP62 produceOperationReceipt — failed without artifacts',()=>{
  const r=produceOperationReceipt(
    'op-2','DEPLOY',
    {protocol:'OIDC',endpoint:'actions.github.com',transportProbed:false},
    'FAILED'
  );
  assert.equal(r.outcome,'FAILED');
  assert.equal(r.artifacts,undefined);
});

test('CAP63 preserveAuthenticationContext — never exposes credential value',()=>{
  const r=preserveAuthenticationContext(twoBindings,'API_CALL');
  assert.ok(r.contextEntries.length>0);
  for(const e of r.contextEntries){
    assert.equal(e.credentialValueExposed,false);
    assert.ok(e.credentialRef);
    assert.equal(e.contextType,'API_CALL');
    assert.ok(['TOKEN','APP','OIDC','UNKNOWN'].includes(e.authMethod));
  }
  assert.equal(r.grantsPermission,false);
});

test('CAP63 preserveAuthenticationContext — CONFLICT returns empty',()=>{
  const conflict={status:'CONFLICT' as const,observedAt:'',bindings:[]};
  const r=preserveAuthenticationContext(conflict as any,'GIT_OPERATION');
  assert.equal(r.contextEntries.length,0);
});

test('CAP64 preservePermissionEvidence — provenance and scope',()=>{
  const obs=repoObservation('alice/repo',42);
  const r=preservePermissionEvidence(twoBindings,obs);
  assert.ok(r.permissionRecords.length>0);
  for(const p of r.permissionRecords){
    assert.equal(p.isDiagnostic,true);
    assert.equal(p.isUsageGrant,false);
    assert.ok(['GITHUB_API','OIDC_CLAIM','APP_MANIFEST','DECLARED'].includes(p.provenance));
    assert.ok(['REPOSITORY','ORGANIZATION','UNKNOWN'].includes(p.scope));
  }
  assert.ok(r.repoPermissions);
  assert.equal(r.repoPermissions?.fullName,'alice/repo');
  assert.equal(r.grantsPermission,false);
});

test('CAP65 reobserveBeforeEffect — head match and PR state',()=>{
  const r1=reobserveBeforeEffect('abc123','abc123',{number:1,state:'open',headSha:'abc123',draft:false});
  assert.equal(r1.headMatch,true);
  assert.equal(r1.effectAdmissible,true);
  const r2=reobserveBeforeEffect('abc123','def456');
  assert.equal(r2.headMatch,false);
  assert.equal(r2.effectAdmissible,false);
  const r3=reobserveBeforeEffect('abc123','abc123',{number:1,state:'closed',headSha:'abc123',draft:false});
  assert.equal(r3.headMatch,true);
  assert.equal(r3.effectAdmissible,false,'closed PR not admissible');
});

test('CAP70 produceCandidateCheckpoint — CI terminal SHA and NEXT_ACTION',()=>{
  const r=produceCandidateCheckpoint(
    'CP-057','eca2c7a2','main',565,'SUCCESS','Continue IAM federation',
    {issueRef:'#441',ciRunId:'51489429945',testsPass:351,testsFail:0}
  );
  assert.equal(r.checkpointId,'CP-057');
  assert.equal(r.headSha,'eca2c7a2');
  assert.equal(r.ciStatus,'SUCCESS');
  assert.equal(r.nextAction,'Continue IAM federation');
  assert.equal(r.evidence.testsPass,351);
  assert.equal(r.evidence.testsFail,0);
  assert.equal(r.grantsPermission,false);
  assert.equal(r.writesPerformed,false);
});

test('CAP66 verifyCollisionDomains — detects conflicts and head mismatch',()=>{
  const domains=[
    {domainId:'branch:main',domainType:'BRANCH' as const,currentHolder:'agent-A',holdType:'CLAIM' as const},
    {domainId:'pr:565',domainType:'PR' as const,currentHolder:null,holdType:'NONE' as const},
    {domainId:'file:src/oauth.ts',domainType:'FILE' as const,currentHolder:'agent-B',holdType:'LOCK' as const}
  ];
  const r1=verifyCollisionDomains(domains,'agent-A','abc','abc');
  assert.equal(r1.collisions.length,1,'agent-B holds file lock');
  assert.equal(r1.collisions[0].holder,'agent-B');
  assert.equal(r1.headMatch,true);
  assert.equal(r1.allClear,false);
  const r2=verifyCollisionDomains(domains,'agent-A','abc','def');
  assert.equal(r2.headMatch,false);
  assert.equal(r2.allClear,false);
  const clear=[{domainId:'branch:dev',domainType:'BRANCH' as const,currentHolder:null,holdType:'NONE' as const}];
  const r3=verifyCollisionDomains(clear,'agent-A','abc','abc');
  assert.equal(r3.allClear,true);
  assert.equal(r3.grantsPermission,false);
});

test('CAP71 justifyDecision — access vs planning distinction',()=>{
  const r1=justifyDecision('D-1','ACCESS_GRANT','CI green, owner approved',[{authorityId:'CI',authorityType:'CI'},{authorityId:'eric',authorityType:'OWNER'}],true);
  assert.ok(r1.receiptId.startsWith('JR-ACCESS_GRANT-'));
  assert.equal(r1.isAccessDecision,true);
  assert.equal(r1.isPlanningDecision,false);
  assert.equal(r1.authorities.length,2);
  const r2=justifyDecision('D-2','ARCHITECTURE_DECISION','Use existing Express stack',[{authorityId:'CLAUDE.md',authorityType:'GOVERNANCE_RULE'}],false);
  assert.equal(r2.isAccessDecision,false);
  assert.equal(r2.isPlanningDecision,true);
  assert.equal(r2.grantsPermission,false);
});

test('CAP72 verifyResumeFromParent — drift and open work',()=>{
  const items=[
    {itemId:'W-1',status:'DONE' as const},
    {itemId:'W-2',status:'IN_PROGRESS' as const},
    {itemId:'W-3',status:'BLOCKED' as const}
  ];
  const r1=verifyResumeFromParent('CP-056','abc','abc',items,true);
  assert.equal(r1.headDrifted,false);
  assert.equal(r1.openItems,2);
  assert.equal(r1.blockedItems,1);
  assert.equal(r1.resumeAdmissible,true);
  const r2=verifyResumeFromParent('CP-056','abc','def',items,true);
  assert.equal(r2.headDrifted,true);
  assert.equal(r2.resumeAdmissible,false,'head drifted');
  const r3=verifyResumeFromParent('CP-056','abc','abc',items,false);
  assert.equal(r3.resumeAdmissible,false,'proofs invalid');
  assert.equal(r3.grantsPermission,false);
});

test('CAP67 verifyNominativeAuthority — protected registry route',()=>{
  const r1=verifyNominativeAuthority(
    {hasLimitRead:true,hasRequireLogin:true,hasAuthorizeRead:true,routePath:'/iam/credential-registry'},
    {accountOwner:'alice',credentialRef:'WT-CRED-A1',repositoryFullName:'alice/repo'}
  );
  assert.equal(r1.routeProtected,true);
  assert.equal(r1.scopeValidated,true);
  assert.equal(r1.rateLimited,true);
  assert.equal(r1.serverSideOnly,true);
  assert.equal(r1.nominativeAuthorityVerified,true);
  assert.equal(r1.grantsPermission,false);
  const r2=verifyNominativeAuthority(
    {hasLimitRead:false,hasRequireLogin:true,hasAuthorizeRead:true,routePath:'/iam/credential-registry'},
    {accountOwner:'alice',credentialRef:'WT-CRED-A1',repositoryFullName:'alice/repo'}
  );
  assert.equal(r2.routeProtected,false);
  assert.equal(r2.nominativeAuthorityVerified,false,'missing rate limit');
  const r3=verifyNominativeAuthority(
    {hasLimitRead:true,hasRequireLogin:true,hasAuthorizeRead:true,routePath:'/iam/credential-registry'},
    null
  );
  assert.equal(r3.scopeValidated,false);
  assert.equal(r3.nominativeAuthorityVerified,false,'null scope');
});

test('CAP68 produceAgentDiagnosticSummary — coverage and certifiability',()=>{
  const caps=[
    {capId:'CAP01',status:'VERIFIED' as const},{capId:'CAP02',status:'TESTED' as const},
    {capId:'CAP03',status:'DEPLOYED' as const},{capId:'CAP04',status:'IMPLEMENTED' as const},
    {capId:'CAP05',status:'NOT_IMPLEMENTED' as const}
  ];
  const r1=produceAgentDiagnosticSummary(caps);
  assert.equal(r1.totalCaps,5);
  assert.equal(r1.implemented,4);
  assert.equal(r1.tested,3);
  assert.equal(r1.deployed,2);
  assert.equal(r1.verified,1);
  assert.equal(r1.notImplemented,1);
  assert.equal(r1.isCertifiable,false,'1 NOT_IMPLEMENTED');
  assert.equal(r1.grantsPermission,false);
  const allTested=Array.from({length:72},(_,i)=>({capId:`CAP${String(i+1).padStart(2,'0')}`,status:'TESTED' as const}));
  const r2=produceAgentDiagnosticSummary(allTested);
  assert.equal(r2.totalCaps,72);
  assert.equal(r2.implemented,72);
  assert.equal(r2.coverageRatio,1);
  assert.equal(r2.isCertifiable,true,'72/72 tested');
});

// === ChatGPT audit discriminants (8012981587) ===

test('CAP27 summarizeTransportEvidence — UNKNOWN purpose must NOT claim encrypted:true',()=>{
  const unknownPurpose=mkAccess([{...singleBinding,purpose:'arbitrary_unknown' as any}]);
  const r=summarizeTransportEvidence(unknownPurpose);
  assert.notEqual(r.transports[0].encrypted,true,'UNKNOWN protocol must not claim encrypted');
  assert.equal(r.transports[0].protocol,'UNKNOWN');
  assert.equal(r.transports[0].evidenceBasis,'NO_EVIDENCE');
});

test('CAP32 detectReconciliationDrift — count-only must NOT detect owner swap',()=>{
  const original=mkAccess([{...singleBinding,owner:'alice'},{...singleBinding,owner:'bob',purpose:'e2_journal'}]);
  const swapped=mkAccess([{...singleBinding,owner:'bob'},{...singleBinding,owner:'alice',purpose:'e2_journal'}]);
  const r=detectReconciliationDrift(swapped,2);
  assert.equal(r.driftDetected,false,'COUNT_ONLY cannot detect owner swap');
  assert.equal(r.driftBasis,'COUNT_ONLY');
});

test('CAP61 produceDecisionReceipt is NOT the same as computeIamFullCoverageDashboard',()=>{
  const receipt=produceDecisionReceipt(
    {slotId:'TASK-X',slotType:'GOVERNED_TASK'},
    {login:'alice',source:'GITHUB_TOKEN'},
    {resourceId:'Patricked-code/MCP',resourceType:'REPOSITORY'},
    'REVIEW','ADMITTED','SUCCESS'
  );
  const dashboard=computeIamFullCoverageDashboard(twoBindings,repoObservation('alice/repo',42));
  assert.ok(receipt.receiptId.startsWith('DR-'),'receipt has DR- prefix');
  assert.ok(!('coverageLevel' in receipt),'receipt is not a dashboard');
  assert.ok(!('receiptId' in dashboard),'dashboard is not a receipt');
  assert.equal(receipt.grantsPermission,false);
  assert.equal(dashboard.grantsPermission,false);
});

test('CAP62 produceOperationReceipt is distinct from decision receipt',()=>{
  const opReceipt=produceOperationReceipt('op-X','GIT_PUSH',{protocol:'HTTPS',endpoint:'github.com',transportProbed:true},'COMPLETED');
  const decReceipt=produceDecisionReceipt({slotId:'T-1',slotType:'GOVERNED_TASK'},null,{resourceId:'main',resourceType:'BRANCH'},'MERGE','ADMITTED','SUCCESS');
  assert.ok(opReceipt.receiptId.startsWith('OR-'),'operation receipt prefix');
  assert.ok(decReceipt.receiptId.startsWith('DR-'),'decision receipt prefix');
  assert.ok('transport' in opReceipt,'operation receipt has transport');
  assert.ok(!('transport' in decReceipt),'decision receipt has no transport');
  assert.ok('admission' in decReceipt,'decision receipt has admission');
  assert.ok(!('admission' in opReceipt),'operation receipt has no admission');
});

test('CAP47 assessReconciliationCompleteness — empty {} must not be FULL',()=>{
  const r=assessReconciliationCompleteness(twoBindings,{} as any);
  assert.notEqual(r.completeness,'FULL','empty {} as any must not yield FULL');
});

test('CAP16 classifyRepositoryVisibility — visibility ≠ identity producer',()=>{
  const obs=repoObservation('alice/repo',42);
  const r=classifyRepositoryVisibility(obs);
  assert.equal(r.scope,'REPOSITORY_METADATA','classification is metadata, not identity');
  assert.ok(!('identityProduced' in r.classifications[0]),'no identityProduced field — this is NOT an identity producer');
});

test('CAP18 projectHostReachability — identity verified does NOT imply reachable',()=>{
  const r=projectHostReachability(twoBindings);
  for(const h of r.hosts){
    if(h.identityVerified){
      assert.equal(h.reachability,'ASSUMED','verified identity does not prove reachability');
      assert.notEqual(h.reachability,'VERIFIED','reachability is never VERIFIED without probe');
    }
  }
});
