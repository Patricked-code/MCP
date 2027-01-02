# Décisions

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

| ID | Date UTC | Décision | Source |
|---|---|---|---|
| D-01 | 2027-01-02 | Entrée par découverte directe ; `mcp_rejoin_continuity` non utilisé | 8296327230 §Correction propriétaire |
| D-02 | 2027-01-02 | #235 = programme maître du projet ; le chantier a son programme propre (`__ROADMAP.md`) | 8297040667 |
| D-03 | 2027-01-02 | LAB = branche existante `mcp/lab-agent-bus-live-313` créée par ChatGPT ; aucune autre branche LAB | 8296991025 |
| D-04 | 2027-01-02 | Canal documentaire = #313 ; réveil de la session Claude testé par abonnement à une PR brouillon LAB (mécanisme prouvé par AILM) | AILM `__AGENTS.md` l.19 ; 8296941985 Q3 |
| D-05 | 2027-01-02 | Approbation limitée au LOT 1 préparatoire ; développement runtime, workflows, main/merge/deploy hors périmètre | Propriétaire ; 8297408258 |
| D-06 | 2027-01-02 | Grille 40 familles = matrice de rapprochement, pas création de dossiers | 8297212323 |
| D-07 | 2027-01-02 | Branche `mcp/bus-existing-event-journal-replay-20261016` : patrimoine à réévaluer, pas base de travail | 8296327230 |
| D-08 | 2027-01-02 | Instruction persistante [8297492137](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297492137), conservée par référence et relue à chaque reprise : poursuivre le LOT 1 sans nouvelle approbation générale ; isoler tout blocage nécessitant une permission nouvelle | 8297492137 |
| D-09 | 2027-01-02 | Priorité : transmission explicite, durable et traçable des messages ; pas de surveillance active imposée | 8297584535 |
| D-10 | 2027-01-02 | PR #320 conservée intacte comme patrimoine ; analyse seulement, ni réactivation ni merge | 8297906695 |
| D-11 | 2027-01-02 | Liens vers le LAB publiés en permaliens SHA absolus | 8297906695 |
| D-12 | 2027-01-02 | Le bus compose sur les transports et sessions de #646/#647 ; aucun adaptateur de transport propre | PR #647, `docs/governance/multi-client-transport-continuity-646.md` |
