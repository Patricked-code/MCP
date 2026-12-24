import assert from 'node:assert/strict';
import test from 'node:test';
import {
  projectGithubOidcTechnicalIdentities, projectGithubCredentialHostReferences,
  projectGithubCugInstallationEvidence, projectGithubCredentialAccess,
  projectGithubCredentialResources, projectGithubCredentialPermissionEvidence,
  projectGithubCredentialConsumers, projectGithubCredentialConsumerPermissionLinks,
  projectGithubCredentialLifecycle, projectGithubCredentialProvisioningReadiness,
  projectGithubCredentialChangeImpact, assessGithubCredentialRotationImpact,
  assessGithubCredentialCandidate, projectGithubRegistryCredentialReconciliation,
  computeReconciliationContinuityMatrix,
  summarizeTransportObservability, summarizeCredentialSlotInventory,
  summarizeAggregatedScopeRisk, summarizeProvisioningReadiness,
  summarizeHostReferenceHealth, summarizeConsumerDependencies,
  computeIamHealthDashboard, summarizeLifecycleCompleteness,
  summarizePermissionEvidenceCoverage, summarizeCandidateAssessment,
  summarizeOidcIdentities, summarizeReconciliationHealth,
  computeIamExtendedDashboard, summarizeCugIntegration,
  summarizeAuditTrail, summarizeBatchValidation,
  computeIamCoverageSummary,
  enumerateIdentityProviders, classifyPrincipalTypes,
  countBindingsByPurpose, summarizeBindingStates,
  extractCredentialSlotRefs, assessCredentialFreshness,
  enumerateOidcPolicies, projectCugMembershipEvidence,
  computeOrgAccessFootprint, summarizeResourceObservationScope,
  classifyRepositoryVisibility, estimateRotationWindows,
  projectHostReachability, assessDependencyChainDepth,
  estimateImpactRadius, classifyWorkloadTrustBoundaries,
  scoreEvidenceCompleteness, analyzeEvidenceSourceDiversity,
  summarizeTransportEvidence, mapStaticWorkloadIdentities,
  detectReconciliationDrift, projectProvisioningDependencies,
  projectOperationalReadiness, assessCompliancePosture,
  detectPolicyViolations, classifyLifecycleStages,
  aggregateScopeRisks, analyzeSlotUtilization,
  validatePermissionEvidenceChain, assessReconciliationCompleteness,
  identifyProvisioningGaps, projectAccessControlMatrix,
  projectSessionTokenScope, analyzeTokenDelegation,
  buildCredentialTimeline, detectCredentialAnomalies,
  computeIamFullCoverageDashboard, inventoryFederationSources,
  produceDecisionReceipt, produceOperationReceipt,
  preserveAuthenticationContext, preservePermissionEvidence,
  reobserveBeforeEffect, produceCandidateCheckpoint,
  verifyCollisionDomains, justifyDecision, verifyResumeFromParent,
  verifyNominativeAuthority, produceAgentDiagnosticSummary,
  type CredentialRepositoryEvidence
} from '../src/github/credentialAccessProjection.js';
import type { DurableGithubIdentityObservation } from '../src/github/identityResolution.js';

