import { escapeHtml, display } from './escapeHtml.js';
import { badge } from './cockpitShell.js';

export type ToolCatalogEntry = {
  name: string;
  group?: string;
  readOnly?: boolean;
  destructive?: boolean;
  surface?: string;
};

export type ToolInspectorData = {
  tools: ToolCatalogEntry[];
  totalRegistered: number;
};

export function renderToolInspector(data: ToolInspectorData | null): string {
  if (!data) return `<div class="wt-card">${badge('unavailable', 'UNAVAILABLE')}</div>`;

  const groups = new Map<string, ToolCatalogEntry[]>();
  for (const t of data.tools) {
    const g = t.group ?? 'ungrouped';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(t);
  }

  let html = `<p>${badge('ok', `${data.totalRegistered} tools registered`)}</p>`;

  const sortedGroups = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  for (const [groupId, tools] of sortedGroups) {
    html += `<details class="wt-tool-group"><summary><strong>${escapeHtml(groupId)}</strong> (${tools.length})</summary>`;
    html += `<table class="wt-table"><thead><tr><th>Tool</th><th>Surface</th><th>R/O</th><th>Destructive</th></tr></thead><tbody>`;
    for (const t of tools) {
      html += `<tr><td><code>${escapeHtml(t.name)}</code></td><td>${display(t.surface)}</td><td>${t.readOnly ? badge('ok', 'R/O') : badge('warning', 'R/W')}</td><td>${t.destructive ? badge('error', 'YES') : '—'}</td></tr>`;
    }
    html += `</tbody></table></details>`;
  }

  return html;
}

export function buildToolInspectorData(): ToolInspectorData | null {
  try {
    const { getCurrentToolCatalog } = require('../currentState/toolCatalog.js') as typeof import('../currentState/toolCatalog.js');
    const { projectCapabilityGroups } = require('../currentState/capabilityGroups.js') as typeof import('../currentState/capabilityGroups.js');
    const catalog = getCurrentToolCatalog();
    if (!catalog.tools.length) return null;
    const groups = projectCapabilityGroups(catalog.tools.map(t => t.name));
    const groupMap = new Map<string, string>();
    for (const g of groups) {
      for (const tool of (g as { tools?: string[] }).tools ?? []) {
        groupMap.set(tool, g.id ?? 'ungrouped');
      }
    }
    const tools: ToolCatalogEntry[] = catalog.tools.map(t => ({
      name: t.name,
      group: groupMap.get(t.name) ?? 'ungrouped',
      readOnly: t.annotations?.readOnlyHint ?? undefined,
      destructive: t.annotations?.destructiveHint ?? undefined,
      surface: t.annotations ? 'mcp' : 'mcp'
    }));
    return { tools, totalRegistered: tools.length };
  } catch {
    return null;
  }
}

export const toolInspectorCss = `
  .wt-tool-group { margin-bottom: 0.5rem; }
  .wt-tool-group summary { cursor: pointer; padding: 0.4rem 0; }
  .wt-tool-group[open] summary { border-bottom: 1px solid var(--wt-line); margin-bottom: 0.4rem; }
`;
