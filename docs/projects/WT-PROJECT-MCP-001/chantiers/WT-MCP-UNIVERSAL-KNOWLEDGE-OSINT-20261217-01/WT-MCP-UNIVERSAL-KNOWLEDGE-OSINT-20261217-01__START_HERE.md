# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — START_HERE

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Point d’entrée du dossier. Aucun état courant n’est recopié ici : le statut et la prochaine action sont dans [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md).

## Ce qu’est ce chantier

MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK rend le patrimoine du MCP retrouvable et réutilisable : code, contrats, décisions, méthodes, preuves et travaux. L’issue [#529](https://github.com/Patricked-code/MCP/issues/529) porte le mandat et les checkpoints. [#441](https://github.com/Patricked-code/MCP/issues/441) porte l’origine. Ce dossier porte les documents.

## Reprendre le travail

1. [AGENTS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__AGENTS.md) : admission et règles de travail.
2. [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md) : état observé et `NEXT_ACTION_CURRENT`.
3. Dernier checkpoint de [#529](https://github.com/Patricked-code/MCP/issues/529). S’il est plus récent que SUIVI, il prévaut après vérification.
4. [TODO](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md) : réserves ouvertes et recette.
5. [CONTINUITY](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__CONTINUITY.md) : commandes de reprise à froid.

## Comprendre le chantier

| Question | Document |
|---|---|
| Pourquoi, pour qui, dans quelles limites | [MISSION](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__MISSION.md) |
| Que doit-il faire (cahier des charges) | [INTENTIONS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__INTENTIONS.md) |
| Comment est-il construit, avec quelles données | [SOURCE_OF_TRUTH](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md) |
| Quels lots, dépendances et critères | [IMPLEMENTATION_PLAN](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__IMPLEMENTATION_PLAN.md) |
| Dans quel ordre | [ROADMAP](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__ROADMAP.md) |
| Quels travaux, dans quel état | [TASKS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TASKS.md) |
| Pourquoi ces choix | [DECISIONS](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DECISIONS.md) |
| Quelles preuves, quelle chronologie | [EVIDENCE_INDEX](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__EVIDENCE_INDEX.md) |
| Quelles erreurs ne pas répéter | [MEMORY](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__MEMORY.md) |
| Qui fait autorité, quels raccordements | [DOCUMENT_AUTHORITIES](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) |

## Interroger la connaissance

La connaissance publiée est sur la branche `mcp/state/current`, jamais déployée : [entrée générale](https://github.com/Patricked-code/MCP/blob/mcp/state/current/knowledge/START_HERE.md), [guide des commandes](https://github.com/Patricked-code/MCP/blob/mcp/state/current/knowledge/discovery/README.md). Vérifier d’abord `sourceCommit` dans [CURRENT_STATE.json](https://github.com/Patricked-code/MCP/blob/mcp/state/current/knowledge/CURRENT_STATE.json).

```sh
node knowledge/discovery/query.mjs prepare "WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"
```

Dans le cockpit, la page `/cockpit/osint` demande une session authentifiée.

## Modifier un document

Consulter la table d’alimentation de [DOCUMENT_AUTHORITIES](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) pour savoir quels documents relire. Ce fichier ne change que si l’organisation du dossier change.