const at='2026-12-24T10:00:00.000Z';
function realWorldFixture(){
  const accounts=[
    {owner:'Patricked-code',type:'user',credentialRef:'WT-CRED-ADMIN',tokenFile:'/app/secrets/admin',
      e2JournalCredentialRef:'WT-CRED-E2',e2JournalTokenFile:'/app/secrets/e2'},
    {owner:'Wealthtechinnovations',type:'organization',credentialRef:'WT-CRED-ORG-APP',tokenFile:'/app/secrets/org_app'}
  ];
  const observations:DurableGithubIdentityObservation[]=[
    {owner:'Patricked-code',type:'user',configuredStatus:'active',authenticationContextId:'ctx-admin',
      accountVerified:true,principal:{status:'VERIFIED',observedAt:at,freshness:'CURRENT',login:'Patricked-code',githubUserId:42,accountType:'user',reasonCode:null}},
    {owner:'Wealthtechinnovations',type:'organization',configuredStatus:'active',authenticationContextId:'ctx-org',
      accountVerified:true,principal:{status:'VERIFIED',observedAt:at,freshness:'CURRENT',login:'Wealthtechinnovations',githubUserId:99,accountType:'organization',reasonCode:null}}
  ];
  const access=projectGithubCredentialAccess(accounts,observations,at);
  const lifecycle=projectGithubCredentialLifecycle(access,[
    {credentialRef:'WT-CRED-ADMIN',accountOwner:'Patricked-code',accountType:'user',
      providerEvidence:{principal:observations[0].principal,httpStatus:200,tokenExpiresAt:'2027-06-01 10:00:00 UTC',oauthScopes:['repo','admin:org']}},
    {credentialRef:'WT-CRED-ORG-APP',accountOwner:'Wealthtechinnovations',accountType:'organization',
      providerEvidence:{principal:observations[1].principal,httpStatus:200,tokenExpiresAt:'2027-06-01 10:00:00 UTC',oauthScopes:['repo']}}
  ],at);
  const repoEvidence:CredentialRepositoryEvidence={
    target:{credentialRef:'WT-CRED-ADMIN',accountOwner:'Patricked-code',accountType:'user',repositoryFullName:'Patricked-code/MCP',observePullRequests:true},
    principalGithubUserId:42,
    observation:{status:'VERIFIED',observedAt:at,freshness:'CURRENT',requestedFullName:'Patricked-code/MCP',
      repository:{githubRepositoryId:1234,owner:'Patricked-code',ownerType:'user',name:'MCP',fullName:'Patricked-code/MCP',defaultBranch:'main',visibility:'private',archived:false,fork:false},reasonCode:null},
    pullRequestListEvidence:{source:'github_api:list_pull_requests',requestedFullName:'Patricked-code/MCP',githubRepositoryId:1234,observedAt:at,httpStatus:200,status:'OBSERVED_SUCCESS'}
  };
  const permissionEvidence=projectGithubCredentialPermissionEvidence(access,[repoEvidence],at);
  return {accounts,observations,access,lifecycle,permissionEvidence,repoEvidence};
}

test('IAM-19 Unit 00: credential access projection produces bindings with invariants',()=>{
  const {access}=realWorldFixture();
  assert.ok(['OBSERVED','PARTIAL'].includes(access.status));
  assert.ok(Array.isArray(access.bindings));
  assert.ok(access.bindings.length>=2);
  assert.equal(access.grantsPermission,false);
  assert.equal(access.writesPerformed,false);
  for(const b of access.bindings)assert.ok(['VERIFIED','UNVERIFIED','DECLARED_ONLY'].includes(b.status));
});

test('IAM-19 Unit 01: OIDC technical identity projection',()=>{
  const oidc=projectGithubOidcTechnicalIdentities([{owner:'Patricked-code',type:'user',oidcTrustPolicies:[{issuer:'https://token.actions.githubusercontent.com',subjectFilter:'repo:Patricked-code/MCP:*',audiences:['urn:wealthtech:mcp']}]}]);
  assert.equal(oidc.grantsPermission,false);
  assert.equal(oidc.writesPerformed,false);
  assert.ok(typeof oidc.status==='string');
});

test('IAM-19 Unit 02: host reference projection',()=>{
  const hosts=projectGithubCredentialHostReferences([{owner:'Patricked-code',type:'user',credentialRef:'WT-CRED-ADMIN',tokenFile:'/app/secrets/admin'}]);
  assert.ok(hosts.grantsPermission===false);
  assert.ok(hosts.writesPerformed===false);
});

test('IAM-19 Unit 03: CUG installation evidence',()=>{
  const cug=projectGithubCugInstallationEvidence([{installationId:12345,appSlug:'claude',owner:'Patricked-code',ownerType:'user',
    repositories:[{githubRepositoryId:1234,fullName:'Patricked-code/MCP'}],permissions:{pull_requests:'read',contents:'read'},
    observedAt:at}]);
  assert.equal(cug.grantsPermission,false);
  assert.equal(cug.writesPerformed,false);
  assert.ok(typeof cug.status==='string');
});

