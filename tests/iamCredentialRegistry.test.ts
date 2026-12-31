import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import express, { type RequestHandler } from 'express';
import { projectIamRegistryView, createIamCredentialRegistryRouter, planIamS2RegistryTargets, selectIamS2RegistryScopes, type IamRegistryReadScope } from '../src/web/iamCredentialRegistry.js';
import { projectGithubCredentialAccess, projectGithubCredentialLifecycle, projectGithubCredentialPermissionEvidence } from '../src/github/credentialAccessProjection.js';
import type { DurableGithubIdentityObservation } from '../src/github/identityResolution.js';
import type { CredentialRepositoryEvidence } from '../src/github/credentialAccessProjection.js';
const at='2026-12-09T22:00:00.000Z';
const scope:IamRegistryReadScope={accountOwner:'alice',accountType:'user',credentialRef:'WT-CRED-FIXTURE-ALICE',repositoryFullName:'alice/repo',githubRepositoryId:99};
function fixture(evaluationAt=at){
  const at=evaluationAt;
  const accounts=[{owner:'alice',type:'user',credentialRef:scope.credentialRef,tokenFile:'/app/secrets/fixture_alice',
    e2JournalCredentialRef:'WT-CRED-FIXTURE-E2',e2JournalTokenFile:'/app/secrets/fixture_e2'},
    {owner:'bob',type:'user',credentialRef:'WT-CRED-FIXTURE-BOB',tokenFile:'/app/secrets/fixture_bob'}];
  const observation:DurableGithubIdentityObservation={owner:'alice',type:'user',configuredStatus:'active',authenticationContextId:'fixture-context',
    accountVerified:true,principal:{status:'VERIFIED',observedAt:at,freshness:'CURRENT',login:'alice',githubUserId:10,accountType:'user',reasonCode:null}};
  const access=projectGithubCredentialAccess(accounts,[observation],at);
  const lifecycle=projectGithubCredentialLifecycle(access,[{credentialRef:scope.credentialRef,accountOwner:'alice',accountType:'user',
    providerEvidence:{principal:observation.principal,httpStatus:200,tokenExpiresAt:'2027-07-03 22:00:00 UTC',oauthScopes:['repo','fixture-private-header']}}],at);
  const evidence:CredentialRepositoryEvidence={target:{credentialRef:scope.credentialRef,accountOwner:'alice',accountType:'user',repositoryFullName:'alice/repo',observePullRequests:true},
    principalGithubUserId:10,observation:{status:'VERIFIED',observedAt:at,freshness:'CURRENT',requestedFullName:'alice/repo',
      repository:{githubRepositoryId:99,owner:'alice',ownerType:'user',name:'repo',fullName:'alice/repo',defaultBranch:'main',visibility:'private',archived:false,fork:false},reasonCode:null},
    pullRequestListEvidence:{source:'github_api:list_pull_requests',requestedFullName:'alice/repo',githubRepositoryId:99,observedAt:at,httpStatus:200,status:'OBSERVED_SUCCESS'}};
  const permissionEvidence=projectGithubCredentialPermissionEvidence(access,[evidence],at);
  return {access,lifecycle,permissionEvidence};
}
test('IAM-17 view exposes only the exact admitted normal binding and operation evidence',()=>{
  const r=projectIamRegistryView(scope,fixture(),new Date(at));
  assert.equal(r?.authentication,'VERIFIED');assert.equal(r?.provisioning,'REUSE_CANDIDATE');
  assert.equal(r?.operations.find(o=>o.operation==='repository_metadata_read')?.status,'OBSERVED_SUCCESS');
  assert.equal(r?.operations.find(o=>o.operation==='pull_requests_read')?.status,'OBSERVED_SUCCESS');
  assert.ok(r?.operations.filter(o=>o.operation.endsWith('_write')).every(o=>o.status==='UNVERIFIED'));
  assert.equal(r?.grantsPermission,false);assert.equal(r?.writesPerformed,false);
  assert.ok(['COMPLETE','PARTIAL','EMPTY'].includes(r!.slotHealth));
  assert.ok(['HEALTHY','DEGRADED','REFUSED','UNOBSERVED'].includes(r!.transportHealth));
  assert.doesNotMatch(JSON.stringify(r),/fixture_alice|FIXTURE-E2|FIXTURE-BOB|fixture-private-header|fixture-context/);
});
test('IAM-17 view fails closed for dedicated, unknown, mismatched and stale scope evidence',()=>{
  for(const s of [{...scope,credentialRef:'WT-CRED-FIXTURE-E2'},{...scope,accountOwner:'bob'},
    {...scope,githubRepositoryId:100},{...scope,repositoryFullName:'../outside'}])
    assert.equal(projectIamRegistryView(s,fixture(),new Date(at)),null);
  assert.equal(projectIamRegistryView(scope,fixture(),new Date('2026-12-09T22:06:00.000Z')),null);
});
test('IAM-17 unrelated or ambiguous permission evidence cannot become a positive display',()=>{
  const f=fixture(),p=f.permissionEvidence;
  const duplicate={...p,rows:[...p.rows,...p.rows]};
  assert.equal(projectIamRegistryView(scope,{...f,permissionEvidence:duplicate},new Date(at)),null);
  const other={...p,rows:p.rows.map(r=>({...r,requestedFullName:'alice/other'}))};
  const r=projectIamRegistryView(scope,{...f,permissionEvidence:other},new Date(at));
  assert.ok(r?.operations.every(o=>o.status==='UNVERIFIED'));
  const forged={...p,rows:p.rows.map(r=>({...r,principalGithubUserId:100}))};
  assert.ok(projectIamRegistryView(scope,{...f,permissionEvidence:forged},new Date(at))?.operations.every(o=>o.status==='UNVERIFIED'));
});
test('IAM-17 duplicate operations and unsupported write evidence never display success',()=>{
  const f=fixture(),p=f.permissionEvidence;
  const altered={...p,rows:p.rows.map(r=>({...r,operations:[...r.operations.map(o=>o.operation==='contents_write'
    ? {...o,status:'OBSERVED_SUCCESS' as const,source:'github_api:get_repository' as const,observedAt:at}:o),
    ...r.operations.filter(o=>o.operation==='pull_requests_read')]}))};
  const view=projectIamRegistryView(scope,{...f,permissionEvidence:altered},new Date(at));
  assert.equal(view?.operations.find(o=>o.operation==='contents_write')?.status,'UNVERIFIED');
  assert.equal(view?.operations.find(o=>o.operation==='pull_requests_read')?.status,'UNVERIFIED');
});
test('IAM-17 independent route requires login and exact scope, rejects parameters and never exposes raw projection',async()=>{
  let authorized=0,reads=0;
  const app=express();
  app.use(createIamCredentialRegistryRouter({limitRead:(_req,_res,next)=>next(),requireLogin:(req,res,next)=>{
    if(req.headers.cookie==='fixture=valid')next();else res.sendStatus(401);
  }},async req=>{authorized++;return req.headers['x-fixture-scope']==='valid'?scope:null;},async s=>{
    reads++;assert.deepEqual(s,scope);return fixture();
  },()=>new Date(at)));
  const server=app.listen(0,'127.0.0.1');
  try{
    await once(server,'listening');const addr=server.address();if(!addr||typeof addr==='string')throw Error('fixture');
    const url='http://127.0.0.1:'+addr.port+'/iam/credential-registry';
    const headers={cookie:'fixture=valid','x-fixture-scope':'valid'};
    assert.equal((await fetch(url)).status,401);assert.equal(authorized,0);assert.equal(reads,0);
    assert.equal((await fetch(url,{headers:{cookie:'fixture=valid'}})).status,403);assert.equal(reads,0);
    assert.equal((await fetch(url+'?credentialRef=WT-CRED-FIXTURE-BOB',{headers})).status,400);assert.equal(reads,0);
    assert.equal((await fetch(url,{headers,method:'POST'})).status,404);assert.equal(reads,0);
    assert.equal((await fetch(url,{headers,method:'HEAD'})).status,405);assert.equal(reads,0);
    const r=await fetch(url,{headers});assert.equal(r.status,200);assert.equal(reads,1);
    assert.match(r.headers.get('cache-control')??'',/no-store/);
    assert.match(r.headers.get('content-security-policy')??'',/frame-ancestors 'none'/);
    const html=await r.text();assert.match(html,/WT-CRED-FIXTURE-ALICE/);
    assert.doesNotMatch(html,/fixture_alice|FIXTURE-E2|FIXTURE-BOB|fixture-private-header|fixture-context/);
    assert.match(html,/Aucune permission accordée/);
    assert.match(html,/github_api:list_pull_requests/);
    assert.match(html,/2026-12-09T22:00:00.000Z/);
    assert.match(html,/DIAGNOSTIC_PROBE_ONLY/);
    assert.match(html,/historique des usages effectifs reste non vérifié/);
  }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});

