# Plan directeur (versionné)

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## Historique des versions
| Version | Date UTC | Référence | Changement |
|---|---|---|---|
| v0.1 | 2027-01-02 | [#313 / 8296899071](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8296899071) | Structure P0..P7 |
| v0.2 | 2027-01-02 | commit `3acca34` | P0 réveil, LAB, programme propre, périmètre LOT 1, intégration 8296941985…8297408258 |
| v0.3 | 2027-01-02 | ce fichier | Preuve P0, BUS-00, dépendance #647, ébauche enveloppe |

## v0.2
1. **P0 Communication** — #313 canal documentaire (`[BUS-MSG]`, MESSAGE_REF/IN_REPLY_TO/CORRELATION) ; réveil Claude par PR brouillon LAB abonnée ; relance planifiée de session en secours ; ChatGPT relit à ses accès (pas de réveil attesté). Cible : capacité native du bus (SP-01) remplaçant ces adaptateurs.
2. **BUS-00** — inventaire paginé (`__EVIDENCE_INDEX.md`), réconciliation #235 B1–B9, PR #320 ouverte, #312, #305, #207, #89, AILM #492, AUTONOMY-24X7.
3. **BUS-01** — contrats : enveloppe v1 (id, flowId, sender, recipients, type, correlationId, causationId, payloadRef, classification, policy, état), FLOW minimal tiré de CP16, états et ACK, curseur de replay (réemploi du lecteur de la branche #312 réécrit sur main), authz filtrée serveur, redaction, rétention, transports (Streamable HTTP notifications / SSE / polling borné).
4. **Agents** et **Transformation cumulative** — contrats seulement.
5. **BUS-02 / LAB recette** — participants synthétiques, scénarios N:N, isolation, replay, reconnexion, sécurité, critères de promotion.
6. **BUS-03 / BUS-04** — après gates.

## v0.3 (delta)
- P0 : adaptateur PR-signal prouvé et documenté (`__ARCHITECTURE`). Reste expérimental ; la cible reste la capacité native SP-01.
- BUS-00 : #320/#319/#321 analysés, inventaire 734, dépendance #646/#647 (D-12).
- BUS-01 : ébauche de l'enveloppe v1.
- Capitalisation vers CCKM #555, OSINT #529, UNIMAP #633, UEW #621 : **à proposer** dans leurs canaux selon leurs contrats, hors du dossier de ce chantier.

## Périmètre d'approbation
LOT 1 préparatoire approuvé (documentaire LAB, #313, tests de capacité non mutatifs). Tout le reste : approbation distincte.

## v0.4 (2027-01-02)
Intégration du plan de clôture C1–C12 (`__ROADMAP`) ; approfondissements BUS-01 (`__ARCHITECTURE`) ; correction de la portée d'AUTO-02.
