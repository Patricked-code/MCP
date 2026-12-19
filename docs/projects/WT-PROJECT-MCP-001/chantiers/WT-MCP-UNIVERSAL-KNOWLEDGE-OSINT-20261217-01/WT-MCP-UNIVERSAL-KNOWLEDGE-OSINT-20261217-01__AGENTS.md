# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — AGENTS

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
