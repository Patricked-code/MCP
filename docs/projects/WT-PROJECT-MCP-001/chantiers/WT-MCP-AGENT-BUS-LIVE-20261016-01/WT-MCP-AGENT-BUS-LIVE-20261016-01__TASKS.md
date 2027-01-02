# Tâches

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

| ID | Lot | Tâche | État | Preuve |
|---|---|---|---|---|
| BL-T01 | P0-1 | ACK documentaire initial | FAIT | #313/8296899071 |
| BL-T02 | SP-00 | Constituer le dossier chantier dans le LAB | FAIT | commit LAB |
| BL-T03 | P0-2 | PR brouillon LAB + abonnement session | FAIT | PR #731 ; aller-retour 8297907156 |
| BL-T04 | P0-3 | Relance planifiée de la session Claude | EN COURS | — |
| BL-T05 | 00-1 | Inventaire paginé issues/PR | À FAIRE | — |
| BL-T06 | 00-2 | Lire #235 B1–B9 | FAIT | #235/6219204801 |
| BL-T07 | 00-3 | Réconcilier PR #320 (ouverte) : statut, propriétaire, réemploi | FAIT (analyse) | `__EVIDENCE_INDEX` ; D-10 |
| BL-T11 | 00-3 | Lire PR #319 et #321 (collisions potentielles) | FAIT | `__EVIDENCE_INDEX` |
| BL-T08 | P0-4 | Matrice capacités de communication par client | EN COURS | `__ARCHITECTURE.md` |
| BL-T09 | PE-1 | Matrice 40 familles | EN COURS | `__CARTOGRAPHY.md` |
| BL-T10 | 01-1 | Enveloppe message v1 | EN COURS (ébauche) | `__ARCHITECTURE` |
| BL-T12 | 00-5 | FLOW_ID : rechercher l'autorité d'attribution native | EN COURS | `__SOURCE_OF_TRUTH` |
| BL-T13 | 00-3 | Diff de #320 et CI au SHA exact | FAIT | `__EVIDENCE_INDEX` |
| BL-T14 | 01-4 | Intégrer le reader #320 comme composant candidat du replay par curseur (contrat BUS-01) | À FAIRE | — |

## Plan de clôture
Les étapes C1–C12 de `__ROADMAP` remplacent la liste de suite ; BL-T01..T14 restent comme historique.

- C5 étendu : dossier BUS-02 couvre T-01..T-25 et recettes R-01..R-03.
- Écart à corriger après BUS-01 : `messageType` du schéma v1 (10 types → 20, R-18).
