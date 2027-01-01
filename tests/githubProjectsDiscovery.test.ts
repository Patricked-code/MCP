import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GitHubJsonResponse, GitHubJsonRequestOptions } from '../src/github/connection.js';
process.env.MCP_AUTH_TOKEN ??= 'unit-test-only-not-a-runtime-token';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/workers-discovery-test-s1-unused';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/workers-discovery-test-s2-unused';

const {
  discoverProjects, inventoryProjects, inspectProject, reconcileProjects,
  DISCOVER_QUERIES, INSPECT_QUERIES
} = await import('../src/tools/githubProjectsDiscovery.js');

const projects = [
  {id: 'PVT_1', number: 1, title: 'First', url: 'https://github.com/users/Patricked-code/projects/1',
    public: false, closed: false},
  {id: 'PVT_4', number: 4, title: 'WORKERS', url: 'https://github.com/users/Patricked-code/projects/4',
    public: false, closed: false}
];
const response = (data: unknown, errors?: unknown): GitHubJsonResponse => ({
  ok: true, status: 200, json: errors ? {errors, data} : {data},
  tokenExpiresAt: null, oauthScopes: []
});
function discoveryPage(nodes: typeof projects, count: number, more: boolean, cursor: string | null) {
  return {viewer: {login: 'Patricked-code'}, user: {login: 'Patricked-code',
    projectsV2: {totalCount: count, pageInfo: {hasNextPage: more, endCursor: cursor}, nodes}}};
}
function mockPage(nodes: typeof projects, count = nodes.length, more = false, cursor: string | null = null) {
  return async (endpoint: string, opts?: GitHubJsonRequestOptions) => {
    assert.equal(endpoint, '/graphql');
    assert.equal(opts?.method, 'POST');
    const body = opts?.jsonBody as {query: string; variables: {owner: string; first: number; after: string|null}};
    assert.equal(body.query, DISCOVER_QUERIES.user);
    assert.equal(body.variables.owner, 'Patricked-code');
    assert.ok(body.variables.first >= 1 && body.variables.first <= 100);
    return response(discoveryPage(nodes, count, more, cursor));
  };
}

test('discovery is page-limited, read-only and preserves private visibility', async () => {
  const actual = await discoverProjects('Patricked-code', 50, null, mockPage(projects));
  assert.equal(actual.status, 'SUCCESS_READ_ONLY');
  assert.equal(actual.noMutation, true);
  assert.equal(actual.totalCount, 2);
  assert.equal(actual.projects?.[1].number, 4);
  assert.equal(actual.projects?.[1].public, false);
  assert.equal(actual.hasNextPage, false);
});

test('organization discovery uses organization.projectsV2, never user.projectsV2', async () => {
  const actual = await discoverProjects('chainsolutions-wealthtech', 25, null, async (_endpoint, opts) => {
    const body = opts?.jsonBody as {query:string;variables:{owner:string}};
    assert.equal(body.query, DISCOVER_QUERIES.organization);
    assert.equal(body.variables.owner, 'chainsolutions-wealthtech');
    return response({viewer: {login:'Patricked-code'},
      organization: {login:'chainsolutions-wealthtech',
        projectsV2:{totalCount:1, pageInfo:{hasNextPage:false,endCursor:null}, nodes:[
          {id:'PVT_ORG',number:3,title:'ORG PROJECT',
            url:'https://github.com/orgs/chainsolutions-wealthtech/projects/3',
            public:true,closed:false}
        ]}}});
  });
  assert.equal(actual.status, 'SUCCESS_READ_ONLY');
  assert.equal(actual.projects?.[0].number, 3);
});

test('inventory follows cursors and certifies completeness only on final page', async () => {
  let calls = 0;
  const actual = await inventoryProjects('Patricked-code', 5, async (_e, o) => {
    const body = o?.jsonBody as {query:string;variables:{after:string|null}};
    assert.equal(body.query, DISCOVER_QUERIES.user);
    const n = calls++;
    assert.equal(body.variables.after, n === 0 ? null : 'cursor_1');
    return n === 0 ? response(discoveryPage([projects[0]], 2, true, 'cursor_1'))
      : response(discoveryPage([projects[1]], 2, false, null));
  });
  assert.equal(calls, 2);
  assert.equal(actual.status,'SUCCESS_READ_ONLY');
  assert.equal(actual.complete,true);
  assert.equal(actual.discovered,2);
});