test('IAM-17 dependent pull request proof requires its exact successful metadata receipt',()=>{
  const f=fixture(),p=f.permissionEvidence;
  for(const status of ['UNVERIFIED','OBSERVED_REFUSAL'] as const){
    const altered={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation==='repository_metadata_read'
      ? {...o,status}:o)}))};
    const view=projectIamRegistryView(scope,{...f,permissionEvidence:altered},new Date(at));
    assert.equal(view?.operations.find(o=>o.operation==='pull_requests_read')?.status,'UNVERIFIED');
  }
  const duplicate={...p,rows:p.rows.map(r=>({...r,operations:[...r.operations,...r.operations.filter(o=>o.operation==='repository_metadata_read')]}))};
  assert.equal(projectIamRegistryView(scope,{...f,permissionEvidence:duplicate},new Date(at))?.operations
    .find(o=>o.operation==='pull_requests_read')?.status,'UNVERIFIED');
});
test('IAM-17 dependent proof cannot precede metadata receipt even within fresh batch',()=>{
  const f=fixture(),later='2026-12-09T22:00:02.000Z';
  const altered={...f.permissionEvidence,observedAt:later,rows:f.permissionEvidence.rows.map(r=>({...r,
    operations:r.operations.map(o=>o.operation==='repository_metadata_read'?{...o,observedAt:later}:o)}))};
  const view=projectIamRegistryView(scope,{...f,access:{...f.access,observedAt:later},
    lifecycle:{...f.lifecycle,observedAt:later},permissionEvidence:altered},new Date(later));
  assert.equal(view?.operations.find(o=>o.operation==='repository_metadata_read')?.status,'OBSERVED_SUCCESS');
  assert.equal(view?.operations.find(o=>o.operation==='pull_requests_read')?.status,'UNVERIFIED');
});


