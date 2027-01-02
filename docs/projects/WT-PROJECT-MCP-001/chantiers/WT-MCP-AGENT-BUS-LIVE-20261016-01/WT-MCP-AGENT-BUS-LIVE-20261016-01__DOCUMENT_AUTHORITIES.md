# Autorités documentaires

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

| Fonction | Document canonique | Writer |
|---|---|---|
| Mission / intentions | `__MISSION.md`, `__INTENTIONS.md` | Claude (consolidation) |
| Programme propre (sous-programmes, phases, lots, critères) | `__ROADMAP.md` | Claude |
| Plan directeur versionné | `__IMPLEMENTATION_PLAN.md` | Claude |
| Tâches / reste à faire | `__TASKS.md`, `__TODO.md` | Claude |
| Journal permanent de conception/coordination | `__SUIVI.md` (append-only) | Claude ; ChatGPT via #313 |
| Décisions | `__DECISIONS.md` | Claude, sur décision sourcée |
| Couverture des sources et preuves | `__EVIDENCE_INDEX.md` | Claude |
| Architecture / capacités | `__ARCHITECTURE.md` | Claude |
| Cartographie 40 familles, 80 fonctions | `__CARTOGRAPHY.md` | Claude ; ChatGPT peut proposer |
| Participants et protocole | `__AGENTS.md` | Claude |
| Reprise | `__START_HERE.md`, `__CONTINUITY.md`, `__MEMORY.md` | Claude |
| Mandat et approbations | `__MANDATE.md` | Claude, sur décision du propriétaire |
| Protocole de communication | `__COMMUNICATION_PROTOCOL.md` | Claude ; ChatGPT propose via #313 |
| Identifiants et attribution | `__IDENTIFIERS.md` | Claude |
| Environnement et bindings | `__ENVIRONMENT.md` | Claude |
| Exigences et traçabilité | `__REQUIREMENTS.md` | Claude |
| Dépendances et collisions | `__DEPENDENCIES.md` | Claude |
| Tests, recette, certification | `__TEST_PLAN.md` | Claude |
| Risques et sécurité | `__RISKS.md` | Claude |
| Matrice fichier/fonction | `__COVERAGE_AUDIT.md` | Claude |
| Schéma documentaire de l'enveloppe | `__MESSAGE_ENVELOPE_V1.schema.json` | Claude |

Règle : un seul writer par fichier mutable ; ChatGPT contribue par #313 ou par fichiers distincts annoncés sur #313. Réobserver le HEAD du LAB avant chaque écriture.

| État courant | `__CURRENT_STATE.md` (remplacé à chaque itération) | Claude |

## Inventaire réel (28 fichiers, dédupliqué)
Réponse à [8298058894](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298058894). Les 60 fichiers candidats de ChatGPT sont une liste de travail, pas une cible. Seuls les documents dont la fonction n'est couverte nulle part ont été créés.

## Rangement logique (sans sous-dossier)
Les dossiers natifs MCP sont plats et le résolveur (`missionPath()`) n'indexe que `<ID>/<ID>__<TYPE>.md` ou `subchantiers/<ID>/…`. Un sous-dossier ne serait pas indexé : le rangement est donc **logique**, par groupe.

| Groupe | Fichiers |
|---|---|
| 1. Constitution et autorités | MISSION, MANDATE, SOURCE_OF_TRUTH, DOCUMENT_AUTHORITIES, IDENTIFIERS |
| 2. Connaissance | MEMORY, INTENTIONS, CARTOGRAPHY, COVERAGE_AUDIT |
| 3. Exigences | REQUIREMENTS |
| 4. Programme et travaux | ROADMAP (programme propre + WBS), IMPLEMENTATION_PLAN, TASKS, TODO |
| 5. Architecture et contrats | ARCHITECTURE, MESSAGE_ENVELOPE_V1.schema.json, DEPENDENCIES |
| 6. Communication | COMMUNICATION_PROTOCOL, AGENTS |
| 7. LAB et tests | ENVIRONMENT, TEST_PLAN |
| 8. Preuves et certification | EVIDENCE_INDEX, DECISIONS |
| 9. Continuité et exploitation | START_HERE, CURRENT_STATE, CONTINUITY, SUIVI, RISKS |

## Fiche par document
Champs communs : parent = ce chantier ; confidentialité = interne ; version = Git (SHA du dernier commit qui touche le fichier) ; validation = aucune validation propriétaire sauf mention dans `__MANDATE`.