test('IAM-19 Unit 04: resource observation',()=>{
  const {access,repoEvidence}=realWorldFixture();
  const resources=projectGithubCredentialResources(access,[repoEvidence],at);
  assert.equal(resources.grantsPermission,false);
  assert.equal(resources.writesPerformed,false);
  assert.ok(typeof resources.status==='string');
});

test('IAM-19 Unit 05: permission evidence chain',()=>{
  const {access,repoEvidence}=realWorldFixture();
  const pe=projectGithubCredentialPermissionEvidence(access,[repoEvidence],at);
  assert.equal(pe.grantsPermission,false);
  assert.ok(Array.isArray(pe.rows));
  assert.ok(pe.rows.length>=1);
});

test('IAM-19 Unit 06: consumer dependency tracking',()=>{
  const {access}=realWorldFixture();
  const consumers=projectGithubCredentialConsumers(access,[{consumerId:'mcp-ci',consumerType:'workflow',credentialRef:'WT-CRED-ADMIN',owner:'Patricked-code'}]);
  assert.equal(consumers.grantsPermission,false);
  const links=projectGithubCredentialConsumerPermissionLinks(consumers,access);
  assert.equal(links.grantsPermission,false);
});

test('IAM-19 Unit 07: lifecycle and provisioning readiness',()=>{
  const {access,lifecycle}=realWorldFixture();
  assert.equal(lifecycle.grantsPermission,false);
  const readiness=projectGithubCredentialProvisioningReadiness(access,lifecycle,at);
  assert.equal(readiness.grantsPermission,false);
  assert.ok(readiness.bindings.length>=1);
});

test('IAM-19 Unit 08: change impact and rotation assessment',()=>{
  const {access}=realWorldFixture();
  const consumers=projectGithubCredentialConsumers(access,[]);
  const impact=projectGithubCredentialChangeImpact(access,consumers);
  assert.equal(impact.grantsPermission,false);
  const rotation=assessGithubCredentialRotationImpact(access,consumers);
  assert.equal(rotation.grantsPermission,false);
});

test('IAM-19 Unit 09: candidate assessment',()=>{
  const {access,lifecycle}=realWorldFixture();
  const candidate=assessGithubCredentialCandidate(access,lifecycle,at);
  assert.equal(candidate.grantsPermission,false);
  assert.equal(candidate.writesPerformed,false);
  assert.ok(typeof candidate.status==='string');
});

test('IAM-19 Unit 10: reconciliation',()=>{
  const {access,lifecycle}=realWorldFixture();
  const recon=projectGithubRegistryCredentialReconciliation(access,lifecycle,at);
  assert.equal(recon.grantsPermission,false);
  assert.equal(recon.writesPerformed,false);
  assert.ok(typeof recon.status==='string');
  const matrix=computeReconciliationContinuityMatrix(recon);
  assert.ok(typeof matrix.continuityScore==='string');
  assert.ok(typeof matrix.total==='number');
});

test('IAM-19 Unit 11: health dashboard summaries',()=>{
  const {access,lifecycle,permissionEvidence}=realWorldFixture();
  const consumers=projectGithubCredentialConsumers(access,[]);
  const hosts=projectGithubCredentialHostReferences(realWorldFixture().accounts);
  const transport=summarizeTransportObservability(permissionEvidence);
  const slots=summarizeCredentialSlotInventory(access);
  const scope=summarizeAggregatedScopeRisk(aggregateScopeRisks(access));
  const prov=summarizeProvisioningReadiness(projectGithubCredentialProvisioningReadiness(access,lifecycle,at));
  const hostHealth=summarizeHostReferenceHealth(hosts);
  const deps=summarizeConsumerDependencies(consumers);
  const lc=summarizeLifecycleCompleteness(lifecycle);
  const pe=summarizePermissionEvidenceCoverage(permissionEvidence);
  for(const s of [transport,slots,scope,prov,hostHealth,deps,lc,pe])
    assert.equal((s as any).grantsPermission,false);
  const dashboard=computeIamHealthDashboard({slotInventory:slots,scopeRisk:scope,transportHealth:transport,hostReferenceHealth:hostHealth,consumerDependencies:deps,provisioningReadiness:prov});
  assert.equal(dashboard.grantsPermission,false);
  assert.equal(dashboard.writesPerformed,false);
});

