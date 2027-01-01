# WT-MCP-URHKD-20261231-01 — CARTOGRAPHY

> Sous-chantier méthodologique URHKD, Universal Recursive Historical Knowledge Discovery. Parent : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`. Project UID : `WT-PROJECT-MCP-001`. Autorité : [#529](https://github.com/Patricked-code/MCP/issues/529).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission.

```mermaid
flowchart TD
  P["WT-PROJECT-MCP-001"] --> O["Chantier OSINT, #529"]
  H["Origine : #441, CP-003 et CP-003-A"] --> O
  O --> U["Sous-chantier URHKD"]
  K["Méthode KNOWLEDGE-RECONCILIATION"] --> U
  U --> Q["query.mjs, existant"]
  S["knowledge-projection.mjs et knowledge-osint-maintenance.mjs"] --> E["EXPERIENCE_PATHS.json, projection"]
  E --> Q
  Q --> R["Recettes et écarts"]
  R --> U
  U -. "compare" .-> J["Rejoin, chantier distinct"]
```

| Relation | Nature | Preuve |
| --- | --- | --- |
| URHKD vers OSINT | Enfant | [8245894388](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245894388), [8246075918](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8246075918) |
| OSINT vers #441 | Origine historique | [7793686323](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793686323), [7793741496](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793741496) |
| URHKD vers KNOWLEDGE-RECONCILIATION | Spécialisation | D02 dans [DECISIONS](./WT-MCP-URHKD-20261231-01__DECISIONS.md) |
| URHKD vers Rejoin | Comparaison, sans dépendance | Étape P15 |

## Les 23 champs d'identité et les huit vues

Chemin : `framework.identityAndTracking` dans `EXPERIENCE_PATHS.json`. Les huit vues viennent du mandat. Le classement ci-dessous est le nôtre, chaque champ figure une seule fois, sous son nom d'origine.

| Vue | Champs |
| --- | --- |
| Constitution | `schemaVersion`, `kind`, `identity`, `baseline` |
| Découverte | `entryPoints`, `sourceAuthorities`, `relatedAuthorityRefs` |
| Organisation | `logicalSubworkstreams`, `logicalLots`, `logicalStates`, `interventionTaxonomy` |
| Connaissance | `methodIds`, `methodologyReference`, `nativeObservationContract` |
| Historique | `historicalIssues`, `checkpointCommitGroups` |
| Continuité | `resume`, `checkpointContract`, `maintenance` |
| Gouvernance | `admissionReferences`, `limits` |
| Modélisation | `relationalModel`, `lotEnrichmentPerformed` |

Évolution relue sur les 102 versions publiées du fichier, du 17/12/2026 au 01/01/2027 :

| Date | Champs | Ce qui s'ajoute |
| --- | --- | --- |
| 17/12, 49856af2 | 18 | Version initiale |
| 17/12, 0f3d9712 | 21 | `methodologyReference`, `nativeObservationContract`, `admissionReferences` |
| 17/12, 18a9bdd9 | 22 | `relationalModel`, 29 tables |
| 17/12, 0b583203 | 22 | 42 tables et 190 champs, inchangés depuis |
| 19/12, d4c72031 | 23 | `lotEnrichmentPerformed` |

Aucun champ n'a été retiré et aucun des volumes suivis n'a baissé. Les volumes de la référence du mandat sont tous retrouvés.

## Usage des champs par le lecteur

Relevé à l'exécution sur la publication e74f3c1c, en notant chaque champ lu par nom dans le graphe, le maillage, la continuité, les dimensions, la recherche historique et la préparation.

- Champs d'identité : 10 sur 23 servent à un calcul. Les 13 autres sont rendus tels quels avec le bloc entier, sur une demande qui nomme le chantier.
- Colonnes : 21 des 42 tables sont copiées d'une liste du registre. Elles ont 120 colonnes, dont 6 constantes qui répètent l'identifiant du chantier. Sur les 114 autres, 86 sont lues par nom et 28 ne le sont pas.

| Table | Champs non lus par nom |
| --- | --- |
| OBJECTIVE | `purpose`, `authority` |
| DECISION | `recordedAt`, `provenance` |
| INSTRUCTION | `acceptance` |
| MESSAGE | `sequence`, `timestampUtc`, `exactTranscript`, `privacy` |
| AXIS | `parentId`, `kind` |
| LOT | `kind` |
| METHOD | `limits` |
| ISSUE | `updatedAt`, `kind` |
| ENTRY_POINT | `url` |
| PLAN | `acceptance`, `source` |
| WORK | `acceptance`, `nextAction`, `kind` |
| CHECKPOINT | `sourceCommit`, `branchAfter`, `recordedAt` |
| RISK | `mitigation` |
| VALIDATION | `scope` |
| RELATION_TYPE | `type`, `meaning` |

Non lu par nom ne veut pas dire inutile : ces valeurs restent dans le fichier et l'audit contrôle celles des 42 tables. Un lecteur qui cherche une date de décision ou une mesure de réduction d'un risque doit toutefois ouvrir le registre, le graphe ne les montre pas.

Les 70 colonnes des 21 autres tables, relevées de la même façon sur la publication [f5b14c99](https://github.com/Patricked-code/MCP/commit/f5b14c99e3923f3a9979140824102d6846f90e69) :

| Groupe | Colonnes | Constat |
| --- | --- | --- |
| Liens entre entités, 11 tables | 25 | Tous lus, sauf ceux de DECISION_OBJECTIVE (`goalIds`) |
| PROJECT, CHANTIER, PULL_REQUEST, SOURCE, COMMIT, PROMPT | 25 | Le bloc `identity` n'est jamais lu par nom : statut du projet, dépôt, date de création et admission runtime restent dans le registre. Non lus aussi : l'adresse des commits, le texte et la preuve du prompt, l'empreinte et l'adresse des 20 autorités sources |
| EVIDENCE, MESH_ENTITY, MESH_RELATION, UNRESOLVED_REFERENCE | 20 | Calculées par le lecteur lui-même. La dernière est vide |
