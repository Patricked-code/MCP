import assert from 'node:assert/strict';
import test from 'node:test';
import type { GithubIdentityPolicyV2 } from '../src/github/identityPolicy.js';
import type { DurableGithubAccountConfig, DurableGithubObservationBatch } from '../src/tools/durableAccounts.js';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-value-20260805-abcdef';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';
process.env.GITHUB_ORG = 'legacy-org';

const auth = {authInfo:{extra:{identityAssurance:'oauth_subject',governedPrincipalId:'oauth:unit-test'}}};
const account: DurableGithubAccountConfig = {
  owner:'test-account',type:'user',status:'active',credentialRef:'WT-CRED-PRIMARY',tokenFile:'/app/secrets/unit-primary',
  additionalAccountCredentials:[{credentialRef:'WT-CRED-SECONDARY',tokenFile:'/app/secrets/unit-secondary'}]
};
const policy = {schemaVersion:2,githubPrincipalBindings:[{bindingId:'unit-test-binding',oauthPrincipalId:'oauth:unit-test',
  provider:'github',enabled:true,effect:'IDENTITY_ONLY',expectedAuthenticatedLogin:'test-account',
  context:{repository:'test-account/repo'},connectionSelector:{owner:'test-account',type:'user',credentialRef:'WT-CRED-SECONDARY'}}]} as GithubIdentityPolicyV2;

async function setup(accounts: DurableGithubAccountConfig[], verified = true, identityPolicy = policy) {
  const {createDurableGithubControlTargetResolver} = await import('../src/tools/durableAccounts.js');
  const reads:string[] = []; const requests:string[] = [];
  const resolver = createDurableGithubControlTargetResolver({
    loadAccounts:async()=>({accounts}), loadPolicy:async()=>({parse:{ok:true,policy:identityPolicy},digest:null}),
    readCredential:async path=>{reads.push(path);return 'unit-test-opaque-value'},
    observeAccounts:async entries => ({identityObservations:entries.map(entry=>({owner:entry.owner!,type:entry.type as 'user'|'organization',
      configuredStatus:entry.status!,authenticationContextId:'unit-context',accountVerified:verified,
      principal:{status:'VERIFIED',observedAt:new Date().toISOString(),freshness:'CURRENT',login:'test-account',accountType:'user',reasonCode:null}}))} as DurableGithubObservationBatch),
    request:async (_credential,endpoint)=>{requests.push(endpoint);return {ok:false,status:403,json:null,tokenExpiresAt:null,oauthScopes:[]}}
  });
  return {resolver,reads,requests};
}

test('IAM selects the explicitly declared additional credential; a provider refusal does not fall back',async()=>{
  const {resolver,reads,requests}=await setup([account]);
  const target=await resolver('test-account','repo',auth);
  assert.equal(target.type,'user');
  assert.deepEqual(reads,['/app/secrets/unit-secondary']);
  assert.equal((await target.request('/repos/test-account/repo')).status,403);
  assert.deepEqual(requests,['/repos/test-account/repo']);
  assert.equal(reads.length,1);
});

test('unknown, pending, ambiguous, unbound and unverified account contexts fail closed',async()=>{
  for(const accounts of [[],[{...account,status:'pending_s2_token_sync'}],[account,{...account}]]){
    const {resolver,reads}=await setup(accounts);
    await assert.rejects(resolver('test-account','repo',auth));assert.deepEqual(reads,[]);
  }
  const {resolver,reads}=await setup([account],false);
  await assert.rejects(resolver('test-account','other',auth));
  await assert.rejects(resolver('test-account','repo',undefined));
  assert.deepEqual(reads,[]);
  await assert.rejects(resolver('test-account','repo',auth),/GITHUB_IDENTITY_ACCOUNT_CONTEXT_UNVERIFIED/);
});

test('control-plane and lifecycle handlers use the same per-call target and retain write governance',async()=>{
  const {registerGithubControlPlaneReadTools}=await import('../src/tools/githubControlPlaneRead.js');
  const {registerGithubLifecycleWriteTools}=await import('../src/tools/githubLifecycle.js');
  const handlers=new Map<string,Function>();
  const server={tool:(name:string,_description:string,_schema:unknown,handler:Function)=>handlers.set(name,handler)} as any;
  const calls:string[]=[];
  const request=async(endpoint:string)=>{calls.push(endpoint);return {ok:true,status:200,json:{name:'repo'},tokenExpiresAt:null,oauthScopes:[]}};
  const deps={configuredOrg:'legacy-org',request:async()=>{throw new Error('LEGACY_TRANSPORT_USED')},
    resolveTarget:async(owner:string)=>({owner,type:'user' as const,request})};
  registerGithubControlPlaneReadTools(server,deps);
  await handlers.get('github_get_repository_state')!({organization:'test-account',repository:'repo'},auth);
  assert.deepEqual(calls,['/repos/test-account/repo']);
  registerGithubLifecycleWriteTools(server,{...deps,writeEnabled:()=>false});
  await assert.rejects(handlers.get('github_create_branch')!({organization:'test-account',repository:'repo',branch:'candidate',baseSha:'a'.repeat(40)},auth));
  assert.equal(calls.length,1);
});


test('legacy IAM selection retains an unannotated primary slot without selecting another token',async()=>{
  const legacy = {...account,credentialRef:undefined,additionalAccountCredentials:undefined};
  const legacyPolicy = {...policy,githubPrincipalBindings:policy.githubPrincipalBindings.map(binding=>({
    ...binding,connectionSelector:{owner:'test-account',type:'user' as const}
  }))};
  const {resolver,reads}=await setup([legacy],true,legacyPolicy);
  assert.equal((await resolver('test-account','repo',auth)).owner,'test-account');
  assert.deepEqual(reads,['/app/secrets/unit-primary']);
});


test('#606 explicit owner scope resolves multiple repositories and owner-only target with one pinned credential',async()=>{
  const ownerPolicy = {...policy,githubPrincipalBindings:policy.githubPrincipalBindings.map(binding=>({
    ...binding,context:{owner:'test-account'}
  }))};
  const {resolver,reads,requests}=await setup([account],true,ownerPolicy);
  for(const repository of ['repo','another',null]){
    const target=await resolver('test-account',repository,auth);
    assert.equal(target.owner,'test-account');
    assert.equal((await target.request(repository?'/repos/test-account/'+repository:'/users/test-account')).status,403);
  }
  assert.deepEqual(reads,Array(3).fill('/app/secrets/unit-secondary'));
  assert.equal(requests.length,3);
  await assert.rejects(resolver('unknown','repo',auth),/GITHUB_CONTROL_ORG_NOT_ALLOWED/);
  const denied=await setup([{...account,status:'pending_s2_token_sync'}],true,ownerPolicy);
  await assert.rejects(denied.resolver('test-account','repo',auth),/GITHUB_CONTROL_ORG_NOT_ALLOWED/);
  assert.deepEqual(denied.reads,[]);
});
