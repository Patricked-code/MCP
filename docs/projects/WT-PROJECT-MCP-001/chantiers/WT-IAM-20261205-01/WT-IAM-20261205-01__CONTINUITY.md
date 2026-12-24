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

- **main HEAD :** `6965d67800a29c0e3a8119ed8ad4f5b8d7aa7fb4` (PR #569 merge, 2026-12-24)
- **72/72 CAPs** implémentées et testées + 7 discriminants audit ChatGPT
- **260/260** tests de projection IAM PASS
- **2445/2445** tests totaux PASS
- **PRs fusionnées :** #518 (lots 1-11), #560 (lot 12), #561-#564 (lots 13-16), #565 (lot 17), #566-#567 (lot 18a-c), #568 (IAM-19 certification test), #569 (lot 19 discriminants)
- **Governed Deploy :** SUCCESS (run 51498347182 sur `6965d678`)
- **Knowledge Publication :** SUCCESS (run 51498329809, sourceCommit: 6965d678)
- **Registry route :** `/iam/credential-registry` montée dans server.ts avec rate limiting et auth
- **Coverage dashboard :** `computeIamFullCoverageDashboard` — 72/72 CAPs
- **H23 receipts :** CAP61-72 complets (decision/operation receipts, authentication, permissions, collision, checkpoints)
- **PROJECT_BINDING :** NOT_ATTESTED
- **automaticExecutionAuthorized :** false

## Discriminants ChatGPT (lot 19, audit 8012981587)

| CAP | Discriminant testé | Résultat |
|-----|-------------------|----------|
| CAP16 | visibility ≠ identity producer | PASS |
| CAP18 | identity verified ≠ reachable | PASS |
| CAP27 | UNKNOWN purpose must NOT claim encrypted:true | PASS |
| CAP32 | count-only must NOT detect owner swap | PASS |
| CAP47 | empty {} must not yield FULL | PASS |
| CAP61 | receipt is NOT a dashboard | PASS |
| CAP62 | operation receipt ≠ decision receipt | PASS |

## Travaux restants

- IAM-19 terminal certification avec données MCP live (requires reconnection)
- OAuth CC-V2 : recette refresh durable (requires MCP reconnection)

## Fichiers principaux

- `src/github/credentialAccessProjection.ts` (~2740 lignes, 72 CAPs)
- `tests/githubCredentialAccessProjection.test.ts` (~2893 lignes, 260 tests)
- `tests/iamTerminalCertification.test.ts` (24 tests)
- `src/web/iamCredentialRegistry.ts` (~163 lignes)

## NEXT_ACTION

Reconnecter MCP OAuth, puis exécuter validation live post-deploy et certification terminale IAM-19.
