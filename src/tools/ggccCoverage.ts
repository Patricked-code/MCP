import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { asText } from './format.js';
import { resolveCapabilityGroup, projectCapabilityGroups, type CapabilityGroupId } from '../currentState/capabilityGroups.js';
import { getCurrentToolCatalog } from '../currentState/toolCatalog.js';

const GroupIdSchema = z.string().min(1).max(80).regex(/^[a-z0-9._-]+$/);

type CoverageReport = {
  schemaVersion: 1;
  projectionKind: 'GGCC_CAPABILITY_COVERAGE';
  observedAt: string;
  group: {
    id: string;
    title: string;
    scope: string;
    toolCount: number;
  };
  tools: Array<{
    name: string;
    readOnly: boolean;
    destructive: boolean;
    surface: string;
  }>;
  coverage: {
    readTools: number;
    writeTools: number;
    total: number;
  };
};

type FullCoverageReport = {
  schemaVersion: 1;
  projectionKind: 'GGCC_FULL_COVERAGE';
  observedAt: string;
  totalGroups: number;
  totalTools: number;
  groups: Array<{
    id: string;
    title: string;
    scope: string;
    toolCount: number;
    readTools: number;
    writeTools: number;
  }>;
  uncategorizedCount: number;
};

export function registerGgccCoverageTools(server: McpServer): void {
  server.tool(
    'mcp_ggcc_get_group_coverage',
    'Retourne la couverture detaillee d\'un groupe de capacites GGCC avec ses outils, annotations et statistiques.',
    { groupId: GroupIdSchema },
    async ({ groupId }) => {
      const catalog = getCurrentToolCatalog();
      const groups = projectCapabilityGroups(catalog.tools.map(t => t.name));
      const group = groups.find(g => g.id === groupId);
      if (!group) {
        return asText(JSON.stringify({
          error: 'GROUP_NOT_FOUND',
          availableGroups: groups.map(g => g.id)
        }));
      }

      const groupTools = catalog.tools.filter(t => resolveCapabilityGroup(t.name) === groupId);

      const readTools = groupTools.filter(t => t.annotations.readOnlyHint === true);
      const writeTools = groupTools.filter(t => t.annotations.readOnlyHint !== true);

      const report: CoverageReport = {
        schemaVersion: 1,
        projectionKind: 'GGCC_CAPABILITY_COVERAGE',
        observedAt: new Date().toISOString(),
        group: {
          id: group.id,
          title: group.title,
          scope: group.scope,
          toolCount: group.toolCount,
        },
        tools: groupTools.map(t => ({
          name: t.name,
          readOnly: t.annotations.readOnlyHint ?? true,
          destructive: t.annotations.destructiveHint ?? false,
          surface: t.surface ?? 'unknown',
        })),
        coverage: {
          readTools: readTools.length,
          writeTools: writeTools.length,
          total: groupTools.length,
        },
      };
      return asText(JSON.stringify(report));
    }
  );

  server.tool(
    'mcp_ggcc_get_full_coverage',
    'Retourne la couverture complete de tous les groupes GGCC avec statistiques par groupe et totaux.',
    {},
    async () => {
      const catalog = getCurrentToolCatalog();
      const groups = projectCapabilityGroups(catalog.tools.map(t => t.name));

      let uncategorized = 0;
      const groupReports = groups.map(g => {
        const tools = catalog.tools.filter(t => resolveCapabilityGroup(t.name) === g.id);
        const readTools = tools.filter(t => t.annotations.readOnlyHint === true);
        const writeTools = tools.filter(t => t.annotations.readOnlyHint !== true);
        if (g.id === 'uncategorized') uncategorized = tools.length;
        return {
          id: g.id,
          title: g.title,
          scope: g.scope,
          toolCount: tools.length,
          readTools: readTools.length,
          writeTools: writeTools.length,
        };
      });

      const report: FullCoverageReport = {
        schemaVersion: 1,
        projectionKind: 'GGCC_FULL_COVERAGE',
        observedAt: new Date().toISOString(),
        totalGroups: groups.length,
        totalTools: catalog.tools.length,
        groups: groupReports,
        uncategorizedCount: uncategorized,
      };
      return asText(JSON.stringify(report));
    }
  );
}