test('IAM-17 display retains only exact scoped diagnostic sources and original proof times',()=>{
  const r=projectIamRegistryView(scope,fixture(),new Date(at));
  assert.deepEqual(r?.operations.find(o=>o.operation==='repository_metadata_read'),{
    operation:'repository_metadata_read',status:'OBSERVED_SUCCESS',source:'github_api:get_repository',
    observedAt:at,provenance:'DIAGNOSTIC_PROBE_ONLY'});
  assert.deepEqual(r?.operations.find(o=>o.operation==='pull_requests_read'),{
    operation:'pull_requests_read',status:'OBSERVED_SUCCESS',source:'github_api:list_pull_requests',
    observedAt:at,provenance:'DIAGNOSTIC_PROBE_ONLY'});
  assert.ok(r?.operations.filter(o=>o.status==='UNVERIFIED').every(o=>o.source===null&&o.observedAt===null&&o.provenance===null));
  assert.equal(r?.usageHistory,'UNVERIFIED');assert.equal(r?.grantsPermission,false);
});
test('IAM-17 metadata-only coverage excludes an otherwise positive PR diagnostic proof',()=>{
  const f=fixture();
  const view=projectIamRegistryView(scope,{...f,permissionEvidence:{...f.permissionEvidence,
    coverage:'EXPLICIT_REPOSITORY_GET_ONLY'}},new Date(at));
  assert.deepEqual(view?.operations.find(o=>o.operation==='pull_requests_read'),{
    operation:'pull_requests_read',status:'UNVERIFIED',source:null,observedAt:null,provenance:null});
  assert.equal(view?.operations.find(o=>o.operation==='repository_metadata_read')?.status,'OBSERVED_SUCCESS');
  assert.equal(view?.usageHistory,'UNVERIFIED');
});
test('IAM-17 exact PR refusal retains source and timestamp but never proves actual consumer use',()=>{
  const f=fixture(),p=f.permissionEvidence;
  const altered={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation==='pull_requests_read'
    ? {...o,status:'OBSERVED_REFUSAL' as const}:o)}))};
  const view=projectIamRegistryView(scope,{...f,permissionEvidence:altered},new Date(at));
  assert.deepEqual(view?.operations.find(o=>o.operation==='pull_requests_read'),{
    operation:'pull_requests_read',status:'OBSERVED_REFUSAL',source:'github_api:list_pull_requests',
    observedAt:at,provenance:'DIAGNOSTIC_PROBE_ONLY'});
  assert.equal(view?.usageHistory,'UNVERIFIED');assert.equal(view?.writesPerformed,false);
});
test('IAM-17 invalid, duplicate, stale and unsupported proofs expose no source or timestamp',()=>{
  const f=fixture(),p=f.permissionEvidence;
  for(const [operation,source,observedAt] of [
    ['pull_requests_read','github_api:get_repository',at],
    ['pull_requests_read','github_api:list_pull_requests','2026-12-09T21:59:59.000Z'],
    ['pull_requests_read','github_api:list_pull_requests','2026-12-09T22:00:01.000Z'],
    ['contents_write','github_api:get_repository',at]
  ] as const){
    const altered={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation===operation
      ? {...o,source,observedAt,status:'OBSERVED_SUCCESS' as const}:o)}))};
    const view=projectIamRegistryView(scope,{...f,permissionEvidence:altered},new Date(at));
    assert.deepEqual(view?.operations.find(o=>o.operation===operation),{operation,status:'UNVERIFIED',
      source:null,observedAt:null,provenance:null});
  }
  const duplicate={...p,rows:p.rows.map(r=>({...r,operations:[...r.operations,...r.operations.filter(o=>o.operation==='pull_requests_read')]}))};
  assert.deepEqual(projectIamRegistryView(scope,{...f,permissionEvidence:duplicate},new Date(at))?.operations
    .find(o=>o.operation==='pull_requests_read'),{operation:'pull_requests_read',status:'UNVERIFIED',
      source:null,observedAt:null,provenance:null});
});


