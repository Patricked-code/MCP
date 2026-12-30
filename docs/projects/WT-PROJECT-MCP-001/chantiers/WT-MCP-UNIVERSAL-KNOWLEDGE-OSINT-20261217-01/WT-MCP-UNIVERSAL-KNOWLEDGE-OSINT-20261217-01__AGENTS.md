# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — AGENTS

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Entrée pour un nouvel intervenant

1. Lire [AGENTS du dépôt](https://github.com/Patricked-code/MCP/blob/main/AGENTS.md), les consignes locales et [DOCUMENT_AUTHORITIES](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md). Vérifier le parent WT-PROJECT-MCP-001 et [#529](https://github.com/Patricked-code/MCP/issues/529). L’identité de la conversation ne remplace aucune autorité.
2. Exécuter [la reprise à froid](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__CONTINUITY.md). Comparer le dernier commentaire valide avec [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md) et vérifier le périmètre des PR actives, les tâches, verrous, sessions et permissions pertinents avant modification.
3. Sélectionner la première action admissible de [TODO](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md) selon [IMPLEMENTATION_PLAN](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__IMPLEMENTATION_PLAN.md). Utiliser le parcours d’admission applicable. [E2](https://github.com/Patricked-code/MCP/blob/main/docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md) exige sa sélection explicite et ne crée aucun droit.
4. Mettre à jour à chaque changement le document propriétaire, la ligne de suivi, la preuve et l’action de reprise. Maintenir les anciennes décisions. Vérifier la concordance entre les résultats publiés, TASKS et le cockpit. Ne pas recopier une base privée, une session ou un secret.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Intervenants

| Agent | Rôle | Sessions | Périmètre |
|-------|------|----------|-----------|
| Propriétaire | Autorité, revue, merge | Issue #529, PRs | Gouvernance, décisions, merge |
| ChatGPT | Conception initiale, checkpoints CP-001..CP-004-E | Issue #529 | Knowledge framework design, LOT definition |
| Claude Code Cloud | Réalisation matérielle | Session WEALTHTECH-UNIVERSAL-ENGINEERING | Structure, tests, CI, PRs, certification |

## Règles de coordination

- Ownership temporaire par scope/session, jamais permanent.
- HEAD relu avant écriture ; HEAD_MOVED → REOBSERVE → RECONCILE.
- Aucun force-push, aucune reprise de session tierce.
- Preuves et checkpoint obligatoires avant transfert.
