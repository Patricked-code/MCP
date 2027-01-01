# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — continuité documentaire canonique

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Reprise autonome depuis [CP-078](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630)

1. Résoudre le dépôt Patricked-code/MCP, le projet WT-PROJECT-MCP-001 et le dossier au nom de l’ID. Lire [#529](https://github.com/Patricked-code/MCP/issues/529) depuis le dernier checkpoint validé. Confronter la suite à [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md), [#650](https://github.com/Patricked-code/MCP/pull/650), main, S1 et runtime avant toute reprise.
2. En admission native, appeler ping, mcp_reconcile_governed_context, mcp_get_current_state_inventory puis mcp_rejoin_continuity avec l’objet ci-dessous. Vérifier sourceCommitSha, projectUid, checkpointHistory, latestVerifiedCheckpoint, documentaryNextAction, workPackages, documentationIndex et blockers. Distinguer une source VERIFIED d’une affirmation DECLARED. Ne pas déduire une autorisation du statut.
3. En E2 sélectionné, comparer préflight, liste et récupération au journal réel. Les traces d’entrée E2 ne couvrent que certains événements. Si un statut diverge, qualifier le manque puis appliquer la voie admissible du runbook. N’utiliser aucune ancienne session comme justification.
4. Dans un checkout isolé de la [projection](https://github.com/Patricked-code/MCP/tree/mcp/state/current/knowledge), contrôler CURRENT_STATE.json avant ces requêtes de lecture. Le SHA source doit correspondre au commit que l’on audite.

```json
{"continuityId":"WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"}
```

```sh
node knowledge/discovery/query.mjs prepare "WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01"
node knowledge/discovery/query.mjs search "CCKM"
node knowledge/discovery/query.mjs impact src/tools/missionContinuity.ts
node knowledge/discovery/query.mjs mesh --summary
node --test knowledge/discovery/query.test.mjs
```

**Consigne de continuation** Reprendre #529 depuis le dernier checkpoint vérifié après CP-078. Examiner uniquement le delta après #631, #636 et #650. Contrôler les cinq réserves de [TODO](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__TODO.md), le front-end, les attestations et #633. Réconcilier toute nouvelle preuve avant d’agir. Conserver une seule action courante et consigner le prochain arrêt dans #529.

## Identifiants rattachés

<!-- MCP_CONTINUITY_ALIAS_V1 {"canonical":"WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01","aliases":["WT-PRINCIPLE-PCCPP-001","WT-OSINT-UNIMAP-20261228-01"],"qualifications":[{"id":"WT-PRINCIPLE-PCCPP-001","kind":"PRINCIPLE","authority":"https://github.com/Patricked-code/MCP/issues/529#issuecomment-8228531789"},{"id":"WT-OSINT-UNIMAP-20261228-01","kind":"COMPONENT","authority":"https://github.com/Patricked-code/MCP/issues/633"}]} -->

`WT-PRINCIPLE-PCCPP-001` (principe) et `WT-OSINT-UNIMAP-20261228-01` (composante) mènent à ce dossier par Rejoin. Le champ `requestedAlias` rend leur type et leur autorité. Ils ne sont ni des chantiers, ni des tâches, et ne portent aucun droit. [Définition](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__INTENTIONS.md#principe-pccpp) · [maturité et décision](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DECISIONS.md).

## Historique conservé avant la réconciliation du 30 décembre

- Project UID: `WT-PROJECT-MCP-001`.
- Continuity ID: `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`.
- Intake and owner mandate: [issue #529](https://github.com/Patricked-code/MCP/issues/529).
- Current contribution: [PR #532](https://github.com/Patricked-code/MCP/pull/532).
- Knowledge branch: `mcp/state/current`.
- Candidate branch: `mcp/osint-certification-529`.
- External governed recovery (E2 / GitHub-first), no parallel program or runtime authority.

## Relevé daté de CP-084 (31/12/2026)

> Valeurs historiques. L’état courant et la prochaine action sont dans [SUIVI](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md).

- **main HEAD:** `40fa388f208ad32d048fbe2cc8882ef3323ac386`
- **mcp/state/current HEAD:** `943258b66ecb356546f8d558075baea8d0197842`
- **MCP Live State:** V2142 CURRENT, 246 tools, 2 resources, FULLY_ALIGNED healthy
- **TC-35 TERMINAL CERTIFICATION:** PASS — owner validated (7943182459)
- **34/35 framework TCs PASS**, TC-20 PARTIAL (0 required approvals — config choice)
- **60/61 LOT criteria PASS**, 1 PARTIAL
- **20/20 LOTs** with certification criteria, all evaluated
- **Knowledge publication:** automated via GitHub Actions on every push to main
- **Discovery tests:** 40/40 PASS (suite unifiée query.test.mjs + reader)
- **Publisher tests:** 57+ PASS
- **Exploitation recipe tests:** 75+ PASS
- **MCP live resolution:** PARTIAL 14/14 VERIFIED, 68 checkpoints, 18 work packages
- **Cockpit route:** /cockpit/osint delivered and deployed
- **Scheduled workflow:** observe-osint-sources operational
- **Status:** Construction achevée, maintenance différentielle active, certification intégrale en cours

### Filiation historique

- **Projet parent:** WT-PROJECT-MCP-001
- **Mission registre:** WT-MCP-REGISTRY-RESOLUTION-20261121-01
- **Chantier parent:** WT-MCP-GLOBAL-RECONCILIATION-20261121-01 (issue #441, 2026-11-21)
- **Transfert d'autorité:** CP-003-B sur #529, chantier autonome depuis 2026-12-17
- **Origine documentaire:** CP-002/CP-003/CP-003-A sur #441

### PRs fusionnées

#532 (initial), #536-#558 (publisher patches), #559 (Rejoin), #560-#569 (IAM), #571-#573 (audit corrections), #627, #629, #631, #636, #650, #651, #654, #655, #659, #660, #662, #665 (maintenance différentielle, cockpit, monitoring, lecteur publié)

### Réserves ouvertes

- 01: registre correspondances/UTL
- 03: S1-S2 persistence
- 09: CCKM/MCPWork
- 15: project/CUG/task bindings (PROJECT_BINDING_NOT_ATTESTED, CUG_INSTALLATION_NOT_ATTESTED, TASK_SCOPE_BINDINGS_NOT_ATTESTED)
- 19: continuous monitoring

### 29 sujets du corpus original

Référencés dans CP-084 (8240899316). Le scope des 29 sujets est plus large que les 20 lots. L'évaluation est déclarative, faite à partir des titres (commentaire 8240167636) : COVERED indique qu'un mécanisme existe, pas que le texte du corpus a été relu ni que les exigences du sujet sont vérifiées.

### Anciennes consignes archivées

> Ancienne consigne archivée NEXT_ACTION: MCP live validation post-deploy on `6965d678` (requires OAuth reconnection). Maintenance différentielle active — publisher auto-enriches on each main push.

This document makes the existing mission discoverable by the native continuity resolver. It is not a Project Binding, CUG installation, runtime task, claim, lock, permission or deployment receipt.

NEXT_ACTION: Relever les réponses de #372, #514, #617 et de la mission registre sur #430, ainsi que les passages planifiés suivants de observe-osint-sources. Intégrer les textes complets des sections 21 à 36 après contrôle de confidentialité (titres connus via commentaire 8240167636). Conserver les réserves 01, 03, 09, 15 et 19 et la recette du cockpit en production par le propriétaire.
