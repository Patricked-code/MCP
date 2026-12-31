import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import express from 'express';
import { rejectMcpSession } from '../src/mcpTransportSession.js';

test('An unknown MCP session gets 404 so the client starts a new one; a missing session stays a 400',async()=>{
  const app=express();
  app.all('/mcp',rejectMcpSession);
  const server=app.listen(0,'127.0.0.1');
  try{
    await once(server,'listening');
    const url='http://127.0.0.1:'+(server.address() as AddressInfo).port+'/mcp';
    for(const method of ['POST','GET','DELETE']){
      const lost=await fetch(url,{method,headers:{'mcp-session-id':'lost-after-restart'}});
      assert.equal(lost.status,404,method);
      const body=await lost.text();
      assert.deepEqual(JSON.parse(body),{jsonrpc:'2.0',error:{code:-32001,message:'Session not found'},id:null});
      assert.equal(body.includes('lost-after-restart'),false,'the session ID must not be echoed');
      const missing=await fetch(url,{method});
      assert.equal(missing.status,400,method);
      assert.deepEqual(await missing.json(),{error:'Invalid or missing MCP session'});
    }
  }finally{await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
});

test('Every MCP route of the server uses this answer, after authentication',async()=>{
  const source=await readFile(new URL('../src/server.ts',import.meta.url),'utf8');
  assert.equal(source.match(/rejectMcpSession\(req, res\);/g)?.length,2);
  assert.equal(source.includes('Invalid or missing MCP session'),false);
  const auth=source.indexOf("app.use('/mcp', requireBearerToken)");
  assert.ok(auth>0&&auth<source.indexOf("app.post('/mcp'"),'the bearer check must run first');
});
