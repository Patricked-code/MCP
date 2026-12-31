import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import express from 'express';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { registerInfrastructureLifecycleTool } from '../src/tools/infrastructureLifecycle.js';
import { createInfrastructureLifecycleRouter } from '../src/web/infrastructureLifecycle.js';
import { createInfrastructureLifecycleService, runInfrastructureLifecycle } from '../src/infrastructureLifecycle/service.js';
import { parseDockerReferenceInventory } from '../src/infrastructureLifecycle/dockerInventory.js';

test('AILM registers one typed read-only MCP tool and status matches shared service',async()=>{
  let config:any,handler:any,name:string|undefined;
  const server={registerTool(n:string,c:unknown,h:unknown){name=n;config=c;handler=h;}} as unknown as McpServer;
  registerInfrastructureLifecycleTool(server);
  assert.equal(name,'mcp_infrastructure_lifecycle');
  assert.equal(config.annotations.readOnlyHint,true);
  assert.equal(config.annotations.destructiveHint,false);
  const schema=z.object(config.inputSchema);
  assert.ok(schema.safeParse({scope:'s1',operation:'audit'}).success);
  assert.equal(schema.safeParse({scope:'s1',operation:'execute'}).success,false);
  const result=JSON.parse((await handler({scope:'all',operation:'status'})).content[0].text);
  const expected=await runInfrastructureLifecycle('all','status');
  assert.deepEqual({...result,observedAt:null},{...expected,observedAt:null});
});
test('AILM cockpit requires existing login, validates scope, escapes results and exposes no POST',async()=>{
  const app=express();let calls=0;
  app.use(createInfrastructureLifecycleRouter((req,res,next)=>{
    if(req.headers.cookie==='fixture=valid')next();else res.sendStatus(401);
  },async(scope,op)=>{
    calls++;const value=await runInfrastructureLifecycle(scope,op);
    return {...value,limitations:['<ScRiPt>alert(1)</ScRiPt>','<script>alert(1)</script>']};
  }));
  const server=app.listen(0,'127.0.0.1');
  try{
    await once(server,'listening');const addr=server.address();if(!addr||typeof addr==='string')throw Error('fixture');
    const url='http://127.0.0.1:'+addr.port+'/infrastructure-maintenance',headers={cookie:'fixture=valid'};
    assert.equal((await fetch(url)).status,401);assert.equal(calls,0);
    assert.equal((await fetch(url+'?operation=execute',{headers})).status,400);
    assert.equal((await fetch(url+'?scope=/etc',{headers})).status,400);
    assert.equal((await fetch(url,{headers,method:'POST'})).status,404);assert.equal(calls,0);
    const response=await fetch(url,{headers});assert.equal(response.status,200);assert.equal(calls,1);
    assert.match(response.headers.get('cache-control')??'',/no-store/);
    const html=await response.text();assert.match(html,/&lt;script&gt;/);assert.ok(html.includes('&lt;ScRiPt&gt;'));assert.equal(html.toLowerCase().includes('<script'),false);
    assert.match(html,/Programmation et exécution/);
  }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});
test('A real MCP client and the cockpit accept the extended Docker answers, with the published reason intact',async()=>{
  const id='sha256:'+'a'.repeat(64);
  const rows={s1:'short\tr\tt',s2:id+'\thello-world\t<none>\n'+id+'\twealthtech-mcp-ssh-bridge\tdeploy-'+'1'.repeat(40)};
  const run=createInfrastructureLifecycleService(
    async(host,target,kind)=>({host,target,kind,status:'UNVERIFIED',reason:'PROBE_UNAVAILABLE',writesPerformed:false}),
    async()=>{throw Error('fixture');},()=>1,async host=>parseDockerReferenceInventory(rows[host],1));
  const mcp=new McpServer({name:'ailm-fixture',version:'1'}),client=new Client({name:'ailm-client',version:'1'});
  registerInfrastructureLifecycleTool(mcp,run);
  const [a,b]=InMemoryTransport.createLinkedPair();
  await Promise.all([mcp.connect(a),client.connect(b)]);
  try{
    // No output schema is published: a client has no contract that forbids added fields.
    assert.equal((await client.listTools()).tools[0]!.outputSchema,undefined);
    const answer=await client.callTool({name:'mcp_infrastructure_lifecycle',arguments:{scope:'all',operation:'audit'}});
    const [s1,s2]=JSON.parse((answer.content as {text:string}[])[0]!.text).observations;
    assert.deepEqual(s1.dockerReferences,{status:'UNVERIFIED',reason:'INVENTORY_UNVERIFIED',detail:'MALFORMED_ROW',writesPerformed:false});
    assert.equal(s2.dockerReferences.status,'OBSERVED');
    assert.equal(s2.dockerReferences.digestOnlyReferences,1);
    assert.equal(s2.dockerReferences.governedDeploy.deployReferences,1);
  }finally{await client.close();await mcp.close();}
  const app=express();app.use(createInfrastructureLifecycleRouter((_req,_res,next)=>next(),run));
  const server=app.listen(0,'127.0.0.1');
  try{
    await once(server,'listening');const addr=server.address();if(!addr||typeof addr==='string')throw Error('fixture');
    const html=await (await fetch('http://127.0.0.1:'+addr.port+'/infrastructure-maintenance?scope=all&operation=audit')).text();
    assert.match(html,/INVENTORY_UNVERIFIED/);assert.match(html,/MALFORMED_ROW/);assert.match(html,/digestOnlyReferences/);
  }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});