function rootViewFixture(){
  const f=fixture();
  return {...f,permissionEvidence:{...f.permissionEvidence,
    coverage:'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_AND_ROOT_CONTENTS_GET' as const,
    rows:f.permissionEvidence.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation==='contents_read'
      ?{...o,status:'OBSERVED_SUCCESS' as const,source:'github_api:list_root_contents' as const,observedAt:at}:o)}))}};
}
test('IAM-17 root listing diagnostic displays exact source without write or history claim',()=>{
  const r=projectIamRegistryView(scope,rootViewFixture(),new Date(at));
  assert.deepEqual(r?.operations.find(o=>o.operation==='contents_read'),{
    operation:'contents_read',status:'OBSERVED_SUCCESS',source:'github_api:list_root_contents',
    observedAt:at,provenance:'DIAGNOSTIC_PROBE_ONLY'});
  assert.equal(r?.operations.find(o=>o.operation==='pull_requests_read')?.status,'OBSERVED_SUCCESS');
  assert.equal(r?.operations.find(o=>o.operation==='contents_write')?.status,'UNVERIFIED');
  assert.equal(r?.usageHistory,'UNVERIFIED');assert.equal(r?.grantsPermission,false);
});
test('IAM-17 root diagnostic needs explicit coverage and prior exact metadata success',()=>{
  const f=rootViewFixture(),p=f.permissionEvidence;
  const missing={...p,coverage:'EXPLICIT_REPOSITORY_AND_PULL_REQUEST_LIST_GET' as const};
  const denied={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation==='repository_metadata_read'
    ?{...o,status:'OBSERVED_REFUSAL' as const}:o)}))};
  for(const permissionEvidence of [missing,denied]){
    const r=projectIamRegistryView(scope,{...f,permissionEvidence},new Date(at));
    assert.deepEqual(r?.operations.find(o=>o.operation==='contents_read'),{
      operation:'contents_read',status:'UNVERIFIED',source:null,observedAt:null,provenance:null});
  }
});

