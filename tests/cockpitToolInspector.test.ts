import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderToolInspector, toolInspectorCss, type ToolInspectorData } from '../src/web/cockpitToolInspector.js';

describe('cockpitToolInspector', () => {
  it('renders UNAVAILABLE when null', () => {
    const html = renderToolInspector(null);
    assert.ok(html.includes('UNAVAILABLE'));
  });

  it('renders grouped tools with badges', () => {
    const data: ToolInspectorData = {
      totalRegistered: 3,
      tools: [
        { name: 'mcp_ping', group: 'mcp.governance', readOnly: true },
        { name: 'mcp_write', group: 'mcp.governance', readOnly: false, destructive: true },
        { name: 'ssh_run', group: 'infrastructure.s1' }
      ]
    };
    const html = renderToolInspector(data);
    assert.ok(html.includes('3 tools registered'));
    assert.ok(html.includes('mcp.governance'));
    assert.ok(html.includes('infrastructure.s1'));
    assert.ok(html.includes('mcp_ping'));
    assert.ok(html.includes('R/O'));
    assert.ok(html.includes('R/W'));
  });

  it('escapes XSS in tool names', () => {
    const data: ToolInspectorData = {
      totalRegistered: 1,
      tools: [{ name: '<script>alert(1)</script>', group: 'test' }]
    };
    const html = renderToolInspector(data);
    assert.ok(!html.includes('<script>alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });

  it('exports CSS', () => {
    assert.ok(toolInspectorCss.includes('wt-tool-group'));
  });
});
