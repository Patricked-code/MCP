import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { planS2CredentialRouteEvidence, buildS2CredentialRouteCommand, projectS2CredentialRouteEvidence } from '../src/evidence/s2CredentialRouteProbe.js';
import type { GithubCredentialAccessProjection } from '../src/github/credentialAccessProjection.js';
import type { GitRegistry } from '../src/github/registry.js';

const access = {
  status:'PARTIAL', grantsPermission:false, writesPerformed:false,
  bindings:[{owner:'Patricked-code',accountType:'user',purpose:'account',credentialRef:'WT-CRED-GITHUB-S1-PRIMARY'},
    {owner:'Wealthtechinnovations',accountType:'user',purpose:'account',credentialRef:'WT-CRED-GITHUB-S1-SECONDARY'}]
} as unknown as GithubCredentialAccessProjection;
const registry = {repoMappings:[
  {id:'p',githubOwner:'Patricked-code',githubRepo:'Stablecoin',serverId:'S2',allowedAccess:'read',serverPath:'/opt/apps/example1'},
  {id:'w',githubOwner:'Wealthtechinnovations',githubRepo:'Chainsolutions',serverId:'S2',allowedAccess:'read',serverPath:'/opt/apps/example2'},
  {id:'s1',githubOwner:'Patricked-code',githubRepo:'MCP',serverId:'S1',allowedAccess:'read',serverPath:'/opt/apps/example3'}
]} as unknown as Pick<GitRegistry,'repoMappings'>;

test('only registered S2 read mappings, no ambiguous credential or path fallback', () => {
  const scopes=planS2CredentialRouteEvidence(registry,access)!;
  assert.equal(scopes.length,2);
  assert.equal(planS2CredentialRouteEvidence(registry,{...access,bindings:[...access.bindings,access.bindings[0]]}),null);
  assert.equal(planS2CredentialRouteEvidence({repoMappings:[...registry.repoMappings,registry.repoMappings[0]]},access),null);
  assert.equal(planS2CredentialRouteEvidence({repoMappings:[{...registry.repoMappings[0],serverPath:'/opt/apps/../etc'}]},access),null);
});

test('native S2 probe cannot certify auth or disclose unbounded provider content', () => {
  const scopes=planS2CredentialRouteEvidence(registry,access)!;
  const rows=scopes.map(s=>({mappingDigest:s.mappingDigest,routing:'STORE_FILE_DECLARED'}));
  const result=JSON.parse(projectS2CredentialRouteEvidence(scopes,JSON.stringify({schemaVersion:1,rows})));
  assert.equal(result.s2Authentication,'UNVERIFIED');
  assert.equal(result.s2Installation,'UNVERIFIED');
  assert.equal(result.grantsPermission,false);
  assert.equal(result.writesPerformed,false);
  assert.throws(()=>projectS2CredentialRouteEvidence(scopes,JSON.stringify({schemaVersion:1,rows:[rows[0],rows[0]]})));
  assert.throws(()=>projectS2CredentialRouteEvidence(scopes,JSON.stringify({schemaVersion:1,rows:rows.map(r=>({...r,raw:'never publish'}))})));
  assert.throws(()=>projectS2CredentialRouteEvidence(scopes,JSON.stringify({schemaVersion:1,rows:rows.map(r=>({...r,routing:'VERIFIED'}))})));
});

test('real local Git fixture distinguishes host-wide, wrong owner, and declared scoped store without executing a helper', () => {
  const root=mkdtempSync(join(tmpdir(),'iam09-'));
  const scope={...planS2CredentialRouteEvidence(registry,access)![0],path:root};
  const git=(...args:string[])=>assert.equal(spawnSync('git',['-C',root,...args],{env:{...process.env,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_NOSYSTEM:'1'}}).status,0);
  const observe=()=>{
    const r=spawnSync('bash',['-c',buildS2CredentialRouteCommand([scope])],{encoding:'utf8',env:{...process.env,HOME:root}});
    assert.equal(r.status,0,r.stderr);
    return JSON.parse(r.stdout).rows[0].routing;
  };
  try {
    git('init','-q');
    git('remote','add','origin','https://github.com/Patricked-code/Stablecoin.git');
    git('config','credential.helper','!exit 99');
    assert.equal(observe(),'HOST_WIDE_ROUTING');
    git('config','credential.useHttpPath','true');
    git('config','credential.username','Other');
    assert.equal(observe(),'USERNAME_UNVERIFIED');
    git('config','credential.username','Patricked-code');
    assert.equal(observe(),'HELPER_UNVERIFIED');
    git('config','credential.helper','store --file=/not/created');
    assert.equal(observe(),'STORE_FILE_DECLARED');
  } finally { rmSync(root,{recursive:true,force:true}); }
});
