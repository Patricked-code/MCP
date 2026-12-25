import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderPrCiCenter, type PrCiInventory } from '../src/web/cockpitPrCi.js';

describe('cockpitPrCi', () => {
  it('renders UNAVAILABLE when null', () => {
    const html = renderPrCiCenter(null);
    assert.ok(html.includes('UNAVAILABLE'));
  });

  it('renders open PRs with badges', () => {
    const data: PrCiInventory = {
      openPrs: [
        { number: 574, title: 'Fix doc drift', state: 'open', draft: false, headSha: 'abcdef1234567890', base: 'main', checksConclusion: 'success', author: 'user', updatedAt: '2026-12-25' }
      ],
      recentCiRuns: []
    };
    const html = renderPrCiCenter(data);
    assert.ok(html.includes('574'));
    assert.ok(html.includes('Fix doc drift'));
    assert.ok(html.includes('OPEN'));
    assert.ok(html.includes('SUCCESS'));
    assert.ok(html.includes('abcdef12'));
  });

  it('renders merged/draft badges correctly', () => {
    const data: PrCiInventory = {
      openPrs: [
        { number: 1, title: 'Merged', state: 'merged', headSha: 'aa', base: 'main' },
        { number: 2, title: 'Draft', state: 'open', draft: true, headSha: 'bb', base: 'main' }
      ],
      recentCiRuns: []
    };
    const html = renderPrCiCenter(data);
    assert.ok(html.includes('MERGED'));
    assert.ok(html.includes('DRAFT'));
  });

  it('renders CI runs', () => {
    const data: PrCiInventory = {
      openPrs: [],
      recentCiRuns: [
        { id: 123, name: 'validate', status: 'completed', conclusion: 'failure', sha: 'abc123def456', branch: 'main' }
      ]
    };
    const html = renderPrCiCenter(data);
    assert.ok(html.includes('validate'));
    assert.ok(html.includes('FAILURE'));
  });

  it('escapes XSS in PR title', () => {
    const data: PrCiInventory = {
      openPrs: [{ number: 1, title: '<script>xss</script>', state: 'open', headSha: 'aa', base: 'main' }],
      recentCiRuns: []
    };
    const html = renderPrCiCenter(data);
    assert.ok(!html.includes('<script>xss</script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });
});
