import assert from 'node:assert/strict';
import test from 'node:test';
import { closeStaleG1Corrections, findG1OpenCorrection, G1_MANIFEST } from '../src/deploy/g1Documentation.js';

test('G1 detects a manually named PR from a fork, including a renamed manifest on a later file page', async () => {
  const inspected: string[] = [];
  const collision = await findG1OpenCorrection(async path => {
    inspected.push(path);
    if (path.includes('/pulls?state=open&base=main')) return [
      { number: 403 }, { number: 405, head: { ref: 'manual/cleanup', repo: { full_name: 'contributor/fork' } } }
    ];
    if (path.endsWith('/403/files?per_page=100&page=1')) return [{ filename: 'README.md', status: 'modified' }];
    if (path.endsWith('/405/files?per_page=100&page=1')) return Array.from({ length: 100 },
      (_, i) => ({ filename: 'docs/' + i + '.md', status: 'modified' }));
    if (path.endsWith('/405/files?per_page=100&page=2')) return [
      { filename: 'archived.json', previous_filename: G1_MANIFEST, status: 'renamed' }
    ];
    throw new Error('Unexpected path: ' + path);
  });
  assert.equal(collision, 405);
  assert.equal(inspected.length, 4);
});

test('G1 can proceed past unrelated documentation', async () => {
  assert.equal(await findG1OpenCorrection(async path => path.includes('/pulls?')
    ? [{ number: 403 }]
    : [{ filename: 'docs/' + G1_MANIFEST, status: 'modified' }]), null);
});

test('G1 fails closed on unavailable, empty, malformed or truncated PR file evidence', async () => {
  for (const files of [null, [], [{ filename: 'moved.json', status: 'renamed' }]]) {
    await assert.rejects(findG1OpenCorrection(async path => path.includes('/pulls?') ? [{ number: 405 }] : files),
      /g1_invalid_pr_file/);
  }
  await assert.rejects(findG1OpenCorrection(async path => {
    if (path.includes('/pulls?')) return [{ number: 405 }];
    throw new Error('github_temporarily_unavailable');
  }), /github_temporarily_unavailable/);
  await assert.rejects(findG1OpenCorrection(async path => path.includes('/pulls?') ? [{ number: 405 }]
    : Array.from({ length: 100 }, () => ({ filename: 'other.md', status: 'modified' }))), /g1_pr_file_scan_limit/);
});

test('G1 excludes only the already verified candidate and still detects a competing correction',async()=>{
  const api=async(path:string)=>path.includes('/pulls?')?[{number:405},{number:406}]:
    [{filename:G1_MANIFEST,status:'modified'}];
  assert.equal(await findG1OpenCorrection(api,405),406);
  assert.equal(await findG1OpenCorrection(api),405);
  await assert.rejects(findG1OpenCorrection(api,0),/g1_invalid_excluded_pr/);
});

test('closeStaleG1Corrections closes PRs for old SHAs and keeps current', async () => {
  const currentSha = 'a'.repeat(40);
  const staleSha = 'b'.repeat(40);
  const patches: Array<{ path: string; body: unknown }> = [];
  const closed = await closeStaleG1Corrections(
    async () => [
      { number: 100, head: { ref: 'mcp/docs-reconcile-' + staleSha }, body: 'old correction' },
      { number: 101, head: { ref: 'mcp/docs-reconcile-' + currentSha }, body: 'current correction' },
      { number: 102, head: { ref: 'feature/unrelated' }, body: 'not a reconciliation' }
    ],
    async (path, body) => { patches.push({ path, body }); },
    currentSha
  );
  assert.deepEqual(closed, [100]);
  assert.equal(patches.length, 1);
  assert.ok(patches[0].path.includes('/100'));
  assert.equal((patches[0].body as { state: string }).state, 'closed');
});

test('closeStaleG1Corrections rejects invalid SHA', async () => {
  await assert.rejects(
    closeStaleG1Corrections(async () => [], async () => {}, 'not-a-sha'),
    /g1_invalid_current_sha/
  );
});