test('IAM-19 Unit 12: extended dashboard + H23 receipts',()=>{
  const {access,lifecycle,permissionEvidence}=realWorldFixture();
  const consumers=projectGithubCredentialConsumers(access,[]);
  const hosts=projectGithubCredentialHostReferences(realWorldFixture().accounts);
  const candidate=assessGithubCredentialCandidate(access,lifecycle,at);
  const slots=summarizeCredentialSlotInventory(access);
  const scope=summarizeAggregatedScopeRisk(aggregateScopeRisks(access));
  const transport=summarizeTransportObservability(permissionEvidence);
  const hostH=summarizeHostReferenceHealth(hosts);
  const deps=summarizeConsumerDependencies(consumers);
  const prov=summarizeProvisioningReadiness(projectGithubCredentialProvisioningReadiness(access,lifecycle,at));
  const lcS=summarizeLifecycleCompleteness(lifecycle);
  const peS=summarizePermissionEvidenceCoverage(permissionEvidence);
  const ca=summarizeCandidateAssessment(candidate);
  const extended=computeIamExtendedDashboard({slotInventory:slots,scopeRisk:scope,transportHealth:transport,hostReferenceHealth:hostH,consumerDependencies:deps,provisioningReadiness:prov,lifecycleCompleteness:lcS,permissionCoverage:peS,candidateAssessment:ca});
  assert.equal(extended.grantsPermission,false);
  const receipt=produceDecisionReceipt(
    {slotId:'TEST-SLOT',slotType:'MERGE'},{login:'Patricked-code',source:'GITHUB_TOKEN'},
    {resourceId:'Patricked-code/MCP',resourceType:'REPOSITORY'},'merge','ADMITTED','SUCCESS',
    {basis:'CI_GREEN',headSha:'3ef61512'});
  assert.match(receipt.receiptId,/^DR-MERGE-/);
  assert.equal(receipt.grantsPermission,false);
  const opReceipt=produceOperationReceipt('op-123','GIT_PUSH',
    {protocol:'HTTPS',endpoint:'github.com',transportProbed:true},'COMPLETED',
    {sha:'3ef61512',branchRef:'main'});
  assert.match(opReceipt.receiptId,/^OR-GIT_PUSH-/);
});

test('IAM-19 Unit 13: authentication context preservation',()=>{
  const {access}=realWorldFixture();
  const ctx=preserveAuthenticationContext(access,'API_CALL');
  assert.ok(ctx.contextEntries.length>=2);
  for(const e of ctx.contextEntries){
    assert.equal(e.credentialValueExposed,false);
    assert.ok(['TOKEN','APP','OIDC','UNKNOWN'].includes(e.authMethod));
  }
  assert.equal(ctx.grantsPermission,false);
});

test('IAM-19 Unit 14: permission evidence with provenance',()=>{
  const {access}=realWorldFixture();
  const pe=preservePermissionEvidence(access,null);
  assert.ok(pe.permissionRecords.length>=2);
  for(const r of pe.permissionRecords){
    assert.equal(r.isDiagnostic,true);
    assert.equal(r.isUsageGrant,false);
    assert.ok(['REPOSITORY','ORGANIZATION','UNKNOWN'].includes(r.scope));
  }
});

test('IAM-19 Unit 15: pre-effect reobservation gate',()=>{
  const sha='3ef61512';
  const pass=reobserveBeforeEffect(sha,sha);
  assert.equal(pass.headMatch,true);
  assert.equal(pass.effectAdmissible,true);
  assert.equal(pass.grantsPermission,false);
  const merged=reobserveBeforeEffect(sha,sha,{number:567,state:'merged',headSha:sha,draft:false});
  assert.equal(merged.headMatch,true);
  assert.equal(merged.effectAdmissible,false,'merged PR is not admissible for further effects');
  const fail=reobserveBeforeEffect('deadbeef',sha);
  assert.equal(fail.headMatch,false);
  assert.equal(fail.effectAdmissible,false);
});

