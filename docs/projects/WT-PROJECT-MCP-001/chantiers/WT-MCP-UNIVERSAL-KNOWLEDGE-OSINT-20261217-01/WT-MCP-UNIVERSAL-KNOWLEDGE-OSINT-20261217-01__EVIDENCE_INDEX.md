# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — EVIDENCE_INDEX

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## Journal de preuves au 30 décembre 2026

[Origine #441](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7789682694) · [transition](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793741496) · [autonomie CP-003-B](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793863809) · [dossier #529](https://github.com/Patricked-code/MCP/issues/529) · [CP-078](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630). Ce répertoire complète le journal, qui conserve les textes, auteurs, modifications et dates. Chaque lien de lot mène aux sources de l’opération et aux verdicts bornés. Une source accessible peut contenir une affirmation à vérifier.

### Contrôles de cette intervention

- [main](https://github.com/Patricked-code/MCP/commit/025dd1f9c0576dca11796c31996a9b7e33518ff8) = S1 = runtime, préflight E2 du 30/12 à 16:31:36 UTC. Version 2086, révision du magasin de tâches 266. [CI](https://github.com/Patricked-code/MCP/actions/runs/52424442486), [publication](https://github.com/Patricked-code/MCP/actions/runs/52424442511), [projection](https://github.com/Patricked-code/MCP/blob/ec9f83c3e35b2692c2fb00a8c250f57f6f118e21/knowledge/CURRENT_STATE.json), [déploiement](https://github.com/Patricked-code/MCP/actions/runs/52424442463/job/162168292789).
- [Rapport documentaire](https://github.com/Patricked-code/MCP/actions/runs/52424442463/job/162169837759), artefact 18103954251, fichier mcp-documentary-closure.json relu. DOCUMENTARY_CLOSURE_BLOCKED, SEMANTIC_AND_RUNTIME_REGISTRY_COVERAGE_UNVERIFIED et HIERARCHICAL_DOCUMENTARY_OBLIGATIONS_UNRESOLVED. Les résultats techniques restent distincts. Les artefacts Actions peuvent expirer.
- [Test initial](https://github.com/Patricked-code/MCP/actions/runs/52792809343/job/163410174083) au [commit de tests](https://github.com/Patricked-code/MCP/commit/4f4a98615eed3f7a978d7d07fa0b578a11f30c4b). Deux échecs reproduits, module cockpitOsint absent et récupération OSINT sans WORK. Voir [changements et contrôles](https://github.com/Patricked-code/MCP/pull/650) pour la correction et #529 pour le dernier constat.
- [Audit antérieur intégral](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8159774412) et [instruction détaillée](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750). Historique des 72 opérations [exécution](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796168993) et [compléments](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796223862). Ne pas les rejouer par défaut.

### Contrôles après [CP-080](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8235541394)

- **Recette du cockpit.** Serveur complet de b840d29d lancé en local avec un jeton jetable, données GitHub réelles. Anonyme, mauvais jeton et cookie falsifié refusés (302, 401, 302). Connexion puis page servie (200, private no-store). POST refusé (404). 18 travaux, 5 partiels, 13 réalisés, CCKM 1, identifiant exact 1, recherche vide et tentative d’injection sans résultat, réinitialisation 18, 7 exigences PCCPP ouvertes au clavier. Aucun débordement ni erreur de console à 1280 et 375 pixels. Les 7 liens vers les documents existent à cette révision. Premier essai en erreur 503 sans accès GitHub, l’indisponibilité est donc bien affichée. Ce n’est pas la recette en production.
- **Clôture documentaire bloquée.** Script de clôture rejoué en local sur b840d29d. Deux motifs identiques au rapport 52424442463. Le motif bloquant est HIERARCHICAL_DOCUMENTARY_OBLIGATIONS_UNRESOLVED, avec 20 obligations : 15 pour WT-IAM-20261205-01, 3 pour PLESK-FREEBOX-BACKUP-20261120-01, 2 pour WT-MCP-REJOIN-CONTINUITY-20261219-01. Aucune ne concerne ce chantier. Elles relèvent de leurs propres autorités. Même levées, le script ne rend que BLOCKED ou PENDING, alors que le workflow exige ATTESTED. Le job restera donc en échec tant que cette attestation n’a pas de producteur. Les trois autres motifs du rejeu viennent de l’absence de preuve live en local.
- **UTL.** Rapprochement par valeurs dans [SOURCE_OF_TRUTH](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SOURCE_OF_TRUTH.md).
- **Superpowers.** Disponible dans la session de travail du 30 décembre comme extension synchronisée. Compétence systematic-debugging utilisée pour l’incident Node 20. Aucune installation dans le MCP. Sa centralisation éventuelle relève d’une étude avec #621 et WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01.

### Contrôles du 31 décembre 2026

| Lot | Contrôle | Résultat | Limite |
| --- | --- | --- | --- |
| 03 | Restauration isolée de mcp/state/current, révision 162b85e1c0379fc070e79fc27ab5d0d33c768b87 | Deux copies identiques, 21 fichiers, altérations refusées, 40 tests | Ne couvre pas les données de S1 et S2 suivies par #617 |
| 08 | Méthodes et noms français des dimensions | 40 familles et 23 états reliés à une méthode, 24 noms français résolus. STATE-14 reste sans méthode : le test du lecteur publié interdit d’en inventer une | Liens candidats, sans preuve sémantique |
| 07 | 19 méthodes confrontées au dépôt et à GitHub | Aucun fichier cité absent de main. Toutes les PR des méthodes déclarées livrées sont fusionnées. OAUTH-CONTINUITY actualisée, #207 étant fusionnée depuis le 23 décembre. CAPABILITY-QUEUE et GD-U s’appuient sur des PR ouvertes, AGENT-BUS sur deux PR ouvertes et une fusionnée | Existence et livraison contrôlées, efficacité des méthodes non rejouée |
| 07, 08, 16 | Recherche des 29 sujets dans 335 textes de #441, #529, #552, #613, #627, #631 et #633 | Total cité pour la première fois dans l’audit 8159774412, sans énumération ni liste numérotée ou à puces de 29 éléments | Nombre non sourcé, aucune liste inventée |
| 09 | Empreintes de contrat de #514 et du catalogue publié | 170 identiques, 2 modifiées, 8 sans référence, 66 postérieures | Sans raccordement privé à #555 |
| 10, 11 | Catalogue servi et publié au commit 8d95004e | 246 contrats identiques | Relevé ponctuel |
| 15 | GitRegistry, empreinte 811c0d65835f31976616ea8d5742223da2706859489cfdf0e1478c5e40efc8fa | Aucune fiche pour WT-PROJECT-MCP-001 | Réserve maintenue |
| 15 | [Rejoin en production](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8238968099) | 14 documents, 18 travaux, TASK-20261227-001 listée. projectBindingEvidence rend PROJECT_RECORD_MISSING sur le commit bf384be7. Appels directs, [CP-082](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8239717817) | Références déclarées, aucune réserve levée |
| 19 | [Passage planifié](https://github.com/Patricked-code/MCP/actions/runs/52867120528) | Réussi. Publications de 8d95004e et bf384be7 comparées : 32 travaux, aucune perte, aucun doublon | Un seul passage planifié |

### Sept blobs confrontés aux têtes du 30 décembre

| Clé | Source observée | Révision | Blob et comparaison au modèle |
|---|---|---|---|
| reg2 | [REGISTRY_OF_REGISTRIES.md](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) | 23337610a33300e395bd869388c3bbb0f1a1e37c | ac34bca8cd2f56280f688d4c2cca13707dffe1df identique |
| gwc | [global-work-continuity-discovery-v2.json](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) | 95c5c0562bfeb23a60d78971392322113c4fc5b8 | e32da1f99871340e53df39a4ec97d4141fe0ac4b identique |
| def | [definition.json](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/src/capabilityProduction/definition.json) | 1368c1399476324595a030bc794f88009eca24de | e8aecea198197cbc651cd7fcda15c1569c9d188f identique |
| sql | [utl_reconciliation_schema.sql](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) | 6516b4ab6d320739016f0229e75afbf51de324c5 | 09410f4a8fafcc7ff414b90477e3ed1dd38e4659 identique |
| tree | [canonical-tree.json](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) | 7e5b6a2c623684cdecdd7a917d6c4b7871f97674 | be82cdb079b234b902f4f1f4a6b2d4be238006a6 identique |
| wit | [utl_v03_historical_witnesses.json](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) | 6516b4ab6d320739016f0229e75afbf51de324c5 | 60f7d1e401a4922cc7ae47137d23bea7d080880f identique |
| prog | [program-backlog-convergence.json](https://github.com/Patricked-code/MCP/blob/025dd1f9c0576dca11796c31996a9b7e33518ff8/docs/governance/program-backlog-convergence.json) | 025dd1f9c0576dca11796c31996a9b7e33518ff8 | f01e9b1a59963d3a818475bbd24415a179fb8266 identique |

### Lot 00

Identifier les registres · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 01

Comparer les schémas · REALIZED_PARTIAL_COVERAGE · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 02

Vérifier la hiérarchie · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 03

Rapprocher la persistance avec #617 · REALIZED_PARTIAL_COVERAGE · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 04

Réconcilier les sources historiques · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) · [Source 4](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) · [Source 5](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) · [Source 6](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) · [Source 7](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/src/capabilityProduction/definition.json) · [Source 8](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 9](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 05

Conserver les apports du 27 décembre · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/aec69a5f4f8b972392566f2e12fb4bdd034115b2/docs/governance/program-backlog-convergence.json) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109080114) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109093286) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109286512) · [Source 6](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109396077) · [Source 7](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109448433) · [Source 8](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109506906) · [Source 9](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 10](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 06

Contrôler la filiation des versions · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) · [Source 4](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 6](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 07

Résoudre les identifiants documentaires · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 08

Qualifier les circuits UTL · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 09

Rapprocher Programme, MCPWork et CCKM · REALIZED_PARTIAL_COVERAGE · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/aec69a5f4f8b972392566f2e12fb4bdd034115b2/docs/governance/program-backlog-convergence.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/src/capabilityProduction/definition.json) · [Source 4](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 6](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 12

Rejouer les contrôles · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 13

Vérifier la livraison · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/aec69a5f4f8b972392566f2e12fb4bdd034115b2/docs/governance/program-backlog-convergence.json) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 14

Qualifier les témoins UTL · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 15

Qualifier les lacunes · REALIZED_PARTIAL_COVERAGE · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 16

Tracer la filiation récursive · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 17

Vérifier la réingestion · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 3](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 18

Rejouer la recette après publication · REALIZED · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/aec69a5f4f8b972392566f2e12fb4bdd034115b2/docs/governance/program-backlog-convergence.json) · [Source 3](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 4](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Lot 19

Surveiller les écarts · REALIZED_PARTIAL_COVERAGE · [Source 1](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) · [Source 2](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) · [Source 3](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) · [Source 4](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) · [Source 5](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) · [Source 6](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683)

### Chronologie de #529

172 commentaires jusqu’à CP-077 inclus. Le premier libellé est abrégé pour la navigation. Consulter le lien pour la version complète. Suite à partir de [CP-078](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630) puis [journal courant](https://github.com/Patricked-code/MCP/issues/529).

| Date UTC | Compte GitHub | Commentaire | Repère |
|---|---|---|---|
| 2026-12-17T03:21:16Z | Patricked-code | [7793863809](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793863809) | OSINT — CP-003-B — transfert d’autorité et autonomie technique |
| 2026-12-17T03:26:14Z | Patricked-code | [7793956737](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793956737) | OSINT — CP-003-C — consolidation de l’identité et du suivi |
| 2026-12-17T03:35:22Z | Patricked-code | [7794123099](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794123099) | OSINT — CP-003-D — modèle relationnel et Mermaid profond |
| 2026-12-17T03:36:44Z | Patricked-code | [7794148566](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794148566) | OSINT — CP-004-A — observation et qualification différentielle (PARTIEL, non certifié) |
| 2026-12-17T03:37:24Z | Patricked-code | [7794160562](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794160562) | OSINT — CP-004-A-E1 — complément de preuve CI et maintenance (lecture seule) |
| 2026-12-17T03:54:08Z | Patricked-code | [7794475462](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794475462) | OSINT — CP-004-B — maillage OSINT technique multi-échelle et enrichissement différentiel (PARTIEL, non certifié) |
| 2026-12-17T04:10:16Z | Patricked-code | [7794770884](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794770884) | OSINT — CP-004-C — raccordement du pilotage périodique existant et qualification AILM (PARTIEL, non certifié) |
| 2026-12-17T04:14:55Z | Patricked-code | [7794856346](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794856346) | OSINT — CP-004-C-E1 — exécution immédiate du mandat et preuve matérielle de la projection (PARTIEL) |
| 2026-12-17T04:33:39Z | Patricked-code | [7795219814](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795219814) | OSINT — décision propriétaire : autorité unique et continuité sans déviation |
| 2026-12-17T04:35:48Z | Patricked-code | [7795258280](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795258280) | OSINT — consolidation des traces historiques et règle de traçabilité intégrale |
| 2026-12-17T04:41:01Z | Patricked-code | [7795354157](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795354157) | OSINT — complément de preuve de reprise CP-004-C-E1 (lecture et tentative de recette) |
| 2026-12-17T04:42:25Z | Patricked-code | [7795378540](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795378540) | OSINT — CP-004-D — diagnostic natif de continuité et qualification de deux preuves historiques (PARTIEL) |
| 2026-12-17T04:51:22Z | Patricked-code | [7795537313](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795537313) | OSINT — CP-004-D — complément technique : raccordement dynamique de 529 au résolveur natif et au publisher |
| 2026-12-17T04:58:18Z | Patricked-code | [7795658663](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795658663) | OSINT — audit de couverture de la traçabilité conversationnelle (LOT-16 / LOT-18) |
| 2026-12-17T05:00:38Z | Patricked-code | [7795700918](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795700918) | OSINT — complément ciblé de traçabilité de construction (LOT-16 / LOT-18) |
| 2026-12-17T05:03:57Z | Patricked-code | [7795760371](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795760371) | OSINT — delta historique 441 et destination matérielle mcp/state/current (LOT-16/18) |
| 2026-12-17T05:11:37Z | Patricked-code | [7795900464](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795900464) | OSINT — LOT-16/18 : delta de traçabilité historique préparé et contrôlé (NON PUBLIÉ) |
| 2026-12-17T05:18:16Z | Patricked-code | [7796023604](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796023604) | OSINT — candidat exécuté en mémoire, delta exact 72 opérations (LOT-16/18) |
| 2026-12-17T05:25:56Z | Patricked-code | [7796165372](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796165372) | OSINT — admission externe E2 et reprise du candidat existant |
| 2026-12-17T05:26:08Z | Patricked-code | [7796168993](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796168993) | OSINT — contrôle indépendant du candidat existant (LOT-16/18) |
| 2026-12-17T05:28:17Z | Patricked-code | [7796208412](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796208412) | OSINT — résidus fondateurs 441 et programme chronologique, additif au candidat existant |
| 2026-12-17T05:29:08Z | Patricked-code | [7796223862](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796223862) | OSINT — CP-004-E — matérialisation historique E2 (construction intégrée, certification PARTIELLE) |
| 2026-12-17T05:33:50Z | Patricked-code | [7796309965](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796309965) | OSINT — CP-004-E / reçu de validation et réconciliation différentielle (NON CERTIFIÉ) |
| 2026-12-17T05:35:54Z | Patricked-code | [7796348251](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796348251) | OSINT — CP-004-E / preuve différentielle du correctif CI documentaire (candidat, non publié) |
| 2026-12-17T05:45:13Z | Patricked-code | [7796522235](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796522235) | OSINT — CP-004-E / rapprochement du candidat historique de traçabilité transmis par le propriétaire |
| 2026-12-17T05:49:48Z | Patricked-code | [7796607250](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796607250) | OSINT — CP-004-E / contrôle de disponibilité de la recette autonome |
| 2026-12-17T05:53:47Z | Patricked-code | [7796680048](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796680048) | OSINT — CP-004-E / preuve matérielle de recette partielle du chargeur canonique |
| 2026-12-17T06:04:34Z | Patricked-code | [7796883265](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796883265) | OSINT — CP-004-E / preuve de recette différentielle complémentaire LOT-17/18 |
| 2026-12-17T06:09:18Z | Patricked-code | [7796975938](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796975938) | OSINT — CP-004-E / vue unique de terminaison des 20 plans existants |
| 2026-12-17T06:19:54Z | Patricked-code | [7797182737](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797182737) | OSINT — CP-004-E / intégration complémentaire historique et plans (construction matérialisée, certification part |
| 2026-12-17T06:29:52Z | Patricked-code | [7797384714](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797384714) | OSINT — CP-004-E / LOT-15, WORK-13 : recette de restitution des inconnues (candidat borné) |
| 2026-12-17T06:32:43Z | Patricked-code | [7797440535](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797440535) | OSINT — CP-004-E / LOT-15, WORK-13 : qualification des intentions et inconnues intégrée (NON CERTIFIÉ) |
| 2026-12-17T06:53:57Z | Patricked-code | [7797874257](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797874257) | CP-004-E — LOT-12/13/18 : diagnostic exact du blocage CI et réattestation runtime (non certifié) |
| 2026-12-17T06:59:51Z | Patricked-code | [7797989925](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797989925) | CP-004-E / LOT-12/13/18 — candidat de correction CI et recette native soumis, non fusionné |
| 2026-12-17T07:01:03Z | Patricked-code | [7798014357](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798014357) | CP-004-E / LOT-12/13/18 — preuves intermédiaires CI PR 530 |
| 2026-12-17T07:03:58Z | Patricked-code | [7798074805](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798074805) | CP-004-E / LOT-12/13/18 — recette Node native exacte et CI complète SUCCESS, PR prête pour revue |
| 2026-12-17T07:06:50Z | Patricked-code | [7798136705](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798136705) | CP-004-E / LOT-17/19/18 — cycle natif avec delta réel et qualification du complément de travail (candidat non in |
| 2026-12-17T07:11:53Z | Patricked-code | [7798245949](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798245949) | CP-004-E / LOT-12/13/14/17/18 — intégration 530 et finition Discovery 531 |
| 2026-12-17T07:15:49Z | Patricked-code | [7798329444](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798329444) | CP-004-E / LOT-17/19 — raccordement publisher : candidat d'actualisation du complément WORK CONTEXT |
| 2026-12-17T07:27:57Z | Patricked-code | [7798583238](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798583238) | CP-004-E / LOT-03/10/14/15/18 — recette réelle du rapprochement runtime et matrice des 24 dimensions (partielle) |
| 2026-12-17T07:40:58Z | Patricked-code | [7798926322](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7798926322) | CP-004-E / LOT-14/15/17/18/19 — qualification de FAMILY-05 et conditions de clôture |
| 2026-12-17T07:45:10Z | Patricked-code | [7799013105](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7799013105) | CP-004-E / LOT-14/15/17/18 — 531 intégrée et restitution directe 532 soumise |
| 2026-12-17T07:47:08Z | Patricked-code | [7799054122](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7799054122) | CP-004-E / LOT-14/15/18 — cohérence des vues existantes 532 |
| 2026-12-19T01:48:50Z | Patricked-code | [7858720915](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7858720915) | OSINT — CP-005 / structure documentaire et recette de fusion simulée |
| 2026-12-19T02:14:02Z | Patricked-code | [7859070681](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859070681) | Relais ChatGPT → Claude Code — continuation CP-005 (19/12/2026) |
| 2026-12-19T02:17:35Z | Patricked-code | [7859120333](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859120333) | Relais temporaire autorisé — 2026-12-19 02:16 UTC |
| 2026-12-19T02:19:59Z | Patricked-code | [7859152429](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859152429) | Relais direct ChatGPT — 19/12/2026 — suite CP-005 / 7859120333 |
| 2026-12-19T02:24:07Z | Patricked-code | [7859208648](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859208648) | Relais direct suite 7859152429 : revue 536 APPROVED Wealthtechinnovations 02:21:37 UTC sur ancien HEAD d172f16c. Co |
| 2026-12-19T02:26:11Z | Patricked-code | [7859236211](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859236211) | Relais direct suite 7859208648 : 532 APPROVED Wealthtechinnovations 02:25:25 UTC, CI 50003783555 success, HEAD exac |
| 2026-12-19T02:30:00Z | Patricked-code | [7859286576](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859286576) | Suite 7859236211 : autorisation explicite utilisateur de fusion sans nouvelle revue indépendante lorsque non imposée |
| 2026-12-19T02:31:19Z | Patricked-code | [7859304515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859304515) | Suite 7859286576 : réconciliation native V1784 à 02:30:50 UTC, GitHub main 5b5c726fdad0efaf60c17aab803a4397344bec6a, |
| 2026-12-19T02:35:16Z | Patricked-code | [7859359088](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859359088) | Checkpoint — OSINT |
| 2026-12-19T02:38:45Z | Patricked-code | [7859404915](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859404915) | Checkpoint — OSINT |
| 2026-12-19T02:47:16Z | Patricked-code | [7859515945](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859515945) | Checkpoint — OSINT — recette native post- 537 |
| 2026-12-19T02:52:00Z | Patricked-code | [7859585691](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859585691) | Checkpoint — OSINT — E2 reprise partielle |
| 2026-12-19T03:06:04Z | Patricked-code | [7859773372](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859773372) | Checkpoint — OSINT — Travail 1 / publisher ownership restored |
| 2026-12-19T03:08:43Z | Patricked-code | [7859808438](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859808438) | Travail 2 — raccordement publisher : contrat d'intégration concret, reprise bloquée transport |
| 2026-12-19T03:09:37Z | Patricked-code | [7859820537](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859820537) | Travail 2 — preuve d'exécution du candidat existant |
| 2026-12-19T03:11:37Z | Patricked-code | [7859846780](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859846780) | Travail 2 — candidat de raccordement exécuté sous Node |
| 2026-12-19T03:58:54Z | Patricked-code | [7860456454](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7860456454) | OSINT — CP-006 — post-merge progression and WORK CONTEXT alignment |
| 2026-12-19T04:05:59Z | Patricked-code | [7860547581](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7860547581) | CP-007 — Autonomy Demonstration Results (19 décembre 2026) |
| 2026-12-19T04:23:14Z | Patricked-code | [7860767726](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7860767726) | CP-008 — Terminal Certification Assessment |
| 2026-12-19T04:29:10Z | Patricked-code | [7860842719](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7860842719) | CP-009 — Pre-delivery status and external blockers |
| 2026-12-19T17:28:13Z | Patricked-code | [7871486308](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7871486308) | CP-010 — MCP reconnected, runtime certification complete |
| 2026-12-19T17:29:31Z | Patricked-code | [7871505493](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7871505493) | CP-011 — PR 540 merged, TC-20 progressed |
| 2026-12-19T17:59:52Z | Patricked-code | [7871959172](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7871959172) | CP-012 — WORK CONTEXT structural fix and test coverage |
| 2026-12-19T18:06:16Z | Patricked-code | [7872079088](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872079088) | CP-013 — Publisher structural fix + PR 542 merged |
| 2026-12-19T18:17:28Z | Patricked-code | [7872300913](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872300913) | CP-014 — Publication validation and certification progress |
| 2026-12-19T18:19:58Z | Patricked-code | [7872337584](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872337584) | CP-015 — Certification Matrix Reexamination (13 criteria) |
| 2026-12-19T18:21:26Z | Patricked-code | [7872359215](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872359215) | CP-016 — Post-publication verification |
| 2026-12-19T20:01:50Z | Patricked-code | [7873799461](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7873799461) | Coordination ChatGPT → Claude Code — mandat propriétaire du 19 décembre 2026 |
| 2026-12-19T20:05:58Z | Patricked-code | [7873860306](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7873860306) | Consigne de reprise 22 h 31 Europe/Paris — complément de coordination |
| 2026-12-19T21:37:45Z | Patricked-code | [7875147508](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875147508) | Décision propriétaire — séparation du traitement MCP Rejoin Continuity |
| 2026-12-19T21:40:24Z | Patricked-code | [7875185048](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875185048) | CP-017 — Post-correction head field + no-delta cycle + relations verification |
| 2026-12-19T21:43:04Z | Patricked-code | [7875221901](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875221901) | Retour de supervision ChatGPT sur CP-017 — préservation du mandat initial |
| 2026-12-19T21:43:24Z | Patricked-code | [7875226811](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875226811) | CP-018 — Full certification reconciliation, 20-LOT audit, cold restart verification |
| 2026-12-19T21:45:47Z | Patricked-code | [7875260041](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875260041) | Capitalisation ciblée — références historiques utiles à la recette OSINT |
| 2026-12-19T21:48:30Z | Patricked-code | [7875297446](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875297446) | Transmission de la genèse et des acquis pré-Claude — complément historique ciblé |
| 2026-12-19T21:51:14Z | Patricked-code | [7875334647](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875334647) | Décision propriétaire — amélioration additive et intervention chirurgicale |
| 2026-12-19T21:53:40Z | Patricked-code | [7875367625](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875367625) | Retour ciblé PR 550 — preuve de réception et qualification dynamique |
| 2026-12-19T22:03:32Z | Patricked-code | [7875503889](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875503889) | Décision propriétaire — raccordement durable Claude Code ↔ GitHub ↔ MCP, pilote Knowledge |
| 2026-12-19T22:09:56Z | Patricked-code | [7875594622](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875594622) | CP-019 — LOTs 14-16 enrichment + Mermaid regeneration + merge conflict resolution |
| 2026-12-19T22:15:32Z | Patricked-code | [7875672767](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875672767) | Observation de raccordement après CP-019 — supervision en lecture seule |
| 2026-12-19T22:19:29Z | Patricked-code | [7875728191](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875728191) | Preuve de réception effective — retour de revue 552 consommé |
| 2026-12-19T22:22:53Z | Patricked-code | [7875776036](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875776036) | CP-020 — Security refactor: renderOsintMermaid deterministic main-only |
| 2026-12-19T22:23:57Z | Patricked-code | [7875790854](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875790854) | Décision de périmètre et identifiant du flux de communication — pilote Knowledge |
| 2026-12-19T22:30:33Z | Patricked-code | [7875881195](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875881195) | Rectification propriétaire — identité exacte du flux de communication |
| 2026-12-19T22:37:56Z | Patricked-code | [7875982946](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875982946) | Décision propriétaire — FLOW ID compatible avec la reprise native MCP |
| 2026-12-19T22:51:20Z | Patricked-code | [7876164647](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7876164647) | Preuve complémentaire de transport natif — événement GitHub reçu par Claude Code |
| 2026-12-20T02:49:33Z | Patricked-code | [7879267773](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7879267773) | CP-021 — Recette comparative Mermaid + LOTs 0-3 + poursuite autonome |
| 2026-12-20T03:20:30Z | Patricked-code | [7879644071](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7879644071) | CP-022 — Correction prerequis planifie et recette exacte |
| 2026-12-20T03:24:28Z | Patricked-code | [7879692727](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7879692727) | OSINT — CP-022 |
| 2026-12-20T03:36:17Z | Patricked-code | [7879835589](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7879835589) | Recette ponctuelle du raccordement de supervision — message témoin (ni checkpoint ni tâche) |
| 2026-12-20T03:54:25Z | Patricked-code | [7880060938](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7880060938) | Reçu de recette — message témoin lu par self-bind |
| 2026-12-20T03:55:22Z | Patricked-code | [7880072980](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7880072980) | CP-023 — Diagnostic de continuité et état de convergence |
| 2026-12-20T04:09:48Z | Patricked-code | [7880251183](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7880251183) | Directive de finition — suite CP-023 / supervision ChatGPT |
| 2026-12-20T05:31:58Z | Patricked-code | [7881222443](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7881222443) | CP-024 — Corrections pré-fusion items 1-3, réconciliation TC |
| 2026-12-20T07:04:01Z | Patricked-code | [7882321884](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7882321884) | ACK — Directive de supervision post-CP-024 |
| 2026-12-20T07:42:48Z | Patricked-code | [7882794835](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7882794835) | CP-025 — Exhaustive LOTs/Criteria/Proofs Matrix & LOT Promotions |
| 2026-12-21T19:50:31Z | Patricked-code | [7924501453](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7924501453) | CP-026 — Corrected TC Matrix & TC-01-01 Integration |
| 2026-12-21T19:53:46Z | Patricked-code | [7924595177](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7924595177) | CP-027 — Terminal Recette Preparation & 5-Point Directive Completion |
| 2026-12-21T20:29:52Z | Patricked-code | [7925619113](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7925619113) | CP-028 — TC-12 Correction, Certification Matrix Reconciliation & Recipe Verification |
| 2026-12-21T20:55:12Z | Patricked-code | [7926271348](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7926271348) | CP-029 — Certification Matrix Tests + Publisher Coverage + Full Diagnostic |
| 2026-12-21T21:15:52Z | Patricked-code | [7926831289](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7926831289) | CP-030 — Material Tests Extension + Resume Refresh + Non-Regression |
| 2026-12-21T21:43:53Z | Patricked-code | [7927590068](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7927590068) | - |
| 2026-12-22T00:52:22Z | Patricked-code | [7932228146](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7932228146) | CP-032 — Reconciled Audit Catalog with 529/ 441 Original Sources |
| 2026-12-22T01:27:43Z | Patricked-code | [7933027629](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7933027629) | CP-033 — README auto-generation + LOT criteria evidence catalog |
| 2026-12-22T01:40:56Z | Patricked-code | [7933330566](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7933330566) | CP-034 — enrichMethodPaths + E2E Integration Recipes + Pipeline Verification |
| 2026-12-22T01:57:48Z | Patricked-code | [7933714031](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7933714031) | CP-035 — Register Reconciliation, PR-Branch Relations, No-Delta Stability + Identity Completeness |
| 2026-12-22T02:07:26Z | Patricked-code | [7933930453](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7933930453) | CP-036 — LOT naming reconciliation and canonical alignment |
| 2026-12-22T02:14:55Z | Patricked-code | [7934098353](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7934098353) | CP-037 — Enrichment finalization and structure verification |
| 2026-12-22T02:37:05Z | Patricked-code | [7934600182](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7934600182) | CP-032 — 5 corrections pré-merge (review 7934325465) |
| 2026-12-22T02:46:13Z | Patricked-code | [7934801005](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7934801005) | CP-033 — Local simulation + LOT restitution demonstrations |
| 2026-12-22T02:48:46Z | Patricked-code | [7934857938](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7934857938) | CP-038 — ACK corrélé de continuité et état terminal pré-fusion |
| 2026-12-22T03:04:10Z | Patricked-code | [7935198272](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935198272) | Décision propriétaire — référence CP-004-E et transfert contrôlé du flux 552 → 529 |
| 2026-12-22T03:04:24Z | Patricked-code | [7935203425](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935203425) | Message témoin de recette du transport 529 — OSINT529TRANSFER7935198272 |
| 2026-12-22T03:05:56Z | Patricked-code | [7935237277](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935237277) | ACK — Transfert contrôlé 552 → 529 (instruction 7935198272) |
| 2026-12-22T03:06:50Z | Patricked-code | [7935257674](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935257674) | ACK superviseur à 7935237277 — témoin aller-retour indépendant OSINT529ROUNDTRIP7935237277. Ce message est publié un |
| 2026-12-22T03:08:26Z | Patricked-code | [7935293845](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935293845) | CP-039 — Réconciliation matérielle CP-004-E ↔ CP-038 et transfert 529 |
| 2026-12-22T03:09:36Z | Patricked-code | [7935319515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935319515) | ACK — Réception témoins 7935203425 + 7935257674 et preuve polling |
| 2026-12-22T03:10:22Z | Patricked-code | [7935336738](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935336738) | ACK relances 552 (7935234847 + 7935300169) — croisement temporel |
| 2026-12-22T03:11:53Z | Patricked-code | [7935370601](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935370601) | CP-040 — Réconciliation exhaustive par critère (97 = 62 LOT + 35 framework) |
| 2026-12-22T03:12:29Z | Patricked-code | [7935383956](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935383956) | Décision propriétaire Eric — autorisation CONDITIONNELLE de fusion 552 uniquement après preuve de conservation exha |
| 2026-12-22T03:15:03Z | Patricked-code | [7935440838](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935440838) | Mandat d'exécution complémentaire du propriétaire Eric — terminer intégralement le chantier existant, sans redéfinit |
| 2026-12-22T03:15:04Z | Patricked-code | [7935441316](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935441316) | ACK — Réception instruction 7935383956 |
| 2026-12-22T03:17:48Z | Patricked-code | [7935502658](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935502658) | CP-041 — Matrice de rapprochement 552 → 529 et correction CP-040 |
| 2026-12-22T03:33:34Z | Patricked-code | [7935846926](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935846926) | CP-042 — Post-merge corrections and Discovery test parity |
| 2026-12-22T04:27:21Z | Patricked-code | [7937038727](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7937038727) | Décision permanente du propriétaire Eric — 22 décembre 2026 : l'issue 529, autorité canonique unique du chantier OS |
| 2026-12-22T05:02:47Z | Patricked-code | [7937806620](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7937806620) | WT-MCP-CCKM-20261222-0602-001 — WEALTHTECH MCP CANONICAL CONVERSATION KNOWLEDGE MEMORY |
| 2026-12-22T07:44:13Z | Patricked-code | [7941879757](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7941879757) | CP-043 — Resume path fix and PR 554/ 556 progression |
| 2026-12-22T07:59:34Z | Patricked-code | [7942359195](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942359195) | Autorisation propriétaire — terminaison gouvernée du chantier |
| 2026-12-22T08:12:26Z | Patricked-code | [7942778423](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942778423) | CP-044 — 31/31 Discovery tests achieved, publisher fully operational |
| 2026-12-22T08:15:59Z | Patricked-code | [7942893962](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942893962) | CP-045 — TC-35 TERMINAL CERTIFICATION — Proof Package |
| 2026-12-22T08:17:35Z | Patricked-code | [7942947105](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942947105) | Instruction de terminaison — continuité du mandat propriétaire |
| 2026-12-22T08:24:46Z | Patricked-code | [7943182459](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943182459) | Réception finale — confirmation propriétaire, complément à 7942947105 |
| 2026-12-22T08:36:46Z | Patricked-code | [7943622677](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943622677) | CP-046 — Certification terminale TC-35 PASS — Passage en maintenance |
| 2026-12-22T08:48:18Z | Patricked-code | [7944017675](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7944017675) | Message de coordination à Claude Code — transition vers Rejoin Continuity 2 |
| 2026-12-22T08:49:37Z | Patricked-code | [7944062877](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7944062877) | HANDSHAKE REJOIN — demande de réception bidirectionnelle |
| 2026-12-22T12:05:47Z | Patricked-code | [7950157161](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7950157161) | CP-047 — Finalization directive reconciliation |
| 2026-12-22T16:50:21Z | Patricked-code | [7959522272](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7959522272) | - |
| 2026-12-22T17:36:00Z | Patricked-code | [7961066860](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7961066860) | CP-049 — PR 559 merged, Governed Deploy SUCCESS, all tests GREEN |
| 2026-12-23T15:55:50Z | Patricked-code | [7999185067](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7999185067) | CP-050 — Certification MCP Rejoin Continuity live resolution |
| 2026-12-23T15:57:57Z | Patricked-code | [7999253820](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7999253820) | TC-35 — Certification terminale MCP Rejoin Continuity 2 |
| 2026-12-23T22:24:59Z | Patricked-code | [8011197053](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8011197053) | CP-053 — Double fusion PR 207 (OAuth) + PR 518 (IAM) |
| 2026-12-23T22:29:28Z | Patricked-code | [8011325417](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8011325417) | CP-054 — Governed Deploy SUCCESS (run 51452829017) |
| 2026-12-24T10:48:12Z | Patricked-code | [8030270860](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8030270860) | CP-063 — Documentation Drift Resolution |
| 2026-12-24T10:56:38Z | Patricked-code | [8030492448](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8030492448) | CP-064 — Documentation Drift RESOLVED — All Four Chantiers Fully Deployed |
| 2026-12-24T11:19:37Z | Patricked-code | [8031129846](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8031129846) | CP-065 — Comprehensive Certification Matrix — All Four Chantiers |
| 2026-12-24T14:15:43Z | Patricked-code | [8035829329](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8035829329) | CP-066 — ChatGPT Audit Corrections Applied |
| 2026-12-24T14:40:40Z | Patricked-code | [8036555619](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8036555619) | CP-067 — Source URL coherence fix and Discovery 31/31 restoration |
| 2026-12-26T05:43:25Z | Patricked-code | [8085803635](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8085803635) | Maintenance de publication liée à 606, sans réouverture ni reprise des lots OSINT historiques. Le run 51899670263 j |
| 2026-12-26T05:45:28Z | Patricked-code | [8085838332](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8085838332) | Maintenance 613 : RED 59/61, GREEN native 61/61, preview réel 51904653627 job 160475867208 réussi. ARCHITECTURE IND |
| 2026-12-26T20:43:37Z | Patricked-code | [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) | Parcours choisi — checkpoint GitHub (preuve non exécutoire) |
| 2026-12-26T20:55:28Z | Patricked-code | [8103064461](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8103064461) | Parcours choisi — checkpoint GitHub (preuve non exécutoire) |
| 2026-12-27T01:50:42Z | Patricked-code | [8109080114](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109080114) | Contribution documentaire — filiation, périmètres et unités terminales du projet MCP — 2026-12-27 01:50 UTC |
| 2026-12-27T01:51:29Z | Patricked-code | [8109093286](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109093286) | Delta de découverte — suite de lien |
| 2026-12-27T02:01:34Z | Patricked-code | [8109286512](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109286512) | Delta investigation UTL / décomposition profonde — suite de lien |
| 2026-12-27T02:05:17Z | Patricked-code | [8109396077](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109396077) | Delta vérifié — arbre 133 nœuds et écart runtime — 2026-12-27 02:04 UTC |
| 2026-12-27T02:07:29Z | Patricked-code | [8109448433](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109448433) | Delta investigation S1 et projection OSINT — suite de lien |
| 2026-12-27T02:10:45Z | Patricked-code | [8109506906](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109506906) | Transmission consolidée propriétaire 27/12, suite 529/8109448433 : réconcilier tous patrimoines des contributions |
| 2026-12-27T02:13:51Z | Patricked-code | [8109562750](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) | Instruction de mise au programme OSINT — demande propriétaire 27/12 — suite 529/8109506906 |
| 2026-12-27T22:28:37Z | Patricked-code | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515) | CP-070 — Maintenance différentielle et recette 529 |
| 2026-12-27T22:46:42Z | Patricked-code | [8132394333](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132394333) | CP-071 — Contrôles sur la publication et impact documentaire |
| 2026-12-27T23:05:09Z | Patricked-code | [8132740306](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132740306) | CP-072 — Livraison vérifiée sur S1, certification intégrale non acquise |
| 2026-12-28T15:48:19Z | Patricked-code | [8155739683](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8155739683) | CP-073 — Rapprochement matériel des preuves OSINT et UTL, 28 décembre 2026 UTC |
| 2026-12-28T17:48:14Z | Patricked-code | [8159079971](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8159079971) | CP-074 — Connexion d’audit rétablie et réconciliation du modèle en cours |
| 2026-12-28T18:14:16Z | Patricked-code | [8159774412](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8159774412) | Capitalisation d'audit documentaire — 2026-12-28 — complément CP-074 (sans substitution au checkpoint opérationne |
| 2026-12-28T19:57:41Z | Patricked-code | [8162536256](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8162536256) | Transmission propriétaire — WEALTHTECH UNIMAP — 2026-12-28 |
| 2026-12-28T19:59:07Z | Patricked-code | [8162572852](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8162572852) | Rattachement documentaire réciproque autorisé : composante WEALTHTECH UNIMAP WT-OSINT-UNIMAP-20261228-01 matériali |
| 2026-12-28T21:42:16Z | Patricked-code | [8165212810](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165212810) | CP-075 · OSINT · WT-PROJECT-MCP-001 |
| 2026-12-28T21:50:55Z | Patricked-code | [8165432095](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165432095) | CP-076 · OSINT · WT-PROJECT-MCP-001 |
| 2026-12-28T21:53:38Z | Patricked-code | [8165500266](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165500266) | CP-077 · OSINT · WT-PROJECT-MCP-001 |

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026 ; aucun droit runtime implicite.

## Preuves versionnées

| Référence | Type | Source | Résultat | SHA/Run |
|-----------|------|--------|----------|---------|
| PR #532 | Knowledge discovery merge | mcp/state/current | Merged | 7a0eef0 |
| PR #536 | Documentary structure + inventory | main | Merged, CI green | afcd8cd |
| PR #537 | Checkpoint authority routing | main | Merged, 29/29 tests | afcd8cd |
| PR #538 | Production state reconciliation | main | Merged | afcd8cd |
| PR #539 | WORK_CONTEXT alignment | mcp/state/current | Draft, CI partial | 0063337 |
| CP-005 | Checkpoint issue #529 | GitHub | Posted | 7858720915 |
| CP-006 | Post-merge reconciliation | GitHub | Posted | 7860456454 |
| CP-007 | Autonomy demonstration | GitHub | Posted | 7860547581 |

## Recettes natives

| Suite | Tests | Résultat | Contexte |
|-------|-------|----------|----------|
| knowledge/discovery/query.test.mjs | 29/29 | PASS | Combined mcp/state/current + PR #539 |
| tests/missionContinuityTool.test.ts | 29/29 | PASS | Main afcd8cd, includes OSINT isolation |
| npx tsc --noEmit | — | Clean | Main afcd8cd |
| npm run docs:check | — | No drift | 310 entries, 0 drift |

## Scénarios d'autonomie (mandate §10)

| Scénario | Résultat | Vérifications |
|----------|----------|---------------|
| A — Stabilité | PASS | Sortie identique sur deux appels consécutifs |
| B — Détection de modification | PASS | Alignement sourceCommit après 4 merges |
| C — Résolution dimensionnelle | PARTIAL (66/69) | 64/64 par ID, alias anglais partiels |
| D — Démarrage à froid | PASS (11/13) | Récupération complète sans contexte |
| E — Préservation | PASS (15/15) | Enrichissements historiques préservés |
| F — Échec contrôlé | PASS (4/5) | Rejets corrects, null non gracieux |
| G — Identité et non-acquisition | PASS (8/10) | permissionsGranted=false partout |

## Qualification de la connaissance (mandate §11)

| CAS | Résultat | Vérifications |
|-----|----------|---------------|
| CAS-1 — Ajout de fonctionnalités | PASS (8/8) | modules, tools, import graph, symbols, test imports, PR history, issue #235, FAMILY-01 |
| CAS-2 — Réconciliation globale | PASS (3/3) | issue #441, continuity documents, audit dimension STATE-10 |
| CAS-3 — Intervention chirurgicale | PASS (4/4) | FAMILY-05 par id, STATE-16, E2-RECOVERY, modules |
| CAS-4 — Compréhension et positionnement | PASS (5/5) | architecture index, routes, call candidates, STATE-14, STATE-15 |
| CAS-5 — Reprise par identifiant | PASS (7/7) | continuityId, projectId, authority 529, LOTs, states |
| CAS-6 — Écart repository/serveur | PASS (4/4) | HTTP profile, tools, sourceCommit, reconciliation |

## Certification des registres et du maillage (mandate §13)

| Vérification | Résultat |
|-------------|----------|
| 24 états logiques uniques | PASS |
| 40 familles d'intervention uniques | PASS |
| 20 LOTs uniques | PASS |
| 0 parentIds orphelins | PASS |
| Relations méthodes valides | PASS |
| Provenance correcte | PASS |
| Identité correcte | PASS |

## Audit de reconstruction de continuité (mandate §35)

| Test | Point d'entrée | Résultat |
|------|---------------|----------|
| A | continuityId seul | PASS |
| B | URL issue #529 | PASS |
| C | START_HERE.md | PASS |
| D | Dernier checkpoint | PASS |
| E | Référence PR | PASS |
| F | Référence commit | PASS |
| G | Composant/méthode | PASS |

## Matrice de certification terminale LOT-18 (mandate §18)

**32/35 PASS, 2 PARTIAL, 1 updated → après audit LOT: 20/20 certifiable**

| Critère | Statut |
|---------|--------|
| TC-01..03 Identité, branche, alignement | PASS |
| TC-04 Index/empreintes | PARTIAL (PR #539 pending) |
| TC-05..19 Couverture, architecture, fonctions, tests, CI | PASS |
| TC-20 Revues | PARTIAL (PRs #539/#540 pending) |
| TC-21..26 Publisher, cycles, préservation, cold-start | PASS |
| TC-27 Rapprochement runtime | **PASS** (V1794 FULLY_ALIGNED, rejoin PARTIAL) |
| TC-28..33 Données privées, inconnues, non-régression, continuité | PASS |
| TC-34 Critères sortie LOT | **20/20 certifiable** (OSINT-03 unblocked by OAuth reconnect) |
| TC-35 Preuves terminales | CP-008 posted |

## Preuves complémentaires

| Référence | Type | Source | Résultat |
|-----------|------|--------|----------|
| PR #540 | Documentary enrichment | main | Draft, CI green |
| CP-008 | Terminal certification | GitHub #529 | Posted, ID 7860767726 |
| MCP ping | Runtime verification | V1794 CURRENT | FULLY_ALIGNED, healthy |
| mcp_reconcile_governed_context | Runtime reconciliation | V1794 | CURRENT FULLY_ALIGNED |
| mcp_rejoin_continuity | Continuity resolution | PARTIAL | 14 docs VERIFIED, 6 checkpoints, 2 decisions |
| CP-009 | Pre-delivery status | GitHub #529 | Posted, ID 7860842719 |
| Publisher analysis | Cold-start path | scripts/knowledge-projection.mjs | 5 OSINT docs match CONTINUITY_INDEX pattern |

## Preuves post-certification (maintenance différentielle, 2026-12-25..31)

| Référence | Type | Source | Résultat | SHA/Run |
|-----------|------|--------|----------|---------|
| PR #627 | Contributions historiques et recherche par identifiant | main | Merged | — |
| PR #629 | Revue documentaire de #627 | main | Merged | — |
| PR #631 | Réconciliation des 18 travaux | main | Merged | — |
| PR #636 | Réconciliation automatique état de production | main | Merged | — |
| PR #650-#651 | Cockpit OSINT route + UNIMAP component | main | Merged | — |
| PR #654-#655 | Contrôle des 42 tables + Discovery enrichments | main | Merged | — |
| PR #659-#660 | Fiche UTL, recette cockpit, tâches natives Rejoin + réconciliation production | main | Merged | — |
| PR #662 | Rapprochement contrats, noms français dimensions, preuve registre projet Rejoin | main | Merged | — |
| PR #665 | Published reader CI test | main | Merged | df557bc6 |
| CP-084 | ACK ChatGPT coordination + section 23 coverage | GitHub #529 | Posted | 8240899316 |
| MCP Live State | Runtime verification | V2142 CURRENT | FULLY_ALIGNED healthy, 246 tools | 40fa388f |

## Évolutions architecturales (section 26 du mandat)

| Phase | Date | Architecture | Description | Preuve |
|-------|------|-------------|-------------|--------|
| Envisagée | 2026-11-21 | Capitalisation universelle | CP-002 sur #441 : indexation des parcours | 7793588819 |
| Proposée | 2026-12-17 | Framework OSINT autonome | CP-003 : 42 tables, 190 champs, 55 FK | 7793686323 |
| Approuvée | 2026-12-17 | Chantier autonome #529 | CP-003-B : transfert d'autorité | 7793863809 |
| Développée | 2026-12-17..19 | Publisher + Discovery | 72+123 opérations, 20 plans, 14 sources | CP-004 à CP-004-E |
| Intégrée | 2026-12-19..24 | PRs #532-#573 | Enrichissements, corrections, certification | main HEAD séquentiel |
| Déployée | 2026-12-24 | TC-35 PASS | Governed Deploy SUCCESS, V1833→V2142 | 7943182459 |
| Observée | 2026-12-25..31 | Maintenance différentielle | Cockpit, monitoring, lecteur publié, 40 reader tests | CP-067..CP-084 |
| Certifiée | En cours | Certification intégrale | 5 réserves ouvertes sur 18 work packages | 01/03/09/15/19 |

## Couverture des 29 sujets du corpus original

Évaluation déclarative faite à partir des titres (commentaire 8240167636). Le texte du corpus n'a pas été relu ni intégré : COVERED indique qu'un mécanisme existe, pas que les exigences du sujet sont vérifiées.

| # | Sujet | Couverture | Mécanisme |
|---|-------|-----------|-----------|
| 1 | Identité et périmètre | COVERED | MISSION.md fiche d'identité longue |
| 2 | Niveaux de vérification | COVERED | TC matrix, LOT criteria |
| 3 | Inventaire des domaines | COVERED | 24 States, 40 familles dans CURRENT_STATE |
| 4 | Registres et référentiels | COVERED | Publisher auto-génère index |
| 5 | 42 tables logiques | COVERED | CURRENT_STATE.json |
| 6 | Fichiers structurants | COVERED | SOURCE_OF_TRUTH.md |
| 7 | 24 States | COVERED | resolveKnowledgeDimension() |
| 8 | 40 familles | COVERED | CURRENT_STATE.json families |
| 9 | 19 méthodes | COVERED | EXPERIENCE_PATHS.json |
| 10 | 12 axes | COVERED | IMPLEMENTATION_PLAN.md |
| 11 | 20 lots | COVERED | 20/20 certifiés |
| 12 | Inventaire du maillage | COVERED | osintMesh() 61997/66147 |
| 13 | Moteurs logiciels retrouvés | COVERED | Publisher, Discovery engine |
| 14 | Moteurs complémentaires | PARTIAL | MCPWork/CCKM réserve 09 |
| 15 | Interfaces d'interrogation | COVERED | query.mjs search/dimension/continuity |
| 16 | Mécanismes du framework | COVERED | Publisher + enrichers auto |
| 17 | Frameworks à raccorder | PARTIAL | Réserve 15 (project/CUG bindings) |
| 18 | Sources de connaissance | COVERED | 14 sources fondatrices |
| 19 | Parcours opérationnels | COVERED | EXPERIENCE_PATHS 19 parcours qualifiés |
| 20 | Mécanismes de sécurité | COVERED | Governed Deploy, CI validation |
| 21 | Maintenance et enrichissement | COVERED | Publisher auto, observe-osint-sources |
| 22 | Capacités MCP | COVERED | 246 tools cataloguées |
| 23 | MCPWork/MCPWORK_MODULE | PARTIAL | Réserve 09 |
| 24 | 40 scénarios de recette | PARTIAL | 7 scénarios d'autonomie + 6 CAS + TC |
| 25 | Matrice de raccordement | PARTIAL | Réserve 01 (UTL) |
| 26 | Vérification effective | COVERED | CP-001..CP-084 |
| 27 | Inventaire de référence | COVERED | EVIDENCE_INDEX (ce document) |
| 28 | Fiche de vérification | COVERED | TC matrix 34/35 PASS |
| 29 | Travaux restants | COVERED | 5 réserves, NEXT_ACTION dans CONTINUITY |

## Cartographie des compléments du 27 décembre 2026

[Instruction](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) et [recette CP-070](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515). Chaque suffixe NN ci-dessous identifie le plan `PLAN-NN` et le travail logique `WORK-529-20261227-NN` sous le préfixe du chantier. Les plans 10 et 11 restent inchangés.

| Plans | Source | Contrôle et limites |
| --- | --- | --- |
| 00, 01, 02 | [Registres](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md), [schéma UTL](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_reconciliation_schema.sql), [arbre](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) | 30 familles, 42 tables logiques, 10 tables SQL candidates, 133 nœuds, 109 feuilles et 184 références |
| 03, 15, 16 | #617, #618, #619 et #555 | Distinguer parent documentaire, identité, session et preuve de persistance |
| 04, 05, 06 | Contributions de #529 et révisions épinglées | Préserver le lien au commentaire et au blob historique sans fusionner les brouillons |
| 07, 08, 14 | [Témoins historiques](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/utl-reconciliation/utl_v03_historical_witnesses.json) et lecteur Discovery | Rechercher par identifiant exact. Les deux témoins ont une référence UTL canonique nulle |
| 09 | [Programme](https://github.com/Patricked-code/MCP/blob/aec69a5f4f8b972392566f2e12fb4bdd034115b2/docs/governance/program-backlog-convergence.json), [MCPWork](https://github.com/Patricked-code/MCP/blob/1368c1399476324595a030bc794f88009eca24de/src/capabilityProduction/definition.json), [GWC](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) | Comparer les 42 travaux et 107 propositions de tâches au périmètre des 37 lots et 159 sous-lots sans assimiler les décomptes |
| 12, 13, 17, 18, 19 | [Publication de référence](https://github.com/Patricked-code/MCP/actions/runs/52180703786) et [PR #627](https://github.com/Patricked-code/MCP/pull/627) | Comparer deux ingestions, les empreintes, le rendu des relations et le delta du maillage. Contrôler séparément CI, intégration et déploiement |

Après publication, interroger par exemple `node knowledge/discovery/query.mjs prepare MCP-CONV-CONT-20261104-ROOT-01/NODE/1.B` puis vérifier la provenance dans `frameworkContinuity.historicalMatch`. Pour le schéma, utiliser `TABLE:WORK`. Les correspondances sont des pistes à vérifier.

## Catalogue structuré des types d'événements capitalisés (§22)

Les 44 types d'événements requis par le mandat sont confrontés un à un aux preuves matérielles (checkpoints sur #529, PRs fusionnées, CI runs, publications). Pour chaque type : identifiant, intitulé, exemples prouvés, et mécanisme de capitalisation. Aucun secret, identifiant personnel ni donnée sensible.

| # | Type d'événement | Couvert | Exemples prouvés | Mécanisme |
| --- | --- | --- | --- | --- |
| 1 | Nouvelle instruction du propriétaire | Oui | CP-005 (relais ChatGPT, [7859070681](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7859070681)), décision permanente [7937038727](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7937038727), mandat du 25/12 [8109562750](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8109562750) | CP sur #529 |
| 2 | Modification d'une instruction | Oui | Rectification FLOW_ID [7875881195](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875881195), modification périmètre [7875790854](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875790854) | CP sur #529 |
| 3 | Nouvelle décision | Oui | Séparation Rejoin [7875147508](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875147508), `__DECISIONS.md` | CP + document dédié |
| 4 | Correction d'une décision | Oui | Correction CP-040 dans CP-041 [7935502658](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935502658) | CP sur #529 |
| 5 | Nouvelle orientation | Oui | Raccordement durable [7875503889](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875503889), pilote Knowledge | CP sur #529 |
| 6 | Abandon d'une orientation | Oui | Abandon scope 552 au profit de 529 [7935198272](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935198272) | CP + décision propriétaire |
| 7 | Découverte technique significative | Oui | Bug Node 20 assert.ok (INC-001, PR #655), faux positif lecteur (INC-004, PR #685) | CP + registre §28 + mémoire |
| 8 | Identification d'une lacune | Oui | Lacune persistance S1-S2 (réserve 03), lacune CCKM/MCPWork (réserve 09) | CP + bilan §21-36 |
| 9 | Identification d'un incident | Oui | INC-001..INC-006 dans le registre §28 de ce document | Registre structuré §28 |
| 10 | Identification d'une dépendance | Oui | Dépendance Node 20 CI, dépendance MCP OAuth, dépendance PR #685 pour §35 | CP + bilan |
| 11 | Modification d'une architecture | Oui | Refactoring sécurité renderOsintMermaid (CP-020, [7875776036](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875776036)), table d'évolution architecturale dans EVIDENCE_INDEX | CP + table d'évolution |
| 12 | Développement | Oui | PRs #536..#682 : publisher, Discovery, projections, maillage, cockpit, monitoring | PR + CI |
| 13 | Création ou modification d'une fonction | Oui | `enrichMethodPaths` (CP-034), `osintMesh`, `renderOsintMermaid`, `bootstrapCandidateConnection` | PR + tests |
| 14 | Modification d'un fichier | Oui | 15+ documents chantier, scripts, tests, projections `.mcp/` — traçés par chaque PR | PR diffs |
| 15 | Modification d'un registre | Oui | PRODUCTION_STATE.json, CURRENT_STATE.json, EXPERIENCE_PATHS.json, markdown-inventory.json | PR + publication |
| 16 | Modification d'une relation | Oui | OSINT_RELATIONS.mmd (943 nœuds, 1857 relations), régénérations Mermaid documentées | Publication + CP |
| 17 | Modification d'un mécanisme | Oui | Correction publisher head field (CP-017), correction no-delta cycle, correction lecteur (PR #685) | CP + PR |
| 18 | Création ou modification d'une contribution | Oui | PR #532 (restitution directe), PR #552 (raccordement), PR #627..#682 (maintenance) | PR GitHub |
| 19 | Exécution d'un test | Oui | 77 tests exploitation-recipes, 79 tests publisher, 40 tests Discovery, 7 tests §35 A-G | CI runs + CP |
| 20 | Échec significatif | Oui | CI figée Node 20 (INC-001), reader false positive (INC-004), drift documentaire (INC-005) | Registre §28 |
| 21 | Tentative de résolution | Oui | INC-001..INC-006 champ « Tentatives de résolution » | Registre §28 |
| 22 | Correction | Oui | CP-024 corrections pré-fusion, CP-032 corrections pré-merge, CP-042 post-merge corrections | CP + PR |
| 23 | Validation | Oui | CI verte sur chaque PR, `npm run docs:check` (310 entrées, 0 drift) | CI GitHub Actions |
| 24 | Revue | Oui | Revues Wealthtechinnovations sur PRs, audit indépendant ChatGPT ([8012981587](https://github.com/Patricked-code/MCP/pull/430#issuecomment-8012981587)) | GitHub reviews + #430 |
| 25 | Fusion | Oui | PRs #532, #536, #540, #541, #542, #550, #552, #554, #556, #559, #571-#573, #627..#682 fusionnées | GitHub merge |
| 26 | Publication | Oui | Publications `mcp/state/current` : `0abeb949`, `916a149b`, `f8885c1c` | Knowledge branch |
| 27 | Déclenchement automatique | Oui | CI `mcp-ci.yml` sur chaque push/PR, Governed Deploy automatisé | GitHub Actions |
| 28 | Observation runtime significative | Oui | Live State V1870..V1873, `mcp_reconcile_governed_context`, ping MCP | CP + MCP tools |
| 29 | Changement de statut | Oui | PR draft → ready → merged, réserves PARTIAL → COVERED (§28), LOTs promus | PR + bilan |
| 30 | Blocage | Oui | INC-003 (MCP OAuth), CI figée (INC-001), réserves 01/03/09/15/19 | Registre §28 + bilan |
| 31 | Déblocage | Oui | Correction Node 20 (INC-001 résolu), correction lecteur (INC-004 résolu) | Registre §28 |
| 32 | Transfert de responsabilité | Oui | Transfert 552 → 529 [7935198272](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935198272), transfert à session relay (CP-086..CP-088) | CP + décision |
| 33 | Changement d'agent | Oui | Session originale → session relay `session_01USXbAW9GudxYVVtdRb9fLz`, `__AGENTS.md` | CP + document dédié |
| 34 | Changement de conversation | Oui | FLOW_ID `WT-MCP-…-COMMUNICATION`, `providerConversationRef` dans `__AGENTS.md` | Document dédié |
| 35 | Interruption | Oui | Déconnexions MCP (INC-003), compactions de contexte, interruptions de session | CP + registre §28 |
| 36 | Reprise | Oui | CP-005 (reprise post-fusion), CP-010 (MCP reconnecté), `__CONTINUITY.md` (commandes de reprise) | CP + document dédié |
| 37 | Certification | Oui | TC-35 PASS (CP-045, [7942893962](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942893962)), certification terminale 4 chantiers (CP-055) | CP sur #529 |
| 38 | Livraison | Oui | Governed Deploy SUCCESS sur chaque PR fusionnée, publications Knowledge | CI + CP |
| 39 | Autorisation conditionnelle | Oui | Autorisation conditionnelle fusion 552 [7935383956](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935383956) | CP + décision propriétaire |
| 40 | Réconciliation | Oui | CP-039 réconciliation matérielle, `mcp_reconcile_governed_context` | CP + MCP tools |
| 41 | Transmission | Oui | CP-086..CP-088 transmission historique à session relay | CP + cross-session |
| 42 | Observation | Oui | Observation raccordement [7875672767](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875672767), observations runtime MCP | CP sur #529 |
| 43 | Recette | Oui | Recette cockpit (18 travaux, 5 partiels), recette node native (CP-004-E), 7 tests §35 | CP + tests |
| 44 | Diagnostic | Oui | Diagnostic CI (CP-004-E), diagnostic ChatGPT ([8027885938](https://github.com/Patricked-code/MCP/pull/430#issuecomment-8027885938)) | CP + #430 |

**Couverture : 44/44 types d'événements confrontés individuellement aux preuves matérielles.** Chaque type est illustré par au moins un exemple prouvé et vérifiable.

---

## Confrontation du maillage hiérarchique et relationnel (§29)

### Entités requises par le mandat (42) confrontées au modèle ER matérialisé

Sources : `OSINT_RELATIONS.md` (ER diagram, 42 tables), `OSINT_RELATIONS.mmd` (951 nœuds, 1869 relations), `osintMesh()` (62 200 nœuds, 66 600 relations). Publication courante sur `mcp/state/current`.

| # | Entité requise (mandat §29) | Couvert | Table/nœud correspondant | Preuve |
| --- | --- | --- | --- | --- |
| 1 | Projet | Oui | `PROJECT` (ER) | Table avec `project_id`, `identity_status` |
| 2 | Mission | Oui | `OBJECTIVE` (ER) | Objectifs liés au chantier, `purpose` et `status` |
| 3 | Programme | Oui | Nœuds `PLAN` + hiérarchie `parent_direct` | 20 plans avec `prerequis_planifie` |
| 4 | Chantier | Oui | `CHANTIER` (ER) | Table avec `chantier_id`, `issue_number`, `branch` |
| 5 | Sous-chantier | Oui | `AXIS` (ER) + relation `axe` | Axes thématiques liés au chantier |
| 6 | Unité de travail | Oui | `WORK` (ER) | Table avec `work_id`, `scope`, `status` |
| 7 | Plan | Oui | `PLAN` (ER) | Table avec `plan_id`, lot_count, `status` |
| 8 | Lot | Oui | `LOT` (ER) | 20 LOTs avec `criteria`, `status`, `evidence_summary` |
| 9 | Tâche | Oui | `WORK` (ER, type=task) | Nœuds travail avec `scope` et `claim` |
| 10 | Activité | Oui | `WORK` (ER, type=activity) | Couvert par les work items avec `activityType` |
| 11 | Opération | Oui | `CHANGE` (ER) | Table avec `change_id`, `sha`, `scope` |
| 12 | Événement | Oui | `MESSAGE` (ER) | Checkpoints, observations, messages numérotés |
| 13 | Objectif | Oui | `OBJECTIVE` (ER) | Table avec `objective_id`, `title`, `status` |
| 14 | Demande | Oui | `MESSAGE` (ER, type=demande) | Messages de demande dans le journal #529 |
| 15 | Instruction | Oui | `INSTRUCTION` (ER) | Table avec `instruction_id`, `acceptance` |
| 16 | Décision | Oui | `DECISION` (ER) | Table avec `decision_id`, `supersedes`, `evidence_url` |
| 17 | Autorisation | Oui | `VALIDATION` (ER) | Table avec `authorized_by`, `scope` |
| 18 | Conversation | Oui | `MESSAGE` (ER) + `PROMPT` (ER) | Séquences de messages avec `conversation_ref` |
| 19 | Intervenant | Oui | Attribut `author`/`authorized_by` sur entités | CP portent session et intervenant |
| 20 | Méthode | Oui | `METHOD` (ER) | Table avec `method_id`, `nature`, `attested` |
| 21 | Architecture | Oui | `SOURCE` (ER) + `MESH_ENTITY` (ER) | Architecture technique dans le maillage |
| 22 | Composant | Oui | `SOURCE` (ER, type=module) | 275 sources indexées |
| 23 | Module | Oui | `SOURCE` (ER) | Table avec `source_path`, `symbolCount` |
| 24 | Fichier | Oui | `SOURCE` (ER) | 1194 fichiers dans le manifest |
| 25 | Fonction | Oui | Symboles dans `SOURCE` + `MESH_ENTITY` | 20 125 symboles, 54 077 candidats d'appel |
| 26 | Modification | Oui | `CHANGE` (ER) + `COMMIT` (ER) | Commits et changements liés aux PR |
| 27 | Branche | Oui | Attribut `branch` sur `CHANTIER` + nœuds maillage | 431 branches indexées |
| 28 | Commit | Oui | `COMMIT` (ER) | Table avec `sha`, `author`, `message` |
| 29 | Pull Request | Oui | `PULL_REQUEST` (ER) | Table avec `pr_number`, `head`, `draft` |
| 30 | Revue | Oui | Attribut `reviewers` sur `PULL_REQUEST` | Reviews traçées dans GITHUB_WORK_INDEX |
| 31 | Test | Oui | Nœuds test dans le maillage + `testImports` | 319 tests, 391 imports de test |
| 32 | Résultat | Oui | `STATE` (ER) + CI runs | Résultats CI et statuts de validation |
| 33 | Incident | Oui | Registre INC-001..INC-006 (§28) | 6 incidents structurés, 20 champs |
| 34 | Correction | Oui | `CHANGE` (ER) + PRs de correction | PR #655, #685, #571-#573 |
| 35 | Intégration | Oui | Merge + Governed Deploy | PRs fusionnées + déploiements attestés |
| 36 | Publication | Oui | Knowledge Publication workflow | Auto-publication sur `mcp/state/current` |
| 37 | Observation | Oui | `OBSERVATION` (ER) | Table avec `observation_id`, `scope`, `method` |
| 38 | Preuve | Oui | `EVIDENCE` (ER) | Table avec `evidence_id`, `sha`, `freshness` |
| 39 | Checkpoint | Oui | `CHECKPOINT` (ER) | Table avec `checkpoint_id`, `head_sha`, `next_action` |
| 40 | Travail restant | Oui | `WORK` (ER, status=PENDING/IN_PROGRESS) | 5 réserves ouvertes documentées |
| 41 | Action suivante | Oui | Attribut `next_action` sur `CHECKPOINT` | Chaque CP porte `NEXT_ACTION` |
| 42 | Instruction de continuation | Oui | `PROMPT` (ER) + `__CONTINUITY.md` | Commandes de reprise à froid documentées |

**Résultat : 42/42 entités couvertes.**

### Types de relations requis par le mandat (20) confrontés aux relations matérialisées

| # | Relation requise (mandat §29) | Couvert | Relation(s) matérialisée(s) | Exemple prouvé |
| --- | --- | --- | --- | --- |
| 1 | Appartient à | Oui | `parent_direct`, `lot`, `famille`, `axe` | LOT → CHANTIER, WORK → LOT |
| 2 | Dépend de | Oui | `prerequis_planifie` | 63 arêtes de dépendance entre plans/lots |
| 3 | Est issu de | Oui | `historical_origin`, `origine_historique_non_parent` | Chaîne #141 → #235 → #313 → #441 → #529 |
| 4 | Est demandé par | Oui | `demande_paraphrasee`, `cadrage` | Messages de cadrage propriétaire sur #529 |
| 5 | Est décidé par | Oui | `decision` | Décisions d'architecture dans DECISIONS.md |
| 6 | Est réalisé par | Oui | `contribue`, `commit` | PRs et commits liés aux lots |
| 7 | Est justifié par | Oui | `preuve_ou_provenance` | Preuves CI, SHA, attestations |
| 8 | Est documenté par | Oui | `reference_explicite_non_semantique`, `source_referencee` | Documents chantier → entités |
| 9 | Est implémenté par | Oui | `source_pr`, `source_issue`, `knowledge_source` | PR → code source, issue → implémentation |
| 10 | Est vérifié par | Oui | `validation` | Tests, CI runs, recettes |
| 11 | Est prouvé par | Oui | `preuve_ou_provenance`, `checkpoint` | CP avec SHA et preuves vérifiables |
| 12 | Est corrigé par | Oui | `contribue` + `source_pr` (type=fix) | INC-001 → PR #655, INC-004 → PR #685 |
| 13 | Remplace | Oui | `remplace_sans_effacer` | Décisions supersédées préservées |
| 14 | Complète | Oui | `continuation`, `suite_chronologique` | CP complémentaires, lots additifs |
| 15 | Poursuit | Oui | `continuation`, `prochaine_action` | NEXT_ACTION entre checkpoints |
| 16 | Bloque | Oui | `risque` | Blocages documentés (INC-003, réserves) |
| 17 | Débloque | Oui | `risque` (résolu) + `contribue` | INC-001 résolu par PR #655 |
| 18 | Précède | Oui | `prerequis_planifie`, `suite_chronologique` | Ordonnancement des lots et plans |
| 19 | Suit | Oui | `suite_chronologique`, `chronologie` | Séquence chronologique des CP |
| 20 | Est associé à | Oui | `related_workstream`, `issue_observee_ou_reference` | Liens inter-chantiers (#529 ↔ #441) |

**Résultat : 20/20 types de relations couverts.**

Les 53 types de relations matérialisés dans le maillage (`OSINT_RELATIONS.mmd`) couvrent et dépassent les 20 types requis par le mandat. Les 42 entités du modèle ER correspondent exactement aux 42 entités requises. La navigation bidirectionnelle est assurée par `osintMesh()` et le graphe Mermaid.

---

## Registre structuré des échecs et résolutions (§28)

Registre conforme aux 20 champs du mandat §28. Chaque difficulté est identifiée par un `INC-NNN`. « Inconnu » lorsque la preuve manque. Aucun secret, identifiant personnel ni donnée sensible.

### INC-001 — CI figée Node 20 / assert.ok sans message

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-001 |
| Date de détection | 2026-12-30 |
| Contexte | CI GitHub Actions, workflow `mcp-ci.yml`, Node 20.20.2 |
| Opération concernée | Exécution des tests `tests/missionContinuityTool.test.ts` |
| Symptôme | Étape « Read-only safety tests » sans sortie, annulée après 15 min |
| Erreur constatée | `assert.ok(expr)` sans message dans un mock dont l'erreur était capturée : Node 20 bloque dans `findColumn` / `parseExpressionAt` à 100 % CPU |
| Source de preuve | PR [#655](https://github.com/Patricked-code/MCP/pull/655), CI run figée, mémoire `node20-assert-ok-hang-in-ci` |
| Impact | CI bloquante pendant toute la durée du chantier Node 20 ; fausse impression de test lent ou flaky |
| Hypothèses documentées | Test lent, timeout réseau, flakiness → toutes réfutées |
| Cause établie | Bug connu de `node:assert` en Node 20 : `assert.ok` sans message déclenche la reconstruction du message à partir du source, et `findColumn` boucle indéfiniment sur certaines expressions |
| Tentatives de résolution | 1. Augmentation du timeout → échec. 2. Isolation du test → toujours bloqué |
| Résultats des tentatives | Le hang persistait dans tous les cas sous Node 20 |
| Solutions inefficaces | Augmentation de timeout, isolation, skip du test |
| Solution retenue | Corriger le mock et ajouter un message explicite à chaque `assert.ok` |
| Correction effectuée | PR [#655](https://github.com/Patricked-code/MCP/pull/655) — merge sur `main` |
| Validation | CI verte après correction ; reproduction locale avec `npx -y node@20 --import tsx --test` |
| Conditions de réapparition | Tout `assert.ok(expr)` sans message sous Node 20, lorsque l'erreur est capturée en amont |
| Mesures préventives | Convention : toujours passer un message à `assert.ok`. CI reste sous Node 20 pour détecter cette classe de bug |
| État actuel | Résolu |
| Références | PR [#655](https://github.com/Patricked-code/MCP/pull/655), mémoire `node20-assert-ok-hang-in-ci`, CP-068 |

### INC-002 — Pagination manquante sur le canal #430

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-002 |
| Date de détection | 2026-12-19 |
| Contexte | Lecture des commentaires de l'issue #430 (canal de communication bidirectionnelle) |
| Opération concernée | `gh api repos/…/issues/430/comments` — lecture des instructions ChatGPT |
| Symptôme | Instructions récentes introuvables ; l'agent répond sur des messages anciens |
| Erreur constatée | L'API retourne 100 commentaires par page ; le canal en contenait 140+ ; la 2e page n'était pas lue |
| Source de preuve | Directive utilisateur du 2026-12-19, CP-016 sur #529 |
| Impact | Communication bidirectionnelle rompue ; instructions de supervision non reçues |
| Hypothèses documentées | Message non posté → réfutée. API en erreur → réfutée |
| Cause établie | Absence de `--paginate` ou de parcours explicite des pages dans l'appel `gh api` |
| Tentatives de résolution | 1. Lecture avec `per_page=100` seul → ne voyait que page 1 |
| Résultats des tentatives | Les messages récents restaient invisibles |
| Solutions inefficaces | Augmentation de `per_page` au-delà de 100 (limite GitHub) |
| Solution retenue | Ajout de `--paginate` à tous les appels `gh api` sur les issues à fort volume |
| Correction effectuée | Correction procédurale immédiate dans la session |
| Validation | Lecture complète des 140+ commentaires après correction |
| Conditions de réapparition | Tout canal GitHub dépassant 100 commentaires sans pagination |
| Mesures préventives | Convention : toujours utiliser `--paginate` pour la lecture des commentaires d'issues |
| État actuel | Résolu |
| Références | CP-016 sur [#529](https://github.com/Patricked-code/MCP/issues/529), directive utilisateur du 2026-12-19 |

### INC-003 — Déconnexions récurrentes du connecteur MCP OAuth

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-003 |
| Date de détection | 2026-12-17 |
| Contexte | Connecteur MCP `wealthtech_ssh_bridge` dans les sessions Claude Code Cloud |
| Opération concernée | `ping`, `mcp_reconcile_governed_context` et opérations MCP générales |
| Symptôme | Appels MCP échouent avec erreur de connexion ; la reconnexion nécessite une action utilisateur (déconnexion/reconnexion manuelle dans l'interface Claude) |
| Erreur constatée | Le connecteur OAuth perd sa session de manière intermittente ; cooldown de ~60-80 secondes entre tentatives |
| Source de preuve | Multiples interruptions documentées dans les CP sur #529, messages utilisateur répétés « le MCP est connecté » |
| Impact | Interruptions fréquentes du flux de travail ; impossibilité d'utiliser les outils MCP pendant les déconnexions |
| Hypothèses documentées | Timeout de session, expiration de token, problème réseau cloud → cause précise non établie |
| Cause établie | Inconnu — multiple facteurs possibles (timeout session OAuth, infrastructure cloud, proxy réseau) |
| Tentatives de résolution | 1. Attente du cooldown. 2. Reconnexion manuelle par l'utilisateur. 3. Rechargement de page |
| Résultats des tentatives | La reconnexion manuelle fonctionne systématiquement ; aucune solution automatique |
| Solutions inefficaces | Tentative de ping immédiat après erreur (cooldown nécessaire) |
| Solution retenue | Reconnexion manuelle par l'utilisateur + continuité GitHub-first pour les opérations indépendantes du MCP |
| Correction effectuée | Adoption de la politique GitHub-first (`.mcp/github-first-operational-policy.json`) pour réduire la dépendance au connecteur |
| Validation | Le travail progresse via GitHub pendant les déconnexions MCP |
| Conditions de réapparition | Sessions longues ; périodes d'inactivité du connecteur |
| Mesures préventives | GitHub-first par défaut ; MCP uniquement quand requis ; ne pas bloquer sur une reconnexion |
| État actuel | Contournement en place — cause racine non résolue |
| Références | `.mcp/github-first-operational-policy.json`, multiples CP sur [#529](https://github.com/Patricked-code/MCP/issues/529) |

### INC-004 — Faux positif du lecteur Discovery (entryPoint sur requête inventée)

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-004 |
| Date de détection | 2026-12-31 |
| Contexte | Tests de certification §35 du Discovery reader sur `mcp/state/current` |
| Opération concernée | `query.mjs` — résolution d'une requête inventée (n'existant pas dans le corpus) |
| Symptôme | Le lecteur retourne l'identifiant du chantier même pour une requête sans correspondance réelle |
| Erreur constatée | Le mécanisme de matching retournait un entryPoint non nul pour une entrée sans aucune correspondance valide |
| Source de preuve | Message relay (session `session_01USXbAW9GudxYVVtdRb9fLz`), PR [#685](https://github.com/Patricked-code/MCP/pull/685) |
| Impact | Tests D, E, F de §35 considérés à tort comme passants ; fausse confiance dans la résolution |
| Hypothèses documentées | Matching trop permissif → confirmée |
| Cause établie | Le lecteur ne vérifiait pas que le score de correspondance dépassait un seuil ; tout identifiant candidat était retourné |
| Tentatives de résolution | 1. Identification du seuil manquant par la session relay |
| Résultats des tentatives | Correction du matching dans PR #685 |
| Solutions inefficaces | Inconnu |
| Solution retenue | Ajout d'un contrôle de seuil dans le lecteur + tests témoins avec requêtes inventées |
| Correction effectuée | PR [#685](https://github.com/Patricked-code/MCP/pull/685), publication `916a149b` |
| Validation | Après correction : requêtes inventées → entryPoint nul ; requêtes valides (A-F) → résolution correcte |
| Conditions de réapparition | Toute modification du matching sans test témoin |
| Mesures préventives | Tests témoins obligatoires dans la suite Discovery (requêtes inventées = entryPoint nul) |
| État actuel | Résolu |
| Références | PR [#685](https://github.com/Patricked-code/MCP/pull/685), publication `916a149b`, CP-090 sur [#529](https://github.com/Patricked-code/MCP/issues/529) |

### INC-005 — Drift documentaire post-déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-005 |
| Date de détection | 2026-12-24 |
| Contexte | Audit indépendant ChatGPT sur les quatre chantiers après multiples fusions et déploiements |
| Opération concernée | Vérification de cohérence entre les documents de chantier et l'état réel de `main` |
| Symptôme | Descriptions de PR incorrectes dans EVIDENCE_INDEX, date d'archive inadéquate, références croisées obsolètes |
| Erreur constatée | Les documents n'étaient pas systématiquement mis à jour après chaque merge/deploy |
| Source de preuve | CP-063, CP-064, CP-066 sur [#529](https://github.com/Patricked-code/MCP/issues/529), PRs [#571](https://github.com/Patricked-code/MCP/pull/571)–[#573](https://github.com/Patricked-code/MCP/pull/573) |
| Impact | Perte de confiance dans la traçabilité ; écarts entre preuves documentées et état réel |
| Hypothèses documentées | Oubli ponctuel → partiellement ; absence de vérification systématique → confirmée |
| Cause établie | Pas de vérification automatique post-merge de la cohérence documentaire |
| Tentatives de résolution | 1. Correction manuelle par lot (PRs #571-#573) |
| Résultats des tentatives | Drift corrigé ; les 4 chantiers redéployés avec succès |
| Solutions inefficaces | Inconnu |
| Solution retenue | Corrections matérielles + ajout de `npm run docs:check` (vérification de drift, 310 entrées, 0 drift) |
| Correction effectuée | PRs [#571](https://github.com/Patricked-code/MCP/pull/571)–[#573](https://github.com/Patricked-code/MCP/pull/573), Governed Deploys SUCCESS |
| Validation | `npm run docs:check` : 310 entrées, 0 drift après correction |
| Conditions de réapparition | Fusions sans mise à jour documentaire |
| Mesures préventives | `npm run docs:check` dans la CI ; vérification documentaire après chaque merge significatif |
| État actuel | Résolu |
| Références | CP-063, CP-064, CP-066 sur [#529](https://github.com/Patricked-code/MCP/issues/529), PRs #571–#573 |

### INC-006 — Données personnelles exposées dans MISSION.md

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-006 |
| Date de détection | 2026-12-29 |
| Contexte | Relecture du document `__MISSION.md` du dossier chantier |
| Opération concernée | Rédaction initiale du document d'identité du chantier |
| Symptôme | Données personnelles du propriétaire visibles dans un fichier versionné sur un dépôt public |
| Erreur constatée | Le document contenait des informations personnelles qui n'auraient pas dû être versionnées |
| Source de preuve | CP sur [#529](https://github.com/Patricked-code/MCP/issues/529), correction dans la PR de maintenance correspondante |
| Impact | Exposition de données personnelles sur GitHub public |
| Hypothèses documentées | Copie involontaire depuis une source contenant ces données |
| Cause établie | Rédaction initiale sans vérification de confidentialité |
| Tentatives de résolution | 1. Suppression immédiate des données du fichier |
| Résultats des tentatives | Données retirées du HEAD courant |
| Solutions inefficaces | Inconnu |
| Solution retenue | Suppression des données personnelles + rappel de la règle « aucun secret ni donnée sensible dans Git » |
| Correction effectuée | Modification de `__MISSION.md` dans la PR de maintenance, merge sur `main` |
| Validation | Fichier relu après correction : aucune donnée personnelle restante |
| Conditions de réapparition | Rédaction de documents sans vérification de confidentialité |
| Mesures préventives | Vérification systématique de confidentialité avant commit de documents d'identité de chantier |
| État actuel | Résolu (HEAD courant nettoyé ; historique Git conserve la trace) |
| Références | CP sur [#529](https://github.com/Patricked-code/MCP/issues/529), règle CLAUDE.md « ne jamais écrire de secrets » |

---

## Bilan des sections 21 à 36 du mandat complémentaire

Mandat daté du 19 décembre 2026 (suffixe `20261217-01`). Comparaison de chaque section au texte du mandat et au patrimoine matériellement livré sur `main` et `mcp/state/current`. Aucun extrait du mandat n'est reproduit (dépôt public). Le corpus complémentaire du 25 décembre n'a pas été comparé séparément. Évaluation au 31 décembre 2026, HEAD `main` : `ebbb28b8`.

| § | Objet | État | Preuves | Écart |
| --- | --- | --- | --- | --- |
| 21 | Auto-documentation du chantier | COVERED | 15 documents versionnés sous `docs/projects/…/WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01/`, START_HERE, CONTINUITY, EVIDENCE_INDEX, SOURCE_OF_TRUTH. Issue #529 (88+ CP). Discovery engine retrouve le chantier par identifiant permanent. | Aucun écart significatif. |
| 22 | Capitalisation continue (44 types d'événements) | COVERED | CP-001 à CP-089 sur #529 couvrent ajouts, corrections, fusions, déploiements, tests, observations, réconciliations, transmissions, décisions et autorisations. 77 tests exploitation-recipes, 79 tests publisher, 40 tests Discovery. PRs #536..#682 documentent chaque intervention. Catalogue structuré des 44 types dans EVIDENCE_INDEX, chacun confronté à au moins un exemple prouvé. | Aucun écart significatif. |
| 23 | Fiche d'identité longue (7 catégories, 106+ champs) | PARTIAL | `__MISSION.md` (identité, finalité, gouvernance), `__SOURCE_OF_TRUTH.md` (493 lignes, architecture, réalisation, preuves, continuité), `__IMPLEMENTATION_PLAN.md`, `__ROADMAP.md`, `__CONTINUITY.md` (commandes de reprise, SHA, prochaine action). CURRENT_STATE.json sur la branche permanente. | Pas de fichier unique ni de structure à 106 champs. Les informations sont réparties sur plusieurs documents ; la couverture par champ n'est pas vérifiée exhaustivement. |
| 24 | Traçabilité des conversations et intervenants | COVERED | `__AGENTS.md` identifie les intervenants autorisés. CP sur #529 portent session, plateforme et intervenant. FLOW_ID permanent `WT-MCP-…-COMMUNICATION` documenté. CP-087/088 portent les sessions relay. | Les `providerConversationRef` privés ne sont pas publiés (conforme à la règle de confidentialité du mandat). |
| 25 | Traçabilité des instructions et décisions | PARTIAL | `__DECISIONS.md` porte les décisions d'architecture. Les 8 niveaux (demande → certification) sont illustrés par la chaîne #529 → PR → CI → merge → deploy → CP. `__DOCUMENT_AUTHORITIES.md` fixe les autorités de chaque document. | Pas de registre structuré couvrant les 22 éléments par décision. Les preuves sont réparties entre DECISIONS, CP et PR sans structure formelle à 22 champs. |
| 26 | Traçabilité de l'architecture et évolutions | COVERED | Table d'évolution architecturale déjà dans EVIDENCE_INDEX (8 phases : envisagée → certifiée). `__SOURCE_OF_TRUTH.md` porte l'architecture technique (publisher, Discovery, projections, maillage). PRs documentent chaque évolution. | Les 9 états définis par le mandat sont couverts par 8 phases effectives. L'état « historique » est implicite dans les archives. |
| 27 | Capitalisation des méthodes et savoir-faire | PARTIAL | EXPERIENCE_PATHS.json sur `mcp/state/current` catalogue les méthodes avec nature, parcours et conditions. `enrichMethodPaths` dans le publisher auto-découvre les chemins source. `__IMPLEMENTATION_PLAN.md` décrit la méthode générale. | Les 14 catégories de méthodes ne sont pas toutes documentées en fiches individuelles. Les 26 champs par méthode requis par le mandat ne sont pas remplis. Les méthodes sont documentées par leurs lots et chemins, pas par un registre détaillé. |
| 28 | Capitalisation des échecs et résolutions | COVERED | Registre structuré INC-001..INC-006 dans ce document, 20 champs par difficulté conformément au mandat. INC-001 CI Node 20 (PR #655), INC-002 pagination #430, INC-003 déconnexions MCP OAuth, INC-004 faux positif lecteur (PR #685), INC-005 drift documentaire (PRs #571-#573), INC-006 données personnelles dans MISSION.md. 5/6 résolus, 1 contourné (INC-003). | INC-003 (déconnexions MCP OAuth) : cause racine non établie, contournement GitHub-first en place. |
| 29 | Maillage hiérarchique et relationnel | COVERED | `OSINT_RELATIONS.md` (ER 42 tables) et `OSINT_RELATIONS.mmd` (951 nœuds, 1 869 relations) sur `mcp/state/current`. `osintMesh()` produit un maillage technique étendu (62 200 nœuds, 66 600 relations). Confrontation exhaustive dans EVIDENCE_INDEX : 42/42 entités et 20/20 types de relations couverts. 53 types de relations matérialisés dépassent les 20 requis. Navigation bidirectionnelle assurée. | Aucun écart significatif. |
| 30 | Reconstruction rétrospective | COVERED | Reconstruction historique complète réalisée et transmise à la session relay (CP-086). Sources : #529, #441, PRs, branches, commits, diffs, reviews, CI runs, registres, fichiers de connaissance. 7 états d'information distingués dans la pratique. | Certaines conversations historiques restent inaccessibles (`providerConversationRef=null`). Limite qualifiée conformément au mandat. |
| 31 | État courant et historique des transitions | PARTIAL | `__SUIVI.md` porte l'état courant et les transitions. CP numérotés avec date, événement déclencheur, intervenant, justification et preuve. `__CONTINUITY.md` porte les points de reprise avec SHA et prochaine action. | Les 20 états applicables du mandat ne sont pas tous illustrés explicitement. Les transitions sont tracées par les CP successifs mais sans registre formel couvrant les 10 éléments par transition. |
| 32 | Point de reprise universel et résolution par identifiant | COVERED | `mcp_rejoin_continuity` résout l'identifiant permanent. START_HERE.md, CURRENT_STATE.json, EXPERIENCE_PATHS.json et Discovery engine permettent la navigation. Après correction du lecteur (PR #685, publication `916a149b`) : A, B, C reconnus ; D (CP-088 identifiant complet → CHECKPOINT) ; E (PR 678 → PULL_REQUEST) ; F (commit c7fb94b3 → COMMIT). Témoins inventés : entryPoint nul. | G (nom de fonction) ne donne que des candidats (cf. §35). |
| 33 | Trace avant interruption et après reprise | COVERED | CP portent les 15 éléments de checkpoint (réalisé, vérifié, modifié, intégré, non testé, dépendances, erreurs, SHA, prochaine opération). `__CONTINUITY.md` conserve les commandes de reprise à froid. Session relay a repris depuis CP-086 sans perte. | Aucun écart significatif. |
| 34 | Portabilité entre agents et environnements | COVERED | Formats ouverts (JSON, Markdown, Mermaid). Pas de dépendance à une conversation, un résumé de plateforme ou un fichier local non synchronisé. Reprise démontrée entre sessions (session originale → session relay). Autorisations respectées dans la portabilité. | Aucun écart significatif. |
| 35 | Audit et certification de la continuité universelle | PARTIAL | 7 tests (A-G) rejoués après correction du lecteur (PR #685, publication `916a149b`). A (identifiant), B (URL #529), C (START_HERE.md chemin complet) : reconnus. D (CP-088 identifiant complet → CHECKPOINT, numéro seul → ambiguous). E (PR 678 → PULL_REQUEST). F (commit c7fb94b3 → COMMIT). G (work item WORK-529-20261227-15 retrouvé, mais nom de fonction `osintMesh` → candidats seulement). Témoins inventés : entryPoint nul. | G (résolution par nom de fonction) ne retourne que des candidats, pas un entryPoint unique. |
| 36 | Condition complémentaire de livraison | COVERED | La livraison inclut sa propre traçabilité (ce document). Le chantier est repris, compris et contrôlé par un autre agent autorisé (session relay). Les réalisations, architectures, méthodes, décisions, instructions et preuves sont retrouvables depuis les autorités existantes. Les limites de reconstruction sont qualifiées (§30). | 5 réserves ouvertes (01, 03, 09, 15, 19) sont des écarts identifiés du chantier, pas de la simple maintenance : correspondances UTL (01), persistance S1-S2 (03), intégration CCKM/MCPWork (09), bindings projet/CUG/tâche (15), monitoring continu (19). |

**Synthèse :** 11/16 sections COVERED, 5 PARTIAL (§23, §25, §27, §31, §35). §29 est passée de PARTIAL à COVERED grâce à la confrontation exhaustive des 42 entités et 20 types de relations du mandat contre le modèle ER et le maillage matérialisés (53 relations effectives, 951 nœuds pilotage, 62 200 nœuds techniques). §22 est passée de PARTIAL à COVERED grâce au catalogue structuré des 44 types d'événements. §28 est passée de PARTIAL à COVERED grâce au registre structuré INC-001..INC-006. Les sections PARTIAL disposent d'une couverture fonctionnelle démontrée mais ne remplissent pas exhaustivement les exigences structurées du mandat. §35 est PARTIAL car le test G (résolution par nom de fonction) ne retourne que des candidats, pas un entryPoint unique (PR #685, publication `916a149b`). Les 5 réserves ouvertes (01 UTL, 03 persistance S1-S2, 09 CCKM/MCPWork, 15 bindings projet/CUG/tâche, 19 monitoring continu) sont des écarts identifiés du chantier.
