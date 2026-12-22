# MCP — Connaissance globale permanente

Source main exacte : `7a41c4f6a1e688c010328042d40bc7184d62e092`. Cette branche ne doit jamais être déployée.
Vérifier le SHA et les empreintes ; une observation GitHub non atomique ne remplace pas les autorités live.

## Index
- [ARCHITECTURE_INDEX.json](ARCHITECTURE_INDEX.json)
- [CAPABILITY_INDEX.json](CAPABILITY_INDEX.json)
- [CONTINUITY_INDEX.json](CONTINUITY_INDEX.json)
- [GITHUB_WORK_INDEX.json](GITHUB_WORK_INDEX.json)
- [HISTORY_INDEX.json](HISTORY_INDEX.json)
- [MARKDOWN_INVENTORY.json](MARKDOWN_INVENTORY.json)
- [SOURCE_INDEX.json](SOURCE_INDEX.json)
- [discovery/TOOL_SOURCE_LINKS.json](discovery/TOOL_SOURCE_LINKS.json)
- [discovery/WORK_CONTEXT.json](discovery/WORK_CONTEXT.json)

## Autorités
- [AGENTS.md](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/AGENTS.md)
- [CLAUDE.md](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/CLAUDE.md)
- [README.md](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/README.md)
- [SUIVI.md](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/SUIVI.md)
- [docs/governance/program-backlog-convergence.json](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/docs/governance/program-backlog-convergence.json)
- [docs/governance/mcp-priority-convergence-map-20261015.json](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/docs/governance/mcp-priority-convergence-map-20261015.json)
- [.mcp/function-cartography.json](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/.mcp/function-cartography.json)
- [.mcp/branch-governance.json](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/.mcp/branch-governance.json)
- [.mcp/github-first-operational-policy.json](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/.mcp/github-first-operational-policy.json)
- [scripts/current-state-evidence.mjs](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/scripts/current-state-evidence.mjs)
- [docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md](https://github.com/Patricked-code/MCP/blob/7a41c4f6a1e688c010328042d40bc7184d62e092/docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md)

## Découverte et interrogation

```sh
node knowledge/discovery/query.mjs search "ping"
node knowledge/discovery/query.mjs prepare "ajouter une fonctionnalité"
node knowledge/discovery/query.mjs mesh --summary
node --test knowledge/discovery/query.test.mjs
```

Voir [discovery/README.md](discovery/README.md) pour toutes les commandes et options.

## Reprise par ID

Chantier : **MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK**
Continuity ID : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`
Autorité : [issue #529](https://github.com/Patricked-code/MCP/issues/529)

Lire le dernier checkpoint dans #529, vérifier le HEAD et la fraîcheur des preuves, puis reprendre depuis `NEXT_ACTION`.

Connexion MCP autorisée : ping, mcp_reconcile_governed_context, mcp_get_current_state_inventory, puis mcp_rejoin_continuity pour chaque Continuity ID. Vérifier les autorités manquantes, l'historique, les dépendances, les preuves et NEXT_ACTION. Les données privées restent dans les services existants.
Localiser les fichiers, symboles et tests candidats, puis lire les sources exactes nécessaires et vérifier l'admission, les collisions et les permissions. Aucun droit de mutation ou de déploiement n'est accordé.

## Portes d'intervention existantes
Après consultation de la connaissance, choisir INITIAL_GOVERNED_ENTRY (attribution interne MCP) ou EXTERNAL_GOVERNED_RECOVERY (GitHub-first sur sélection explicite du propriétaire). L'intervention chirurgicale est une limitation du périmètre et non une troisième admission. Les deux portes conservent leur cycle commun : ownership, SHA, tests, CI, revue, fusion et déploiement gouvernés. Voir les autorités AGENTS.md et le runbook ci-dessus.
