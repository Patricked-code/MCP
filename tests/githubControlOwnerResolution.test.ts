import assert from 'node:assert/strict';
import test from 'node:test';
import { bindGithubControlTarget } from '../src/github/controlOwner.js';

const legacyRequest = async () => ({ok:true,status:200,json:null,tokenExpiresAt:null,oauthScopes:[]});
const base = {configuredOrg:'legacy-org',request:legacyRequest};

test('legacy configured organization remains reachable; arbitrary owner does not', async () => {
  assert.equal((await bindGithubControlTarget(base,'LEGACY-ORG','repo',undefined)).owner,'LEGACY-ORG');
  await assert.rejects(bindGithubControlTarget(base,'other','repo',undefined), /GITHUB_CONTROL_ORG_NOT_ALLOWED/);
});

test('a resolved account replaces the transport for this invocation only', async () => {
  const selected = async () => ({ok:true,status:200,json:'account',tokenExpiresAt:null,oauthScopes:[]});
  const dep = {...base, resolveTarget:async (owner:string, repository:string|null) => {
    assert.ok(repository === 'repo' || repository === null);
    return {owner,type:'user' as const, request:selected};
  }};
  const result = await bindGithubControlTarget(dep,'account','repo',undefined);
  assert.equal(result.request,selected);
  assert.equal(dep.request,legacyRequest);
  await assert.rejects(bindGithubControlTarget(dep,'account',null,undefined,true), /GITHUB_CONTROL_OWNER_TYPE_NOT_ALLOWED/);
});

test('IAM denial is final and cannot fall back to the server transport', async () => {
  const dep = {...base, resolveTarget:async () => {throw new Error('GITHUB_IDENTITY_BINDING_NOT_FOUND')}};
  await assert.rejects(bindGithubControlTarget(dep,'legacy-org','repo',undefined), /GITHUB_IDENTITY_BINDING_NOT_FOUND/);
});

test('scope mismatch is refused instead of redirecting to a different owner', async () => {
  const dep = {...base, resolveTarget:async () => ({owner:'different',type:'user' as const,request:legacyRequest})};
  await assert.rejects(bindGithubControlTarget(dep,'account','repo',undefined), /GITHUB_CONTROL_ORG_NOT_ALLOWED/);
});
