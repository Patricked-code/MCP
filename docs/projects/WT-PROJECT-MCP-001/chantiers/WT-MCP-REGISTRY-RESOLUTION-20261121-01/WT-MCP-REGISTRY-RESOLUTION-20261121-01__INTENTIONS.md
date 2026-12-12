# WT-MCP-REGISTRY-RESOLUTION-20261121-01 — Journal local des intentions

> Registre **documentaire append-only** des intentions significatives de la mission, non équivalent aux événements CUG, à Operational Memory ou aux Task Records runtime. Les formulations ci-dessous sont des **paraphrases de sources identifiées** et non des citations verbatim de conversations non disponibles. Conserver date, source, classification, ownerScope, RG liée, décision, état et succession. Un nouvel événement ne modifie aucune autorité runtime par sa seule existence.

## Format obligatoire pour toute entrée

`IntentId | ObservedAt/Date | SourceRef | OwnerScope | Class | OriginalAvailable? | Statement/Paraphrase | LinksTo(RG,Decision,Task/PR) | Impact | State | Supersedes | NextActionRef`

Classes : `NEW`, `COMPLEMENT`, `DUPLICATE`, `DECISION`, `CONTRADICTION`, `EVIDENCE`, `OUT_OF_SCOPE`. États : `CAPTURED`, `CLASSIFIED`, `PLANNED`, `IMPLEMENTED_PARTIAL`, `ATTESTED`, `BLOCKED`, `SUPERSEDED`. État des tâches runtime hors de portée.

## Entrées historiques reliées — mission uniquement

| IntentId | Date / source | Objet paraphrasé | Rattachement | État documentaire |
| --- | --- | --- | --- | --- |
| `REG-INT-001` | 21/11/2026, [#7068870350](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7068870350), [MISSION](./WT-MCP-REGISTRY-RESOLUTION-20261121-01__MISSION.md) | Résoudre registres dispersés, relier CUG/GitRegistry/P2/Insights/cockpit sans deuxième autorité | R01–R07, RG-001…035 ; D01–D09 | `IMPLEMENTED_PARTIAL` — #431/#442 livrées, intégration manquante |
| `REG-INT-002` | 21/11/2026, analyse DOCX [SOURCE_READING](./WT-MCP-REGISTRY-RESOLUTION-20261121-01__SOURCE_READING_LOOP_ENGINEERING_20261121.md) | Enrichir même mission par Loop Engineering, graphes, hôte autonome C26/C27 isolé | RG-036…056 ; enfant `WT-MCP-AUTONOMY-24X7-20261121-01` | `PLANNED` — source étudiée, worker non certifié |
| `REG-INT-003` | 21/11/2026, [D32 et ancrage](./WT-MCP-REGISTRY-RESOLUTION-20261121-01__CONTINUITY.md) | Préserver point avant parenthèse G1/E2 et priorité RG ; aucun effacement des jalons | D31/D32 ; RG-001…056 | `ATTESTED` documentaire |
| `REG-INT-004` | 22/11/2026, [D35/#442](https://github.com/Patricked-code/MCP/pull/442) | Reprendre sans consigne à chaque lot admissible ; consigner décisions et checkpoints | D35 ; RG-011/023/034/035 | `CLASSIFIED` — décision versionnée, automatisation universelle non prouvée |
| `REG-INT-005` | 22/11/2026, [checkpoint D37](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7071621892) | Chaque projet/sous-projet/mission doit avoir ses tâches, mémoire et NEXT_ACTION propres ; fédération sans mélange | D37 ; RG-008…029/043…054 | `PLANNED` — contrat documentaire, branche #444 |
| `REG-INT-006` | 22/11/2026, [checkpoint D38](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7071817713) | Traçabilité des intentions, carte des autorités, recalcul explicable des priorités par mission | D38 ; RG-011/019/023/027/034/042/054 | `PLANNED` — contrat documentaire, branche #444 |
| `REG-INT-007` | 22/11/2026, conversation présente (reçu associé à PR #444) | Structurer immédiatement les fichiers locaux de mission pour suivi, mémoire, intentions, agents, ordre et priorité sans nouveau registre runtime | D38 ; RG-019/023/027/034 | `IMPLEMENTED_PARTIAL` — documents branch-only, CI/revue/merge non attestés |

## Règle de capture des futures demandes

- Identifier le **vrai** périmètre propriétaire avant d'écrire ; si la demande vise l'enfant UAES ou un autre projet, l'inscrire dans son registre, pas ici. La mère ne conserve qu'un lien d'index.
- Conserver le texte original uniquement si accessible et publiable ; sinon paraphraser fidèlement avec source et signaler les limites, sans inventer de verbatim.
- Rechercher doublon et lien vers RG/Task existants. Une instruction **ne devient pas automatiquement une décision**, un Task ID, un droit, une priorité haute ou une action de déploiement.
- Toute contradiction ou changement d'ordre doit enregistrer le **motif et la priorité précédente** dans `__SUIVI.md` et `__ROADMAP.md`. Ne pas écraser les intentions classées `SUPERSEDED`.
- Rendre l'index stable et exploitable par un futur résolveur MCP ; à ce jour, sa mise à jour automatique depuis tous les canaux **n'est pas implémentée**.

**NEXT_ACTION** : qualifier `REG-INT-006`/`007` dans P2, relier la carte des autorités à une projection read-only testée et démontrer la récupération par Continuity ID.

## 2026-11-22 — D39 : correction des autorités de reprise (successeur)

| IntentId | Date/source | Classe | Objet | Rattachement/état |
| --- | --- | --- | --- | --- |
| REG-INT-008 | 22/11/2026, recette MCP réelle parent/enfant communiquée par le propriétaire et reproduite par la connexion présente | EVIDENCE + CORRECTION | Résolveur PARTIAL (A24, héritage, action, Live State, checkpoint), préserver D39 et terminer la même mission | RG-011/019/023/027/034/054, PR #447, correction BRANCH_ONLY ; pas de promotion opérationnelle |
| REG-INT-009 | 22/11/2026, [#7073160993](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7073160993) et lectures GitHub/S1/runtime | CHECKPOINT | #444/#445/#446 fusionnées, G1 V1458 aligné, P2 encore PARTIAL | D32/D39, R01–R07, REG-WP-03 ; succède aux assertions historiques branch-only |

**NEXT_ACTION_LOCAL** : CI tests de #447 sur SHA exact, puis recette froide après livraison gouvernée et rapprochement des autorités existantes. Aucune action documentée ne devient une admission P2 sans source légitime.

## 2026-12-12 — Intention de continuité des connexions rattachée à REG-WP-03 (candidat)

| IntentId | Date/source | Classe | Objet et rattachement | État |
| --- | --- | --- | --- | --- |
| REG-INT-010 | 11–12/12/2026, [CC-V1](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7631556428) et [clarification CC-V2](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7632698969) | INTENTION + RATTACHEMENT DOCUMENTAIRE | `WT-MCP-REGISTRY-RESOLUTION-20261121-01::CONTINUITE-CONNEXIONS` ; continuité OAuth, sessions, identités, contextes, checkpoints et reprise inter-conversations ; réutiliser REG-WP-03 et les propriétaires existants | DOCUMENTARY_PREPARED ; alias testé en candidat local, aucun Task ID ni droit conféré |

La tâche historique `TASK-20260929-001` CANCELLED reste historique. La nouvelle intention ne la réactive pas ; les gates réels et les scopes OAuth/IAM restent distincts.
