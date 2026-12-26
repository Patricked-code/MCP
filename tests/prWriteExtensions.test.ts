import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/tools/githubLifecycle.ts', import.meta.url), 'utf8');
const groups = readFileSync(new URL('../src/currentState/capabilityGroups.ts', import.meta.url), 'utf8');

describe('TB-W3-PRW-01: Exact-head request-review', () => {
  it('registers github_request_reviewers tool', () => {
    assert.ok(src.includes("'github_request_reviewers'"));
  });

  it('requires expectedHeadSha for head reobservation', () => {
    const idx = src.indexOf("'github_request_reviewers'");
    const block = src.slice(idx, idx + 500);
    assert.ok(block.includes('expectedHeadSha'));
  });

  it('validates explicit reviewer targets', () => {
    const idx = src.indexOf("'github_request_reviewers'");
    const block = src.slice(idx, idx + 800);
    assert.ok(block.includes('reviewers:'));
    assert.ok(block.includes('teamReviewers:'));
  });

  it('calls assertExpectedPrHead before requesting reviewers', () => {
    const idx = src.indexOf("'github_request_reviewers'");
    const block = src.slice(idx, idx + 2000);
    const assertIdx = block.indexOf('assertExpectedPrHead');
    const requestIdx = block.indexOf('requested_reviewers');
    assert.ok(assertIdx > 0 && requestIdx > assertIdx, 'Head assertion must precede reviewer request');
  });

  it('rejects merged or closed PRs', () => {
    const idx = src.indexOf("'github_request_reviewers'");
    const block = src.slice(idx, src.indexOf('  server.tool(', idx));
    assert.ok(block.includes('GITHUB_PR_ALREADY_MERGED'));
    assert.ok(block.includes('GITHUB_PR_CLOSED'));
  });

  it('is classified in pr-review capability group', () => {
    assert.ok(groups.includes("'github_request_reviewers', 'github.control-plane.pr-review'"));
  });
});

describe('TB-W3-PRW-02: Reduced PR metadata update', () => {
  it('registers github_update_pr_metadata tool', () => {
    assert.ok(src.includes("'github_update_pr_metadata'"));
  });

  it('requires expectedHeadSha for head reobservation', () => {
    const idx = src.indexOf("'github_update_pr_metadata'");
    const block = src.slice(idx, idx + 500);
    assert.ok(block.includes('expectedHeadSha'));
  });

  it('allows title and body updates only', () => {
    const idx = src.indexOf("'github_update_pr_metadata'");
    const block = src.slice(idx, idx + 800);
    assert.ok(block.includes("title:"));
    assert.ok(block.includes("body:"));
    assert.ok(!block.includes("base:") || block.indexOf("base:") > block.indexOf("body:") + 200);
  });

  it('rejects empty changes', () => {
    const idx = src.indexOf("'github_update_pr_metadata'");
    const block = src.slice(idx, idx + 1200);
    assert.ok(block.includes('GITHUB_PR_METADATA_NO_CHANGE'));
  });

  it('uses PATCH not PUT for metadata', () => {
    const idx = src.indexOf("'github_update_pr_metadata'");
    const block = src.slice(idx, idx + 1500);
    assert.ok(block.includes("method: 'PATCH'"));
  });

  it('calls assertExpectedPrHead before updating', () => {
    const idx = src.indexOf("'github_update_pr_metadata'");
    const block = src.slice(idx, idx + 1500);
    const assertIdx = block.indexOf('assertExpectedPrHead');
    const patchIdx = block.indexOf("method: 'PATCH'");
    assert.ok(assertIdx > 0 && patchIdx > assertIdx, 'Head assertion must precede PATCH');
  });

  it('is classified in pr-review capability group', () => {
    assert.ok(groups.includes("'github_update_pr_metadata', 'github.control-plane.pr-review'"));
  });

  it('never touches base, state or lifecycle', () => {
    const idx = src.indexOf("'github_update_pr_metadata'");
    const block = src.slice(idx, idx + 1500);
    const patchBody = block.slice(block.indexOf('const patch'), block.indexOf('const result'));
    assert.ok(!patchBody.includes('base'));
    assert.ok(!patchBody.includes('state'));
  });
});

