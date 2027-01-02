# WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 — DECISIONS

> WT-PROJECT-MCP-001 · [#529](https://github.com/Patricked-code/MCP/issues/529) · Réconciliation du 30/12/2026 · [Orientation](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md) · [État de reprise](./WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__SUIVI.md)

## 2027-01-02 · Propositions et familles de mémoire

Sources : [8298396349](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8298396349) et [8298427150](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8298427150). Ces commentaires rapportent une demande du propriétaire : conserver six propositions et donner un identifiant à chacune, ainsi qu’à chaque famille de mémoire. Ils ne valident ni leur conception ni leur réalisation.

### Règle d’identification

Le registre forme déjà ses identifiants ainsi : identifiant du chantier, type, numéro. `DEC` désigne une décision, `REQ` une instruction, `INC` un incident. Deux types s’ajoutent dans ce document, sans nouveau registre ni nouvelle table :

- `PROP` : proposition. Elle devient une décision seulement si un `DEC` la valide.
- `MEM` : famille de mémoire. Ne pas confondre avec `FAMILY`, les 40 familles d’intervention du registre.

Un numéro attribué ne change plus et n’est jamais réutilisé. Une proposition rejetée ou remplacée garde son identifiant et son motif. Le numéro d’un commentaire GitHub reste une source, jamais un identifiant.

### Six propositions

Préfixe commun : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-`.

| ID | Proposition | Statut | Autorité existante | Constat | Écart et suite |
| --- | --- | --- | --- | --- | --- |
| PROP-01 | Autorité LAB | Proposée, rapprochée | `__START_HERE.md`, `__DOCUMENT_AUTHORITIES.md` | Aucun LAB OSINT trouvé parmi les branches ni dans les commentaires de #529 antérieurs au 2 janvier. L’environnement permanent existe déjà : dossier sur `main`, publication sur `mcp/state/current`, journal #529 | Aucun LAB à créer sans besoin démontré. `mcp/lab-agent-bus-live-313` appartient au bus |
| PROP-02 | Autorité de communication | Proposée, rapprochée | #529 et son FLOW_ID, #313 pour le bus | Le FLOW_ID du chantier est en service. Aucun BUS_ID ni CHANNEL_ID attesté pour OSINT | Raccordement à décider par #313. Une publication ne prouve pas une livraison |
| PROP-03 | Autorité des propositions et décisions | Proposée, appliquée ici en partie | Ce document, tables DECISION et INSTRUCTION, #555 pour les conversations | 18 décisions d’origine, 12 ajoutées le 1er janvier. Identifiants et sources présents | Alternatives et motif de rejet sans champ. Les propositions ne sont pas encore lues par le registre |
| PROP-04 | Familles de mémoire canonique | Proposée, rapprochée | Dictionnaire des 42 tables | 19 familles existantes, 16 partielles, 1 absente | Compléter les familles partielles, sans 36 tables |
| PROP-05 | Capitalisation des interventions et constructions | Proposée, partielle | WORK, CHANGE, CHECKPOINT, `linkDeliveries`, §27 et §28 | PR, commits et incidents reliés automatiquement | Acteurs et résultats de tests non reliés un à un |
| PROP-06 | Alimentation de l’architecture et des cartographies | Proposée, partielle | `__SOURCE_OF_TRUTH.md`, `osintMesh`, `osintMeshDelta` | Carte, maillage et comparaison entre deux publications disponibles | Vue cible non distinguée de la vue actuelle |

Décisions liées : `DEC-31` conserve les six propositions, `DEC-32` impose un identifiant à chacune. Instruction liée : `REQ-22`. Aucune décision ne valide encore la réalisation d’une proposition.

### 36 familles de mémoire

« Existant » signifie qu’une table ou un maillage porte déjà la famille avec des lignes réelles. « Partiel » signifie que l’information existe sans entité dédiée ou sans être complète.

| ID | Famille | Support natif | État | Précision |
| --- | --- | --- | --- | --- |
| MEM-01 | Naissance | CHANTIER, EVIDENCE | Existant | Origine #441 et baseline |
| MEM-02 | Idées | Aucune | Absent | Décrites seulement dans les commentaires et dans les propositions ci-dessus |
| MEM-03 | Objectifs | OBJECTIVE | Existant | 6 objectifs |
| MEM-04 | Mandats | MESSAGE, `__MISSION.md` | Partiel | Mandat paraphrasé, jamais reproduit : dépôt public |
| MEM-05 | Instructions | INSTRUCTION | Existant | Identifiants REQ |
| MEM-06 | Décisions | DECISION, ce document | Existant | Identifiants DEC et D. Motif et alternatives sans champ dédié |
| MEM-07 | Communications | MESSAGE | Partiel | Table arrêtée au 17 décembre. La suite reste dans #529 |
| MEM-08 | Conversations | PROMPT, MESSAGE | Partiel | Identifiants privés non publiés. Conservation : CCKM #555 |
| MEM-09 | Sessions | Aucune | Partiel | Citées dans les checkpoints. Autorité : Governed Sessions, runtime |
| MEM-10 | Agents | Aucune | Partiel | `__AGENTS.md`. Aucune entité intervenant |
| MEM-11 | Interventions | FAMILY, WORK | Partiel | 40 familles d’intervention natives, FAMILY-01 à FAMILY-40 |
| MEM-12 | Travaux | WORK | Existant | Identifiants WORK |
| MEM-13 | Activités | WORK | Partiel | Aucun type activité |
| MEM-14 | Programmes | PLAN, LOT | Existant | 20 lots et leurs plans |
| MEM-15 | Méthodes | METHOD | Existant | 19 méthodes, aucune certifiée |
| MEM-16 | Constructions | CHANGE, CHECKPOINT | Partiel | Historique par checkpoint, 9 changements décrits |
| MEM-17 | Modifications | CHANGE | Partiel | 9 changements |
| MEM-18 | Code | SOURCE, MESH_ENTITY | Existant | Fichiers, symboles et imports du maillage |
| MEM-19 | GitHub | ISSUE, PULL_REQUEST, COMMIT | Existant | État courant dans `GITHUB_WORK_INDEX.json` |
| MEM-20 | Architectures | SOURCE, MESH_ENTITY | Partiel | `__SOURCE_OF_TRUTH.md` et index d’architecture. Aucune instance dédiée |
| MEM-21 | Cartographies | MESH_RELATION, RELATION_TYPE | Existant | Carte Mermaid et maillage |
| MEM-22 | Configurations | SOURCE | Partiel | Fichiers versionnés seulement |
| MEM-23 | Registres | ENTRY_POINT, SOURCE | Existant | Points d’entrée publiés |
| MEM-24 | Connaissances | AXIS, DIRECTION | Existant | 24 dimensions et `CURRENT_STATE.json` |
| MEM-25 | Preuves | EVIDENCE | Existant | Liens GitHub et `__EVIDENCE_INDEX.md` |
| MEM-26 | Tests | MESH_ENTITY | Partiel | Fichiers de test du maillage. Résultats dans la CI |
| MEM-27 | Validations | VALIDATION | Existant | Identifiants VAL |
| MEM-28 | Incidents | Maillage, sans table | Existant | Identifiants INC, tenus dans `__MEMORY.md` |
| MEM-29 | Corrections | Relation `est_corrige_par` | Partiel | Lien incident vers PR, construit par le lecteur et non listé dans `relationTypes`. Aucune entité correction |
| MEM-30 | Blocages | RISK, relation `bloque` | Partiel | 5 incidents reliés à ce qu’ils bloquent. Les réserves des lots ne le sont pas |
| MEM-31 | Permissions | INSTRUCTION | Partiel | Aucun droit déduit. Autorités IAM et OAuth, hors registre |
| MEM-32 | Publications | Maillage, sans table | Existant | Nœuds `PUBLICATION`, reliés au commit source |
| MEM-33 | Déploiements | DELIVERABLE, EVIDENCE | Partiel | `PRODUCTION_STATE.json` et Governed Deploy, aucune entité |
| MEM-34 | Checkpoints | CHECKPOINT | Existant | Identifiants CP |
| MEM-35 | Filiations | CHANTIER, MESH_RELATION | Existant | Parent, origine et sous-chantiers |
| MEM-36 | États | STATE | Existant | 24 états |

Bilan : 19 existantes, 16 partielles, 1 absente. Les quatre décisions du 30 décembre ci-dessous reçoivent les repères D04 à D07, dans leur ordre. Leur texte ne change pas. Relecture indépendante des 36 lignes : [CP-110](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8301556429).

## 2026-12-30 · Décisions de mise en œuvre

- **D04.** Conserver #529 et ses 14 documents. La recherche d’un même travail doit conduire au même ID et à la même preuve. Le cockpit lit la table existante avec un chemin fixe sur main. Un changement de cohorte nécessite un changement explicite de contrat et de tests.
- **D05.** Préserver l’autorité de SUIVI pour l’action courante et accepter le tiret long constaté dans [CP-077](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8165500266) pour le checkpoint OSINT. Les travaux lus sont documentaires. Les autres périmètres conservent leurs filtres.
- **D06.** Traiter le changement d’une source comme signal à examiner, sans incorporer du code de PR ni promouvoir un brouillon. Réutiliser la publication planifiée et isoler la surveillance.
- **D07.** La validation de [TC-35](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943182459) et [CP-046](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7943622677) reste historique. La nouvelle extension et le cockpit requièrent leur propre recette.

## D03 — 30/12/2026

Rattacher PCCPP et UNIMAP par le marqueur d’alias existant plutôt que par de nouveaux dossiers. Un dossier par identifiant aurait dupliqué les 14 autorités et laissé croire à des chantiers admis. Le type et l’autorité accompagnent la réponse Rejoin. Si UNIMAP reçoit une admission propre, retirer son alias et créer alors son sous-chantier. Décidé, spécifié, implémenté, déployé, recetté et certifié restent des états distincts.

## Historique conservé avant la réconciliation du 30 décembre

> Project UID documentaire : WT-PROJECT-MCP-001. Continuité : WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01. État au 19/12/2026.

## D01 — 17/12/2026

Architecture du framework de connaissance : graphe structuré (entités, relations, mesh), indexation JSON, découverte interactive (`query.mjs`), certification par lots (LOT-00 à LOT-18). Branche permanente `mcp/state/current` distincte de `main`.

## D02 — 19/12/2026

Résolution de la lacune de continuité : création de la structure documentaire canonique sur `main` pour rendre l'identifiant résolvable par `mcp_rejoin_continuity`, sans fabrication de Project Binding ni attribution de tâche runtime.
