# WT-IAM-20261205-01 — Point de reprise canonique de mission

> Projet GitHub : `Patricked-code/MCP` ; UID parent `WT-PROJECT-MCP-001`.
> Continuité de la mission : **`WT-IAM-20261205-01`**.
> Autorité exclusive : https://github.com/Patricked-code/MCP/issues/441
> Journal opérationnel : issue #441 et PR #430 (canal de communication).
> Profil : EXTERNAL_GOVERNED_RECOVERY.

<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"WT-IAM-20261205-01","aliases":["IAM","WT-IAM"]} -->
<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":441} -->

## Objectif

Identity and Access Management (IAM) pour le MCP WealthTech : projection complète des 72 capacités IAM couvrant identités, credentials, permissions, ressources, consommateurs, dépendances, cycle de vie, provisionnement, réconciliation, transport, audit et continuité.

## État courant

- **main HEAD :** `64c801889ad0ebaeee57faf137c6f339215de72a` (PR #564 merge, 2026-12-24)
- **72/72 CAPs** implémentées et testées
- **238/238** tests de projection IAM PASS
- **PRs fusionnées :** #518 (lots 1-11), #560 (lot 12), #561 (lot 13), #562 (lot 14), #563 (lot 15), #564 (lot 16)
- **Governed Deploy :** SUCCESS sur `64c80188`
- **Registry route :** `/iam/credential-registry` montée dans server.ts
- **Coverage dashboard :** `computeIamFullCoverageDashboard` — 72/72 CAPs
- **PROJECT_BINDING :** NOT_ATTESTED
- **automaticExecutionAuthorized :** false

## Capacités corrigées (lots 13-16)

| CAP | Correction | Lot |
|-----|-----------|-----|
| CAP16 | Stable repositoryId, observedAt provenance | 14, 16 |
| CAP18 | identityVerified ≠ reachability, CONFLICT edge cases | 14, 16 |
| CAP27 | SSH/HTTPS protocol distinction, INFERRED_FROM_PURPOSE | 14, 16 |
| CAP32 | Full owner:credentialRef:purpose:status digest (drift detection) | 15 |
| CAP47 | Strict null/STALE observation validation | 14, 15 |

## Travaux restants

- IAM-19 : certification terminale avec données live
- IAM Registry federation : raccordement sources durableAccounts, GitRegistry, CUG
- OAuth CC-V2 : recette refresh durable
- H23 receipts : preuves individuelles CAP61-72

## Fichiers principaux

- `src/github/credentialAccessProjection.ts` (~2600 lignes)
- `tests/githubCredentialAccessProjection.test.ts` (~2550 lignes)
- `src/web/iamCredentialRegistry.ts` (~163 lignes)

## NEXT_ACTION

Continuer les corrections CAP par lot, compléter la certification IAM-19 après validation live MCP.