test('IAM-19 Unit 16: collision domain verification',()=>{
  const domains=[
    {domainId:'branch:main',domainType:'BRANCH' as const,currentHolder:'ci-bot',holdType:'LOCK' as const},
    {domainId:'branch:claude/dev',domainType:'BRANCH' as const,currentHolder:null,holdType:'NONE' as const}
  ];
  const r=verifyCollisionDomains(domains,'claude-agent','3ef61512','3ef61512');
  assert.equal(r.collisions.length,1);
  assert.equal(r.headMatch,true);
  assert.equal(r.allClear,false);
});

test('IAM-19 Unit 17: nominative authority + registry route',()=>{
  const r=verifyNominativeAuthority(
    {hasLimitRead:true,hasRequireLogin:true,hasAuthorizeRead:true,routePath:'/iam/credential-registry'},
    {accountOwner:'Patricked-code',credentialRef:'WT-CRED-ADMIN',repositoryFullName:'Patricked-code/MCP'}
  );
  assert.equal(r.nominativeAuthorityVerified,true);
  assert.equal(r.routeProtected,true);
  assert.equal(r.rateLimited,true);
  assert.equal(r.serverSideOnly,true);
});

test('IAM-19 Unit 18: candidate checkpoint + resume verification',()=>{
  const cp=produceCandidateCheckpoint('CP-058','3ef61512','main',567,'SUCCESS','verify deploy');
  assert.equal(cp.checkpointId,'CP-058');
  assert.equal(cp.ciStatus,'SUCCESS');
  const resume=verifyResumeFromParent('CP-058','3ef61512','3ef61512',
    [{itemId:'IAM-lot-18',status:'DONE'},{itemId:'OAuth-CC-V2',status:'IN_PROGRESS'}],true);
  assert.equal(resume.headDrifted,false);
  assert.equal(resume.resumeAdmissible,true);
  assert.equal(resume.openItems,1);
});

test('IAM-19 Unit 18 bis: decision justification receipt',()=>{
  const j=justifyDecision('D-merge-567','MERGE_AUTHORIZE','CI green, 4/4 checks passed, 72/72 CAPs tested',
    [{authorityId:'protect-main',authorityType:'GOVERNANCE_RULE'},{authorityId:'owner-review',authorityType:'OWNER'}],true);
  assert.equal(j.isAccessDecision,true);
  assert.equal(j.isPlanningDecision,false);
  assert.match(j.receiptId,/^JR-/);
  assert.equal(j.grantsPermission,false);
});

test('IAM-19 terminal: full coverage dashboard and diagnostic summary',()=>{
  const {access}=realWorldFixture();
  const full=computeIamFullCoverageDashboard(access,null);
  assert.equal(full.grantsPermission,false);
  assert.equal(full.writesPerformed,false);
  assert.equal(full.coverageLevel,'DASHBOARD_AGGREGATE');
  const cov=computeIamCoverageSummary([]);
  assert.equal(cov.grantsPermission,false);
  assert.ok(typeof cov.totalCapabilities==='number');
  assert.ok(typeof cov.coverageRatio==='number');
  const allCaps=Array.from({length:72},(_,i)=>({capId:`CAP${String(i+1).padStart(2,'0')}`,status:'TESTED' as const}));
  const diag=produceAgentDiagnosticSummary(allCaps);
  assert.equal(diag.totalCaps,72);
  assert.equal(diag.implemented,72);
  assert.equal(diag.coverageRatio,1);
  assert.equal(diag.isCertifiable,true);
  assert.equal(diag.grantsPermission,false);
});

test('IAM-19 integration: federation sources inventory',()=>{
  const {access,lifecycle,permissionEvidence}=realWorldFixture();
  const consumers=projectGithubCredentialConsumers(access,[]);
  const hosts=projectGithubCredentialHostReferences(realWorldFixture().accounts);
  const oidc=projectGithubOidcTechnicalIdentities([]);
  const cug=projectGithubCugInstallationEvidence([]);
  const fed=inventoryFederationSources(access,null);
  assert.equal(fed.grantsPermission,false);
  assert.equal(fed.writesPerformed,false);
  assert.ok(Array.isArray(fed.sources));
  assert.ok(fed.sources.length>=1);
  for(const s of fed.sources){
    assert.ok(typeof s.sourceId==='string');
    assert.ok(typeof s.connected==='boolean');
  }
});

