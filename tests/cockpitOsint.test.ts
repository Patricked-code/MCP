import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseOsintWork, renderOsint, osintId } from '../src/web/cockpitOsint.js';

const source = readFileSync('docs/projects/WT-PROJECT-MCP-001/chantiers/'+osintId+'/'+osintId+'__TASKS.md','utf8');
const sha = 'a'.repeat(40);
test('OSINT reads the actual 18 documentary verdicts and separates the five reservations', () => {
  const rows = parseOsintWork(source);
  assert.equal(rows.length,18);
  assert.deepEqual(rows.filter(x=>x.partial).map(x=>x.code),['01','03','09','15','19']);
  const html = renderOsint({sha, text:source},'CCKM','partial');
  assert.match(html,/WORK-529-20261227-09/);
  assert.doesNotMatch(html,/WORK-529-20261227-01/);
  assert.ok(html.includes('/blob/'+sha+'/'));
  assert.ok(!renderOsint({sha,text:source},'','done').includes('WORK-529-20261227-03'));
});
test('OSINT fails closed on duplicate, missing, unknown or unavailable rows', () => {
  assert.throws(()=>parseOsintWork(source+'\n'+source));
  assert.throws(()=>parseOsintWork(source.replaceAll('-WORK-529-20261227-00','-WORK-529-20261227-99')));
  assert.throws(()=>parseOsintWork(source.replaceAll('REALIZED_PARTIAL_COVERAGE','CERTIFIED')));
  assert.match(renderOsint(null,'',''),/indisponible/);
});
test('OSINT escapes search and document content, including empty search results', () => {
  const html = renderOsint({sha,text:source.replaceAll('CCKM','<script>')},'<script>','');
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
  const empty=renderOsint({sha,text:source},'zzzzzzzz','');
  assert.match(empty,/Aucun résultat/);
  assert.doesNotMatch(empty,/zzzzzzzz/);
  assert.doesNotMatch(renderOsint({sha,text:source},'"><svg/onload=bad>',''),/onload=bad/);
});

import { inspectSources } from '../scripts/knowledge-osint-drift.mjs';
import { snapshot } from '../scripts/knowledge-osint-snapshot.mjs';

test('Observation is pinned, bounded and distinguishes drift from unavailability',async()=>{
  const read = async (endpoint:string)=>{
    if(endpoint.startsWith('/pulls/')) return {head:{sha,repo:{full_name:'Patricked-code/MCP'}}};
    assert.ok(endpoint.endsWith('?ref='+sha));
    const path = endpoint.slice('/contents/'.length).split('?')[0]!;
    const src = Object.values(snapshot.sources).find(s=>s.url.endsWith('/'+path))!;
    return {path,type:'file',sha:src.blob};
  };
  const rows = await inspectSources(read,sha);
  assert.equal(rows.length,7);
  assert.ok(rows.every(r=>r.status==='MATCH'));
  const failed = await inspectSources(async (endpoint:string)=>{
    if(endpoint.startsWith('/pulls/')) throw Error('offline');
    return {...await read(endpoint),sha:'b'.repeat(40)};
  },sha);
  assert.equal(failed.filter(r=>r.status==='UNVERIFIED').length,6);
  assert.equal(failed.filter(r=>r.status==='CHANGED').length,1);
});

import { parsePccpp } from '../src/web/cockpitOsint.js';
const intentions = readFileSync('docs/projects/WT-PROJECT-MCP-001/chantiers/'+osintId+'/'+osintId+'__INTENTIONS.md','utf8');

test('PCCPP is shown from its own document at the same revision, without changing the 18 rows',()=>{
  const rows=parsePccpp(intentions);
  assert.equal(rows.length,7);
  assert.ok(rows.every(r=>/^\d{2}(, \d{2})*$/.test(r.lots)&&r.maturity));
  const html=renderOsint({sha,text:source,intentions},'','');
  assert.match(html,/id="pccpp"/);
  assert.match(html,/WT-PRINCIPLE-PCCPP-001/);
  assert.ok(html.includes('/blob/'+sha+'/docs/projects/WT-PROJECT-MCP-001/chantiers/'+osintId+'/'+osintId+'__INTENTIONS.md#principe-pccpp'));
  assert.match(html,/18 \/ 18 travaux/);
});
test('a missing or malformed PCCPP table is announced and never hides the work rows',()=>{
  assert.throws(()=>parsePccpp('## Autre'));
  assert.throws(()=>parsePccpp(intentions.replace('| 01, 04, 05, 06 |','| 01, 99 |')));
  for(const bad of [null,'## Autre']){
    const html=renderOsint({sha,text:source,intentions:bad},'','');
    assert.match(html,/PCCPP indisponible/);
    assert.match(html,/18 \/ 18 travaux/);
  }
  assert.ok(!renderOsint({sha,text:source,intentions:intentions.replace('Provenance, distinction','<script>')},'','').includes('<script>'));
});
