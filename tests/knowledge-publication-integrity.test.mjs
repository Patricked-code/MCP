import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildBundle,verifyBundle,mergeToolSourceLinks} from '../scripts/knowledge-projection.mjs';
import * as integrity from '../scripts/knowledge-publication-integrity.mjs';

const head='a'.repeat(40),d='b'.repeat(64),key='discovery/TOOL_SOURCE_LINKS.json';
const tool=(name,line)=>({name,locations:[{path:'src/demo.ts',line}]});
const fixture=()=>buildBundle({
  head,treeSha:head,tree:[{path:'src/demo.ts',mode:'100644',type:'blob',sha:head,size:10}],
  evidence:{evidenceHead:head,sourceDigest:d,contradictions:[],architecture:{modules:['src/demo.ts'],imports:[],routes:[]}},
  standalone:{catalogueDigest:d,registeredToolCount:1,resourceCount:1,tools:[{name:'ping',contractDigest:d}]},
  toolLinks:[tool('ping',12),tool('added',18)],scannedFileCount:1,history:[head],commitDate:'2026-12-19T13:00:00+01:00'
});
const prior=(tools=[tool('legacy',4),tool('ping',3)])=>({sourceCommit:'c'.repeat(40),tools});
function blob(input){
  const bytes=Buffer.from(JSON.stringify(input));
  const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  return {sha,encoding:'base64',content:bytes.toString('base64')};
}
function finalize(raw,previous,sha=previous.sha){
  return integrity.finalizeToolSourceLinks(raw,previous,sha,{verifyBundle,mergeToolSourceLinks});
}

test('reproduces the stale digest and seals exactly the enriched bytes',()=>{
  const raw=fixture(),before=structuredClone(raw),previous=prior();
  const old=JSON.stringify(mergeToolSourceLinks(previous,JSON.parse(raw[key])),null,2)+'\n';
  assert.throws(()=>verifyBundle({...raw,[key]:old}),/INDEX_DIGEST_INVALID/);
  const sealed=finalize(raw,blob(previous)),manifest=verifyBundle(sealed);
  assert.deepEqual(raw,before);
  assert.equal(sealed[key],old);
  assert.equal(manifest.permissionsGranted,false);
  assert.equal(manifest.sourceCommit,head);
  assert.equal(manifest.indexDigests[key],createHash('sha256').update(old).digest('hex'));
  assert.notEqual(manifest.projectionDigest,verifyBundle(raw).projectionDigest);
  assert.deepEqual(Object.keys(raw).filter(k=>raw[k]!==sealed[k]).sort(),['CURRENT_STATE.json',key]);
  assert.deepEqual(JSON.parse(old).toolCounts,{total:3,refreshedByPublisher:2,preservedFromPrevious:1});
  assert.equal(JSON.parse(old).tools.find(t=>t.name==='legacy').refreshed,false);
  assert.equal(JSON.parse(old).tools.find(t=>t.name==='ping').locations[0].line,12);
  assert.deepEqual(finalize(raw,blob(previous)),sealed);
});
test('refuses to reseal tampering before and after the allowed transformation',()=>{
  const raw=fixture(),p=blob(prior());
  for(const k of [key,'SOURCE_INDEX.json','CURRENT_STATE.json']){
    const bad={...raw,[k]:k==='CURRENT_STATE.json'?'{}':raw[k]+' '};
    assert.throws(()=>finalize(bad,p),/INVALID/);
  }
  const done=finalize(raw,p);
  assert.throws(()=>verifyBundle({...done,[key]:done[key]+' '}),/INDEX_DIGEST_INVALID/);
});
test('rejects incomplete trees, unpinned or malformed previous blobs instead of losing history',()=>{
  const raw=fixture(),p=blob(prior());
  for(const q of [{...p,encoding:'utf8'},{...p,sha:head},{...p,content:'e30='},blob({}),blob(prior([tool('ping',1),tool('ping',2)])),
    blob(prior([{name:'ping',locations:[{path:'../private',line:1}]}])),blob(prior([tool('ping',0)]))]){
    assert.throws(()=>finalize(raw,q),/PREVIOUS_LINKS/);
  }
  assert.throws(()=>finalize(raw,p,head),/PREVIOUS_LINKS/);
  assert.throws(()=>integrity.previousToolLinks({tree:[],truncated:true}),/PREVIOUS_TREE/);
  const entry={path:'knowledge/'+key,mode:'100644',type:'blob',sha:p.sha};
  assert.throws(()=>integrity.previousToolLinks({tree:[entry,entry],truncated:false}),/PREVIOUS_LINKS/);
  assert.throws(()=>integrity.previousToolLinks({tree:[{...entry,mode:'120000'}],truncated:false}),/PREVIOUS_LINKS/);
  assert.equal(integrity.previousToolLinks({tree:[entry],truncated:false}),p.sha);
  assert.equal(integrity.previousToolLinks({tree:[],truncated:false}),null);
});
test('keeps the existing byte bound after enrichment',()=>{
  const raw=fixture();
  const huge=blob({...prior(),coverage:'a'.repeat(8*1024*1024)});
  assert.throws(()=>finalize(raw,huge),/PREVIOUS_LINKS_SIZE/);
  const expanded=blob({...prior(),coverage:'a'.repeat(8*1024*1024-450)});
  assert.ok(Buffer.from(expanded.content,'base64').length<8*1024*1024);
  assert.throws(()=>finalize(raw,expanded),/INDEX_SIZE_LIMIT_EXCEEDED|INDEX_DIGEST_INVALID/);
});
test('missing commit timestamp does not depend on execution time',()=>{
  const date='2026-12-19T12:00:00Z',rows=[{updatedAt:date},{updatedAt:'2026-12-18T12:00:00Z'}];
  assert.equal(integrity.observationTime(null,[]),null);
  assert.equal(integrity.observationTime(null,rows),date);
  assert.equal(integrity.observationTime(null,[...rows].reverse()),date);
  assert.equal(integrity.observationTime('2026-12-20T13:00:00+01:00',rows),'2026-12-20T12:00:00Z');
});
