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
  assert.match(renderOsint({sha,text:source},'zzzzzzzz',''),/Aucun résultat/);
});
