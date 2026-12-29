# Sources du catalogue et vérification historique

[Accueil](START_HERE.md) · [Catalogue V001](CATALOGUE/UNIVERSAL_TEMPLATE_CATALOGUE_V001.md) · [Suivi GitHub](https://github.com/Patricked-code/MCP/issues/648)

## Ce qui a été retrouvé le 29 décembre 2026

Le registre L1 de la [PR #389](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) énumère **30 familles** et indique pour chacune où chercher les preuves. Parmi ces entrées se trouvent des index, des journaux, des sources de code et des documents de travail. Les 72 et 120 familles de la partie VIII sont deux propositions de classement. Le chiffre de 300 à 450 registres reste sans inventaire primaire identifié.

La [PR #373](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) distingue l’arbre documentaire de son [journal](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/conversation-event-log.json). Au commit consulté, le tableau `nodes` compte 133 entrées sous la racine `MCP-CONV-CONT-20261104-ROOT-01`. Le journal compte 13 événements. Pour retrouver les checkpoints et le registre, lire en particulier les chemins `2.7`, `2.8`, `6.1.G2` et `6.8.GW.3`. Les numéros GitHub #349 à #378 désignent d’autres objets.

La [PR #356](https://github.com/Patricked-code/MCP/blob/c7d7b44b1fedf1954e63b0d921f992362daae4b3/docs/history/governed-deploy-integral/inventaires/GD_U_CONTINUITY_RELATIONS_20261030.json) rattache sept checkpoints locaux à `GD-U-CONT-20261030-ROOT-01` et à [#349](https://github.com/Patricked-code/MCP/issues/349). Le [point de reprise de #378](https://github.com/Patricked-code/MCP/blob/9221acf071b9a1fd697fdfccc29f76d0b87b0a69/docs/governance/architecture-registry/checkpoints/current.json) précise le périmètre de l’inventaire architectural. Le texte d’ouverture et les instantanés ultérieurs peuvent donner des chiffres différents. Le dernier fichier consulté référence 190 branches figées et 844 chemins de fichiers de la branche principale du 7 novembre. Ces chiffres décrivent cet instantané.

Les deux mentions de #430 dans V001 renvoient à [une seule PR](https://github.com/Patricked-code/MCP/pull/430). L’[Issue #397](https://github.com/Patricked-code/MCP/issues/397) documente séparément la conception du travail récursif, son identité et sa mémoire.

## Sources relues à une révision fixe

| PR | Fichier à la révision inspectée | Utilité ou constat |
| --- | --- | --- |
| [#356](https://github.com/Patricked-code/MCP/pull/356) | [10_REGISTRE_EXHAUSTIF_COMMENTAIRES_349.md](https://github.com/Patricked-code/MCP/blob/c7d7b44b1fedf1954e63b0d921f992362daae4b3/docs/history/governed-deploy-integral/10_REGISTRE_EXHAUSTIF_COMMENTAIRES_349.md) | 57 commentaires de #349 dans l’instantané historique |
| [#356](https://github.com/Patricked-code/MCP/pull/356) | [GD_U_CONTINUITY_RELATIONS_20261030.json](https://github.com/Patricked-code/MCP/blob/c7d7b44b1fedf1954e63b0d921f992362daae4b3/docs/history/governed-deploy-integral/inventaires/GD_U_CONTINUITY_RELATIONS_20261030.json) | 7 points de contrôle locaux et 16 entrées chronologiques de GD-U |
| [#372](https://github.com/Patricked-code/MCP/pull/372) | [MCP_HISTORICAL_MERGE_MATRIX.md](https://github.com/Patricked-code/MCP/blob/6516b4ab6d320739016f0229e75afbf51de324c5/docs/audits/MCP_HISTORICAL_MERGE_MATRIX.md) | Matrice de rapprochement des fusions et des unités de travail |
| [#373](https://github.com/Patricked-code/MCP/pull/373) | [canonical-tree.json](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/canonical-tree.json) | 133 nœuds documentaires dans le tableau nodes |
| [#373](https://github.com/Patricked-code/MCP/pull/373) | [conversation-event-log.json](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/conversation-event-log.json) | 13 événements dans le journal technique |
| [#373](https://github.com/Patricked-code/MCP/pull/373) | [continuity-node-matrix.csv](https://github.com/Patricked-code/MCP/blob/7e5b6a2c623684cdecdd7a917d6c4b7871f97674/docs/governance/conversation-continuity/continuity-node-matrix.csv) | Matrice des liens de parenté, enfants et références croisées |
| [#374](https://github.com/Patricked-code/MCP/pull/374) | [global-work-continuity-discovery-v2.json](https://github.com/Patricked-code/MCP/blob/95c5c0562bfeb23a60d78971392322113c4fc5b8/docs/governance/global-work-continuity-discovery-v2.json) | 2 racines et 7 lacunes de couverture recensées à cette date |
| [#378](https://github.com/Patricked-code/MCP/pull/378) | [current.json](https://github.com/Patricked-code/MCP/blob/9221acf071b9a1fd697fdfccc29f76d0b87b0a69/docs/governance/architecture-registry/checkpoints/current.json) | 190 branches figées, 844 chemins de fichiers dans le main étudié |
| [#389](https://github.com/Patricked-code/MCP/pull/389) | [REGISTRY_OF_REGISTRIES.md](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md) | 30 familles de références en L1 |
| [#389](https://github.com/Patricked-code/MCP/pull/389) | [POINT_OF_REPRISE_TEMPLATE.md](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/04-continuity/POINT_OF_REPRISE_TEMPLATE.md) | Champs de reprise et conditions de validation |
| [#389](https://github.com/Patricked-code/MCP/pull/389) | [ROOTS_AND_CHECKPOINTS.md](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/04-continuity/ROOTS_AND_CHECKPOINTS.md) | Racines historiques et checkpoints associés |
| [#430](https://github.com/Patricked-code/MCP/pull/430) | [WT-MCP-REGISTRY-RESOLUTION-20261121-01__COVERAGE_AUDIT.md](https://github.com/Patricked-code/MCP/blob/ebf142b58f7e65663e4609acacd7ba9068bdc3d0/docs/projects/WT-PROJECT-MCP-001/chantiers/WT-MCP-REGISTRY-RESOLUTION-20261121-01/WT-MCP-REGISTRY-RESOLUTION-20261121-01__COVERAGE_AUDIT.md) | Audit initial de couverture du chantier de résolution |
| [#431](https://github.com/Patricked-code/MCP/pull/431) | [fromAuthorities.ts](https://github.com/Patricked-code/MCP/blob/2da41e1792bce2fae1bf1bfe9b09badbc272f1d0/src/registryFederation/fromAuthorities.ts) | Adaptateurs de lecture des autorités existantes |
| [#379](https://github.com/Patricked-code/MCP/pull/379) | [mcp-program-document-index-20261107.json](https://github.com/Patricked-code/MCP/blob/b7b07daae5b0daa558832bd344d1e48826465b52/docs/governance/mcp-program-document-index-20261107.json) | Index documentaire provisoire et limites entre programmes |

## Les 30 références de L1 et leurs correspondances possibles

Le nom et le statut viennent du [tableau historique](https://github.com/Patricked-code/MCP/blob/23337610a33300e395bd869388c3bbb0f1a1e37c/docs/governance/canonical-project/01-authorities/REGISTRY_OF_REGISTRIES.md). La dernière colonne propose des rapprochements avec V001 pour orienter une lecture. Elle ne modifie aucune classification d’origine.

| Famille en L1 | Statut dans la source | Parties à consulter |
| --- | --- | --- |
| Identite projet | MAIN | IV, V |
| Mapping depot/projet | MAIN | II, IV |
| Instructions d'arrivee | MAIN | V, VI |
| Doctrine de verite | MAIN | V, XXVIII |
| Regles de non-regression | MAIN | XIV, XXII |
| Memoire fondatrice | MAIN | X, XXV |
| Loop Engineering | MAIN/HISTORIQUE | XVII, XVIII |
| Matrice exigences | MAIN/HISTORIQUE | XIX, XX |
| Conceptions | MAIN | XIII, XIX |
| Plans d'implementation | MAIN | XII, XIV |
| Architecture GWC | MAIN | XIII, XXIX |
| Graphe GWC | MAIN | XVI, XXIV |
| Planification | MAIN | XIV |
| Program Backlog V2 | MAIN | XIV, XV |
| Suivi humain | MAIN | XIX, XXII |
| Decisions | MAIN | X, XXIII |
| Historique actions | MAIN | XIX, XXIII |
| Memoire GWC | MAIN | X, XXV |
| Operational Memory | LIVE / code MAIN | X, XXV |
| Continuite E2 | MAIN / GITHUB | VII, XXIII |
| Index de reprise E1/E2 | MAIN | V, VII |
| Preuve serveur | LIVE | XXII, XXVI |
| Etat GitHub | LIVE | II, XXVI |
| Carte architecturale unique | PR DRAFT | XIII, XIX |
| Arbre conversationnel profond | PR DRAFT | V, VI |
| Nomenclature Global Work | PR DRAFT | VIII, XXIV |
| Index documentaire transversal | PR DRAFT | XIX, XXVII |
| Preuves historique de merges | PR OUVERTE | II, XXII |
| UTL/reconciliation historique | PR DRAFT | XXII, XXIV |
| Pilot E2 G2 discovery | PR OUVERTE | VII, XVIII |

## Périmètre continu de #349 à #378

Les trente fiches GitHub ont été relues. Elles comprennent 2 Issues et 28 pull requests. Les liens ci-dessous proviennent des mentions explicites dans le corps des fiches, hors commentaires et hors autoréférence. Une même cible ne compte qu’une fois par fiche. Les 112 couples source-cible comprennent 75 renvois dans la plage et 37 vers d’autres numéros du dépôt. Les cibles ont été résolues par numéro. Une mention ne prouve ni dépendance technique ni fusion.

| Objet | Titre GitHub | Renvois repérés |
| --- | --- | --- |
| Issue [#349](https://github.com/Patricked-code/MCP/issues/349) | Évolution additive — provisionnement S1/S2 : domaines, répertoires, GitHub et archivage | [#346](https://github.com/Patricked-code/MCP/issues/346) · [#345](https://github.com/Patricked-code/MCP/pull/345) |
| PR [#350](https://github.com/Patricked-code/MCP/pull/350) | feat(provisioning): additive S1/S2 Plesk planner and consented executor (TDD) | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#346](https://github.com/Patricked-code/MCP/issues/346) · [#207](https://github.com/Patricked-code/MCP/pull/207) |
| PR [#351](https://github.com/Patricked-code/MCP/pull/351) | feat(pilot): TDD guarded runtime admission for GRT snapshot on S1 | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#350](https://github.com/Patricked-code/MCP/pull/350) |
| PR [#352](https://github.com/Patricked-code/MCP/pull/352) | feat(provisioning): RED-GREEN exact Regulatory S1 /regulatory preflight | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#351](https://github.com/Patricked-code/MCP/pull/351) |
| PR [#353](https://github.com/Patricked-code/MCP/pull/353) | docs(regulatory): scope governed S1 Plesk admission and acceptance gates | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#350](https://github.com/Patricked-code/MCP/pull/350) |
| PR [#354](https://github.com/Patricked-code/MCP/pull/354) | GWC PRECODE candidate build — phase F happy path and beyond | Aucune mention détectée |
| PR [#355](https://github.com/Patricked-code/MCP/pull/355) | feat(github): additive universal GitHub/Plesk/server capability foundations (GD-U-01) | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#207](https://github.com/Patricked-code/MCP/pull/207) · [#319](https://github.com/Patricked-code/MCP/pull/319) · [#352](https://github.com/Patricked-code/MCP/pull/352) · [#351](https://github.com/Patricked-code/MCP/pull/351) · [#354](https://github.com/Patricked-code/MCP/pull/354) |
| PR [#356](https://github.com/Patricked-code/MCP/pull/356) | docs(history): dossier historique intégral Governed Deploy / provisioning universel — première collecte vérifiable | [#235](https://github.com/Patricked-code/MCP/issues/235) · [#349](https://github.com/Patricked-code/MCP/issues/349) · [#348](https://github.com/Patricked-code/MCP/pull/348) · [#355](https://github.com/Patricked-code/MCP/pull/355) |
| PR [#357](https://github.com/Patricked-code/MCP/pull/357) | feat(gd-u-02b): scoped GitHub repository permission observation with negative tests | [#350](https://github.com/Patricked-code/MCP/pull/350) · [#355](https://github.com/Patricked-code/MCP/pull/355) |
| PR [#358](https://github.com/Patricked-code/MCP/pull/358) | feat(gd-u): fail-closed GitHub App installation permission readiness | [#355](https://github.com/Patricked-code/MCP/pull/355) |
| Issue [#359](https://github.com/Patricked-code/MCP/issues/359) | PILOT-E2-01 — traçabilité vérifiable des deux entrées de nouveaux chantiers MCP | [#355](https://github.com/Patricked-code/MCP/pull/355) |
| PR [#360](https://github.com/Patricked-code/MCP/pull/360) | feat(pilot-e2-01): trace explicit E1/E2 work entry using existing GitHub continuity | [#359](https://github.com/Patricked-code/MCP/issues/359) |
| PR [#361](https://github.com/Patricked-code/MCP/pull/361) | feat(gd-u-e2): read-only live GitHub App repository permission wiring | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#351](https://github.com/Patricked-code/MCP/pull/351) · [#356](https://github.com/Patricked-code/MCP/pull/356) · [#235](https://github.com/Patricked-code/MCP/issues/235) · [#358](https://github.com/Patricked-code/MCP/pull/358) |
| PR [#362](https://github.com/Patricked-code/MCP/pull/362) | fix(gd-u-e2): reject traversal in existing GitRegistry Plesk bindings | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#351](https://github.com/Patricked-code/MCP/pull/351) |
| PR [#363](https://github.com/Patricked-code/MCP/pull/363) | test(gd-u-e2): verifiable 165-capability runtime evidence matrix | [#349](https://github.com/Patricked-code/MCP/issues/349) · [#356](https://github.com/Patricked-code/MCP/pull/356) · [#351](https://github.com/Patricked-code/MCP/pull/351) |
| PR [#364](https://github.com/Patricked-code/MCP/pull/364) | feat(gd-u-e2): fail closed on source deployment target drift | [#352](https://github.com/Patricked-code/MCP/pull/352) · [#351](https://github.com/Patricked-code/MCP/pull/351) |
| PR [#365](https://github.com/Patricked-code/MCP/pull/365) | feat(e2): reconcile MCP before owner choice and recover GitHub continuity evidence | [#366](https://github.com/Patricked-code/MCP/pull/366) · [#359](https://github.com/Patricked-code/MCP/issues/359) · [#360](https://github.com/Patricked-code/MCP/pull/360) · [#356](https://github.com/Patricked-code/MCP/pull/356) · [#330](https://github.com/Patricked-code/MCP/pull/330) · [#89](https://github.com/Patricked-code/MCP/pull/89) |
| PR [#366](https://github.com/Patricked-code/MCP/pull/366) | fix(mcp): reconcile S1 durable GitHub account type before E2 continuation | [#359](https://github.com/Patricked-code/MCP/issues/359) · [#365](https://github.com/Patricked-code/MCP/pull/365) |
| PR [#367](https://github.com/Patricked-code/MCP/pull/367) | docs(e2): reconcile attested production state after PR #365 | [#359](https://github.com/Patricked-code/MCP/issues/359) · [#365](https://github.com/Patricked-code/MCP/pull/365) |
| PR [#368](https://github.com/Patricked-code/MCP/pull/368) | fix(e2): rendre diagnostiquable l'échec de journalisation du pilote #359 | [#359](https://github.com/Patricked-code/MCP/issues/359) |
| PR [#369](https://github.com/Patricked-code/MCP/pull/369) | fix(e2-block1): discover canonical chantier roots before NEW/RESUME | [#359](https://github.com/Patricked-code/MCP/issues/359) · [#349](https://github.com/Patricked-code/MCP/issues/349) · [#368](https://github.com/Patricked-code/MCP/pull/368) |
| PR [#370](https://github.com/Patricked-code/MCP/pull/370) | docs(history): inventaire exhaustif des 186 SHA fusionnés dans main | [#367](https://github.com/Patricked-code/MCP/pull/367) |
| PR [#371](https://github.com/Patricked-code/MCP/pull/371) | docs(history): complete MCP main merge SHA registry since first merged PR (186) | [#367](https://github.com/Patricked-code/MCP/pull/367) · [#349](https://github.com/Patricked-code/MCP/issues/349) · [#359](https://github.com/Patricked-code/MCP/issues/359) · [#261](https://github.com/Patricked-code/MCP/pull/261) |
| PR [#372](https://github.com/Patricked-code/MCP/pull/372) | feat(audit): PR372 matrice historique et contrats UTL D/L V0.3 (additif) | [#370](https://github.com/Patricked-code/MCP/pull/370) · [#371](https://github.com/Patricked-code/MCP/pull/371) · [#261](https://github.com/Patricked-code/MCP/pull/261) · [#355](https://github.com/Patricked-code/MCP/pull/355) · [#360](https://github.com/Patricked-code/MCP/pull/360) · [#359](https://github.com/Patricked-code/MCP/issues/359) · [#365](https://github.com/Patricked-code/MCP/pull/365) · [#367](https://github.com/Patricked-code/MCP/pull/367) · [#259](https://github.com/Patricked-code/MCP/pull/259) · [#260](https://github.com/Patricked-code/MCP/pull/260) · [#263](https://github.com/Patricked-code/MCP/pull/263) · [#373](https://github.com/Patricked-code/MCP/pull/373) · [#374](https://github.com/Patricked-code/MCP/pull/374) · [#58](https://github.com/Patricked-code/MCP/pull/58) |
| PR [#373](https://github.com/Patricked-code/MCP/pull/373) | docs(continuity): canonical living discussion tree and stable deep node IDs | [#372](https://github.com/Patricked-code/MCP/pull/372) · [#374](https://github.com/Patricked-code/MCP/pull/374) |
| PR [#374](https://github.com/Patricked-code/MCP/pull/374) | docs(global-work): index GWC, UAC et Program Backlog V2 sans autorité parallèle | [#95](https://github.com/Patricked-code/MCP/pull/95) · [#354](https://github.com/Patricked-code/MCP/pull/354) · [#154](https://github.com/Patricked-code/MCP/pull/154) · [#171](https://github.com/Patricked-code/MCP/pull/171) · [#235](https://github.com/Patricked-code/MCP/issues/235) · [#294](https://github.com/Patricked-code/MCP/pull/294) · [#275](https://github.com/Patricked-code/MCP/pull/275) · [#372](https://github.com/Patricked-code/MCP/pull/372) · [#373](https://github.com/Patricked-code/MCP/pull/373) · [#359](https://github.com/Patricked-code/MCP/issues/359) · [#349](https://github.com/Patricked-code/MCP/issues/349) · [#177](https://github.com/Patricked-code/MCP/issues/177) · [#207](https://github.com/Patricked-code/MCP/pull/207) · [#222](https://github.com/Patricked-code/MCP/issues/222) · [#313](https://github.com/Patricked-code/MCP/issues/313) · [#236](https://github.com/Patricked-code/MCP/issues/236) · [#262](https://github.com/Patricked-code/MCP/issues/262) · [#190](https://github.com/Patricked-code/MCP/issues/190) · [#351](https://github.com/Patricked-code/MCP/pull/351) · [#352](https://github.com/Patricked-code/MCP/pull/352) · [#86](https://github.com/Patricked-code/MCP/pull/86) · [#371](https://github.com/Patricked-code/MCP/pull/371) · [#356](https://github.com/Patricked-code/MCP/pull/356) |
| PR [#375](https://github.com/Patricked-code/MCP/pull/375) | docs(e2-g1): réconcilier PRODUCTION_STATE avec le déploiement attesté de #368 | [#359](https://github.com/Patricked-code/MCP/issues/359) · [#368](https://github.com/Patricked-code/MCP/pull/368) |
| PR [#376](https://github.com/Patricked-code/MCP/pull/376) | docs/test(intake): parcours universel GitHub → MCP avant E1/E2 | [#235](https://github.com/Patricked-code/MCP/issues/235) · [#359](https://github.com/Patricked-code/MCP/issues/359) |
| PR [#377](https://github.com/Patricked-code/MCP/pull/377) | feat(intake): plan de 32 raccordements et observation automatique à chaque push main | [#235](https://github.com/Patricked-code/MCP/issues/235) · [#95](https://github.com/Patricked-code/MCP/pull/95) · [#154](https://github.com/Patricked-code/MCP/pull/154) · [#171](https://github.com/Patricked-code/MCP/pull/171) · [#376](https://github.com/Patricked-code/MCP/pull/376) · [#354](https://github.com/Patricked-code/MCP/pull/354) · [#313](https://github.com/Patricked-code/MCP/issues/313) · [#375](https://github.com/Patricked-code/MCP/pull/375) |
| PR [#378](https://github.com/Patricked-code/MCP/pull/378) | docs(architecture): registre versionné des 189 branches et fichiers de main | [#372](https://github.com/Patricked-code/MCP/pull/372) · [#373](https://github.com/Patricked-code/MCP/pull/373) · [#374](https://github.com/Patricked-code/MCP/pull/374) · [#377](https://github.com/Patricked-code/MCP/pull/377) |

## Autres références de la partie XXXI

| Objet | Titre GitHub |
| --- | --- |
| [#348](https://github.com/Patricked-code/MCP/pull/348) | docs(governance): carte directrice unique, architecture et reprise historique |
| [#389](https://github.com/Patricked-code/MCP/pull/389) | docs(governance): racine Project UID MCP et registres Markdown de continuite profonde |
| [#430](https://github.com/Patricked-code/MCP/pull/430) | docs(registry-resolution): P01 audit de couverture et continuité WT-MCP-REGISTRY-RESOLUTION-20261121-01 |
| [#431](https://github.com/Patricked-code/MCP/pull/431) | feat(registry-federation): evidence-scoped read-only projection foundation (RG-008–RG-010) |
| [#313](https://github.com/Patricked-code/MCP/issues/313) | [PROGRAM INTAKE] MCP AGENT BUS LIVE — communication gouvernée inter-agents |
| [#529](https://github.com/Patricked-code/MCP/issues/529) | [CHANTIER TECHNIQUE AUTONOME][WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01] MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK |
| [#555](https://github.com/Patricked-code/MCP/issues/555) | [SOUS-CHANTIER][WT-MCP-CCKM-20261222-0602-001] WEALTHTECH MCP CANONICAL CONVERSATION KNOWLEDGE MEMORY |
| [#617](https://github.com/Patricked-code/MCP/issues/617) | [SOUS-CHANTIER UEW][WT-UEW-PERSISTENCE-20261227-01] Persistance universelle gouvernée et mutations temporelles |
| [#618](https://github.com/Patricked-code/MCP/issues/618) | [SOUS-CHANTIER UEW][WT-UEW-DOCUMENTARY-HIERARCHY-20261227-01] Hiérarchie documentaire récursive, mutations et DEPTH |
| [#619](https://github.com/Patricked-code/MCP/issues/619) | [SOUS-CHANTIER UEW][WT-UEW-IDENTITY-SESSION-20261227-01] Identités, sessions et fédération des contextes |
| [#621](https://github.com/Patricked-code/MCP/issues/621) | [MISSION UEW][WT-UEW-METHODOLOGY-20261227-01] Universal Project Engineering Methodology — investigation et enrichissement cumulatif |
| [#633](https://github.com/Patricked-code/MCP/issues/633) | [COMPOSANTE OSINT][WT-OSINT-UNIMAP-20261228-01] WEALTHTECH UNIMAP — Universal Intelligence, Mapping & Program Engineering |

Les quatre dépôts de la partie XXXI et le dépôt Superpowers de la partie XII ont été retrouvés par leur nom. Cette vérification porte sur leur identité, sans attester chaque template.

## Reprendre l’investigation

1. Lire le dernier checkpoint associé à l’identifiant concerné, en conservant séparément les références de chaque chantier.
2. Partir de L1 et suivre les liens vers l’autorité citée. Relever pour chaque registre son identifiant, sa version, sa portée, son schéma, son emplacement et une preuve.
3. Distinguer une famille, une instance, une vue et un alias avant tout décompte. Rapprocher les preuves des parties VIII, XVI et XVIII.
4. Reporter les écarts dans le suivi du sous-projet. Conserver V001 et documenter les corrections dans une version ultérieure.