test('IAM-17 never displays a diagnostic proof with an impossible calendar timestamp',()=>{
  const actual='2026-03-02T12:00:00.000Z';
  const f=fixture(actual),p=f.permissionEvidence;
  for(const observedAt of ['2026-02-30T12:00:00Z','2026-02-30T12:00:00.000Z']){
    const permissionEvidence={...p,rows:p.rows.map(r=>({...r,operations:r.operations.map(o=>o.operation==='pull_requests_read'
      ? {...o,observedAt}:o)}))};
    const view=projectIamRegistryView(scope,{...f,permissionEvidence},new Date(actual));
    assert.equal(view?.operations.find(o=>o.operation==='repository_metadata_read')?.status,'OBSERVED_SUCCESS');
    assert.deepEqual(view?.operations.find(o=>o.operation==='pull_requests_read'),{
      operation:'pull_requests_read',status:'UNVERIFIED',source:null,observedAt:null,provenance:null});
    assert.equal(view?.grantsPermission,false);
    assert.equal(view?.writesPerformed,false);
  }
});

test('IAM-17 requires explicit limiter and login middleware before route registration',()=>{
  const pass:RequestHandler=(_req,_res,next)=>next();
  const missing=undefined as unknown as RequestHandler;
  for(const security of [{limitRead:missing,requireLogin:pass},{limitRead:pass,requireLogin:missing}]){
    assert.throws(()=>createIamCredentialRegistryRouter(security,async()=>null,async()=>fixture(),
      ()=>new Date(at)),/IAM_ROUTE_SECURITY_REQUIRED/);
  }
});
test('IAM-17 injected limiter refusal prevents login, authorization and projection reads',async()=>{
  const order:string[]=[];
  let blocked=true;
  const app=express();
  app.use(createIamCredentialRegistryRouter({
    limitRead:(_req,res,next)=>{
      order.push('limit');
      if(blocked){res.set('Retry-After','1').sendStatus(429);return;}
      next();
    },
    requireLogin:(_req,_res,next)=>{order.push('login');next();}
  },async()=>{order.push('scope');return scope;},async s=>{
    order.push('read');assert.deepEqual(s,scope);return fixture();
  },()=>new Date(at)));
  const server=app.listen(0,'127.0.0.1');
  try{
    await once(server,'listening');const addr=server.address();if(!addr||typeof addr==='string')throw Error('fixture');
    const url='http://127.0.0.1:'+addr.port+'/iam/credential-registry';
    const refused=await fetch(url);
    assert.equal(refused.status,429);
    assert.equal(refused.headers.get('retry-after'),'1');
    assert.match(refused.headers.get('cache-control')??'',/private, no-store/);
    assert.match(refused.headers.get('content-security-policy')??'',/frame-ancestors 'none'/);
    assert.deepEqual(order,['limit']);await refused.text();
    blocked=false;order.length=0;
    const allowed=await fetch(url);assert.equal(allowed.status,200);
    assert.deepEqual(order,['limit','login','scope','read']);
    assert.match(await allowed.text(),/WT-CRED-FIXTURE-ALICE/);
  }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});

test('IAM-17 CAP10/CAP29 registry view surfaces all 21 permission domains as 34 operations from evidence',()=>{
  const r=projectIamRegistryView(scope,fixture(),new Date(at));
  assert.ok(r);
  assert.equal(r.operations.length,34);
  const domains=['repository_metadata','contents','pull_requests','administration',
    'actions','checks','deployments','environments','issues','packages','pages',
    'repository_hooks','repository_projects','secret_scanning_alerts','secrets',
    'security_events','statuses','vulnerability_alerts','workflows','members'];
  for(const d of domains) assert.ok(r.operations.some(o=>o.operation.startsWith(d)),`missing domain ${d}`);
  const observed=r.operations.filter(o=>o.status!=='UNVERIFIED');
  assert.equal(observed.length,2);
  assert.ok(observed.some(o=>o.operation==='repository_metadata_read'&&o.status==='OBSERVED_SUCCESS'));
  assert.ok(observed.some(o=>o.operation==='pull_requests_read'&&o.status==='OBSERVED_SUCCESS'));
  assert.ok(r.operations.filter(o=>o.operation.endsWith('_write')).every(o=>o.status==='UNVERIFIED'));
  assert.equal(r.grantsPermission,false);
});

