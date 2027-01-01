# WT-MCP-URHKD-20261231-01 — ARCHITECTURE

> Sous-chantier méthodologique URHKD, Universal Recursive Historical Knowledge Discovery. Parent : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`. Project UID : `WT-PROJECT-MCP-001`. Autorité : [#529](https://github.com/Patricked-code/MCP/issues/529).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission.

| Besoin | Composant réutilisé | Limite constatée |
| --- | --- | --- |
| Identité, filiation, alias | `frameworkContinuity`, `lookupHistoricalId`, portée par chemin `subchantiers/` | Un numéro court comme CP-088 reste ambigu |
| Historique et connaissance | `historicalKnowledge`, `prepare`, `resolveKnowledgeDimension` | Lecture seule, titres de checkpoints non certifiés |
| Graphe de pilotage | `osintRelations`, `OSINT_RELATIONS.mmd` | Chantier parent seulement |
| Maillage technique | `osintMesh` | Profondeur 5 et 1 000 nœuds par requête ciblée |
| Différence entre deux états | `osintMeshDelta` | Exige deux projections complètes |
| État des travaux | `qualifyWorkContext` | Instantané, pas une observation en direct |
| Publication | Workflow `mcp-knowledge-publication.yml` | `main`, minutes 17 et 47, ou déclenchement manuel |

## Cinq patrimoines

| Patrimoine | Supports existants | Limite |
| --- | --- | --- |
| Constitutif | #529, MISSION, MANDATE, INTENTIONS, DECISIONS | Corpus du 25 décembre non fourni |
| Structurel | `SOURCE_INDEX`, `ARCHITECTURE_INDEX`, `CAPABILITY_INDEX`, maillage | Analyse statique de TypeScript seulement |
| Historique | `HISTORY_INDEX`, `GITHUB_WORK_INDEX`, journal de #529, commits de `mcp/state/current` | Citations sans valeur causale |
| Méthodologique | Table METHOD, sections méthodes du parent | 24 cellules inconnues au § 27 du parent |
| Probatoire | Tables EVIDENCE et VALIDATION, EVIDENCE_INDEX, exécutions CI | Une preuve datée n’atteste pas l’état présent |

Les deux premiers et le dernier mêlent documents propres et projections générées. Une projection ne se modifie que par son producteur.

## Cinq couches de mémoire

| Couche | Lecture | Écriture |
| --- | --- | --- |
| Autorité | #529 et documents canoniques sur `main` | Propriétaire, ou PR revue et testée |
| Identité | `identityAndTracking`, chemins `subchantiers/`, Rejoin | Dossier et inventaire par PR |
| Connaissance | `EXPERIENCE_PATHS.json` et `query.mjs` | Producteurs seulement |
| Historique | Git, commentaires, checkpoints | Ajout, sans réécriture |
| Exploitation | Live State, file de tâches, Governed Deploy | Autorités runtime, hors de ce dossier |

### Synchronisation entre les couches

Relue le 1er janvier 2027 sur la publication [785aace3](https://github.com/Patricked-code/MCP/commit/785aace389fd6378a0103a1246a7573b29eed4be), source `c523e8bd`.

| Passage | Contrôle | Résultat |
| --- | --- | --- |
| Autorité vers connaissance | Empreintes de `SOURCE_INDEX` contre l'arbre de `main` | 1 207 fichiers, aucun écart, aucun fichier hors index |
| Autorité vers identité | Dossier URHKD dans l'inventaire et dans l'index | 13 documents sur 13 des deux côtés |
| Historique vers connaissance | Dernier checkpoint de #529 dans le registre | CP-105 présent |
| Exploitation | Live State, recalculé à la demande | État courant, validité déclarée de 60 secondes |
| Références figées | 20 autorités sources citées par le registre | 11 inchangées, 9 modifiées depuis leur citation |

Les 9 dernières ne sont pas une panne : le registre garde la version citée à l'origine. Le lecteur signale un tel changement pour les 11 sources du cadre, pas pour ces 20 autorités.

## Six niveaux, droits et fraîcheur

| Niveau | Contenu | Qui peut écrire | Fraîcheur constatée |
| --- | --- | --- | --- |
| Autorités originales | Issues, PR, documents sur `main` | Auteurs GitHub. `main` exige une PR et la CI | Immédiate |
| Registres constitutifs | Dossier du chantier, inventaire documentaire | Par PR | À la fusion |
| Producteurs | `knowledge-projection.mjs`, `knowledge-osint-maintenance.mjs` | Par PR | À la fusion |
| Modèle | 23 champs et 42 tables de `EXPERIENCE_PATHS.json` | Le workflow de publication | Comme la projection |
| Projections et index | Branche `mcp/state/current` | Le workflow. Suppression et réécriture d'historique interdites par règle | 1,3 à 2,2 minutes après chaque nouvelle révision de `main`, sur les 75 publiées depuis le 25 décembre |
| Interfaces | `query.mjs`, Rejoin, cockpit | Lecture seule, aucune permission accordée | Rejoin lit `main` en direct, le lecteur lit la dernière publication |

Un commentaire GitHub sans commit sur `main` attend le passage planifié, prévu aux minutes 17 et 47. Ce délai n'est pas mesuré ici. Reste inconnu : les droits effectifs de chaque compte GitHub.

## Champs d’une découverte

| Élément demandé par D11 | Support natif |
| --- | --- |
| Objet, preuve, version | OBSERVATION : `scope`, `evidence`, `source_revision` |
| Date, filiation | CHECKPOINT : `recorded_at`, `previous`, `chantier_id` |
| État antérieur, delta | CHANGE : `before_ref`, `after_ref`, `operation` |
| Décision, prochaine opération | DECISION, WORK : `next_action` |
| Méthode, objectif, limites | Aucun champ sur OBSERVATION. Ils restent dans le texte du checkpoint |

Aucune extension n’est proposée tant qu’une lecture réelle n’en a pas besoin.

Flux : sources GitHub à une révision précise, producteurs, projection sur `mcp/state/current`, lecteur, puis vérification contre la source. Le registre est un modèle logique de 42 tables. Aucune base de données ne le porte.

## Inscrire une entité, en quinze étapes

Ordre de D07, appliqué à URHKD.

| Étape | Support | Constat pour URHKD |
| --- | --- | --- |
| 1. Besoin | Commentaire du propriétaire | [8245705636](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245705636) |
| 2. Qualification | Comparaison aux méthodes existantes | Sous-chantier méthodologique, D02 dans DECISIONS |
| 3. Recherche d'identité | Dépôt, issues, registre | Identifiant utilisé nulle part ailleurs |
| 4. Identifiant | Règle `WT-MCP-<nom>-<date>-<numéro>` | `WT-MCP-URHKD-20261231-01` |
| 5. Constitution | Dossier sous `subchantiers/` | 13 documents |
| 6. Filiation | Chemin et Rejoin | Parent OSINT retrouvé |
| 7. Autorités | SOURCE_OF_TRUTH | #529, sans nouvelle autorité |
| 8. Inscription | `markdown-inventory.json` | 13 entrées, aucun doublon sur 367 |
| 9. Mandat | MANDATE | Actes listés |
| 10. Modèles et composants | ARCHITECTURE | Composants existants seulement |
| 11. Continuité | CONTINUITY et SUIVI | Une seule prochaine action |
| 12. Maillage | Publication | 13 documents dans l'index |
| 13. Interrogation | Lecteur et Rejoin | Retrouvé par les deux |
| 14. Vérification | Contrôle documentaire, CI, relecture en production | Réussie |
| 15. Activation gouvernée | Autorités runtime | Non faite. Rejoin signale l'absence de liaison au projet, au CUG et aux tâches |

L'inscription est documentaire. Elle ne donne aucun droit et n'active rien. La refaire sans changement ne produit aucune différence, car l'identifiant et les chemins sont fixes.

## Organisation atomique

| Élément | Support | Propre ou partagé |
| --- | --- | --- |
| Constitution, mandat | MANDATE | Propre |
| Autorités | SOURCE_OF_TRUTH, #529 | Propre, autorité partagée |
| Architecture, méthodes | ARCHITECTURE | Propre, composants partagés |
| Registres, moteurs | `EXPERIENCE_PATHS.json`, `query.mjs` | Partagés |
| Documentation | 13 fichiers et 3 équivalences | Propre |
| Travaux | TASKS, TODO, ROADMAP | Propre, sans tâche runtime |
| Communication | Journal de #529 | Partagé |
| Historique, évolutions | Git, SUIVI, DECISIONS | Propre et partagé |
| Preuves | EVIDENCE_INDEX | Propre |
| Continuité | CONTINUITY | Propre |
| Découvrabilité | Inventaire, index publié | Partagée |
| Certification | #529 | Partagée, non prononcée |

Le regroupement est logique. Aucun fichier partagé n'est copié ni déplacé.