test('inventory with limited pages is PARTIAL, never claims complete', async () => {
  const actual = await inventoryProjects('Patricked-code',1,mockPage([projects[0]],2,true,'after_1'));
  assert.equal(actual.status,'PARTIAL');
  assert.equal(actual.complete,false);
  assert.equal(actual.nextCursor,'after_1');
});

test('duplicate identities or stalled cursors abort with bounded error', async () => {
  let n=0;
  const result = await inventoryProjects('Patricked-code',3,async ()=>{
    n++;
    return response(discoveryPage([projects[0]],2,true,n === 1 ? 'first' : 'first'));
  });
  assert.equal(result.status,'UNVERIFIED');
  assert.equal(result.reasonCode,'PAGINATION_DRIFT');
});

test('inspect reads dynamic selected project with no visibility mutation', async () => {
  const result = await inspectProject('Patricked-code',4,async (_endpoint,opts)=>{
    const body = opts?.jsonBody as {query:string;variables:{number:number}};
    assert.equal(body.query,INSPECT_QUERIES.user);
    assert.equal(body.variables.number,4);
    return response({viewer:{login:'Patricked-code'},user:{login:'Patricked-code',
      projectV2:{...projects[1],viewerCanUpdate:false,
        fields:{totalCount:1,pageInfo:{hasNextPage:false},nodes:[{id:'fld',name:'Memoire_ID'}]},
        views:{totalCount:1,pageInfo:{hasNextPage:false},nodes:[{id:'view',name:'Memoire',layout:'TABLE_LAYOUT'}]},
        workflows:{totalCount:2,pageInfo:{hasNextPage:false,endCursor:null},nodes:[
          {id:'WF_1',number:1,name:'Auto set Done',enabled:true,
            createdAt:'2026-01-01T00:00:00Z',updatedAt:'2026-02-01T00:00:00Z'},
          {id:'WF_2',number:2,name:'Auto add',enabled:false,
            createdAt:'2026-01-01T00:00:00Z',updatedAt:'2026-02-01T00:00:00Z'}
        ]},
        items:{totalCount:2}}}});
  });
  assert.equal(result.status,'SUCCESS_READ_ONLY');
  assert.equal(result.project?.public,false);
  assert.equal(result.fields?.[0]?.name,'Memoire_ID');
  assert.equal(result.viewerCanUpdate,false);
  assert.equal(result.workflowCount,2);
  assert.equal(result.workflows?.[0]?.name,'Auto set Done');
  assert.equal(result.workflows?.[0]?.enabled,true);
  assert.equal(result.workflows?.[1]?.enabled,false);
  assert.equal(result.workflowsComplete,true);
  assert.equal(result.noMutation,true);
});


test('workflow inspection reports PARTIAL when GitHub has additional workflow pages', async () => {
  const actual = await inspectProject('Patricked-code', 4, async (_endpoint, opts) => {
    const body = opts?.jsonBody as {query: string};
    assert.match(body.query, /workflows\(first: 50\)/);
    return response({viewer: {login:'Patricked-code'},user:{login:'Patricked-code',
      projectV2:{...projects[1],viewerCanUpdate:true,
        fields:{totalCount:0,pageInfo:{hasNextPage:false},nodes:[]},
        views:{totalCount:0,pageInfo:{hasNextPage:false},nodes:[]},
        workflows:{totalCount:51,pageInfo:{hasNextPage:true,endCursor:'WF_PAGE_2'},
          nodes:[{id:'WF_1',number:1,name:'Auto status',enabled:true,
            createdAt:'2026-01-01T00:00:00Z',updatedAt:'2026-01-02T00:00:00Z'}]},
        items:{totalCount:0}}}});
  });
  assert.equal(actual.status,'PARTIAL');
  assert.equal(actual.workflowsComplete,false);
  assert.equal(actual.workflowCount,51);
  assert.equal(actual.workflowsNextCursor,'WF_PAGE_2');
  assert.equal(actual.noMutation,true);
});

