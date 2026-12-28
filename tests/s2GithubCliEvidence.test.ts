import test from 'node:test';
import assert from 'node:assert/strict';
import {planS2GithubCliScopes,buildS2GithubCliCommand,parseS2CliRow} from '../src/evidence/s2GithubCliEvidence.js';
import type {GitRegistry} from '../src/github/registry.js';
import type {GithubCredentialAccessProjection} from '../src/github/credentialAccessProjection.js';
const access={status:'PARTIAL',grantsPermission:false,writesPerformed:false,bindings:[
 {owner:'OwnerA',accountType:'user',purpose:'account'},
 {owner:'OwnerB',accountType:'user',purpose:'account'}
]} as unknown as GithubCredentialAccessProjection;
const registry={repoMappings:[
 {id:'a',githubOwner:'OwnerA',githubRepo:'Repo1',serverId:'S2',allowedAccess:'read',serverPath:'/opt/apps/example1'},
 {id:'b',githubOwner:'OwnerB',githubRepo:'Repo2',serverId:'S2',allowedAccess:'read',serverPath:'/opt/apps/example2'}
]} as unknown as Pick<GitRegistry,'repoMappings'>;
const declarations={accounts:[
 {owner:'OwnerA',type:'user',status:'active',s2GithubCli:{credentialRef:'WT-CRED-GITHUB-S2-PRIMARY',githubUserId:111,configDirectory:'/root/.config/gh-a'}},
 {owner:'OwnerB',type:'user',status:'active',s2GithubCli:{credentialRef:'WT-CRED-GITHUB-S2-SECONDARY',githubUserId:222,configDirectory:'/root/.config/gh-b'}}
]};
test('exact separate S2 host binding for every read mapping, no fallbacks',()=>{
 const scopes=planS2GithubCliScopes(registry,access,declarations)!;
 assert.equal(scopes.length,2);
 assert.equal(scopes[0]?.githubUserId,111);
 assert.equal(scopes[1]?.githubUserId,222);
 assert.equal(planS2GithubCliScopes(registry,access,{accounts:[declarations.accounts[0]]}),null);
 const bad=structuredClone(declarations);bad.accounts[1]!.s2GithubCli.configDirectory=bad.accounts[0]!.s2GithubCli.configDirectory;
 assert.equal(planS2GithubCliScopes(registry,access,bad),null);
 bad.accounts[1]!.s2GithubCli.configDirectory='/root/../etc';
 assert.equal(planS2GithubCliScopes(registry,access,bad),null);
});
test('no caller command or secret and wrong principal denied before repo GET',()=>{
 const scope=planS2GithubCliScopes(registry,access,declarations)![0]!;
 const cmd=buildS2GithubCliCommand(scope);
 assert.match(cmd,/GH_CONFIG_DIR/);
 assert.doesNotMatch(cmd,/GH_TOKEN|auth login|auth switch|credential fill/);
 assert.ok(cmd.indexOf("IDENTITY_MISMATCH")<cmd.indexOf("get('repos/"));
 assert.throws(()=>parseS2CliRow(scope,JSON.stringify({status:'OBSERVED_READ',githubUserId:222,githubRepositoryId:999})));
 const row=parseS2CliRow(scope,JSON.stringify({status:'OBSERVED_READ',githubUserId:111,githubRepositoryId:999}));
 assert.equal(row.status,'OBSERVED_READ');
 assert.equal(JSON.stringify(row).includes('/root'),false);
 assert.throws(()=>parseS2CliRow(scope,JSON.stringify({status:'OBSERVED_READ',githubUserId:111,githubRepositoryId:999,secret:'x'})));
});
