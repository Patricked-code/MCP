# MCP — Connaissance globale permanente

Projection de lecture, indépendante des chantiers. **Source Git exacte : e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35.** Ne pas utiliser cette branche comme source de code à déployer. Vérifier la fraîcheur contre main avant utilisation ; si le SHA diffère, lire les autorités live et ne pas traiter le snapshot comme actuel. Publication automatique et protection non encore attestées.

## Entrée unique

1. Lire [CURRENT_STATE.json](CURRENT_STATE.json) puis le ou les index nécessaires.
2. Pour l'état réel et les travaux protégés : connexion MCP autorisée, ping, mcp_reconcile_governed_context, mcp_get_current_state_inventory. L'index public ne contient pas la Task Queue privée.
3. Pour chaque projet ou chantier nommé par ID : mcp_rejoin_continuity, vérifier son statut et les autorités manquantes, suivre l'historique et NEXT_ACTION réellement prouvés ; ne pas inventer de rattachement. Pour un ID absent, rechercher l'autorité exacte, sans présumer une admission.
4. Localiser les fonctions et fichiers par les index et références exactes. Vérifier les dépendances, tests, ownership, collisions, permissions et conditions d'intervention sur les sources autoritaires.
5. Intervenir uniquement par la gouvernance existante ; cette projection ne donne aucun droit de mutation ou de déploiement.

## Index

- [Architecture : modules, dépendances et sources des routes](ARCHITECTURE_INDEX.json)

- [Fichiers et empreintes](SOURCE_INDEX.json)
- [PR et issues GitHub : états publics](GITHUB_WORK_INDEX.json)
- [Documents de continuité par ID](CONTINUITY_INDEX.json)
- [Catalogue autonome : fonctions et empreintes](CAPABILITY_INDEX.json)

## Autorités de référence au commit exact

- [AGENTS.md](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/AGENTS.md)
- [CLAUDE.md](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/CLAUDE.md)
- [README.md](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/README.md)
- [SUIVI.md](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/SUIVI.md)
- [docs/governance/program-backlog-convergence.json](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/docs/governance/program-backlog-convergence.json)
- [docs/governance/mcp-priority-convergence-map-20261015.json](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/docs/governance/mcp-priority-convergence-map-20261015.json)
- [.mcp/function-cartography.json](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/.mcp/function-cartography.json)
- [.mcp/branch-governance.json](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/.mcp/branch-governance.json)
- [.mcp/github-first-operational-policy.json](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/.mcp/github-first-operational-policy.json)
- [scripts/current-state-evidence.mjs](https://github.com/Patricked-code/MCP/blob/e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35/scripts/current-state-evidence.mjs)

## Limites

Les chemins filtrés ne sont pas publiés. Aucun contenu de fichier, secret, session, credential ou état runtime privé recopié. Les index publics ne certifient pas les déclarations historiques ni la complétude sémantique. Catalogue HTTP, graphe de symboles/appels, association des tests, automatisation et protections restent à certifier. Réutiliser les mécanismes existants ; voir [mandat de continuité](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7789682694).