test('missing workflows connection cannot be mistaken for an empty list', async () => {
  const actual = await inspectProject('Patricked-code',4,async()=>response({
    viewer:{login:'Patricked-code'},user:{login:'Patricked-code',
      projectV2:{...projects[1],viewerCanUpdate:false,
        fields:{totalCount:0,pageInfo:{hasNextPage:false},nodes:[]},
        views:{totalCount:0,pageInfo:{hasNextPage:false},nodes:[]},
        items:{totalCount:0}}}
  }));
  assert.equal(actual.status,'UNVERIFIED');
  assert.equal(actual.reasonCode,'INVALID_PROJECT_STRUCTURE');
  assert.equal(actual.noMutation,true);
});

test('reconcile is a preview and never persists a second registry', async () => {
  const result=await reconcileProjects('Patricked-code',5,mockPage(projects));
  assert.equal(result.status,'SUCCESS_READ_ONLY');
  assert.equal(result.knownWorkersProject4?.number,4);
  assert.equal(result.registrationApplied,false);
  assert.equal(result.requiresExistingGitRegistryJoin,true);
  assert.equal(result.requiresApproval,true);
});

test('unavailable owner, invalid URL and GraphQL error fail closed', async () => {
  const owner=await discoverProjects('Patricked-code',50,null,async()=>response({
    viewer:{login:'Patricked-code'},user:null
  }));
  assert.equal(owner.status,'UNVERIFIED');
  const invalid=await discoverProjects('Patricked-code',50,null,mockPage([{...projects[0],url:'https://example.com/1'}]));
  assert.equal(invalid.status,'UNVERIFIED');
  const graphql=await discoverProjects('Patricked-code',50,null,async()=>response(null,[{message:'ghp_NOT_FOR_LOGS'}]));
  assert.equal(graphql.status,'UNVERIFIED');
  assert.doesNotMatch(JSON.stringify(graphql),/ghp_NOT_FOR_LOGS/);
});

test('static queries are read-only, named, and never interpolate caller input', () => {
  for (const query of [...Object.values(DISCOVER_QUERIES),...Object.values(INSPECT_QUERIES)]) {
    assert.match(query,/^query WorkersProjects/);
    assert.doesNotMatch(query,/\bmutation\b/i);
    assert.match(query,/\$owner/);
  }
});

test('a Project invisible to the credential is never reported as absent', async () => {
  const empty=await reconcileProjects('Patricked-code',5,mockPage([]));
  assert.equal(empty.status,'SUCCESS_READ_ONLY');
  assert.equal(empty.completenessScope,'CREDENTIAL_VISIBLE_ONLY');
  assert.equal(empty.knownWorkersProject4,null);
  assert.equal(empty.knownWorkersProject4Observation,'NOT_VISIBLE_TO_CREDENTIAL');
  assert.equal('knownWorkersProject4VerifiedAbsent' in empty,false);
  const visible=await reconcileProjects('Patricked-code',5,mockPage(projects));
  assert.equal(visible.knownWorkersProject4Observation,'VISIBLE');
  const partial=await reconcileProjects('Patricked-code',1,mockPage([projects[0]],2,true,'NEXT'));
  assert.equal(partial.knownWorkersProject4Observation,'UNVERIFIED');
  const inventory=await inventoryProjects('Patricked-code',5,mockPage([]));
  assert.equal(inventory.completenessScope,'CREDENTIAL_VISIBLE_ONLY');
});

