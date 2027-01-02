import assert from 'node:assert/strict';
import test from 'node:test';
import { closeStaleG1Corrections, findG1OpenCorrection, G1_MANIFEST, G1_REPOSITORY } from '../src/deploy/g1Documentation.js';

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

const CURRENT = 'a'.repeat(40), STALE = 'b'.repeat(40);
const robotPr = (number: number, sha: string, change: Record<string, unknown> = {}) => ({ number, body: 'correction ' + number,
  user: { type: 'Bot' }, head: { ref: 'mcp/docs-reconcile-' + sha, repo: { full_name: G1_REPOSITORY } }, ...change });
// Like the real GitHub API: `head` only matches a complete "owner:branch", never a prefix.
function githubPulls(open: Array<{ number: number; head: { ref: string } }>) {
  return async (path: string) => {
    const query = new URL('https://api.github.com' + path).searchParams;
    const head = query.get('head'), size = Number(query.get('per_page')), page = Number(query.get('page') ?? 1);
    return open.filter(pr => head === null || head === G1_REPOSITORY.split('/')[0] + ':' + pr.head.ref)
      .slice((page - 1) * size, page * size);
  };
}
async function closeStale(open: Parameters<typeof githubPulls>[0]) {
  const patches: Array<{ path: string; body: any }> = [];
  const closed = await closeStaleG1Corrections(githubPulls(open), async (path, body) => { patches.push({ path, body }); }, CURRENT);
  return { closed, patches };
}

test('closeStaleG1Corrections closes the robot corrections of old SHAs and keeps the current one', async () => {
  const { closed, patches } = await closeStale([robotPr(100, STALE), robotPr(101, CURRENT),
    { number: 102, head: { ref: 'feature/unrelated' } }]);
  assert.deepEqual(closed, [100]);
  assert.equal(patches.length, 1);
  assert.ok(patches[0].path.endsWith('/pulls/100'));
  assert.equal(patches[0].body.state, 'closed');
  assert.match(patches[0].body.body, /^correction 100\n\n/);
});

test('closeStaleG1Corrections finds a stale correction behind a full page of other PRs', async () => {
  const others = Array.from({ length: 100 }, (_, i) => ({ number: i + 1, head: { ref: 'feature/' + i } }));
  assert.deepEqual((await closeStale([...others, robotPr(200, STALE)])).closed, [200]);
});

test('closeStaleG1Corrections never closes a PR that the robot did not open from this repository', async () => {
  const { closed, patches } = await closeStale([
    robotPr(1, STALE, { user: { type: 'User' } }),
    robotPr(2, STALE, { head: { ref: 'mcp/docs-reconcile-' + STALE, repo: { full_name: 'contributor/fork' } } }),
    robotPr(3, STALE, { head: { ref: 'mcp/docs-reconcile-' + STALE, repo: null } }),
    robotPr(4, STALE + '-manual')
  ]);
  assert.deepEqual(closed, []);
  assert.deepEqual(patches, []);
});

test('closeStaleG1Corrections closes nothing when the PR list cannot be trusted', async () => {
  for (const list of [null, { message: 'error' }]) {
    await assert.rejects(closeStaleG1Corrections(async () => list, async () => assert.fail('no write'), CURRENT), /g1_invalid_pr_list/);
  }
});

test('closeStaleG1Corrections rejects invalid SHA', async () => {
  await assert.rejects(
    closeStaleG1Corrections(async () => [], async () => {}, 'not-a-sha'),
    /g1_invalid_current_sha/
  );
});
