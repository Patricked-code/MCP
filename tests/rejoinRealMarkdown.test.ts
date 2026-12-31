import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const REJOIN_ID = 'WT-MCP-REJOIN-CONTINUITY-20261219-01';
const CHANTIER_DIR = join(
  process.cwd(),
  'docs/projects/WT-PROJECT-MCP-001/chantiers',
  REJOIN_ID,
);

const REQUIRED_DOC_TYPES = [
  'CONTINUITY', 'SUIVI', 'MISSION', 'ROADMAP', 'TASKS', 'TODO',
  'DECISIONS', 'AGENTS', 'MEMORY', 'INTENTIONS',
  'EVIDENCE_INDEX', 'DOCUMENT_AUTHORITIES', 'IMPLEMENTATION_PLAN',
  'SOURCE_OF_TRUTH',
];

const files = readdirSync(CHANTIER_DIR).filter(f => f.endsWith('.md'));

test('SC-26 real markdown: 14 real documentary files exist on disk', () => {
  assert.equal(files.length, 14, `expected 14 files, got ${files.length}`);
});

test('SC-26 real markdown: all required doc types present', () => {
  for (const type of REQUIRED_DOC_TYPES) {
    const expected = `${REJOIN_ID}__${type}.md`;
    assert.ok(files.includes(expected), `missing ${expected}`);
  }
});

test('SC-26 real markdown: each file starts with a heading', () => {
  for (const f of files) {
    const content = readFileSync(join(CHANTIER_DIR, f), 'utf8');
    assert.ok(content.length > 10, `${f} is too small`);
    assert.match(content.trimStart(), /^#/, `${f} must start with a markdown heading`);
  }
});

test('SC-26 real markdown: CONTINUITY contains MCP_CONTINUITY markers', () => {
  const content = readFileSync(join(CHANTIER_DIR, `${REJOIN_ID}__CONTINUITY.md`), 'utf8');
  assert.ok(content.includes('MCP_CONTINUITY_SELECTOR_V1'), 'missing SELECTOR marker');
  assert.ok(content.includes('MCP_CONTINUITY_ALIAS_V1'), 'missing ALIAS marker');
  assert.ok(content.includes('MCP_CONTINUITY_JOURNAL_V1'), 'missing JOURNAL marker');
  assert.ok(content.includes(REJOIN_ID), 'missing continuity ID');
});

test('SC-26 real markdown: SUIVI contains checkpoint history and matrix', () => {
  const content = readFileSync(join(CHANTIER_DIR, `${REJOIN_ID}__SUIVI.md`), 'utf8');
  assert.ok(content.includes('CP-0'), 'missing checkpoint references');
  assert.ok(content.includes('NEXT_ACTION'), 'missing NEXT_ACTION section');
  assert.ok(content.includes('Réalisation'), 'missing realization matrix');
});

test('SC-26 real markdown: files are indexed in markdown-inventory.json', () => {
  const inv = JSON.parse(readFileSync(join(process.cwd(), 'docs/governance/markdown-inventory.json'), 'utf8'));
  const indexed = inv.entries.filter((e: { path: string }) => e.path.includes(REJOIN_ID));
  assert.equal(indexed.length, 14, `expected 14 indexed entries, got ${indexed.length}`);
});

test('SC-26 real markdown: file naming convention consistent', () => {
  for (const f of files) {
    assert.match(f, new RegExp(`^${REJOIN_ID}__[A-Z_]+\\.md$`), `${f} naming mismatch`);
  }
});

test('SC-26 real markdown: DECISIONS contains at least one decision entry', () => {
  const content = readFileSync(join(CHANTIER_DIR, `${REJOIN_ID}__DECISIONS.md`), 'utf8');
  assert.ok(content.includes('##'), 'must have section headers');
  assert.ok(content.length > 100, 'must have substantive content');
});