test('a private Project other than #4 is inspected by exact number', async () => {
  const p5={id:'PVT_5',number:5,title:'Private',url:'https://github.com/users/Patricked-code/projects/5',public:false,closed:false};
  const actual=await inspectProject('Patricked-code',5,async(_endpoint,opts)=>{
    const body=opts?.jsonBody as {query:string;variables:{owner:string;number:number}};
    assert.equal(body.query,INSPECT_QUERIES.user,'static user query');
    assert.deepEqual(body.variables,{owner:'Patricked-code',number:5});
    const none={pageInfo:{hasNextPage:false},nodes:[]};
    return response({viewer:{login:'Patricked-code'},user:{login:'Patricked-code',
      projectV2:{...p5,viewerCanUpdate:true,fields:none,views:none,
        workflows:{...none,totalCount:0},items:{totalCount:0}}}});
  });
  assert.equal(actual.status,'SUCCESS_READ_ONLY');
  assert.deepEqual('project' in actual ? actual.project : null,p5);
  assert.equal(actual.noMutation,true);
});

test('declared Project owners match the active accounts of the durable registry', async () => {
  const { readFile } = await import('node:fs/promises');
  const { OWNER_KINDS } = await import('../src/tools/githubProjectsDiscovery.js');
  const { accounts } = JSON.parse(await readFile('data/github-accounts.json', 'utf8')) as
    { accounts: { owner: string; type: string; status: string }[] };
  const active = Object.fromEntries(accounts.filter(a => a.status === 'active').map(a => [a.owner, a.type]));
  assert.deepEqual({ ...OWNER_KINDS }, active);
});

const inspected = (overrides: Record<string, unknown> = {}) => response({viewer: {login: 'Patricked-code'},
  user: {login: 'Patricked-code', projectV2: {...projects[1], viewerCanUpdate: false,
    fields: {totalCount: 1, pageInfo: {hasNextPage: false}, nodes: [{id: 'fld', name: 'Champ prive'}]},
    views: {totalCount: 1, pageInfo: {hasNextPage: false}, nodes: [{id: 'view', name: 'Vue', layout: 'TABLE_LAYOUT'}]},
    workflows: {totalCount: 0, pageInfo: {hasNextPage: false, endCursor: null}, nodes: []},
    items: {totalCount: 2}, ...overrides}}});

test('a malformed list is never reported as an empty success', async () => {
  const page = {hasNextPage: false};
  for (const nodes of [undefined, null, {}, 'x']) {
    const listed = await discoverProjects('Patricked-code', 50, null,
      async () => response(discoveryPage(nodes as never, 0, false, null)));
    assert.equal(listed.status, 'UNVERIFIED', 'discover ' + String(nodes));
    assert.equal(listed.projects, undefined);
    for (const key of ['fields', 'views', 'workflows']) {
      const result = await inspectProject('Patricked-code', 4, async () => inspected(
        {[key]: {pageInfo: page, nodes, totalCount: 0}}));
      assert.equal(result.status, 'UNVERIFIED', key + ' ' + String(nodes));
      assert.equal(result.reasonCode, 'INVALID_PROJECT_STRUCTURE');
    }
  }
  const valid = await inspectProject('Patricked-code', 4, async () => inspected());
  assert.equal(valid.status, 'SUCCESS_READ_ONLY', 'a real empty workflow list stays valid');
});