test('IAM S2 frontend authorizes existing scope before probe and refuses caller parameters',async()=>{
  let reads=0;let allowed=false;
  const app=express();
  app.use(createIamCredentialRegistryRouter({
    limitRead:(_req,_res,next)=>next(),
    requireLogin:(_req,res,next)=>{if(!allowed){res.sendStatus(401);return;}next();}
  },async()=>scope,async()=>fixture(),()=>new Date(at),async s=>{
    reads++;assert.deepEqual(s,scope);
    return {schemaVersion:1,authority:'IAM-09',target:'s2',observedAt:at,status:'PARTIAL',
      coverage:'GH_CLI_REPOSITORY_READ_ONLY',rows:[],reasons:['S2_SCOPE_NOT_MAPPED'],
      grantsPermission:false,writesPerformed:false,localGitRouting:'UNVERIFIED',
      crossHostCredentialEquality:'UNVERIFIED',hostTransportAttestation:'UNVERIFIED'};
  }));
  const server=app.listen(0,'127.0.0.1');
  try{
    await once(server,'listening');const addr=server.address();if(!addr||typeof addr==='string')throw Error('fixture');
    const url='http://127.0.0.1:'+addr.port+'/iam/credential-registry/s2';
    assert.equal((await fetch(url)).status,401);assert.equal(reads,0);
    allowed=true;
    assert.equal((await fetch(url+'?configDirectory=/root/private')).status,400);assert.equal(reads,0);
    const res=await fetch(url);assert.equal(res.status,200);assert.equal(reads,1);
    assert.match(await res.text(),/UNVERIFIED/);
    for(let i=0;i<7;i++){
      const allowedResponse=await fetch(url);assert.equal(allowedResponse.status,200);await allowedResponse.text();
    }
    const limited=await fetch(url);assert.equal(limited.status,429);await limited.text();
    assert.equal(reads,8);
  }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});


test('IAM S2 derives explicit repository targets and refuses cross-owner joins',()=>{
 const f=fixture();
 const mapping={id:'fixture',serverId:'S2',allowedAccess:'read',githubOwner:'alice',githubRepo:'repo',serverPath:'/opt/apps/fixture'};
 const targets=planIamS2RegistryTargets({repoMappings:[mapping] as any},f.access);
 assert.deepEqual(targets,[{accountOwner:'alice',accountType:'user',credentialRef:scope.credentialRef,repositoryFullName:'alice/repo'}]);
 assert.deepEqual(planIamS2RegistryTargets({repoMappings:[{...mapping,allowedAccess:'write'}] as any},f.access),[]);
 const inventory={status:'OBSERVED' as const,observedAt:at,coverage:'EXPLICIT_TARGETS_ONLY' as const,
   resources:[{githubRepositoryId:99,fullName:'alice/repo'}],
   observations:[{...targets[0]!,requestedFullName:'alice/repo',githubRepositoryId:99,status:'VISIBLE' as const,observedAt:at,effectivePermissions:'UNVERIFIED' as const}],
   reasons:[],grantsPermission:false as const,writesPerformed:false as const};
 assert.deepEqual(selectIamS2RegistryScopes(targets,f.access,inventory),[scope]);
 assert.deepEqual(selectIamS2RegistryScopes(targets,f.access,null),[]);
 assert.deepEqual(selectIamS2RegistryScopes(targets,f.access,{...inventory,resources:[{githubRepositoryId:99,fullName:'bob/other'}]}),[]);
 assert.deepEqual(selectIamS2RegistryScopes(targets,f.access,{...inventory,observations:[{...inventory.observations[0]!,accountOwner:'bob'}]}),[]);
});
