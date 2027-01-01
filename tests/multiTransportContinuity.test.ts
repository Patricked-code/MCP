import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { GithubContinuityReader } from '../src/tools/missionContinuity.js';

process.env.MCP_AUTH_TOKEN ??= 'mcp-unit-test-20261122-registry-p2';
process.env.S1_HOST ??= '127.0.0.1';
process.env.S1_KEY_PATH ??= '/tmp/mcp-unit-test-s1-key';
process.env.S2_HOST ??= '127.0.0.1';
process.env.S2_KEY_PATH ??= '/tmp/mcp-unit-test-s2-key';

const { recoverMissionFromGithub } = await import('../src/tools/missionContinuity.js');

const SHA='7f0ae4d35daec8d85a430b5280abd16eda6a42c8';
const P='WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01';
const ROOT='docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01/';
const old=JSON.parse(readFileSync('docs/governance/markdown-inventory.json','utf8')).entries
  .filter((entry:{path:string})=>entry.path.startsWith(ROOT))
  .map(({path}:{path:string})=>({path,content:readFileSync(path,'utf8')})) as {path:string;content:string}[];
function reader(files=old, privateRepo=false, comments: Record<string, unknown>[]=[]): GithubContinuityReader {
  return async endpoint => {
    if(endpoint==='/repos/Patricked-code/MCP') {
      return {ok:true,status:200,json:{id:1285534440,private:privateRepo,full_name:'Patricked-code/MCP'}};
    }
    if(endpoint==='/repos/Patricked-code/MCP/git/ref/heads/main') {
      return {ok:true,status:200,json:{object:{sha:SHA}}};
    }
    if(endpoint.startsWith('/repos/Patricked-code/MCP/issues/646/comments?')) {
      const page=Number(new URL('https://example.invalid'+endpoint).searchParams.get('page')||'1');
      return {ok:true,status:200,json:page===1?comments:[]};
    }
    const prefix='/repos/Patricked-code/MCP/contents/';
    if(endpoint.startsWith(prefix)) {
      const path=endpoint.slice(prefix.length).split('?ref=')[0]!.split('/').map(decodeURIComponent).join('/');
      let content: string | null = path==='docs/governance/markdown-inventory.json'
        ? readFileSync(path,'utf8')
        : files.find(x=>x.path===path)?.content??null;
      if(content===null)return {ok:false,status:404,json:null};
      const bytes=Buffer.from(content);
      return {ok:true,status:200,json:{
        type:'file',encoding:'base64',size:bytes.length,sha:'stub-blob-'+path.length,
        content:bytes.toString('base64'),path
      }};
    }
    throw new Error('Unexpected test endpoint: '+endpoint);
  };
}

test('646 dossier resolves its own journal without granting live authority',async()=>{
  assert.equal(new Set(old.map(x=>x.path)).size,14);
  const result=await recoverMissionFromGithub(P,reader(old,false,[
    {id:41,user:{login:'Patricked-code'},created_at:'2026-12-30T00:00:00Z',
      body:'## Checkpoint CP-040\n'+P+'\nNEXT_ACTION_CURRENT: audit L08'},
    {id:42,user:{login:'Patricked-code'},created_at:'2026-12-30T01:00:00Z',
      body:'## Checkpoint CP-041\nOther project\nNEXT_ACTION_CURRENT: unrelated'}
  ]),{observedAt:'2026-12-31T00:00:00.000Z'});
  assert.equal(result.status,'PARTIAL');
  assert.equal(result.projectUid,'WT-PROJECT-MCP-001');
  assert.equal(result.documentationIndex.length,14);
  assert.equal(result.latestVerifiedCheckpoint?.id,'41');
  assert.match(result.documentaryNextAction?.text??'',/audit L08/);
  assert.deepEqual(result.realTaskIds,[]);
  assert.equal(result.automaticExecutionAuthorized,false);
  assert.ok(!result.blockers.some(x=>x.startsWith('DOCUMENT_MISSING:')));
});