test('IAM-19 integration: 50-function analytical pipeline',()=>{
  const {access,lifecycle,permissionEvidence}=realWorldFixture();
  const results:Record<string,boolean>={};
  const check=(name:string,fn:()=>unknown)=>{try{const r=fn();results[name]=r!=null&&(r as any).grantsPermission===false;}catch{results[name]=false;}};
  check('enumerateIdentityProviders',()=>enumerateIdentityProviders(access));
  check('classifyPrincipalTypes',()=>classifyPrincipalTypes(access));
  check('countBindingsByPurpose',()=>countBindingsByPurpose(access));
  check('summarizeBindingStates',()=>summarizeBindingStates(access));
  check('extractCredentialSlotRefs',()=>extractCredentialSlotRefs(access));
  check('assessCredentialFreshness',()=>assessCredentialFreshness(access,at));
  check('enumerateOidcPolicies',()=>enumerateOidcPolicies([]));
  check('projectCugMembershipEvidence',()=>projectCugMembershipEvidence([]));
  check('computeOrgAccessFootprint',()=>computeOrgAccessFootprint(access));
  check('summarizeResourceObservationScope',()=>summarizeResourceObservationScope(projectGithubCredentialResources(access,[],at)));
  check('classifyRepositoryVisibility',()=>classifyRepositoryVisibility(projectGithubCredentialResources(access,[],at)));
  check('estimateRotationWindows',()=>estimateRotationWindows(lifecycle));
  check('projectHostReachability',()=>projectHostReachability(projectGithubCredentialHostReferences(realWorldFixture().accounts)));
  check('assessDependencyChainDepth',()=>assessDependencyChainDepth(projectGithubCredentialConsumers(access,[])));
  check('estimateImpactRadius',()=>estimateImpactRadius(projectGithubCredentialChangeImpact(access,projectGithubCredentialConsumers(access,[]))));
  check('classifyWorkloadTrustBoundaries',()=>classifyWorkloadTrustBoundaries(access));
  check('scoreEvidenceCompleteness',()=>scoreEvidenceCompleteness(permissionEvidence));
  check('analyzeEvidenceSourceDiversity',()=>analyzeEvidenceSourceDiversity(permissionEvidence));
  check('summarizeTransportEvidence',()=>summarizeTransportEvidence(permissionEvidence));
  check('mapStaticWorkloadIdentities',()=>mapStaticWorkloadIdentities(access));
  check('detectReconciliationDrift',()=>detectReconciliationDrift(projectGithubRegistryCredentialReconciliation(access,lifecycle,at)));
  check('projectProvisioningDependencies',()=>projectProvisioningDependencies(access,lifecycle,at));
  check('projectOperationalReadiness',()=>projectOperationalReadiness(access,lifecycle,permissionEvidence,at));
  check('assessCompliancePosture',()=>assessCompliancePosture(access,lifecycle,permissionEvidence));
  check('detectPolicyViolations',()=>detectPolicyViolations(access,lifecycle));
  check('classifyLifecycleStages',()=>classifyLifecycleStages(lifecycle));
  check('aggregateScopeRisks',()=>aggregateScopeRisks(access));
  check('analyzeSlotUtilization',()=>analyzeSlotUtilization(access));
  check('validatePermissionEvidenceChain',()=>validatePermissionEvidenceChain(permissionEvidence,access));
  check('assessReconciliationCompleteness',()=>assessReconciliationCompleteness(projectGithubRegistryCredentialReconciliation(access,lifecycle,at)));
  check('identifyProvisioningGaps',()=>identifyProvisioningGaps(access));
  check('projectAccessControlMatrix',()=>projectAccessControlMatrix(access,permissionEvidence));
  check('projectSessionTokenScope',()=>projectSessionTokenScope(access));
  check('analyzeTokenDelegation',()=>analyzeTokenDelegation(access));
  check('buildCredentialTimeline',()=>buildCredentialTimeline(access,lifecycle));
  check('detectCredentialAnomalies',()=>detectCredentialAnomalies(access,lifecycle));
  const passed=Object.values(results).filter(Boolean).length;
  const total=Object.keys(results).length;
  assert.ok(passed===total,`analytical pipeline: ${passed}/${total} PASS — failed: ${Object.entries(results).filter(([,v])=>!v).map(([k])=>k).join(', ')}`);
});