| Document | Type | Entrées | Producteur | Consommateurs | Déclencheur de mise à jour | Statut |
|---|---|---|---|---|---|---|
| MISSION | constitution | #313, 8296327230 | Claude | tous | changement de finalité | stable |
| MANDATE | constitution | décisions du propriétaire | Claude | tous (avant écriture) | nouvelle approbation | stable |
| SOURCE_OF_TRUTH | autorité | code, issues | Claude | tous | nouvelle autorité | vivant |
| DOCUMENT_AUTHORITIES | manifeste | ce dossier | Claude | tous | ajout de document | vivant |
| IDENTIFIERS | contrat | CP16, code | Claude | SP-01 | attribution d'ID | vivant |
| MEMORY | connaissance | découvertes | Claude | reprise | fait nouveau | append |
| INTENTIONS | connaissance | messages #313 | Claude | REQUIREMENTS | nouvelle intention | append |
| CARTOGRAPHY | connaissance | 8297212323, 8296327230 | Claude | COVERAGE_AUDIT | nouveau document | vivant |
| COVERAGE_AUDIT | connaissance | demandes de ChatGPT | Claude | ChatGPT | nouvelle demande | vivant |
| REQUIREMENTS | exigences | INTENTIONS | Claude | TEST_PLAN, ROADMAP | nouvelle exigence | vivant |
| ROADMAP | programme | REQUIREMENTS, DEPENDENCIES | Claude | TASKS, CURRENT_STATE | avancement de lot | vivant |
| IMPLEMENTATION_PLAN | programme | ROADMAP | Claude | ChatGPT, propriétaire | nouvelle version du plan | versionné |
| TASKS / TODO | travaux | ROADMAP | Claude | CURRENT_STATE | fin de tâche | vivant |
| ARCHITECTURE | architecture | code, PR | Claude | SP-01 | découverte technique | vivant |
| MESSAGE_ENVELOPE_V1.schema.json | contrat | ARCHITECTURE | Claude | SP-01, SP-02 | révision de l'enveloppe | candidat |
| DEPENDENCIES | architecture | PR voisines | Claude | ROADMAP, RISKS | nouvelle PR ou collision | vivant |
| COMMUNICATION_PROTOCOL | communication | 8297906695 et suivants | Claude | tous participants | changement de format | stable |
| AGENTS | communication | `.mcp/agents.json`, #313 | Claude | tous | nouveau participant | vivant |
| ENVIRONMENT | LAB | ENVIRONMENT observé | Claude | SP-01 | nouveau binding | vivant |
| TEST_PLAN | tests | REQUIREMENTS | Claude | SP-02 | nouvelle exigence | vivant |
| EVIDENCE_INDEX | preuves | tout | Claude | certification | nouvelle preuve ou source | append |
| DECISIONS | preuves | messages sourcés | Claude | tous | décision | append |
| START_HERE | continuité | ce dossier | Claude | nouvel agent | changement de procédure | stable |
| CURRENT_STATE | continuité | SUIVI, TASKS | Claude | nouvel agent | chaque itération | remplacé |
| CONTINUITY | continuité | incidents | Claude | reprise | nouvel incident | vivant |
| SUIVI | continuité | chaque itération | Claude | historique | chaque itération | append |
| RISKS | exploitation | DEPENDENCIES | Claude | SP-03 | nouveau risque | vivant |

## Graphe de production documentaire
`#313 (naissance) → MANDATE (admission) → EVIDENCE_INDEX / MEMORY (investigation) → CARTOGRAPHY / COVERAGE_AUDIT (connaissance) → INTENTIONS (besoins) → REQUIREMENTS → ARCHITECTURE / IDENTIFIERS / schéma (architecture et contrats) → ROADMAP / IMPLEMENTATION_PLAN (programme) → TASKS (tâches) → [SP-03 réalisation, bloqué] → TEST_PLAN (tests) → EVIDENCE_INDEX (preuves) → [certification] → MEMORY (capitalisation)`.
Boucles : toute découverte revient à MEMORY et peut modifier REQUIREMENTS ou ROADMAP par delta versionné. Checkpoint à chaque étape : SUIVI + CURRENT_STATE + `[BUS-MSG]`.

## Filiation GRT / MCP / UEW
| Fonction | GRT (rapporté par ChatGPT, **non vérifié** : dépôt inaccessible à cette session) | MCP natif | UEW #621 (LAB `lab/uew-methodology-621`) | Ici |
|---|---|---|---|---|
| Point d'entrée | `00_GSCC_ENTRY` | `__START_HERE` (AUTONOMY-24X7) | 14 fichiers natifs | START_HERE |
| Architecture canonique | `CANONICAL_ARCHITECTURE`, `MASTER_SYSTEM_MAP` | `__ARCHITECTURE` | — | ARCHITECTURE |
| Exigences et feuille de route | `REQUIREMENTS_ROADMAP` | `__ROADMAP` | ROADMAP | REQUIREMENTS, ROADMAP |
| Programme | `PROGRAM` | `__ROADMAP`, `__IMPLEMENTATION_PLAN` | IMPLEMENTATION_PLAN | idem |
| État courant | `CURRENT_STATE`, `NEXT_ACTION` | `__SUIVI` (NEXT_ACTION) | SUIVI | CURRENT_STATE |
| Tâches | `TASKS` | `__TASKS` | TASKS | TASKS |
| Registre de travaux | `NAMESPACE_WORK_REGISTRY` | Governed Task Queue (runtime) | — | aucun (pas de registre concurrent) |
| Continuités | `gacr-continuities` | `__CONTINUITY`, résolveur | CONTINUITY | CONTINUITY |
Non importé : la hiérarchie agent → session de GRT (les sessions MCP sont autonomes).

## Ajouts (expérimentation MD/JSON, 8298103359)
| Fonction | Document | Writer |
|---|---|---|
| Expérimentations et protocole | `__EXPERIMENTS.md` | Claude |
| Contrat de fiche d'expérimentation | `__EXPERIMENT_RECORD.schema.json` | Claude |
| Fiche BL-EXP-001 (PR-signal) | `__EXPERIMENT_PR_SIGNAL.json` | Claude |

## Découvertes
| Fonction | Document | Writer |
|---|---|---|
| Découvertes du chantier (BL-DISC) | `__DISCOVERIES.md` | Claude |

Correction : les découvertes ne sont plus renvoyées à `__MEMORY` seul ; `__MEMORY` garde la généalogie et le patrimoine, `__DISCOVERIES` les fiches de découverte.