test('counters that contradict the returned list are refused', async () => {
  const cases: [string, typeof projects, number, boolean, string | null][] = [
    ['single page with fewer than announced', [projects[0]], 2, false, null],
    ['more than announced', projects, 1, true, 'next'],
    ['next page announced after the last Project', projects, 2, true, 'next'],
    ['empty page announcing another', [], 2, true, 'next']
  ];
  for (const [label, nodes, count, more, cursor] of cases) {
    const result = await discoverProjects('Patricked-code', 50, null, mockPage(nodes, count, more, cursor));
    assert.equal(result.status, 'UNVERIFIED', label);
  }
  const tooMany = await discoverProjects('Patricked-code', 1, null, mockPage(projects, 2));
  assert.equal(tooMany.status, 'UNVERIFIED', 'more than the requested page size');
  const workflows = await inspectProject('Patricked-code', 4, async () => inspected({workflows: {totalCount: 1,
    pageInfo: {hasNextPage: true, endCursor: 'next'}, nodes: [{id: 'W', number: 1, name: 'A', enabled: true,
      createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z'}]}}));
  assert.equal(workflows.status, 'UNVERIFIED', 'workflow page announced after the last workflow');
});

test('malformed GraphQL errors are a rejection, not a success', async () => {
  const result = await discoverProjects('Patricked-code', 50, null, async () => response(
    discoveryPage([], 0, false, null), {message: 'private detail'}));
  assert.equal(result.reasonCode, 'GRAPHQL_REJECTED');
});

test('inventory refuses a change of authenticated account or a reused Project number', async () => {
  const org = (login: string, node: Record<string, unknown>, more: boolean) => response({viewer: {login},
    organization: {login: 'chainsolutions-wealthtech', projectsV2: {totalCount: 2,
      pageInfo: {hasNextPage: more, endCursor: more ? 'next' : null}, nodes: [node]}}});
  const node = (id: string, number: number) => ({id, number, title: id, public: true, closed: false,
    url: 'https://github.com/orgs/chainsolutions-wealthtech/projects/' + number});
  const run = async (second: GitHubJsonResponse) => {
    let n = 0;
    return inventoryProjects('chainsolutions-wealthtech', 5,
      async () => n++ === 0 ? org('Patricked-code', node('A', 1), true) : second);
  };
  assert.equal((await run(org('Patricked-code', node('B', 2), false))).status, 'SUCCESS_READ_ONLY');
  const changed = await run(org('someone-else', node('B', 2), false));
  assert.deepEqual([changed.status, changed.reasonCode, changed.complete], ['UNVERIFIED', 'PRINCIPAL_DRIFT', false]);
  const reused = await run(org('Patricked-code', node('B', 1), false));
  assert.deepEqual([reused.status, reused.reasonCode, reused.complete], ['UNVERIFIED', 'PAGINATION_DRIFT', false]);
  const samePage = await discoverProjects('Patricked-code', 50, null,
    mockPage([projects[0], {...projects[0], id: 'PVT_other'}]));
  assert.equal(samePage.reasonCode, 'PROJECT_IDENTITY_INVALID');
});

type Handler = (...args: unknown[]) => Promise<{content: {text: string}[]}>;
async function projectTools(isPublic: boolean, policy: unknown = undefined, viewer = 'Patricked-code') {
  const {registerGithubProjectsDiscoveryReadTools} = await import('../src/tools/githubProjectsDiscovery.js');
  const {registerWorkersProject4AccessReadTool, WORKERS_PROJECT4_QUERY} = await import('../src/tools/githubProjectAccess.js');
  const {registerWorkersProjectWorkflowsReadTools} = await import('../src/tools/githubProjectWorkflows.js');
  const {createPrivateProjectsAdmission} = await import('../src/tools/githubProjectsPrivacy.js');
  const {parseGithubIdentityPolicy} = await import('../src/github/identityPolicy.js');
  const {readFile} = await import('node:fs/promises');
  const versioned = JSON.parse(await readFile(new URL('../.mcp/identity-policy.json', import.meta.url), 'utf8'));
  const admission = createPrivateProjectsAdmission({loadPolicy: async () => (
    {parse: parseGithubIdentityPolicy(typeof policy === 'function' ? policy(versioned) : versioned), digest: null})});
  const secret = {...projects[1], title: 'TITRE-PRIVE', public: isPublic};
  const open = {...projects[0], title: 'Ouvert', public: true};
  const request = async (_endpoint: string, options?: GitHubJsonRequestOptions) => {
    const {query, variables} = options!.jsonBody as {query: string; variables: {owner: string}};
    if (variables.owner === 'chainsolutions-wealthtech') {
      const project = {...secret, url: 'https://github.com/orgs/chainsolutions-wealthtech/projects/4'};
      const described = (inspected(project).json as {data: {user: {projectV2: object}}}).data.user.projectV2;
      return response({viewer: {login: viewer}, organization: {login: variables.owner, projectV2: described}});
    }
    if (query === DISCOVER_QUERIES.user) return response(discoveryPage([open, secret], 2, false, null));
    return inspected({...secret});
  };
  const handlers = new Map<string, Handler>();
  const server = {tool: (name: string, ...rest: unknown[]) => { handlers.set(name, rest.at(-1) as Handler); }};
  registerGithubProjectsDiscoveryReadTools(server as never, request, admission);
  registerWorkersProject4AccessReadTool(server as never, request, admission);
  registerWorkersProjectWorkflowsReadTools(server as never, request, admission);
  const owner = 'Patricked-code';
  const inputs: Record<string, Record<string, unknown>> = {
    github_projects_discover: {owner, pageSize: 50}, github_projects_inventory: {owner, maxPages: 5},
    github_projects_reconcile: {owner, maxPages: 5}, github_project_inspect: {owner, number: 4},
    github_project_access_preflight: {}, github_project_v2_inventory: {},
    github_project_v2_workflow_preflight: {workflow: 'PROJECT_INVENTORY'},
    github_project_v2_workflow_run_readonly: {workflow: 'CANONICAL_MEMORY_PREVIEW'}
  };
  const inspectOrganization = async (extra: unknown) => (await handlers.get('github_project_inspect')!(
    {owner: 'chainsolutions-wealthtech', number: 4}, extra)).content[0]!.text;
  void WORKERS_PROJECT4_QUERY;
  return Object.assign(async (extra: unknown) => Object.fromEntries(await Promise.all(Object.entries(inputs).map(
    async ([name, input]) => [name, (await handlers.get(name)!(input, extra)).content[0]!.text]))) as Record<string, string>, {inspectOrganization});
}
const subject = (id: string) => ({authInfo: {scopes: ['mcp:read'],
  extra: {identityAssurance: 'oauth_subject', governedPrincipalId: id}}});
const individual = subject('oauth:wealthtech-mcp-admin');
const shared = {authInfo: {scopes: ['mcp:read'], extra: {identityAssurance: 'shared_credential', governedPrincipalId: null}}};
const PRIVATE_DETAIL = /TITRE-PRIVE|PVT_4|Champ prive|"Vue"/;

test('a private Project is described only to a subject bound to its owner, by every Projects tool', async () => {
  const run = await projectTools(false);
  const bad = [subject('oauth:wealthtech-mcp-c26-agent'), subject('oauth:fixture'), shared, undefined, {}, {authInfo: {extra: {identityAssurance: 'oauth_subject'}}},
    {authInfo: {extra: {identityAssurance: 'oauth_subject', governedPrincipalId: 'fixture'}}}];
  for (const extra of bad) {
    for (const [name, text] of Object.entries(await run(extra))) {
      assert.doesNotMatch(text, PRIVATE_DETAIL, name);
      assert.match(text, /PRIVATE_PROJECT_NOT_AUTHORIZED/, name);
    }
  }
  const limited = await run(shared);
  const inventory = JSON.parse(limited.github_projects_inventory!);
  assert.deepEqual(inventory.projects.map((p: {title: string}) => p.title), ['Ouvert'], 'public Projects stay listed');
  assert.equal(inventory.complete, false);
  assert.equal(inventory.status, 'PARTIAL');
  for (const name of ['github_projects_discover', 'github_projects_inventory', 'github_projects_reconcile']) {
    const shown = JSON.parse(limited[name]!);
    assert.equal(shown.privateProjectsWithheld, true, name);
    assert.deepEqual([shown.totalCount, shown.counted], [undefined, undefined], name + ' must not count private Projects');
    if (shown.discovered !== undefined) assert.equal(shown.discovered, 1, name);
  }
  const reconciled = JSON.parse(limited.github_projects_reconcile!);
  assert.equal(reconciled.knownWorkersProject4, null);
  assert.equal(reconciled.knownWorkersProject4Observation, 'UNVERIFIED', 'withheld is never reported as not visible');
  const full = await run(individual);
  for (const name of ['github_projects_discover', 'github_projects_inventory', 'github_projects_reconcile',
    'github_project_inspect', 'github_project_access_preflight', 'github_project_v2_inventory',
    'github_project_v2_workflow_run_readonly']) {
    assert.match(full[name]!, PRIVATE_DETAIL, name);
  }
  assert.doesNotMatch(Object.values(full).join(''), /PRIVATE_PROJECT_NOT_AUTHORIZED/);
});

test('public Projects stay readable with the shared credential', async () => {
  const run = await projectTools(true);
  assert.deepEqual(await run(shared), await run(individual));
});

test('the existing IAM owner binding decides, and any doubt refuses', async () => {
  type Binding = {bindingId: string; enabled: boolean; context: {owner?: string}; expectedAuthenticatedLogin: string};
  type Policy = {githubPrincipalBindings: Binding[]};
  const edit = (change: (b: Binding, p: Policy) => void) => (policy: Policy) => {
    for (const b of [...policy.githubPrincipalBindings]) if (b.context.owner === 'Patricked-code') change(b, policy);
    return policy;
  };
  const refused: Record<string, unknown> = {
    'owner binding absent, repository binding left': edit((b, p) => {
      p.githubPrincipalBindings = p.githubPrincipalBindings.filter(x => x !== b); }),
    'owner binding disabled': edit(b => { b.enabled = false; }),
    'owner binding ambiguous': edit((b, p) => { p.githubPrincipalBindings.push({...b, bindingId: 'second-binding'}); }),
    'another GitHub login expected': edit(b => { b.expectedAuthenticatedLogin = 'someone-else'; }),
    'invalid policy': () => ({schemaVersion: 2})
  };
  for (const [label, policy] of Object.entries(refused)) {
    const texts = await (await projectTools(false, policy))(individual);
    for (const [name, text] of Object.entries(texts)) assert.doesNotMatch(text, PRIVATE_DETAIL, label + ' ' + name);
  }
  assert.match(await (await projectTools(false)).inspectOrganization(individual), PRIVATE_DETAIL);
  const otherViewer = await (await projectTools(false, undefined, 'someone-else')).inspectOrganization(individual);
  assert.doesNotMatch(otherViewer, PRIVATE_DETAIL, 'the observed GitHub account must be the bound one');
});

test('inspection claims complete fields and views only when GitHub counts prove it', async () => {
  const field = (id: string) => ({id, name: id, layout: 'TABLE_LAYOUT'});
  const list = (totalCount: unknown, more: boolean, ids: string[], endCursor: string | null = more ? 'next' : null) =>
    ({totalCount, pageInfo: {hasNextPage: more, endCursor}, nodes: ids.map(field)});
  const inspect = (key: string, value: unknown) =>
    inspectProject('Patricked-code', 4, async () => inspected({[key]: value}));
  for (const key of ['fields', 'views']) {
    for (const [label, value] of Object.entries({
      'missing count': list(undefined, false, ['a']), 'fewer than announced': list(2, false, ['a']),
      'more than announced': list(1, false, ['a', 'b']), 'duplicate identity': list(2, false, ['a', 'a']),
      'next page after the last entry': list(1, true, ['a']), 'next page without cursor': list(2, true, ['a'], null)
    })) assert.equal((await inspect(key, value)).status, 'UNVERIFIED', key + ' ' + label);
    const partial = await inspect(key, list(60, true, ['a'])) as Record<string, unknown>;
    assert.equal(partial.status, 'PARTIAL');
    assert.deepEqual([partial[key + 'Complete'], partial[key + 'NextCursor']], [false, 'next']);
    const full = await inspect(key, list(2, false, ['a', 'b'])) as Record<string, unknown>;
    assert.equal(full.status, 'SUCCESS_READ_ONLY');
    assert.deepEqual([full[key + 'Complete'], full[key.slice(0, -1) + 'Count']], [true, 2]);
  }
  for (const query of Object.values(INSPECT_QUERIES)) {
    assert.equal(query.match(/(?:fields|views|workflows)\(first: 50\) \{ totalCount pageInfo \{ hasNextPage endCursor \}/g)?.length, 3);
  }
});
