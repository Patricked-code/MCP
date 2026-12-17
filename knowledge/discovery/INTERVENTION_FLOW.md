# Du besoin à la livraison MCP

Source de référence de cette vue : `63b4dcbcda83471a1e1a0d036734194dc72acb13`. Cette branche de connaissance ne doit jamais être déployée.

```mermaid
flowchart TD
  A["Instruction nouvelle ou reprise"] --> B["Recherche dans la connaissance"]
  B --> C["Code source et contrats"]
  B --> D["Travaux et historique GitHub"]
  B --> E["Observation runtime autorisée"]
  C --> F["Dossier d'intervention et impacts"]
  D --> F
  E --> F
  F --> G["Admission existante et contrôle des collisions"]
  G --> H["Branche de travail GitHub autorisée"]
  H --> I["Tests et CI exact HEAD"]
  I --> J["Revue indépendante et gates"]
  J --> K["Fusion gouvernée dans main"]
  K --> L["Déploiement gouverné existant"]
  L --> M["Runtime S1 : SHA santé catalogue"]
  M --> N["Réattestation et actualisation des connaissances"]
  N --> B
```

## Autorités vérifiées dans l'arbre source

- [AGENTS.md](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/AGENTS.md)
- [CLAUDE.md](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/CLAUDE.md)
- [README.md](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/README.md)
- [SUIVI.md](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/SUIVI.md)
- [.mcp/branch-governance.json](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/.mcp/branch-governance.json)
- [.mcp/github-first-operational-policy.json](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/.mcp/github-first-operational-policy.json)
- [docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md)
- [.github/workflows/mcp-ci.yml](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/.github/workflows/mcp-ci.yml)
- [.github/workflows/mcp-deploy.yml](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/.github/workflows/mcp-deploy.yml)
- [src/index.ts](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/src/index.ts)
- [src/server.ts](https://github.com/Patricked-code/MCP/blob/63b4dcbcda83471a1e1a0d036734194dc72acb13/src/server.ts)

Ce diagramme est un parcours de préparation, pas un nouveau mécanisme de construction ou de déploiement. Aucun déploiement depuis mcp/state/current. Voir [navigation](README.md) et [entrée canonique](../START_HERE.md).