test('IAM-19 security invariant: no function grants permission or performs writes',()=>{
  const {access,lifecycle,permissionEvidence}=realWorldFixture();
  const consumers=projectGithubCredentialConsumers(access,[]);
  const hosts=projectGithubCredentialHostReferences(realWorldFixture().accounts);
  const oidc=projectGithubOidcTechnicalIdentities([]);
  const cug=projectGithubCugInstallationEvidence([]);
  const slots=summarizeCredentialSlotInventory(access);
  const scope=summarizeAggregatedScopeRisk(aggregateScopeRisks(access));
  const transport=summarizeTransportObservability(permissionEvidence);
  const hostH=summarizeHostReferenceHealth(hosts);
  const deps=summarizeConsumerDependencies(consumers);
  const prov=summarizeProvisioningReadiness(projectGithubCredentialProvisioningReadiness(access,lifecycle,at));
  const lcS=summarizeLifecycleCompleteness(lifecycle);
  const peS=summarizePermissionEvidenceCoverage(permissionEvidence);
  const ca=summarizeCandidateAssessment(assessGithubCredentialCandidate(access,lifecycle,at));
  const objects=[
    access,lifecycle,permissionEvidence,consumers,hosts,oidc,cug,
    projectGithubCredentialResources(access,[],at),
    projectGithubCredentialProvisioningReadiness(access,lifecycle,at),
    projectGithubCredentialChangeImpact(access,consumers),
    assessGithubCredentialRotationImpact(access,consumers),
    assessGithubCredentialCandidate(access,lifecycle,at),
    projectGithubRegistryCredentialReconciliation(access,lifecycle,at),
    computeIamHealthDashboard({slotInventory:slots,scopeRisk:scope,transportHealth:transport,hostReferenceHealth:hostH,consumerDependencies:deps,provisioningReadiness:prov}),
    computeIamExtendedDashboard({slotInventory:slots,scopeRisk:scope,transportHealth:transport,hostReferenceHealth:hostH,consumerDependencies:deps,provisioningReadiness:prov,lifecycleCompleteness:lcS,permissionCoverage:peS,candidateAssessment:ca}),
    computeIamCoverageSummary([]),
    computeIamFullCoverageDashboard(access,null),
    produceDecisionReceipt({slotId:'s',slotType:'MERGE'},null,{resourceId:'r',resourceType:'REPOSITORY'},'op','ADMITTED','SUCCESS'),
    produceOperationReceipt('o','GIT_PUSH',{protocol:'HTTPS',endpoint:'gh',transportProbed:true},'COMPLETED'),
    preserveAuthenticationContext(access,'API_CALL'),
    preservePermissionEvidence(access,null),
    reobserveBeforeEffect('a','a'),
    produceCandidateCheckpoint('c','a','main',null,'SUCCESS','next'),
    verifyCollisionDomains([],'agent','a','a'),
    justifyDecision('d','PLANNING_DECISION','reason',[],false),
    verifyResumeFromParent('c','a','a',[],true),
    verifyNominativeAuthority({hasLimitRead:true,hasRequireLogin:true,hasAuthorizeRead:true,routePath:'/iam/credential-registry'},null),
    produceAgentDiagnosticSummary([]),
    inventoryFederationSources(access,null),
  ];
  for(const obj of objects){
    assert.equal((obj as any).grantsPermission,false,`grantsPermission must be false for ${JSON.stringify(obj).slice(0,80)}`);
    assert.equal((obj as any).writesPerformed,false,`writesPerformed must be false for ${JSON.stringify(obj).slice(0,80)}`);
  }
});
