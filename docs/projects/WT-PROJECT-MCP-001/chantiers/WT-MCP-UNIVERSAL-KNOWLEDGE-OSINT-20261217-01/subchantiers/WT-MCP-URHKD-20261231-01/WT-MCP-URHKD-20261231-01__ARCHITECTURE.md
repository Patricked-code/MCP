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
