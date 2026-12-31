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
| 9 | Identification d'un incident | Oui | INC-001..INC-016 dans le registre §28 de ce document | Registre structuré §28 |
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
| 21 | Tentative de résolution | Oui | INC-001..INC-016 champ « Tentatives de résolution » | Registre §28 |
| 22 | Correction | Oui | CP-024 corrections pré-fusion, CP-032 corrections pré-merge, CP-042 post-merge corrections | CP + PR |
| 23 | Validation | Oui | CI verte sur chaque PR, `npm run docs:check` (310 entrées, 0 drift) | CI GitHub Actions |
| 24 | Revue | Oui | Revues Wealthtechinnovations sur PRs, audit indépendant ChatGPT ([8012981587](https://github.com/Patricked-code/MCP/pull/430#issuecomment-8012981587)) | GitHub reviews + #430 |
| 25 | Fusion | Oui | PRs #532, #536, #540, #541, #542, #550, #552, #554, #556, #559, #571-#573, #627..#682 fusionnées | GitHub merge |
| 26 | Publication | Oui | Publications `mcp/state/current` : `0abeb949`, `916a149b`, `f8885c1c` | Knowledge branch |
| 27 | Déclenchement automatique | Oui | CI `mcp-ci.yml` sur chaque push/PR, Governed Deploy automatisé | GitHub Actions |
| 28 | Observation runtime significative | Oui | Live State V1870..V1873, `mcp_reconcile_governed_context`, ping MCP | CP + MCP tools |
| 29 | Changement de statut | Oui | PR draft → ready → merged, sections PARTIAL → COVERED (§22), LOTs promus | PR + bilan |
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

### Entités requises par le mandat (42) confrontées au modèle ER et au graphe matérialisé

Sources : `OSINT_RELATIONS.md` (ER diagram, 42 tables logiques), `OSINT_RELATIONS.mmd` (973 nœuds, 1 902 relations, source db8346d3), `osintMesh()` (62 200 nœuds, 66 600 relations). Publication courante sur `mcp/state/current`.

Trois états : **Renseigné** = table ER définie + nœuds réels peuplés dans le graphe (nœud cité). **Modèle seulement** = table ER définie mais aucun nœud réel ou nœuds sans les champs requis. **Absent** = ni table ER dédiée ni nœuds réels.

| # | Entité requise (mandat §29) | État | Table ER / nœud graphe | Nœuds réels | Écart |
| --- | --- | --- | --- | --- | --- |
| 1 | Projet | Renseigné | `PROJECT` (ER, 2 champs) | N1 `WT-PROJECT-MCP-001` | — |
| 2 | Mission | Renseigné | `OBJECTIVE` (ER, 6 champs) | 6 nœuds `OBJ-*` | — |
| 3 | Programme | Renseigné | `PLAN` (ER, 9 champs) | 20 nœuds `PLAN-*` | — |
| 4 | Chantier | Renseigné | `CHANTIER` (ER, 9 champs) | N2 `WT-MCP-UNIVERSAL-…` | — |
| 5 | Sous-chantier | Modèle seulement | `AXIS` (ER, 4 champs) | 12 nœuds thématiques N253-N264 | Les 12 axes existent (ACQUISITION..CERTIFICATION) mais sont thématiques, pas des sous-chantiers peuplés avec les champs ER |
| 6 | Unité de travail | Renseigné | `WORK` (ER, 8 champs) | 32 nœuds `WORK-*` | — |
| 7 | Plan | Renseigné | `PLAN` (ER) | 20 nœuds `PLAN-*` | — |
| 8 | Lot | Renseigné | `LOT` (ER, 5 champs) | 20 nœuds `LOT-*` | — |
| 9 | Tâche | Renseigné | `WORK` (ER, sous-type task) | 32 nœuds `WORK-*` | Pas de champ `scope`/`claim` dans ER |
| 10 | Activité | Modèle seulement | `WORK` (ER, sous-type activity) | 0 nœuds dédiés activité | Pas de champ `activityType` dans ER |
| 11 | Opération | Registre seulement | `CHANGE` (ER, 7 champs) | 8 instances CHANGE-01 à CHANGE-08 dans `meshContract.changes` de `EXPERIENCE_PATHS.json`, champ `operation`. 0 nœud dans le graphe | Instances non tracées dans le graphe |
| 12 | Événement | Renseigné | `MESSAGE` (ER, 11 champs) | 13 nœuds `MSG-*` | — |
| 13 | Objectif | Renseigné | `OBJECTIVE` (ER) | 6 nœuds `OBJ-*` | — |
| 14 | Demande | Renseigné | `MESSAGE` (ER) | 13 nœuds `MSG-*` | Pas de champ `type=demande` dans ER |
| 15 | Instruction | Renseigné | `INSTRUCTION` (ER, 6 champs) | 18 nœuds REQ-01..REQ-18 | — |
| 16 | Décision | Renseigné | `DECISION` (ER, 8 champs) | 18 nœuds `DEC-*` | — |
| 17 | Autorisation | Renseigné | `VALIDATION` (ER, 5 champs) | 5 nœuds `VAL-*` | Pas de champ `authorized_by` dans ER |
| 18 | Conversation | Renseigné | `MESSAGE` + `PROMPT` (ER) | 13 MSG + 1 PROMPT | Pas de champ `conversation_ref` dans ER |
| 19 | Intervenant | Modèle seulement | Attributs sur entités | 0 nœuds dédiés | Pas d'entité INTERVENANT ; auteur porté par attribut |
| 20 | Méthode | Renseigné | `METHOD` (ER, 5 champs) | 19 nœuds `METHOD:*` | Pas de champ `attested` dans ER |
| 21 | Architecture | Modèle seulement | `SOURCE` + `MESH_ENTITY` (ER) | Absent comme instance. Thèmes voisins : STATE-02, axe STRUCTURE, entrée `ARCHITECTURE_INDEX.json` | Un thème n’est pas une instance |
| 22 | Composant | Renseigné | `SOURCE` (ER, 3 champs) | 87 nœuds `SOURCE:*` | — |
| 23 | Module | Renseigné | `SOURCE` (ER) | 87 nœuds `SOURCE:*` | Pas de champ `symbolCount` dans ER |
| 24 | Fichier | Renseigné | `SOURCE` (ER) | 87 nœuds `SOURCE:*` | Maillage technique indexe 1194 fichiers |
| 25 | Fonction | Renseigné | `MESH_ENTITY` (ER) + maillage technique | 0 nœuds ER, 20 125 dans maillage | Maillage technique, pas pilotage |
| 26 | Modification | Registre seulement | `CHANGE` (ER) | Mêmes 8 instances, avec `beforeRef` et `afterRef`. 0 nœud dans le graphe | Instances non tracées dans le graphe |
| 27 | Branche | Renseigné | Attribut `branch` sur `CHANTIER` | Maillage technique : 431 branches | Attribut, pas d'entité dédiée |
| 28 | Commit | Renseigné | `COMMIT` (ER, 3 champs : sha, checkpoint_id, url) | 46 nœuds `COMMIT-*` | Pas de champ `author`/`message` dans ER |
| 29 | Pull Request | Renseigné | `PULL_REQUEST` (ER, 3 champs) | 60 nœuds `PR-*` | — |
| 30 | Revue | Modèle seulement | Attribut sur `PULL_REQUEST` | Absent comme instance. Thèmes voisins : LOT-05, WORK-06 | Revues dans GITHUB_WORK_INDEX |
| 31 | Test | Renseigné | Maillage technique | 0 nœuds ER, maillage : 319 tests | Maillage technique, pas pilotage |
| 32 | Résultat | Renseigné | `STATE` (ER, 3 champs) | 24 nœuds `STATE-*` | — |
| 33 | Incident | Absent | Registre INC-001..INC-016 (§28) | Absent comme instance. Thèmes voisins : STATE-23, FAMILY-07, LOT-11 | Pas de table ER dédiée. Registre documentaire |
| 34 | Correction | Modèle seulement | `CHANGE` (ER) | Absent comme instance : aucun des 8 CHANGE ne décrit une correction de défaut. Thèmes voisins : FAMILY-06, LOT-11 | Pas de nœud de correction peuplé |
| 35 | Intégration | Absent | Merge + Governed Deploy | Absent comme instance. Thèmes voisins : axe INTEGRATION, LOT-09, FAMILY-20 | Tracé par la fusion des PR |
| 36 | Publication | Absent | Knowledge Publication workflow | Absent comme instance. Le workflow figure comme source | Pas de table ni nœud de publication |
| 37 | Observation | Registre seulement | `OBSERVATION` (ER, 6 champs) | 27 instances OBS-* dans `meshContract.observations` de `EXPERIENCE_PATHS.json`. 0 nœud dans le graphe | Instances non tracées dans le graphe |
| 38 | Preuve | Renseigné | `EVIDENCE` (ER, 3 champs) | 233 nœuds `EVIDENCE:*` | — |
| 39 | Checkpoint | Renseigné | `CHECKPOINT` (ER, 8 champs : checkpoint_id, chantier_id, previous, source_commit, branch_after, evidence, recorded_at, event) | 113 nœuds `CP-*` | Champs nommés `source_commit`/`event`, pas `head_sha`/`next_action` |
| 40 | Travail restant | Renseigné | `WORK` (ER, status filtré) | 32 nœuds `WORK-*` | — |
| 41 | Action suivante | Registre seulement | `nextAction` sur les 32 travaux, `event` sur `CHECKPOINT` | 1 relation `prochaine_action` vers TC-35-TERMINAL-CERTIFICATION, dont le statut est HISTORICAL | Pas d’entité dédiée. La relation pointe vers une étape historique, pas vers l’action courante de `__SUIVI.md` |
| 42 | Instruction de continuation | Renseigné | `PROMPT` (ER) + `__CONTINUITY.md` | 1 nœud `PROMPT-*` | — |

**Résultat : 29/42 renseignés, 4/42 dans le registre seulement (opération, modification, observation, action suivante), 6/42 modèle seulement, 3/42 absents (incident, intégration, publication).** Les numéros de nœud `N…` changent à chaque publication : citer l’identifiant. Le maillage technique (`osintMesh`, 62 200 nœuds) couvre les dimensions absentes du graphe de pilotage. Le modèle ER est complet mais le peuplement effectif ne couvre pas toutes les tables.

### Types de relations requis par le mandat (20) confrontés aux relations matérialisées

| # | Relation requise (mandat §29) | Couvert | Relation(s) matérialisée(s) | Exemple prouvé |
| --- | --- | --- | --- | --- |
| 1 | Appartient à | Oui | `parent_direct`, `lot`, `famille`, `axe` | LOT → CHANTIER, WORK → LOT |
| 2 | Dépend de | Oui | `prerequis_planifie` | 63 arêtes de dépendance entre plans/lots |
| 3 | Est issu de | Oui | `historical_origin`, `origine_historique_non_parent` | Chaîne #141 → #235 → #313 → #441 → #529 |
| 4 | Est demandé par | Oui | `demande_paraphrasee`, `cadrage` | Messages de cadrage propriétaire sur #529 |
| 5 | Est décidé par | Oui | `decision` (DIRECTION → DECISION) | N373=DIR-01 → N355=DEC-01 (39 arêtes) |
| 6 | Est réalisé par | Oui | `travail` (LOT → WORK), `commit` (CHECKPOINT → COMMIT) | N218=LOT-01 → WORK-01 (32 arêtes `travail`) ; 46 arêtes `commit` |
| 7 | Est justifié par | Oui | `preuve_ou_provenance` | Preuves CI, SHA, attestations |
| 8 | Est documenté par | Oui | `reference_explicite_non_semantique`, `source_referencee` | Documents chantier → entités |
| 9 | Est implémenté par | Oui | `source_pr` (METHOD → PR), `source_issue` (entité → ISSUE) | N781=METHOD:CAPABILITY-ADDITIVE → N145=PR-502 (40 arêtes `source_pr`) |
| 10 | Est vérifié par | Oui | `validation` | Tests, CI runs, recettes |
| 11 | Est prouvé par | Oui | `preuve_ou_provenance`, `checkpoint` | CP avec SHA et preuves vérifiables |
| 12 | Est corrigé par | Partiel | `source_pr` (METHOD → PR), registre §28 | INC-001 → PR #655, INC-004 → PR #685 (documentaire, pas de relation `type=fix` dans le graphe) |
| 13 | Remplace | Oui | `remplace_sans_effacer` | Décisions supersédées préservées |
| 14 | Complète | Partiel | `suite_chronologique` (112 arêtes), `continuation` (1 seule : N2=chantier → N952=PROMPT) | `suite_chronologique` couvre la complémentarité séquentielle ; `continuation` n'a qu'1 relation |
| 15 | Poursuit | Oui | `continuation`, `prochaine_action` | NEXT_ACTION entre checkpoints |
| 16 | Bloque | Partiel | `risque` rattache un risque au chantier | La relation `risque` ne modélise pas directement « bloque » ; les blocages sont documentés dans les registres (INC-003, réserves) |
| 17 | Débloque | Partiel | `contribue` + résolution documentaire | La résolution (INC-001 → PR #655) est tracée par `contribue`, pas par une relation « débloque » dédiée |
| 18 | Précède | Oui | `prerequis_planifie`, `suite_chronologique` | Ordonnancement des lots et plans |
| 19 | Suit | Oui | `suite_chronologique`, `chronologie` | Séquence chronologique des CP |
| 20 | Est associé à | Oui | `related_workstream`, `issue_observee_ou_reference` | Liens inter-chantiers (#529 ↔ #441) |

**Résultat : 16/20 couverts, 4/20 partiels (Est corrigé par, Complète, Bloque, Débloque).** Les relations `risque`, `continuation` et `source_pr` ne modélisent pas directement « bloque/débloque », « complète » et « correction typée » ; la traçabilité est assurée par la documentation (registre §28, CP) et par `suite_chronologique`.

Les 53 types de relations matérialisés dans le maillage (`OSINT_RELATIONS.mmd`) couvrent largement les 20 types requis par le mandat. Les 42 entités du modèle ER sont toutes définies ; 29 ont des nœuds réels dans le graphe de pilotage (10 sont modèle seulement, 3 absentes). La navigation bidirectionnelle est assurée par `osintMesh()` et le graphe Mermaid.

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
| Impact | Deux passages de CI annulés le 30 décembre 2026 après environ 15 minutes chacun ([52839685109](https://github.com/Patricked-code/MCP/actions/runs/52839685109), [52840942875](https://github.com/Patricked-code/MCP/actions/runs/52840942875)) |
| Hypothèses documentées | Inconnu |
| Cause établie | Le lecteur simulé du test refusait le nouveau document INTENTIONS. L’assertion sans message échouait, et Node 20 tournait sans fin en construisant le message |
| Tentatives de résolution | Reproduction locale en Node 20 |
| Résultats des tentatives | Blocage reproduit en Node 20, absent en Node 22 |
| Solutions inefficaces | Inconnu |
| Solution retenue | Corriger le lecteur simulé et donner un message explicite à l’assertion concernée |
| Correction effectuée | Commit aee50584, fusionné par [#655](https://github.com/Patricked-code/MCP/pull/655) |
| Validation | CI réussie en 2 minutes ([52843491851](https://github.com/Patricked-code/MCP/actions/runs/52843491851)) |
| Conditions de réapparition | Tout `assert.ok(expr)` sans message sous Node 20, lorsque l'erreur est capturée en amont |
| Mesures préventives | Suites exécutées en Node 20 avant publication. Les autres assertions sans message ne sont pas inventoriées |
| État actuel | Résolu |
| Références | [#655](https://github.com/Patricked-code/MCP/pull/655) |

### INC-002 — Pagination manquante sur le canal #430

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-002 |
| Date de détection | 2026-12-19 |
| Contexte | Lecture des commentaires de l'issue #430 (canal de communication bidirectionnelle) |
| Opération concernée | `gh api repos/…/issues/430/comments` — lecture des instructions ChatGPT |
| Symptôme | Instructions récentes introuvables ; l'agent répond sur des messages anciens |
| Erreur constatée | L'API retourne 100 commentaires par page ; le canal en contenait 140+ ; la 2e page n'était pas lue |
| Source de preuve | Inconnu : CP-016 ne mentionne pas cet incident. Récit de session, sans trace publique retrouvée |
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
| Références | Inconnu |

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
| Résultats des tentatives | Accès rétabli après reconnexion lors des reprises documentées. Aucune solution automatique connue |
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
| Erreur constatée | L’identifiant du chantier accompagne toute réponse. Les tests le prenaient pour une preuve de reconnaissance |
| Source de preuve | Message relay (session `session_01USXbAW9GudxYVVtdRb9fLz`), PR [#685](https://github.com/Patricked-code/MCP/pull/685) |
| Impact | Tests D, E, F de §35 considérés à tort comme passants ; fausse confiance dans la résolution |
| Hypothèses documentées | Inconnu |
| Cause établie | Le champ `continuityId` est constant dans la réponse. Le lecteur ne disposait d’aucun champ de reconnaissance pour un checkpoint, une PR ou un commit, et les tests n’avaient pas de requête témoin |
| Tentatives de résolution | Tests A à G rejoués avec une requête inventée |
| Résultats des tentatives | La requête inventée donnait le même identifiant. D, E et F n’étaient pas reconnus |
| Solutions inefficaces | Inconnu |
| Solution retenue | Champ `entryPoint` fondé sur une correspondance exacte, avec sa source, et requêtes témoins dans les tests |
| Correction effectuée | PR [#685](https://github.com/Patricked-code/MCP/pull/685), publication `916a149b` |
| Validation | Après correction : requêtes inventées → entryPoint nul ; requêtes valides (A-F) → résolution correcte |
| Conditions de réapparition | Test de reconnaissance sans requête témoin |
| Mesures préventives | Tests témoins obligatoires dans la suite Discovery (requêtes inventées = entryPoint nul) |
| État actuel | Résolu |
| Références | [#685](https://github.com/Patricked-code/MCP/pull/685), publication `916a149b`, [CP-091](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8247223621) |

### INC-005 — Drift documentaire post-déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-005 |
| Date de détection | 2026-12-24 |
| Contexte | Audit indépendant ChatGPT sur les quatre chantiers après multiples fusions et déploiements |
| Opération concernée | Vérification de l’état de production versionné après déploiement |
| Symptôme | `PRODUCTION_STATE.json` décrivait encore le commit b89b125 alors que `main` était à 8e65a058 |
| Erreur constatée | Références de commit et version d’état dépassées dans `PRODUCTION_STATE.json` |
| Source de preuve | [CP-063](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8030270860), [CP-064](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8030492448), [#571](https://github.com/Patricked-code/MCP/pull/571) |
| Impact | État documentaire en écart avec la production |
| Hypothèses documentées | Inconnu |
| Cause établie | Inconnu |
| Tentatives de résolution | Correction par [#571](https://github.com/Patricked-code/MCP/pull/571) |
| Résultats des tentatives | État aligné, déploiement 51569624327 réussi |
| Solutions inefficaces | Inconnu |
| Solution retenue | Correction des références. La mise à jour automatique après déploiement est une fonction distincte |
| Correction effectuée | [#571](https://github.com/Patricked-code/MCP/pull/571), commit 3bc112b4 |
| Validation | CP-064 : état global et documentation alignés, version 1870 |
| Conditions de réapparition | Mise à jour automatique bloquée, comme le 31 décembre 2026 avec [#681](https://github.com/Patricked-code/MCP/pull/681#issuecomment-8247218039), fusionnée depuis |
| Mesures préventives | Contrôler l’étape `finalize-documentation` après chaque déploiement. `npm run docs:check` ne mesure pas cet écart |
| État actuel | Résolu |
| Références | CP-063, CP-064, #571, #681 |

### INC-006 — Donnée personnelle dans une version de travail de MISSION.md

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-006 |
| Date de détection | 2026-12-31 |
| Contexte | Relecture d’une contribution avant fusion |
| Opération concernée | Rédaction initiale du document d'identité du chantier |
| Symptôme | Donnée personnelle présente dans une version de travail du document |
| Erreur constatée | Une donnée personnelle avait été ajoutée à une version de travail |
| Source de preuve | Relecture de [#668](https://github.com/Patricked-code/MCP/pull/668) |
| Impact | Limité à la version de travail. Les versions du document présentes sur `main` n’en contiennent pas |
| Hypothèses documentées | Inconnu |
| Cause établie | Rédaction sans contrôle de confidentialité préalable |
| Tentatives de résolution | Retrait avant fusion |
| Résultats des tentatives | Donnée absente de la version fusionnée |
| Solutions inefficaces | Inconnu |
| Solution retenue | Suppression des données personnelles + rappel de la règle « aucun secret ni donnée sensible dans Git » |
| Correction effectuée | Retrait dans [#668](https://github.com/Patricked-code/MCP/pull/668) avant sa fusion |
| Validation | Fichier relu après correction : aucune donnée personnelle restante |
| Conditions de réapparition | Rédaction de documents sans vérification de confidentialité |
| Mesures préventives | Vérification systématique de confidentialité avant commit de documents d'identité de chantier |
| État actuel | Résolu sur `main` |
| Références | [#668](https://github.com/Patricked-code/MCP/pull/668) |

### INC-007 — Documents de connaissance non classés, contrôle documentaire en échec

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-007 |
| Date de détection | 2026-12-17 |
| Contexte | Branche de connaissance `mcp/state/current` |
| Opération concernée | `Docs check` de la CI |
| Symptôme | Contrôle en échec, étapes suivantes ignorées |
| Erreur constatée | `markdown_inventory_drift` et `markdown_count_drift` : 296 fichiers déclarés, 303 réels |
| Source de preuve | [7796309965](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796309965), [7797874257](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797874257) |
| Impact | Aucune certification possible par la CI sur la branche |
| Hypothèses documentées | Inconnu |
| Cause établie | `classifyMarkdownPath` ne reconnaissait pas `knowledge/`, et le générateur refuse les fichiers non classés |
| Tentatives de résolution | Lecture des journaux, puis PR de validation séparée |
| Résultats des tentatives | 296 catégories préservées, inventaire de 303 exact |
| Solutions inefficaces | Inconnu |
| Solution retenue | Classer les sept fichiers et régénérer l’inventaire |
| Correction effectuée | [#530](https://github.com/Patricked-code/MCP/pull/530) |
| Validation | [7797989925](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7797989925) : inconnus toujours refusés |
| Conditions de réapparition | Nouveau Markdown sans classement |
| Mesures préventives | Test ciblé ajouté par la PR |
| État actuel | Résolu |
| Références | [#530](https://github.com/Patricked-code/MCP/pull/530) |

### INC-008 — WORK_CONTEXT absent de la publication automatique

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-008 |
| Date de détection | 2026-12-19 |
| Contexte | Publication de la connaissance |
| Opération concernée | `buildBundle()` de `scripts/knowledge-projection.mjs` |
| Symptôme | Champs dépassés dès que `main` avance |
| Erreur constatée | `WORK_CONTEXT.json` conservé mais jamais régénéré |
| Source de preuve | [7872079088](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872079088), [#543](https://github.com/Patricked-code/MCP/pull/543) |
| Impact | Contexte des PR inexact pour la reprise |
| Hypothèses documentées | Inconnu |
| Cause établie | Le publieur produisait `GITHUB_WORK_INDEX` et jamais `WORK_CONTEXT` |
| Tentatives de résolution | Champ `draft` ajouté aux 48 entrées, puis correction du publieur |
| Résultats des tentatives | Le correctif des données ne traitait pas la cause |
| Solutions inefficaces | Corriger seulement les données publiées |
| Solution retenue | Générer le fichier à chaque publication |
| Correction effectuée | [#543](https://github.com/Patricked-code/MCP/pull/543) |
| Validation | [7872337584](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7872337584) : CI réussie |
| Conditions de réapparition | Fichier publié sans générateur |
| Mesures préventives | Test de génération ajouté par la PR |
| État actuel | Résolu |
| Références | [#543](https://github.com/Patricked-code/MCP/pull/543) |

### INC-009 — Lecteur Discovery et graphe Mermaid en désaccord

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-009 |
| Date de détection | 2026-12-19 |
| Contexte | Lecteur publié sur `mcp/state/current` |
| Opération concernée | `query.test.mjs`, tests 14 et 31 |
| Symptôme | 30 tests réussis sur 31, puis 29 sur 31 après la fusion de #552 |
| Erreur constatée | Libellé et statut du checkpoint différents entre le rendu et le lecteur |
| Source de preuve | [7875594622](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7875594622), [7935846926](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935846926), [7942778423](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942778423) |
| Impact | Publication non conforme au lecteur |
| Hypothèses documentées | Inconnu |
| Cause établie | Le publieur produisait un libellé dynamique, le lecteur gardait `CP-004` et `TO_DO` en dur |
| Tentatives de résolution | Quatre correctifs successifs : [#554](https://github.com/Patricked-code/MCP/pull/554), [#556](https://github.com/Patricked-code/MCP/pull/556), [#557](https://github.com/Patricked-code/MCP/pull/557), [#558](https://github.com/Patricked-code/MCP/pull/558) |
| Résultats des tentatives | #554 : chemin de reprise faux. #556 : statut encore différent. #557 : sans effet si le libellé est déjà corrigé. #558 : corrigé |
| Solutions inefficaces | #554, #556 et #557 pris seuls |
| Solution retenue | Remplacer le statut indépendamment du libellé |
| Correction effectuée | [#558](https://github.com/Patricked-code/MCP/pull/558) |
| Validation | [7942778423](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7942778423) : #558 fusionnée. [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) : 31 tests sur 31 le 26/12 |
| Conditions de réapparition | Texte en dur dans le lecteur |
| Mesures préventives | Simuler la publication puis lancer `query.test.mjs` |
| État actuel | Résolu |
| Références | [#554](https://github.com/Patricked-code/MCP/pull/554), [#556](https://github.com/Patricked-code/MCP/pull/556), [#557](https://github.com/Patricked-code/MCP/pull/557), [#558](https://github.com/Patricked-code/MCP/pull/558) |

### INC-010 — Publication bloquée par la taille d’un index

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-010 |
| Date de détection | 2026-12-26 |
| Contexte | Publication de la connaissance |
| Opération concernée | Étape `generate` |
| Symptôme | Publications en échec |
| Erreur constatée | `INDEX_DIGEST_INVALID` |
| Source de preuve | [8085803635](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8085803635), [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) |
| Impact | Connaissance publiée en retard de 42 commits sur `main` |
| Hypothèses documentées | Inconnu |
| Cause établie | La condition confondait la limite de 8 Mio et l’empreinte |
| Tentatives de résolution | Test en échec d’abord, puis compaction sans perte |
| Résultats des tentatives | `ARCHITECTURE_INDEX` ramené à 6 231 319 octets |
| Solutions inefficaces | Inconnu |
| Solution retenue | Compacter seulement les JSON au-dessus de la limite |
| Correction effectuée | [#613](https://github.com/Patricked-code/MCP/pull/613) |
| Validation | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515) : publication réussie |
| Conditions de réapparition | Index compacté qui dépasse encore 8 Mio |
| Mesures préventives | Limite et contrôle d’empreinte conservés |
| État actuel | Résolu |
| Références | [#613](https://github.com/Patricked-code/MCP/pull/613) |

### INC-011 — Empreinte fausse dans le manifeste publié

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-011 |
| Date de détection | 2026-12-26 |
| Contexte | Manifeste de `knowledge/` |
| Opération concernée | Contrôle indépendant des dix empreintes |
| Symptôme | Neuf empreintes sur dix concordent |
| Erreur constatée | `TOOL_SOURCE_LINKS.json` différent de son empreinte |
| Source de preuve | [8102838851](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8102838851) |
| Impact | Intégrité non vérifiable pour un fichier |
| Hypothèses documentées | Inconnu |
| Cause établie | Fichier enrichi après le calcul de son empreinte. Le lecteur ne vérifiait que sept entrées |
| Tentatives de résolution | Lecteur étendu par #615, contrôle du publieur par #616 |
| Résultats des tentatives | Neuf sur dix, puis dix sur dix |
| Solutions inefficaces | Inconnu |
| Solution retenue | Contrôler le manifeste après enrichissement |
| Correction effectuée | [#616](https://github.com/Patricked-code/MCP/pull/616) |
| Validation | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515) : dix sur dix |
| Conditions de réapparition | Enrichissement après calcul de l’empreinte |
| Mesures préventives | Dix entrées vérifiées par le lecteur |
| État actuel | Résolu |
| Références | [#615](https://github.com/Patricked-code/MCP/pull/615), [#616](https://github.com/Patricked-code/MCP/pull/616) |

### INC-012 — Certificat TLS expiré pendant un déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-012 |
| Date de détection | 2026-12-28 |
| Contexte | Governed Deploy après #636 |
| Opération concernée | Étape 4 du déploiement |
| Symptôme | Déploiement arrêté, clôture documentaire ignorée |
| Erreur constatée | curl 60 : certificat expiré |
| Source de preuve | [8165500266](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165500266) |
| Impact | Production de #636 non prouvée ce jour-là, connexions MCP refusées |
| Hypothèses documentées | Inconnu |
| Cause établie | Certificat expiré. Raison du non-renouvellement inconnue |
| Tentatives de résolution | Inconnu |
| Résultats des tentatives | Inconnu |
| Solutions inefficaces | Inconnu |
| Solution retenue | Rétablissement par l’administration autorisée |
| Correction effectuée | Inconnu |
| Validation | [8227500630](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227500630) : lectures et déploiement réussis le 30/12 |
| Conditions de réapparition | Inconnu |
| Mesures préventives | Inconnu |
| État actuel | Rétabli, cause du non-renouvellement inconnue |
| Références | [52392942534](https://github.com/Patricked-code/MCP/actions/runs/52392942534) |

### INC-013 — Régression d’affichage du cockpit avant fusion

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-013 |
| Date de détection | 2026-12-30 |
| Contexte | Développement de #650 |
| Opération concernée | Tests du cockpit |
| Symptôme | Tests initiaux en échec |
| Erreur constatée | Initialisation CSS et constante dupliquée |
| Source de preuve | [8227903158](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227903158) |
| Impact | Aucun en production : corrigé avant fusion |
| Hypothèses documentées | Inconnu |
| Cause établie | Constante dupliquée et initialisation CSS |
| Tentatives de résolution | Deux exécutions de CI |
| Résultats des tentatives | Suite complète réussie, 2 439 sur 2 439 |
| Solutions inefficaces | Inconnu |
| Solution retenue | Corriger la PR |
| Correction effectuée | [#650](https://github.com/Patricked-code/MCP/pull/650) |
| Validation | [8227903158](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8227903158) |
| Conditions de réapparition | Inconnu |
| Mesures préventives | Inconnu |
| État actuel | Résolu |
| Références | [52792809343](https://github.com/Patricked-code/MCP/actions/runs/52792809343), [#650](https://github.com/Patricked-code/MCP/pull/650) |

### INC-014 — Vues publiées figées

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-014 |
| Date de détection | 2026-12-31 |
| Contexte | Vues d’architecture et d’outils |
| Opération concernée | Publication de la connaissance |
| Symptôme | 231 modules affichés pour 274 réels |
| Erreur constatée | Vues inchangées depuis le 17/12 |
| Source de preuve | [8245306534](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245306534) |
| Impact | Lecture d’une architecture dépassée |
| Hypothèses documentées | Inconnu |
| Cause établie | Le publieur ne régénérait pas ces deux vues |
| Tentatives de résolution | Fonction `renderCodeViews` |
| Résultats des tentatives | Rendu identique aux premiers fichiers publiés |
| Solutions inefficaces | Inconnu |
| Solution retenue | Régénérer les vues à chaque publication |
| Correction effectuée | [#673](https://github.com/Patricked-code/MCP/pull/673) |
| Validation | Trois tests ajoutés |
| Conditions de réapparition | Vue publiée sans générateur |
| Mesures préventives | Tests de rendu dans la PR |
| État actuel | Résolu |
| Références | [#673](https://github.com/Patricked-code/MCP/pull/673) |

### INC-015 — Clôture documentaire en échec à chaque déploiement

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-015 |
| Date de détection | 2026-12-27 |
| Contexte | Governed Deploy |
| Opération concernée | Job `documentary-closure` |
| Symptôme | Job en échec, déploiement technique réussi |
| Erreur constatée | `DOCUMENTARY_CLOSURE_BLOCKED` |
| Source de preuve | [8132053515](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8132053515), [8237596653](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8237596653), [53027146143](https://github.com/Patricked-code/MCP/actions/runs/53027146143) |
| Impact | Clôture automatique indisponible |
| Hypothèses documentées | Inconnu |
| Cause établie | 20 obligations de trois autres chantiers, aucune OSINT. Le workflow exige aussi un état ATTESTED que le script ne produit pas |
| Tentatives de résolution | Lecture du rapport |
| Résultats des tentatives | Inconnu |
| Solutions inefficaces | Inconnu |
| Solution retenue | Inconnu |
| Correction effectuée | Inconnu |
| Validation | Inconnu |
| Conditions de réapparition | Chaque déploiement tant que les obligations restent ouvertes |
| Mesures préventives | Inconnu |
| État actuel | Ouvert, hors du périmètre OSINT |
| Références | [8237596653](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8237596653) |

### INC-016 — Bilan des sections 21 à 36 déclaré complet sans preuve suffisante

| Champ | Valeur |
| --- | --- |
| Identifiant | INC-016 |
| Date de détection | 2026-12-31 |
| Contexte | Bilan du mandat complémentaire |
| Opération concernée | Statuts de `__EVIDENCE_INDEX.md` |
| Symptôme | 16 sections sur 16 déclarées couvertes |
| Erreur constatée | Lacunes écrites dans les tableaux eux-mêmes |
| Source de preuve | [8255078792](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8255078792), [8255124474](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8255124474) |
| Impact | Avancement surestimé, corrigé avant fusion |
| Hypothèses documentées | Inconnu |
| Cause établie | Présence d’un tableau prise pour une couverture |
| Tentatives de résolution | Relecture croisée et comparaison aux sources |
| Résultats des tentatives | Six sections remises en partiel |
| Solutions inefficaces | Inconnu |
| Solution retenue | Rectifier le bilan et citer une preuve par valeur |
| Correction effectuée | [8255124474](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8255124474), [#691](https://github.com/Patricked-code/MCP/pull/691) |
| Validation | 10 sections couvertes, 6 partielles |
| Conditions de réapparition | Statut écrit sans source ouverte |
| Mesures préventives | Contrôle par script des PR, fichiers et outils cités |
| État actuel | Résolu |
| Références | [#691](https://github.com/Patricked-code/MCP/pull/691), [#695](https://github.com/Patricked-code/MCP/pull/695) |

---

## Bilan des sections 21 à 36 du mandat complémentaire

Mandat daté du 19 décembre 2026 (suffixe `20261217-01`). Comparaison de chaque section au texte du mandat et au patrimoine matériellement livré sur `main` et `mcp/state/current`. Aucun extrait du mandat n'est reproduit (dépôt public). Le corpus complémentaire du 25 décembre n'a pas été comparé séparément. Évaluation au 31 décembre 2026, HEAD `main` : `14a7fadc`.

| § | Objet | État | Preuves | Écart |
| --- | --- | --- | --- | --- |
| 21 | Auto-documentation du chantier | COVERED | 15 documents versionnés sous `docs/projects/…/WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01/`, START_HERE, CONTINUITY, EVIDENCE_INDEX, SOURCE_OF_TRUTH. Issue #529 (88+ CP). Discovery engine retrouve le chantier par identifiant permanent. | Aucun écart significatif. |
| 22 | Capitalisation continue (44 types d'événements) | COVERED | CP-001 à CP-089 sur #529 couvrent ajouts, corrections, fusions, déploiements, tests, observations, réconciliations, transmissions, décisions et autorisations. 77 tests exploitation-recipes, 79 tests publisher, 40 tests Discovery. PRs #536..#682 documentent chaque intervention. Catalogue structuré des 44 types dans EVIDENCE_INDEX, chacun confronté à au moins un exemple prouvé. | Aucun écart significatif. |
| 23 | Fiche d'identité longue (7 catégories, 107 champs) | PARTIAL | `__MISSION.md` porte la fiche structurée (Identité 17, Finalité 10, Gouvernance 13, Architecture 22). Confrontation exhaustive ci-dessous : 105/107 champs renseignés, 2 partiels (Tâches et Activités dans RÉALISATION). Certains champs marqués « Renseigné » n'ont qu'un renvoi général. | 2/107 partiels (Tâches, Activités). Plusieurs renvois généraux à vérifier individuellement. |
| 24 | Traçabilité des conversations et intervenants | COVERED | `__AGENTS.md` identifie les intervenants autorisés. CP sur #529 portent session, plateforme et intervenant. FLOW_ID permanent `WT-MCP-…-COMMUNICATION` documenté. CP-087/088 portent les sessions relay. | Les `providerConversationRef` privés ne sont pas publiés (conforme à la règle de confidentialité du mandat). |
| 25 | Traçabilité des instructions et décisions | PARTIAL | `__DECISIONS.md` porte les décisions d'architecture. 6 niveaux de distinction sur 8 illustrés par une preuve. 21 éléments sur 22 documentés pour D01. | Décision validée et certification sans preuve propriétaire. Sept décisions confrontées aux 22 éléments, avec des inconnus. Les 18 décisions du graphe sont rattachées à leur source, 14 à un commentaire précis. Justification, conséquences et preuve d'application restent à confronter. Les comptes rendus d'agents ne constituent pas des autorisations ou certifications formelles. Couverture réelle inégale selon les cas. |

### §25 — Confrontation : 8 niveaux de distinction et 22 éléments par instruction/décision

**A. Les 8 niveaux de distinction (demande → certification)**

Le mandat exige de distinguer : demande initiale, proposition, décision validée, instruction applicable, autorisation, réalisation, vérification, certification.

| # | Niveau | Définition mandat | Exemple prouvé | Preuve |
|---|---|---|---|---|
| 1 | Demande initiale | Le besoin exprimé | Mandat OSINT 36 sections transmis par le propriétaire | Issue [#529](https://github.com/Patricked-code/MCP/issues/529), commentaire initial |
| 2 | Proposition | L'approche soumise | Architecture Discovery proposée : graphe structuré + publisher + query engine | D01 dans `__DECISIONS.md` (17/12/2026) |
| 3 | Décision validée | L'arbitrage propriétaire | Inconnu pour D01 : aucun arbitrage propriétaire explicite retrouvé | [7943182459](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943182459) confirme la fin de la construction sous conditions. Il ne valide pas une architecture. |
| 4 | Instruction applicable | La règle en vigueur | « Réutiliser la publication planifiée et isoler la surveillance » (30/12/2026) | Décisions de mise en œuvre du 30/12/2026 dans `__DECISIONS.md`, sans identifiant propre |
| 5 | Autorisation | Le droit d'exécuter | Autorisation propriétaire conditionnelle de fusion de la PR #552 | [7935383956](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7935383956). Il ne porte pas sur la PR #559. |
| 6 | Réalisation | L'implémentation effective | PR [#687](https://github.com/Patricked-code/MCP/pull/687) : §28 registry + §22 catalogue | Commit `6e6159d7` fusionné sur main |
| 7 | Vérification | Le contrôle de conformité | CI validate + CodeQL + Analyze (actions + JS/TS) | 4/4 checks SUCCESS sur chaque PR |
| 8 | Certification | L'attestation terminale | Inconnu pour les sections 21 à 36 : aucune certification propriétaire | [8247642534](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8247642534) est un compte rendu d'agent |

Démonstration de non-confusion : la demande #529 (niveau 1) n'est pas la réalisation PR #687 (niveau 6). L'autorisation de fusion (niveau 5) n'est pas l'exécution CI (niveau 7). L'exécution CI verte (niveau 7) n'est pas une certification (niveau 8).

**B. Les 22 éléments par instruction/décision**

Exemple de référence : décision D01 (architecture du framework de connaissance).

| # | Élément requis | Couverture | Source de preuve |
|---|---|---|---|
| 1 | Identifiant existant | D01 | `__DECISIONS.md` |
| 2 | Date et heure connues | 17/12/2026 | `__DECISIONS.md` |
| 3 | Auteur identifiable | Propriétaire (initiateur du mandat) | Issue #529 |
| 4 | Source | Mandat OSINT §01 (activation) | Fichier mandat, lignes 1-30 |
| 5 | Objectif concerné | Construction du framework de connaissance | `__INTENTIONS.md` |
| 6 | Formulation applicable | « Architecture du framework de connaissance : graphe structuré… » | D01, `__DECISIONS.md` |
| 7 | Décision | Adopter graphe + indexation JSON + Discovery + certification par lots | D01 |
| 8 | Portée | Chantier WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 | `__MISSION.md` |
| 9 | Justification explicite | Besoin de continuité, de navigation et de certification reproductible | `__INTENTIONS.md`, #529 |
| 10 | Contraintes | Branche permanente distincte de main ; jamais déployée | `__DECISIONS.md`, CLAUDE.md |
| 11 | Conséquences | Création de `mcp/state/current`, du publisher et de `query.mjs` | PRs #536-#558 |
| 12 | Travaux déclenchés | LOT-00 à LOT-19 (20 lots) | `__IMPLEMENTATION_PLAN.md` |
| 13 | Travaux modifiés | Extension §21-§36 (maintenance complémentaire) | CP-067+ sur #529 |
| 14 | Travaux abandonnés | Aucun lot abandonné | `__TASKS.md` |
| 15 | État d'application | APPLIQUÉE | TC-35 PASS, 34/35 TCs |
| 16 | Preuve d'application | CI, PRs, CPs, Governed Deploy | #529 checkpoints, PRs fusionnées |
| 17 | Instruction précédente | Aucune (décision initiale) | — |
| 18 | Instruction complémentaire | D02 (résolution de lacune documentaire, 19/12/2026) | `__DECISIONS.md` |
| 19 | Instruction remplacée | Aucune pour D01 | — |
| 20 | Instruction de correction | Inconnu — D03 concerne le rattachement PCCPP/UNIMAP par alias (30/12/2026), pas une correction de D01 | `__DECISIONS.md` |
| 21 | Référence de la décision applicable | D01 reste applicable | `__DECISIONS.md` |
| 22 | Historique des évolutions | D01 → D02 → D03 → décisions du 30/12/2026 | Filiation dans `__DECISIONS.md` |

**Résultat :** 21 éléments sur 22 documentés pour D01, un inconnu (instruction de correction).

**C. Les six autres décisions de `__DECISIONS.md`**

Les quatre décisions de mise en œuvre du 30/12/2026 n'ont pas d'identifiant propre. Elles sont notées a à d, dans leur ordre d'apparition.

| # | Élément | D02 | D03 | 30/12 a | 30/12 b | 30/12 c | 30/12 d |
|---|---|---|---|---|---|---|---|
| 1 | Identifiant | D02 | D03 | Aucun | Aucun | Aucun | Aucun |
| 2 | Date et heure (UTC) | 19/12, fusion 02:29 | 30/12, fusion 20:42 | 30/12, fusion 20:19 | 30/12, fusion 20:19 | 30/12, fusion 20:19 | 30/12, fusion 20:19 |
| 3 | Auteur | Session d'agent | Session d'agent | Session d'agent | Session d'agent | Session d'agent | Session d'agent |
| 4 | Source | [#536](https://github.com/Patricked-code/MCP/pull/536) | [#651](https://github.com/Patricked-code/MCP/pull/651) | [#650](https://github.com/Patricked-code/MCP/pull/650) | [#650](https://github.com/Patricked-code/MCP/pull/650) | [#650](https://github.com/Patricked-code/MCP/pull/650) | [#650](https://github.com/Patricked-code/MCP/pull/650) |
| 5 | Objectif | Identifiant résolu par Rejoin | PCCPP et UNIMAP résolus par Rejoin | Même ID, même preuve | Une seule action courante | Détecter les changements de sources | Ne pas étendre une ancienne recette |
| 6 | Formulation applicable | `__DECISIONS.md` | `__DECISIONS.md` | `__DECISIONS.md` | `__DECISIONS.md` | `__DECISIONS.md` | `__DECISIONS.md` |
| 7 | Décision | Créer les 14 documents sur `main` | Alias plutôt que nouveaux dossiers | Garder #529 et ses 14 documents | SUIVI fait autorité, tiret long accepté | Source modifiée = signal à examiner | TC-35 et CP-046 restent historiques |
| 8 | Portée | Dossier #529 | Alias du dossier #529 | Cockpit et dossier | Lecture du checkpoint | Publication planifiée | Certification |
| 9 | Justification | Identifiant introuvable | Éviter de dupliquer les autorités | Inconnu | Format constaté dans CP-077 | Inconnu | Nouveau périmètre à recetter |
| 10 | Contraintes | Ni binding ni tâche fabriqués | États distincts, de décidé à certifié | Chemin fixe sur `main` | Travaux documentaires seulement | Ni code de PR ni brouillon promu | Recette propre exigée |
| 11 | Conséquences | 310 fichiers inventoriés au lieu de 296 | Champ `requestedAlias` | Contrat et tests à modifier avec la cohorte | Filtres des autres périmètres conservés | Surveillance isolée | Recette du cockpit encore due |
| 12 | Travaux déclenchés | [#536](https://github.com/Patricked-code/MCP/pull/536) | [#651](https://github.com/Patricked-code/MCP/pull/651) | [#650](https://github.com/Patricked-code/MCP/pull/650) | [#650](https://github.com/Patricked-code/MCP/pull/650) | Job `observe-osint-sources` | Recette du cockpit |
| 13 | Travaux modifiés | Inconnu | Inconnu | Inconnu | Inconnu | Inconnu | Inconnu |
| 14 | Travaux abandonnés | Inconnu | Dossiers séparés PCCPP et UNIMAP | Inconnu | Inconnu | Inconnu | Inconnu |
| 15 | État d'application | Appliquée | Appliquée | Appliquée | Appliquée | Appliquée | En cours |
| 16 | Preuve d'application | Commit 3d7cd74c | `tests/missionContinuityTool.test.ts` | `tests/cockpitOsint.test.ts` | Rejoin renvoie le dernier checkpoint titré | Run [52914281865](https://github.com/Patricked-code/MCP/actions/runs/52914281865) | Aucune : recette du propriétaire attendue |
| 17 | Instruction précédente | D01 | D02 | Inconnu | Inconnu | Inconnu | Inconnu |
| 18 | Instruction complémentaire | D03 | Inconnu | Inconnu | Inconnu | Inconnu | Inconnu |
| 19 | Instruction remplacée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée |
| 20 | Instruction de correction | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée | Aucune retrouvée |
| 21 | Décision applicable | En vigueur | En vigueur | En vigueur | En vigueur | En vigueur | En vigueur |
| 22 | Historique | Commit 3d7cd74c | Commit 5ce34e55 | Commit b4db02cd | Commit b4db02cd | Commit b4db02cd | Commit b4db02cd |

**Résultat :** les 22 éléments sont confrontés pour les sept décisions. Éléments inconnus : 1 pour D01, 2 pour D02, 2 pour D03, 5, 4, 5 et 4 pour les décisions a à d. Aucune des sept n'a de validation propriétaire explicite retrouvée. Les 18 décisions du graphe publié suivent. Section partielle.

**D. Les 18 décisions du graphe publié (DEC-01 à DEC-18)**

Source : `EXPERIENCE_PATHS.json`, publication du commit 31d6111a, et lecture des commentaires cités le 31/12/2026. Heures UTC de publication du commentaire.

| Décision | Formulation | Statut publié | Source | Date | Attribution au propriétaire dans la source | Objectifs | Instructions | Demandes |
|---|---|---|---|---|---|---|---|---|
| DEC-01 | Connaissance universelle, pas un chantier particulier | ACTIVE | [7793686323](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793686323) | 17/12 03:12 | Non retrouvé | OBJ-01, OBJ-02, OBJ-03 | Aucun | MSG-01 |
| DEC-02 | mcp/state/current, exposition permanente non déployable | ACTIVE | [7793686323](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793686323) | 17/12 03:12 | Non retrouvé | OBJ-01, OBJ-05 | REQ-04 | Aucun |
| DEC-03 | Capitaliser méthodes et expériences, pas seulement résultats | ACTIVE | [7793588819](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793588819) | 17/12 03:07 | Mandat | OBJ-02, OBJ-03 | Aucun | MSG-02 |
| DEC-04 | Hiérarchie initiale sous #441 | SUPERSEDED | [7793741496](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793741496) | 17/12 03:14 | Mandat | OBJ-04 | Aucun | MSG-04 |
| DEC-05 | Chantier technique autonome, parent projet MCP, autorité #529 | ACTIVE | [7793863809](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793863809) | 17/12 03:21 | Décision | OBJ-04 | REQ-01 | MSG-05 |
| DEC-06 | Identifiant permanent conservé; pas de registre runtime concurrent | ACTIVE | [7793956737](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7793956737) | 17/12 03:26 | Non retrouvé | OBJ-04 | REQ-05, REQ-06, REQ-11 | MSG-03, MSG-06 |
| DEC-07 | Préservation, réutilisation, enrichissement différentiel | ACTIVE | #529 sans commentaire précis | Inconnue | Inconnu | OBJ-01, OBJ-02, OBJ-03, OBJ-05, OBJ-06 | REQ-02, REQ-03, REQ-07 | Aucun |
| DEC-08 | MCPWork 00–10 = source de méthode, pas processus universel | ACTIVE | [7336100128](https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336100128) | 2/12 05:36 | Directive, sur l'étape 00 seulement | OBJ-02, OBJ-03 | REQ-12 | Aucun |
| DEC-09 | Traçabilité relationnelle profonde et Mermaid continu | REQUESTED_CURRENT_TURN | [7794123099](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794123099) | 17/12 03:35 | Mandat | OBJ-04, OBJ-06 | REQ-10 | MSG-07 |
| DEC-10 | Distinguer réalisé, prévu, restant, candidat, bloqué et non vérifié | ACTIVE | #529 sans commentaire précis | Inconnue | Inconnu | OBJ-04, OBJ-06 | REQ-09 | Aucun |
| DEC-11 | Ne publier que sources publiques; ne pas exporter secrets ou liens privés | ACTIVE | #529 sans commentaire précis | Inconnue | Inconnu | OBJ-04, OBJ-06 | Aucun | Aucun |
| DEC-12 | Conserver les admissions, propriétaires et gates natives | ACTIVE | #529 sans commentaire précis | Inconnue | Inconnu | OBJ-05, OBJ-06 | REQ-08 | Aucun |
| DEC-13 | Maillage universel cumulatif, multi-échelle, continu et extensible; traçabilité de chaque relation | REQUESTED_CURRENT_TURN | [7794475462](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7794475462) | 17/12 03:54 | Mandat | OBJ-01, OBJ-02, OBJ-04, OBJ-05, OBJ-06 | REQ-13 | MSG-08 |
| DEC-14 | Autorité exclusive #529, continuité sans déviation | ACTIVE | [7795219814](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795219814) | 17/12 04:33 | Instruction citée | OBJ-04 | REQ-14 | MSG-09 |
| DEC-15 | Traçabilité intégrale des interventions observables | ACTIVE | [7795258280](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795258280) | 17/12 04:35 | Décision citée | OBJ-04, OBJ-06 | REQ-15 | MSG-10 |
| DEC-16 | Capitaliser la propre histoire de construction et les références candidates GRT/GSCC | ACTIVE | [7795700918](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795700918) | 17/12 05:00 | Exigence | OBJ-02, OBJ-04 | REQ-16 | MSG-11 |
| DEC-17 | Matérialiser les registres et l'histoire dans mcp/state/current | ACTIVE | [7795760371](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795760371) | 17/12 05:03 | Demande | OBJ-04, OBJ-06 | REQ-17 | MSG-12 |
| DEC-18 | Sélection explicite EXTERNAL_GOVERNED_RECOVERY pour la reprise #529 | ACTIVE | [7796165372](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796165372) | 17/12 05:25 | Choix explicite | OBJ-04, OBJ-06 | REQ-18 | MSG-13 |

**Couverture des éléments :**

- Identifiant, formulation et statut : 18 sur 18.
- Commentaire source précis : 14 sur 18. DEC-07, DEC-10, DEC-11 et DEC-12 ne citent que l'issue #529.
- Date enregistrée dans le registre : 7 sur 18.
- Objectif relié : 18 sur 18. Instruction reliée : 14 sur 18. Demande reliée : 12 sur 18.
- Attribution au propriétaire : 10 sur 18, et une partielle (DEC-08). Ces commentaires rapportent la demande du propriétaire. Ils ne valent pas validation formelle de chaque décision.
- Remplacement tracé : DEC-05 remplace DEC-04.
- Justification, conséquences, travaux modifiés ou abandonnés, preuve d'application : absents du registre des décisions, à confronter.

**Résultat :** les 18 décisions sont rattachées à leur source. Section partielle : quatre sources imprécises, 11 dates absentes du registre et des éléments sans champ dédié.

### §23 — Confrontation : fiche d'identité longue (7 catégories, 107 champs)

Le mandat exige une fiche portant 107 champs en 7 catégories. `__MISSION.md` porte déjà la fiche structurée. L'évaluation confronte chaque champ au patrimoine livré.

**IDENTITÉ (17 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Identifiant permanent | `__MISSION.md` : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 | Renseigné |
| 2 | Nom officiel | `__MISSION.md` : MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK | Renseigné |
| 3 | Désignations antérieures | `__MISSION.md` : CP-002 #441, CP-003-A | Renseigné |
| 4 | Alias | `__MISSION.md` : OSINT Framework, Knowledge Framework | Renseigné |
| 5 | Type de chantier | `__MISSION.md` : Chantier technique autonome | Renseigné |
| 6 | Nature | `__MISSION.md` : Framework de connaissance, indexation, découverte, continuité | Renseigné |
| 7 | Description complète | `__MISSION.md` § Finalité + `__SOURCE_OF_TRUTH.md` (493 lignes) | Renseigné |
| 8 | Origine | `__MISSION.md` : Issue #441 | Renseigné |
| 9 | Date de création vérifiée | `__MISSION.md` : 2026-12-17T03:19:47Z | Renseigné |
| 10 | Propriétaire | `__MISSION.md` : Patricked-code | Renseigné |
| 11 | Initiateur identifiable | `__MISSION.md` : Propriétaire via ChatGPT/Claude | Renseigné |
| 12 | Autorité canonique | `__MISSION.md` : Issue #529 | Renseigné |
| 13 | Projet parent | `__MISSION.md` : WT-PROJECT-MCP-001 | Renseigné |
| 14 | Mission associée | `__MISSION.md` : WT-MCP-REGISTRY-RESOLUTION-20261121-01 | Renseigné |
| 15 | Position hiérarchique | `__MISSION.md` : Projet → Mission → #441 → #529 | Renseigné |
| 16 | Références historiques | `__MISSION.md` § Filiation historique (11 jalons) | Renseigné |
| 17 | Identifiants de continuité | `__MISSION.md` : résolvable via mcp_rejoin_continuity | Renseigné |

**17/17 renseignés.**

**FINALITÉ (10 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Besoin initial | `__MISSION.md` | Renseigné |
| 2 | Problème à résoudre | `__MISSION.md` | Renseigné |
| 3 | Objectif fondamental | `__MISSION.md` | Renseigné |
| 4 | Objectifs intermédiaires | `__IMPLEMENTATION_PLAN.md` (20 LOTs) | Renseigné |
| 5 | Objectifs complémentaires | `__MISSION.md` § 29 sujets corpus | Renseigné |
| 6 | Résultats attendus | `__MISSION.md` : 42 tables, 190 champs, mesh ~62K/66K | Renseigné |
| 7 | Résultats obtenus | `__MISSION.md` : 20 LOTs certifiés, TC-35 PASS | Renseigné |
| 8 | Critères de réussite | `__MISSION.md` : 35 TCs, 61 critères LOT | Renseigné |
| 9 | Conditions de livraison | `__MISSION.md` : section 19 du mandat | Renseigné |
| 10 | Conditions de maintenance | `__MISSION.md` : publisher auto-enrichit | Renseigné |

**10/10 renseignés.**

**GOUVERNANCE (13 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Instructions applicables | `__MISSION.md` : CLAUDE.md, AGENTS.md, mandat 36 sections | Renseigné |
| 2 | Décisions du propriétaire | `__DECISIONS.md` : D01, D02, D03, décisions 30/12 | Renseigné |
| 3 | Autorisations attestées | `__MISSION.md` : fusion gouvernée, déploiement, publication | Renseigné |
| 4 | Restrictions | `__MISSION.md` : pas de deploy mcp/state/current, pas de secrets | Renseigné |
| 5 | Responsabilités | `__AGENTS.md` : intervenants identifiés par session | Renseigné |
| 6 | Propriétaires associés | `__AGENTS.md` + `__DOCUMENT_AUTHORITIES.md` | Renseigné |
| 7 | Domaines de collision | `__MISSION.md` : knowledge/, scripts/…, tests/… | Renseigné |
| 8 | Dépendances externes | `__MISSION.md` : MCP runtime, OAuth | Renseigné |
| 9 | Procédures applicables | `__DOCUMENT_AUTHORITIES.md` + CLAUDE.md § EXTERNAL_GOVERNED_RECOVERY | Renseigné |
| 10 | Conditions d'intervention | CLAUDE.md § reprise obligatoire + `__CONTINUITY.md` | Renseigné |
| 11 | Conditions de revue | PR draft obligatoire, relay review, CI verte | Renseigné |
| 12 | Conditions d'intégration | Governed Deploy, CI validate + validate-knowledge | Renseigné |
| 13 | Conditions de publication | Publisher auto sur push main, branche mcp/state/current | Renseigné |

**13/13 renseignés.**

**ARCHITECTURE (22 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Architecture initiale | `__SOURCE_OF_TRUTH.md` + `__MISSION.md` § Filiation | Renseigné |
| 2 | Architecture cible | `__SOURCE_OF_TRUTH.md` (architecture technique complète) | Renseigné |
| 3 | Architecture actuelle | `__MISSION.md` § Architecture (14 composants) | Renseigné |
| 4 | Architectures historiques | `__MISSION.md` § Filiation (11 jalons reconstruits) | Renseigné |
| 5 | Modules | `__SOURCE_OF_TRUTH.md` : publisher, Discovery, cockpit | Renseigné |
| 6 | Fonctions | `__SOURCE_OF_TRUTH.md` : buildBundle, osintMesh, etc. | Renseigné |
| 7 | Moteurs | `__MISSION.md` : publisher, Discovery engine | Renseigné |
| 8 | Scripts | `__MISSION.md` : knowledge-projection.mjs, query.mjs | Renseigné |
| 9 | Interfaces | `__MISSION.md` : cockpit /cockpit/osint, CLI query.mjs | Renseigné |
| 10 | Entrées | `__MISSION.md` : START_HERE.md, CURRENT_STATE.json | Renseigné |
| 11 | Sorties | OSINT_RELATIONS.mmd/.md, EXPERIENCE_PATHS.json, README.md | Renseigné |
| 12 | Dépendances | package.json (Node 20+), GitHub Actions, MCP runtime | Renseigné |
| 13 | Composants | `__SOURCE_OF_TRUTH.md` (détail technique) | Renseigné |
| 14 | Workflows | .github/workflows/mcp-ci.yml, observe-osint-sources | Renseigné |
| 15 | Registres | EVIDENCE_INDEX, INC-001..006, CP-001..093 | Renseigné |
| 16 | Modèles de données | OSINT_RELATIONS.md (42 tables ER, 190 champs, 55 FK) | Renseigné |
| 17 | Tables | 42 tables dans OSINT_RELATIONS.md | Renseigné |
| 18 | Relations | 53 types matérialisés dans OSINT_RELATIONS.mmd | Renseigné |
| 19 | Mécanismes de validation | CI (validate, validate-knowledge, CodeQL), tests (40+57+65+) | Renseigné |
| 20 | Mécanismes d'actualisation | Publisher auto-enrichit sur push main | Renseigné |
| 21 | Mécanismes de reprise | `__CONTINUITY.md` : commandes de reprise, mcp_rejoin_continuity | Renseigné |
| 22 | Sources de connaissance | 87 SOURCE dans OSINT_RELATIONS.mmd + EXPERIENCE_PATHS.json | Renseigné |

**22/22 renseignés.**

**RÉALISATION (17 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Plans | `__IMPLEMENTATION_PLAN.md` : 20 LOTs planifiés | Renseigné |
| 2 | Lots | `__ROADMAP.md` + EXPERIENCE_PATHS.json : LOT-00..LOT-19 | Renseigné |
| 3 | Sous-lots existants | EVIDENCE_INDEX § certification : LOT-18 → 4 sous-critères | Renseigné |
| 4 | Tâches | CP sur #529 : chaque CP porte ses tâches réalisées | Partiel — pas de registre formel des tâches individuelles |
| 5 | Activités | CP portent les activités par lot et par session | Partiel — pas de liste exhaustive structurée |
| 6 | Opérations | PRs (#536..#689) documentent chaque opération | Renseigné |
| 7 | Actions | CPs portent les actions avec preuves | Renseigné |
| 8 | Contributions | `__AGENTS.md` + historique Git (commits par session) | Renseigné |
| 9 | Travaux réalisés | EVIDENCE_INDEX § bilan : 10/16 COVERED, 6 PARTIAL + acquis détaillés | Renseigné |
| 10 | Travaux en cours | `__SUIVI.md` + EVIDENCE_INDEX : 5 sections PARTIAL | Renseigné |
| 11 | Travaux restants | 5 réserves ouvertes (01, 03, 09, 15, 19) | Renseigné |
| 12 | Priorités | `__ROADMAP.md` + Program Backlog ordonnancement | Renseigné |
| 13 | Difficultés | EVIDENCE_INDEX § INC-001..INC-016 (20 champs chacun) | Renseigné |
| 14 | Corrections | PRs de correction (#655, #685, #686) traçables | Renseigné |
| 15 | Décisions techniques | `__DECISIONS.md` : D01, D02, D03, 30/12 | Renseigné |
| 16 | Vérifications | Tests : 40 Discovery + 57 publisher + 65+ recipes | Renseigné |
| 17 | Résultats | TC-35 PASS, 20/20 LOTs certifiés, maintenance active | Renseigné |

**15/17 renseignés, 2/17 partiels** (Tâches et Activités : tracées dans les CPs mais pas de registre formel individuel).

**PREUVES (15 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Issues | #529 (autorité), #441 (origine), #633 (UNIMAP) | Renseigné |
| 2 | Commentaires | 93+ CPs sur #529 | Renseigné |
| 3 | Commits | 46 COMMIT dans OSINT_RELATIONS.mmd | Renseigné |
| 4 | Branches | main, mcp/state/current, claude/great-ptolemy-evwq1b | Renseigné |
| 5 | Pull Requests | 60 PULL_REQUEST dans OSINT_RELATIONS.mmd (#532..#689) | Renseigné |
| 6 | Revues | Relay review sur PRs, review threads GitHub | Renseigné |
| 7 | Exécutions CI | Runs CI documentés dans CPs avec IDs | Renseigné |
| 8 | Logs admissibles | CI logs accessibles via GitHub Actions | Renseigné |
| 9 | Résultats de tests | 40+57+65+ tests documentés par PR et CP | Renseigné |
| 10 | Empreintes | HEAD SHA dans chaque CP (exact-head) | Renseigné |
| 11 | Manifestes | CURRENT_STATE.json, WORK_CONTEXT.json | Renseigné |
| 12 | Artefacts | OSINT_RELATIONS.mmd/.md, EXPERIENCE_PATHS.json | Renseigné |
| 13 | Observations runtime | MCP Live State (V1873+), réconciliation native | Renseigné |
| 14 | Checkpoints | CP-001..CP-093 sur #529 | Renseigné |
| 15 | Références de certification | TC-35 (7943182459), LOT certifications | Renseigné |

**15/15 renseignés.**

**CONTINUITÉ (13 champs)**

| # | Champ | Source | État |
|---|-------|--------|------|
| 1 | Conversations sources accessibles | `__AGENTS.md` : sessions Claude, ChatGPT, relay | Renseigné |
| 2 | Agents intervenants identifiables | `__AGENTS.md` : identifiés par session et plateforme | Renseigné |
| 3 | Contributions par intervenant | CPs portent session et intervenant ; Git history | Renseigné |
| 4 | Dernier intervenant connu | Porté par le dernier checkpoint de #529 | Renseigné |
| 5 | Dernière réalisation matérielle | Portée par `__SUIVI.md` | Renseigné |
| 6 | Dernière preuve | Commits `b538717f` + `d40e1fa9`, PR #689 | Renseigné |
| 7 | Dernier état vérifié | 10/16 COVERED, 6 PARTIAL | Renseigné |
| 8 | Dernier point d'arrêt | Dernier checkpoint de #529 | Renseigné |
| 9 | Prochaine action exacte | `__CONTINUITY.md` + `__SUIVI.md` | Renseigné |
| 10 | Conditions de reprise | `__CONTINUITY.md` : commandes de reprise à froid | Renseigné |
| 11 | Instructions de continuation | `__CONTINUITY.md` + CLAUDE.md § reprise | Renseigné |
| 12 | Dépendances non résolues | 5 réserves ouvertes (01, 03, 09, 15, 19) | Renseigné |
| 13 | Critères de terminaison restants | 6 PARTIAL (§23, §25, §27, §28, §29, §31) + 5 réserves ouvertes | Renseigné |

**13/13 renseignés.**

**Synthèse §23 :** 105/107 champs renseignés, 2/107 partiels (Tâches et Activités dans RÉALISATION : tracées dans les CPs mais sans registre formel individuel). Les 7 catégories du mandat sont couvertes, principalement par `__MISSION.md` (Identité, Finalité, Gouvernance, Architecture), complétées par les 14 documents du dossier, les CPs sur #529 et les artefacts de la branche permanente.

### Confrontation §27 — Capitalisation des méthodes (13 catégories × 26 champs)

**Couverture des 13 catégories du mandat :**

| # | Catégorie mandat | Méthode EXPERIENCE_PATHS correspondante | Statut |
|---|---|---|---|
| 1 | Ajout progressif de fonctionnalités | Ajout additif de capacité | Renseigné |
| 2 | Intégration de fonctions MCP | Liaison cible gouvernée | Renseigné |
| 3 | Intervention chirurgicale | Infrastructure et maintenance | Renseigné |
| 4 | Correction ciblée | Infrastructure et maintenance + Continuité OAuth | Renseigné |
| 5 | Réconciliation | Réconciliation de connaissance | Renseigné |
| 6 | Enrichissement différentiel | Réconciliation de connaissance + Boucle mémoire | Renseigné |
| 7 | Maintenance d'un registre | Boucle mémoire | Renseigné |
| 8 | Résolution d'un conflit | Dispatch multi-agent | Renseigné |
| 9 | Traitement d'une erreur de CI | Infrastructure et maintenance | Renseigné |
| 10 | Reprise après interruption | Continuation autonome + Reprise externe gouvernée | Renseigné |
| 11 | Publication gouvernée | Livraison protégée + Déploiement gouverné universel | Renseigné |
| 12 | Vérification du runtime | Audit de provisionnement + Authentification SSH/OIDC | Renseigné |
| 13 | Reconstitution d'un chantier | Continuation autonome + Exposition GitHub-first | Renseigné |

**13/13 catégories couvertes par au moins une méthode.**

**Couverture des 26 champs par méthode :**

| # | Champ mandat | Source dans EXPERIENCE_PATHS | Statut |
|---|---|---|---|
| 1 | Nature de l'intervention | `title` / `name` | Renseigné |
| 2 | Objectif | Déductible de `terms` et `title` | Renseigné |
| 3 | Contexte | `issueNumbers` + `prNumbers` | Renseigné |
| 4 | Conditions initiales | `steps[0]` | Renseigné |
| 5 | Prérequis | `steps` (conditions d'entrée) | Renseigné |
| 6 | Porte d'entrée | `paths` (fichiers d'entrée) | Renseigné |
| 7 | Parcours d'admission | `steps` (séquence) | Renseigné |
| 8 | Périmètre | `terms` (mots-clés du périmètre) | Renseigné |
| 9 | Méthode employée | `name` + `steps` | Renseigné |
| 10 | Ordre des étapes | `steps` (tableau ordonné) | Renseigné |
| 11 | Composants utilisés | `paths` (fichiers sources) | Renseigné |
| 12 | Fichiers concernés | `paths` + `pathSource` | Renseigné |
| 13 | Fonctions concernées | Dérivable via PRs/commits référencés | Partiel |
| 14 | Outils employés | Dérivable via CPs et PRs | Partiel |
| 15 | Contrôles effectués | `status` + issues/PRs (CI, tests) | Renseigné |
| 16 | Difficultés rencontrées | Dérivable via INC-001..006 et CPs | Partiel |
| 17 | Erreurs observées | Dérivable via INC-001..006 | Partiel |
| 18 | Corrections réalisées | Dérivable via PRs référencées | Partiel |
| 19 | Tests nécessaires | Dérivable via CI et recettes | Partiel |
| 20 | Résultats | `status` (HISTORICAL_* pour 15 méthodes, DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED pour 3, CANDIDATE_NOT_CERTIFIED pour 1 ; aucune certifiée) | Partiel |
| 21 | Références de preuve | `issueNumbers` + `prNumbers` | Renseigné |
| 22 | Conditions de réutilisation | `limits` | Renseigné |
| 23 | Limites d'applicabilité | `limits` | Renseigné |
| 24 | Exceptions connues | Dérivable via `limits` et CPs | Partiel |
| 25 | Risques | Dérivable via INC-001..006 | Partiel |
| 26 | Méthodes à éviter | Dérivable via DECISIONS_LOG et CPs | Partiel |

**Synthèse §27 :** 16 champs sur 26 sont renseignés nativement dans EXPERIENCE_PATHS.json et 10 sont partiels (13, 14, 16 à 20, 24 à 26). Le décompte 14, 1 et 11 publié auparavant était faux. Les 13 catégories du mandat sont couvertes par au moins une méthode parmi les 19 cataloguées.

**Détail des 10 champs partiels par méthode**

Un outil est cité seulement si son nom figure dans le diff d'une PR de la méthode ou dans un fichier que le registre lui rattache. Un incident est cité seulement si une source le relie à la méthode. « Déduit » signale une lecture de la source, pas une affirmation qu'elle contient.

#### M01 — Ajout additif de capacité

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `toolSurfaceAttestation.ts`, catalogue de capacités, contrats, schémas, fingerprints | [#502](https://github.com/Patricked-code/MCP/pull/502), [#504](https://github.com/Patricked-code/MCP/pull/504), [#511](https://github.com/Patricked-code/MCP/pull/511) |
| 14 | Outils employés | `mcp_get_capability_catalogue`, `mcp_get_capability_contract`, `mcp_get_capability_coverage` | `src/tools/currentState.ts` |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Ancrage des 1087 exigences de capacité au programme #235 | [#507](https://github.com/Patricked-code/MCP/pull/507) |
| 19 | Tests nécessaires | `tests/clientToolSurfaceCoverage.test.ts` | [#502](https://github.com/Patricked-code/MCP/pull/502) |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED — 11 noms ajoutés, invocations clientes non attestées | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Les invocations clientes individuelles restent à attester | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Inconnu | Aucune |
| 26 | Méthodes à éviter | Déduit — Ne pas déduire une invocation de la seule présence au catalogue | EXPERIENCE_PATHS `limits` |

#### M02 — File d'attente gouvernée

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `taskDependencyProjection.ts`, `governedTasks.ts` (#510), `capabilityAssessment.ts`, `capabilityAssessmentTools.ts`, `currentState.ts` (#513) | [#510](https://github.com/Patricked-code/MCP/pull/510) (PR non fusionnée), [#513](https://github.com/Patricked-code/MCP/pull/513) (PR non fusionnée) |
| 14 | Outils employés | `mcp_claim_next_governed_task`, `mcp_get_governed_task`, `mcp_transition_governed_task`, `mcp_get_work_queue` | `src/tools/governedTasks.ts` |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Évaluation partagée de capacité et quatre handlers candidats | [#513](https://github.com/Patricked-code/MCP/pull/513) (PR non fusionnée) |
| 19 | Tests nécessaires | `governedTaskTools.test.ts`, `taskDependencyProjection.test.ts` (#510), `capabilityAssessment.test.ts`, `capabilityAssessmentTools.test.ts`, `capabilityCatalogueTools.test.ts` (#513) | [#510](https://github.com/Patricked-code/MCP/pull/510) (PR non fusionnée), [#513](https://github.com/Patricked-code/MCP/pull/513) (PR non fusionnée) |
| 20 | Résultats | CANDIDATE_NOT_CERTIFIED — deux PR candidates non fusionnées (#510, #513), dix ajouts non certifiés runtime | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Aucune certification runtime des dix ajouts | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Pas de certification runtime : fonctionnalité non garantie en production | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Ne pas considérer une PR candidate comme une livraison certifiée | EXPERIENCE_PATHS `limits` |

#### M03 — Restauration serveur S1

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | Inconnu — aucun fichier `src/` dans les PRs de cette méthode | Aucune |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Alignement direct refusé (NO-GO) : HEAD ancien, arbre de travail modifié, runtime divergent | [#29](https://github.com/Patricked-code/MCP/issues/29), [#32](https://github.com/Patricked-code/MCP/issues/32) |
| 17 | Erreurs observées | Provenance d'image incomplète et runtime divergent de `main` | [#32](https://github.com/Patricked-code/MCP/issues/32) |
| 18 | Corrections réalisées | Plan #17 remplacé par la préparation isolée #32 | [#32](https://github.com/Patricked-code/MCP/issues/32) |
| 19 | Tests nécessaires | Inconnu | Aucune |
| 20 | Résultats | HISTORICAL_NO_GO_AND_SUPERSESSION | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Le NO-GO et la supersession ne sont pas un verdict courant | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Toute restauration S1 nécessite une réévaluation complète | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Aligner S1 directement sans attestation préalable | [#29](https://github.com/Patricked-code/MCP/issues/29) |

#### M04 — Livraison protégée

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `src/github/authorizationDiagnostics.ts`, `src/tools/githubAuthorization.ts`, `src/tools/readOnly.ts` (#25), `src/tools/registrationPolicy.ts`, `src/tools/writeScoped.ts` (#26), `src/github/registryV2.ts`, `src/tools/githubRegistryV2.ts` (#27) | [#25](https://github.com/Patricked-code/MCP/pull/25), [#26](https://github.com/Patricked-code/MCP/pull/26), [#27](https://github.com/Patricked-code/MCP/pull/27) |
| 14 | Outils employés | `github_pr_authorization_diagnostic`, `github_registry_v2_dry_run`, CI `mcp-ci.yml` | [#25](https://github.com/Patricked-code/MCP/pull/25), [#27](https://github.com/Patricked-code/MCP/pull/27) |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Fondation read/write propre, diagnostics d'autorisation PR | [#25](https://github.com/Patricked-code/MCP/pull/25), [#26](https://github.com/Patricked-code/MCP/pull/26) |
| 19 | Tests nécessaires | CI workflow `mcp-ci.yml` : validate + validate-knowledge | `.github/workflows/mcp-ci.yml` |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Les règles historiques doivent être relues avant chaque livraison | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Drift entre les règles documentées et les protections réelles | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Pousser directement sur `main` | CLAUDE.md, « pas de push direct sur main » |

#### M05 — Exposition GitHub-first

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `toolSurfaceAttestation.ts` | [#502](https://github.com/Patricked-code/MCP/pull/502) |
| 14 | Outils employés | `mcp_attest_client_tool_surface`, `mcp_get_capability_coverage` | `.mcp/function-cartography.json` |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Distinction des écarts de couverture des outils clients | [#502](https://github.com/Patricked-code/MCP/pull/502) |
| 19 | Tests nécessaires | `clientToolSurfaceCoverage.test.ts` | [#502](https://github.com/Patricked-code/MCP/pull/502) |
| 20 | Résultats | HISTORICAL_AUDIT_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Les nombres historiques ne sont pas un inventaire client actuel | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Inventaire client non actualisé automatiquement | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Ne pas supposer la synchronisation GitHub/serveur sans vérification | CLAUDE.md, règle permanente |

#### M06 — Authentification SSH/OIDC

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `githubOidc.ts`, `githubRepositoryAccessRoutes.ts` | [#191](https://github.com/Patricked-code/MCP/pull/191) |
| 14 | Outils employés | GitHub Actions OIDC, `repository_dispatch` | [#191](https://github.com/Patricked-code/MCP/pull/191), issue [#192](https://github.com/Patricked-code/MCP/issues/192) |
| 16 | Difficultés rencontrées | Réconciliation du `repository_dispatch` OIDC | [#191](https://github.com/Patricked-code/MCP/pull/191) title |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Réconciliation OIDC intake | [#191](https://github.com/Patricked-code/MCP/pull/191) |
| 19 | Tests nécessaires | Attestation E2E SSH | [#193](https://github.com/Patricked-code/MCP/pull/193) |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — La réussite est historique ; elle n'accorde aucun droit SSH présent | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Confusion entre preuve historique et autorisation courante | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Ne pas déduire un droit SSH actuel d'une attestation passée | EXPERIENCE_PATHS `limits` |

#### M07 — Restauration TLS/certificats

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | Inconnu — PR #203 est documentaire | Aucune |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Certificat TLS public expiré, qui bloque la découverte et l'accès OIDC | [#201](https://github.com/Patricked-code/MCP/issues/201) |
| 17 | Erreurs observées | `CERTIFICATE_VERIFY_FAILED` : certificat expiré | [#201](https://github.com/Patricked-code/MCP/issues/201) |
| 18 | Corrections réalisées | Convergence de l'intake TLS en écriture serveur bornée | [#203](https://github.com/Patricked-code/MCP/pull/203) |
| 19 | Tests nécessaires | `intake201TlsRecoveryConvergence.test.ts` | [#203](https://github.com/Patricked-code/MCP/pull/203) |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — La restauration historique ne prouve pas l'état TLS courant | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — État TLS courant non garanti par la preuve historique | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Ne pas supposer la validité TLS sans vérification live | EXPERIENCE_PATHS `limits` |

#### M08 — Liaison cible gouvernée

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `registry.ts`, `service.ts` (governedContext), `targetProject.ts`, `collect.ts`, `reconcile.ts` (liveState) | [#225](https://github.com/Patricked-code/MCP/pull/225) |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | TargetScope et surface opérateur configurée | [#225](https://github.com/Patricked-code/MCP/pull/225), clôture [#226](https://github.com/Patricked-code/MCP/pull/226) |
| 19 | Tests nécessaires | Attestation de déploiement TB-W3-B3-02 | [#226](https://github.com/Patricked-code/MCP/pull/226) |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Le résultat B3.2 historique ne démontre pas la couverture de toutes les cibles | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Couverture incomplète des cibles non détectée | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Ne pas extrapoler la couverture de toutes les cibles depuis un résultat partiel | EXPERIENCE_PATHS `limits` |

#### M09 — Continuation autonome

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `scripts/program-backlog-convergence-lib.mjs`, `tests/programBacklogConvergence.test.ts` | [#224](https://github.com/Patricked-code/MCP/pull/224) |
| 14 | Outils employés | Programme Backlog V2, règles CLAUDE.md § PROGRAM_AUTO_CONTINUE | [#224](https://github.com/Patricked-code/MCP/pull/224), CLAUDE.md §7.2 |
| 16 | Difficultés rencontrées | Agents créant des gates humaines artificielles | CLAUDE.md §7.3 |
| 17 | Erreurs observées | Interruptions artificielles de la boucle AUTO_CONTINUE | CLAUDE.md §7.3 |
| 18 | Corrections réalisées | Règle NO_SELF_CREATED_HUMAN_GATE (intake #221) | CLAUDE.md §7.3, [#224](https://github.com/Patricked-code/MCP/pull/224) |
| 19 | Tests nécessaires | Validation par `validateProgramBacklogConvergence` | CLAUDE.md §7.3 |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — La règle n'est pas une autorisation de mutation | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Continuer sans contrôler les collisions | CLAUDE.md §7.2 |
| 26 | Méthodes à éviter | Créer des gates humaines pour des décisions techniques déductibles | CLAUDE.md §7.3 |

#### M10 — Dispatch multi-agent

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `programBlueprintMaterialization.ts`, `taskQueue.ts`, `governedTasks.ts`, `nextWorkProjection.ts` | [#227](https://github.com/Patricked-code/MCP/pull/227), [#229](https://github.com/Patricked-code/MCP/pull/229), [#231](https://github.com/Patricked-code/MCP/pull/231) |
| 14 | Outils employés | `mcp_claim_next_governed_task`, `mcp_materialize_program_blueprint` | `src/tools/governedTasks.ts` |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Résumé et clôture après attestation de déploiement | [#232](https://github.com/Patricked-code/MCP/pull/232) |
| 19 | Tests nécessaires | `programBlueprintMaterialization.test.ts`, `governedWorkflowGovernanceIntegration.test.ts` (#227), `resumeOwnedFirstClaim.test.ts` (#229) | [#227](https://github.com/Patricked-code/MCP/pull/227), [#229](https://github.com/Patricked-code/MCP/pull/229) |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Aucune attribution ou prise de propriété ne peut être déduite de ce parcours | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Confusion entre dispatch et attribution de propriété | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Déduire une propriété d'une projection de dispatch | EXPERIENCE_PATHS `limits` |

#### M11 — Cockpit super admin

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | Inconnu — aucune PR avec fichiers `src/` | Aucune |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Déduit — Parcours frontend non tous certifiés | EXPERIENCE_PATHS `limits` |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Invariants cockpit définis (UI_VISIBILITY ≠ CALLABLE ≠ AUTHORIZED ≠ SAFE_NOW) | CLAUDE.md §7.4 |
| 19 | Tests nécessaires | Recette propre du cockpit (encore due) | EVIDENCE_INDEX §25, décision 30/12 d |
| 20 | Résultats | DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Le pré-inventaire historique ne certifie pas tous les parcours frontend | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Confondre visibilité dans l'interface et autorisation | CLAUDE.md §7.4 |
| 26 | Méthodes à éviter | Exposer une action frontend sans revalidation serveur | CLAUDE.md §7.4 |

#### M12 — Audit de provisionnement

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `domainResolution.ts`, `provisionedRuntime.ts`, `servedDomains.ts`, `composePolicy.ts` | [#261](https://github.com/Patricked-code/MCP/pull/261), [#267](https://github.com/Patricked-code/MCP/pull/267), [#271](https://github.com/Patricked-code/MCP/pull/271) |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Valeurs `realPath` Plesk ambiguës ou de type traversée | [#271](https://github.com/Patricked-code/MCP/pull/271) |
| 17 | Erreurs observées | Ces valeurs n'étaient pas rejetées avant le correctif (test en échec puis réussi) | [#271](https://github.com/Patricked-code/MCP/pull/271) |
| 18 | Corrections réalisées | Rejet de la propriété Plesk ambiguë (`reject ambiguous verified`) | [#271](https://github.com/Patricked-code/MCP/pull/271) |
| 19 | Tests nécessaires | `projectRuntimeProvisioning.test.ts`, `dockerfilePolicy.test.ts`, `projectRuntimeExecutor.test.ts`, `projectRuntimeSurface.test.ts`, `provisioningContracts.test.ts`, `provisioningHandoff.test.ts` | [#261](https://github.com/Patricked-code/MCP/pull/261) |
| 20 | Résultats | HISTORICAL_AUDIT_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Les verdicts producteur historiques ne sont pas une contre-expertise actuelle | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Confusion entre audit historique et état courant | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Déduire une propriété Plesk des seuls répertoires | [#271](https://github.com/Patricked-code/MCP/pull/271) |

#### M13 — Bus inter-agents

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `targetScopeRepository.ts`, `githubControlPlaneRead.ts`, `githubLifecycle.ts`, `registrationPolicy.ts` | [#354](https://github.com/Patricked-code/MCP/pull/354) (PR non fusionnée) |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Inconnu | Aucune |
| 19 | Tests nécessaires | `targetScopeRepositoryObservation.test.ts`, `githubCreateRepository.test.ts`, `githubEnvVarsSecretsRead.test.ts` et 11 autres fichiers de test | [#354](https://github.com/Patricked-code/MCP/pull/354) (PR non fusionnée) |
| 20 | Résultats | DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Aucun état actuel du bus n'est déduit des commentaires | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Inconnu | Aucune |
| 26 | Méthodes à éviter | Inconnu | Aucune |

#### M14 — Continuité OAuth

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `auth.ts`, `oauth.ts`, `env.ts`, `contextCompletion.ts`, `logger.ts` | [#207](https://github.com/Patricked-code/MCP/pull/207) |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Contrôle `isSameOriginSubmission` qui refuse une origine différente. Cause précise non établie | CLAUDE.md §7.5 |
| 17 | Erreurs observées | `POST /oauth/authorize` → `403 access_denied` | CLAUDE.md §7.5 |
| 18 | Corrections réalisées | Continuité durable du refresh token | [#207](https://github.com/Patricked-code/MCP/pull/207) |
| 19 | Tests nécessaires | Recette CC-V2 refresh post-déploiement | CP-059 sur #430 |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Candidat historique non assimilable à une livraison OAuth durable | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Candidat historique pris pour une livraison durable | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Désactiver le contrôle `isSameOriginSubmission` | CLAUDE.md §7.5 |

#### M15 — Reprise externe gouvernée

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `maintenancePlan.ts` (via #515), documentation de gouvernance | [#515](https://github.com/Patricked-code/MCP/pull/515), [#517](https://github.com/Patricked-code/MCP/pull/517) |
| 14 | Outils employés | Inconnu | Aucune |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Fenêtre de maintenance protégée décalée 01-05 UTC | [#515](https://github.com/Patricked-code/MCP/pull/515) |
| 19 | Tests nécessaires | `infrastructureLifecycleMaintenancePlan.test.ts` | [#515](https://github.com/Patricked-code/MCP/pull/515) |
| 20 | Résultats | HISTORICAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — FAMILY-05 est un périmètre ciblé du cycle E1/E2, pas une troisième admission ; précédent PR #345 borné | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Confusion entre reçu historique et droit/session courante | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Déduire un droit ou une session courante d'un reçu historique | EXPERIENCE_PATHS `limits` |

#### M16 — Déploiement gouverné universel

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `deploymentManifestTargetConsistency.ts`, `installationCapabilityReadiness.ts`, `governedPleskSubdomainExecutor.ts`, `githubFirstOperationalContinuity.ts` | [#364](https://github.com/Patricked-code/MCP/pull/364) (PR non fusionnée), [#355](https://github.com/Patricked-code/MCP/pull/355) |
| 14 | Outils employés | Workflow Governed Deploy | `.github/workflows/mcp-deploy.yml` |
| 16 | Difficultés rencontrées | Écart entre la source et la cible de déploiement | [#364](https://github.com/Patricked-code/MCP/pull/364) (PR non fusionnée) |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Arrêt en cas d'écart de la cible de déploiement | [#364](https://github.com/Patricked-code/MCP/pull/364) (PR non fusionnée) |
| 19 | Tests nécessaires | CI validate + validate-knowledge + déploiement exact-SHA | `.github/workflows/mcp-ci.yml` |
| 20 | Résultats | DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Le mandat de 165 outils n'est pas une preuve de livraison | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Mandat confondu avec une preuve de livraison | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Déployer sans contrôler la cible | [#364](https://github.com/Patricked-code/MCP/pull/364) (PR non fusionnée) |

#### M17 — Boucle mémoire

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `scripts/check-doc-governance.mjs`, `scripts/doc-governance-lib.mjs`, `scripts/generate-autodeploy-governance-candidates.mjs`, `scripts/generate-doc-governance-baseline.mjs` | [#39](https://github.com/Patricked-code/MCP/pull/39) |
| 14 | Outils employés | `mcp_get_current_state_inventory` | `AGENTS.md` |
| 16 | Difficultés rencontrées | Déduit — Conformité partielle historique | EXPERIENCE_PATHS `limits` |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Anti-dispersion manual, function cartography, governed autodeploy | [#6](https://github.com/Patricked-code/MCP/pull/6), [#39](https://github.com/Patricked-code/MCP/pull/39) |
| 19 | Tests nécessaires | `deployRoutes.test.ts`, `deployWorkflow.test.ts`, `docGovernance.test.ts` | [#39](https://github.com/Patricked-code/MCP/pull/39) |
| 20 | Résultats | HISTORICAL_AUDIT_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — La conformité partielle historique ne prouve pas l'état présent | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — État mémoire non garanti après migration ou rupture de session | EXPERIENCE_PATHS `limits` |
| 26 | Méthodes à éviter | Déduit — Supposer la continuité mémoire sans vérification | EXPERIENCE_PATHS `limits` |

#### M18 — Infrastructure et maintenance

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `maintenancePlan.ts`, `scriptRevision.ts`, `scriptValidation.ts`, `service.ts` (infrastructureLifecycle) | [#500](https://github.com/Patricked-code/MCP/pull/500), [#515](https://github.com/Patricked-code/MCP/pull/515) |
| 14 | Outils employés | `mcp_infrastructure_lifecycle` | `__DECISIONS.md` du chantier PLESK-FREEBOX-BACKUP-20261120-01 |
| 16 | Difficultés rencontrées | Inconnu | Aucune |
| 17 | Erreurs observées | Inconnu | Aucune |
| 18 | Corrections réalisées | Validation script revision + Bash syntax avant admission, fenêtre maintenance UTC | [#500](https://github.com/Patricked-code/MCP/pull/500), [#515](https://github.com/Patricked-code/MCP/pull/515) |
| 19 | Tests nécessaires | Validation syntaxe Bash avant admission | [#500](https://github.com/Patricked-code/MCP/pull/500) |
| 20 | Résultats | HISTORICAL_PARTIAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — La livraison de la fenêtre n'est pas une preuve de sauvegarde ou de déclassement effectif | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Déduit — Script admis sans validation de syntaxe | [#500](https://github.com/Patricked-code/MCP/pull/500) |
| 26 | Méthodes à éviter | Déduit — Admettre un script sans révision exacte ni contrôle de syntaxe | [#500](https://github.com/Patricked-code/MCP/pull/500) |

#### M19 — Réconciliation de connaissance

| # | Champ | Valeur | Preuve |
|---|-------|--------|--------|
| 13 | Fonctions concernées | `scripts/knowledge-projection.mjs` | [#524](https://github.com/Patricked-code/MCP/pull/524), [#525](https://github.com/Patricked-code/MCP/pull/525) |
| 14 | Outils employés | Publisher `scripts/knowledge-projection.mjs`, `mcp_rejoin_continuity` | [#524](https://github.com/Patricked-code/MCP/pull/524), `scripts/knowledge-projection.mjs` |
| 16 | Difficultés rencontrées | Faux positif du lecteur Discovery (INC-004) | INC-004, [#685](https://github.com/Patricked-code/MCP/pull/685) |
| 17 | Erreurs observées | Reader retourne entryPoint pour requête inventée (INC-004) | INC-004 |
| 18 | Corrections réalisées | Champ `entryPoint` fondé sur une correspondance exacte, requêtes témoins | [#685](https://github.com/Patricked-code/MCP/pull/685) |
| 19 | Tests nécessaires | 40 tests Discovery (`query.test.mjs`), 57 tests publisher, tests témoins obligatoires | CI `validate-knowledge` |
| 20 | Résultats | HISTORICAL_PARTIAL_DELIVERY_REPORTED | EXPERIENCE_PATHS `status` |
| 24 | Exceptions connues | Déduit — Les vues complémentaires historiques ne sont pas automatiquement actualisées par le publisher actuel | EXPERIENCE_PATHS `limits` |
| 25 | Risques | Faux positif de reconnaissance (INC-004) | INC-004 |
| 26 | Méthodes à éviter | Test de reconnaissance sans requête témoin (leçon INC-004) | INC-004 |

**Décompte §27 :** 19 méthodes et 10 champs font 190 cellules, dont 103 avec preuve, 49 déduites et 38 inconnues. Une cellule avec preuve peut citer une PR non fusionnée, signalée comme telle. Aucune méthode n'est certifiée. Section partielle.


### Confrontation §31 — État courant et historique des transitions (21 états × 10 éléments)

**Couverture des 21 états applicables du mandat :**

| # | État mandat | Illustré dans le chantier | Source de preuve |
|---|---|---|---|
| 1 | Prévu | Oui | `__ROADMAP.md`, LOTs 0-19 (PLANNED → STARTED) |
| 2 | Préparé | Oui | PRs en brouillon (draft), `__IMPLEMENTATION_PLAN.md` |
| 3 | Autorisé | Oui | Mandats propriétaire (#529, 7935440838), autorisations de fusion |
| 4 | Commencé | Oui | CP-001 (17/12/2026), première PR #536 |
| 5 | En cours | Oui | CPs avec `IN_PROGRESS`, PRs ouvertes |
| 6 | Développé | Oui | PRs prêtes pour revue (non-draft) |
| 7 | Testé | Oui | 40/40 Discovery tests, 57/57 publisher tests, CI PASS |
| 8 | En échec | Oui | INC-001 (CI hang Node 20), INC-004 (faux positif lecteur) |
| 9 | Corrigé | Oui | PR #655 (INC-001), PR #685 (INC-004) |
| 10 | En attente | Oui | Attente reconnexion MCP OAuth (INC-003) |
| 11 | Bloqué | Oui | Blocage tools/list MCP (CP-061), OAuth consent (INC-003) |
| 12 | En revue | Oui | Revues de la session relay sur PR #689, revues propriétaire |
| 13 | Approuvé | Oui | Autorisations de fusion propriétaire (7935383956, etc.) |
| 14 | Intégré | Oui | 23+ PRs fusionnées dans main |
| 15 | Publié | Oui | Publications sur mcp/state/current (Knowledge Publication workflow) |
| 16 | Déployé | Oui | Governed Deploy SUCCESS (multiples runs CI) |
| 17 | Vérifié | Oui | Discovery tests, publisher tests, recettes d'exploitation |
| 18 | Certifié | Oui | TC-35 PASS, 34/35 TCs, 60/61 LOTs |
| 19 | Terminé | Oui | Passage en maintenance différentielle (CP-046) |
| 20 | Maintenu | Oui | PRs #627-#689 (phase maintenance post-TC-35) |
| 21 | Remplacé / Abandonné | Partiel | Remplacé : DEC-04 (hiérarchie initiale sous #441) remplacée par DEC-05 (chantier autonome, autorité #529). Abandonné : aucune occurrence. |

**20 états illustrés, 1 partiel** : « Remplacé » a une occurrence (DEC-04 → DEC-05), « Abandonné » n'en a pas.

**Couverture des 10 éléments par transition :**

| # | Élément mandat | Source | Statut |
|---|---|---|---|
| 1 | État précédent | CPs sur #529 : `previous` dans la chaîne CP-001..CP-093 | Partiel (35/89 CPs) |
| 2 | État actuel | CPs sur #529 : statut courant du lot/réalisation | Renseigné |
| 3 | Date de transition | CPs sur #529 : `recorded_at` / date du commentaire | Renseigné |
| 4 | Événement déclencheur | CPs : événement décrit (fusion, déploiement, correction) | Partiel (88/89 CPs) |
| 5 | Intervenant identifiable | CPs : session, agent identifié (Claude session_xxx, relay, ChatGPT) | Partiel (58/89 CPs) |
| 6 | Justification | CPs : description de l'action et son motif | Partiel (23/89 CPs) |
| 7 | Preuve | CPs : SHA, PR, run CI, URL de commentaire | Renseigné |
| 8 | Dépendances | CPs : dépendances et blockers documentés | Partiel (32/89 CPs) |
| 9 | Conditions restantes | CPs : `NEXT_ACTION` et conditions ouvertes | Partiel (76/89 CPs) |
| 10 | Prochaine transition attendue | CPs : `NEXT_ACTION` explicite | Renseigné |

**Synthèse §31 :** 20 états illustrés, 1 partiel (Remplacé : DEC-04 → DEC-05 ; Abandonné sans occurrence). Éléments par transition : partiellement couverts. Recherche par mots sur 89 CPs de #529 le 31/12/2026 : checkpoint précédent dans 35, dépendances dans 32, session dans 58, prochaine action dans 84, SHA dans 89, événement déclencheur dans 88, conditions restantes dans 76, motif explicite dans 23. Une recherche par mots montre une mention, pas sa qualité. Le motif est l'écart principal.

| 26 | Traçabilité de l'architecture et évolutions | COVERED | Table d'évolution architecturale déjà dans EVIDENCE_INDEX (8 phases : envisagée → certifiée). `__SOURCE_OF_TRUTH.md` porte l'architecture technique (publisher, Discovery, projections, maillage). PRs documentent chaque évolution. | Les 9 états définis par le mandat sont couverts par 8 phases effectives. L'état « historique » est implicite dans les archives. |
| 27 | Capitalisation des méthodes et savoir-faire | PARTIAL | 19 méthodes cataloguées dans `EXPERIENCE_PATHS.json`. 13/13 catégories du mandat couvertes. 16 champs sur 26 renseignés nativement. Les 10 autres sont détaillés pour chaque méthode : 103 cellules avec preuve, 49 déduites. | 38 cellules sur 190 inconnues. Le statut CERTIFIED n'existe pour aucune des 19 méthodes publiées (HISTORICAL_* pour 15 méthodes, DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED pour 3, CANDIDATE_NOT_CERTIFIED pour 1). Le champ Résultats est donc partiel. |
| 28 | Capitalisation des échecs et résolutions | PARTIAL | Registre structuré INC-001..INC-016 dans ce document, 20 champs par difficulté. 16 difficultés cataloguées : 13 résolues, 1 rétablie, 1 contournée et 1 ouverte. | Causes non établies pour INC-003, INC-005 et le non-renouvellement de INC-012. INC-015 ouvert, hors périmètre. Difficultés recherchées par mots dans les commentaires de #529 : liste non exhaustive. |
| 29 | Maillage hiérarchique et relationnel | PARTIAL | Deux niveaux de maillage : (1) graphe de pilotage `OSINT_RELATIONS.mmd` (973 nœuds, 1 902 relations, 42 tables ER) sur `mcp/state/current`, (2) maillage technique `osintMesh()` (62 200 nœuds, 66 600 relations). 29/42 entités renseignées, 4 dans le registre seulement, 6 modèle seulement, 3 absentes. 16/20 relations couvertes, 4 partielles (Est corrigé par, Complète, Bloque, Débloque). | 9 entités sans instance et 4 non tracées dans le graphe. Relations Est corrigé par, Complète, Bloque et Débloque non modélisées directement dans le graphe. |
| 30 | Reconstruction rétrospective | COVERED | Reconstruction historique complète réalisée et transmise à la session relay (CP-086). Sources : #529, #441, PRs, branches, commits, diffs, reviews, CI runs, registres, fichiers de connaissance. 7 états d'information distingués dans la pratique. | Certaines conversations historiques restent inaccessibles (`providerConversationRef=null`). Limite qualifiée conformément au mandat. |
| 31 | État courant et historique des transitions | PARTIAL | Confrontation ci-dessus : 20 états illustrés, 1 partiel. Éléments par transition : partiellement renseignés — recherche par mots sur 89 CPs de #529 le 31/12/2026, checkpoint précédent dans 35, dépendances dans 32. `__SUIVI.md` et `__CONTINUITY.md` portent l'état courant et les transitions. | Couverture des éléments par transition inégale selon les CPs. `__CHECKPOINT_CHAIN.md` cité en CP-094 n'existe pas (corrigé). |
| 32 | Point de reprise universel et résolution par identifiant | COVERED | `mcp_rejoin_continuity` résout l'identifiant permanent. START_HERE.md, CURRENT_STATE.json, EXPERIENCE_PATHS.json et Discovery engine permettent la navigation. Après correction du lecteur (PR #685, publication `916a149b`) : A, B, C reconnus ; D (CP-088 identifiant complet → CHECKPOINT) ; E (PR 678 → PULL_REQUEST) ; F (commit c7fb94b3 → COMMIT). Témoins inventés : entryPoint nul. | Aucun écart sur les tests A à G (cf. §35). |
| 33 | Trace avant interruption et après reprise | COVERED | CP portent les 15 éléments de checkpoint (réalisé, vérifié, modifié, intégré, non testé, dépendances, erreurs, SHA, prochaine opération). `__CONTINUITY.md` conserve les commandes de reprise à froid. Session relay a repris depuis CP-086 sans perte. | Aucun écart significatif. |
| 34 | Portabilité entre agents et environnements | COVERED | Formats ouverts (JSON, Markdown, Mermaid). Pas de dépendance à une conversation, un résumé de plateforme ou un fichier local non synchronisé. Reprise démontrée entre sessions (session originale → session relay). Autorisations respectées dans la portabilité. | Aucun écart significatif. |
| 35 | Audit et certification de la continuité universelle | COVERED | 7 tests (A-G) rejoués après correction du lecteur (PR #685, publication `916a149b`). A (identifiant), B (URL #529), C (START_HERE.md chemin complet) : reconnus. D (CP-088 identifiant complet → CHECKPOINT, numéro seul → ambiguous). E (PR 678 → PULL_REQUEST). F (commit c7fb94b3 → COMMIT). G résolu : PR [#686](https://github.com/Patricked-code/MCP/pull/686), commit `9912810c`, publication `ff8b2255`. `osintMesh` et `linkDeliveries` donnent `COMPONENT` avec fichier ; `check` et requête inventée : entryPoint nul. Témoins inventés : entryPoint nul. 7/7 tests PASS. | — |
| 36 | Condition complémentaire de livraison | COVERED | La livraison inclut sa propre traçabilité (ce document). Le chantier est repris, compris et contrôlé par un autre agent autorisé (session relay). Les réalisations, architectures, méthodes, décisions, instructions et preuves sont retrouvables depuis les autorités existantes. Les limites de reconstruction sont qualifiées (§30). | 5 réserves ouvertes (01, 03, 09, 15, 19) sont des écarts identifiés du chantier, pas de la simple maintenance : correspondances UTL (01), persistance S1-S2 (03), intégration CCKM/MCPWork (09), bindings projet/CUG/tâche (15), monitoring continu (19). |

**Synthèse :** 10/16 sections COVERED (§21, §22, §24, §26, §30, §32, §33, §34, §35, §36), 6 PARTIAL (§23, §25, §27, §28, §29, §31). Confrontation tables insérées pour les 6 partielles ; les écarts identifiés par la revue relay (CP-096) sont intégrés. 5 réserves ouvertes.

Progressions : §22 passée de PARTIAL à COVERED grâce au catalogue structuré des 44 types d'événements. §35 passée de PARTIAL à COVERED : test G résolu par PR [#686](https://github.com/Patricked-code/MCP/pull/686) (commit `9912810c`, publication `ff8b2255`), 7/7 tests PASS.

Confrontation tables insérées (CP-093..CP-095) puis corrigées selon la revue relay (CP-096) : §23 (107 champs, 2 partiels + renvois généraux → PARTIAL), §25 (8 niveaux + 22 éléments, 7 décisions confrontées, 18 rattachées à leur source, inconnus restants → PARTIAL), §27 (19 méthodes, 38 cellules sur 190 inconnues, statut CERTIFIED inexistant → PARTIAL), §28 (16 INC catalogués, INC-003 cause inconnue → PARTIAL), §29 (6 entités sans instance, 4 dans le registre seulement, 3 absentes, 4 relations partielles → PARTIAL), §31 (20 états et 1 partiel, checkpoint précédent dans 35/89 CPs, `__CHECKPOINT_CHAIN.md` inexistant → PARTIAL).

Les 5 réserves ouvertes (01 UTL, 03 persistance S1-S2, 09 CCKM/MCPWork, 15 bindings projet/CUG/tâche, 19 monitoring continu) sont des écarts identifiés du chantier, documentés et tracés.
