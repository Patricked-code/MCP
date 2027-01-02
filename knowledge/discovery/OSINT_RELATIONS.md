# MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK — Cartographie relationnelle et maillage multi-échelle

Autorité [#529](https://github.com/Patricked-code/MCP/issues/529) · ID `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01` · branche non déployable `mcp/state/current`.

## Deux niveaux complémentaires, un même patrimoine

- [OSINT_RELATIONS.mmd](OSINT_RELATIONS.mmd) : graphe de pilotage et d'expérience, **1038 nœuds, 1975 relations**. Ce fichier est la projection du registre, pas une autorité indépendante.
- `query.mjs mesh` : maillage technique intégral dérivé sur demande du même registre et des six index canoniques, enrichi des suppléments source et travaux. **62200 nœuds, 66600 relations, 128802 lignes Mermaid** au snapshot source `63b4dcbcda83471a1e1a0d036734194dc72acb13`. Le Mermaid technique complet est générable, mais volontairement non dupliqué dans GitHub: il dépasse largement une taille de rendu pratique. Les vues ciblées restent bornées et signalent la troncature.

Toutes les arêtes du maillage portent provenance, type et révision. Les symboles et appels restent des occurrences statiques, les références GitHub des observations non atomiques, les méthodes des rapprochements qualifiés selon leur preuve. Aucun accès, autorisation ou causalité n'est déduit. Les anciennes traces sont préservées. Les demandes de cadrage sont des paraphrases sans transcription privée ni horodatage inventé. La recette native précédente 26/26 est attestée sur #531 ; la présente révision, la couverture sémantique complète et le rendu navigateur restent à vérifier.

## Modèle relationnel — 42 tables logiques

```mermaid
erDiagram
  PROJECT {
    string project_id PK
    string identity_status
  }
  CHANTIER {
    string chantier_id PK
    string project_id FK
    string name
    string classification
    string issue_number FK
    string repository_id
    string branch
    datetime created_at
    string runtime_admission
  }
  OBJECTIVE {
    string objective_id PK
    string chantier_id FK
    string title
    string purpose
    string status
    string authority_issue FK
  }
  DECISION {
    string decision_id PK
    string chantier_id FK
    string title
    string status
    string supersedes FK
    string evidence_url
    datetime recorded_at
    string provenance
  }
  INSTRUCTION {
    string instruction_id PK
    string decision_id FK
    string lot_id FK
    string title
    string status
    string acceptance
  }
  MESSAGE {
    string message_id PK
    string chantier_id FK
    int sequence
    string previous FK
    string decision_id FK
    string summary
    string evidence_url
    datetime timestamp_utc
    bool exact_transcript
    string privacy
    string status
  }
  AXIS {
    string axis_id PK
    string chantier_id FK
    string title
    string kind
  }
  LOT {
    string lot_id PK
    string axis_id FK
    string title
    string status
    string kind
  }
  STATE {
    string state_id PK
    string chantier_id FK
    string name
    string coverage
  }
  FAMILY {
    string family_id PK
    string chantier_id FK
    string name
  }
  METHOD {
    string method_id PK
    string title
    string status
    json steps
    string limits
  }
  ISSUE {
    int issue_number PK
    string title
    string state
    datetime updated_at
    string url
    string kind
  }
  PULL_REQUEST {
    int pr_number PK
    string url
    string observed_state
  }
  SOURCE {
    string source_path PK
    string blob_sha
    string url
  }
  ENTRY_POINT {
    string path PK
    string url
  }
  PLAN {
    string plan_id PK
    string lot_id FK
    string action
    string acceptance
    string status
    string source_issue FK
    int execution_order
    json prerequisite_lot_ids
    json evidence_refs
  }
  WORK {
    string work_id PK
    string lot_id FK
    string checkpoint_id FK
    string title
    string status
    string acceptance
    string next_action
    string kind
  }
  CHECKPOINT {
    string checkpoint_id PK
    string chantier_id FK
    string previous FK
    string source_commit
    string branch_after
    string evidence
    datetime recorded_at
    string event
  }
  COMMIT {
    string sha PK
    string checkpoint_id FK
    string url
  }
  EVIDENCE {
    string url PK
    string kind
    string verification_status
  }
  RISK {
    string risk_id PK
    string lot_id FK
    string title
    string status
    string mitigation
  }
  PROMPT {
    string prompt_id PK
    string chantier_id FK
    string prompt
    string next_checkpoint
    string latest_evidence
  }
  OBJECTIVE_LOT {
    string objective_id PK, FK
    string lot_id PK, FK
  }
  OBJECTIVE_STATE {
    string objective_id PK, FK
    string state_id PK, FK
  }
  DECISION_OBJECTIVE {
    string decision_id PK, FK
    string objective_id PK, FK
  }
  METHOD_ISSUE {
    string method_id PK, FK
    string issue_number PK, FK
  }
  METHOD_PR {
    string method_id PK, FK
    string pr_number PK, FK
  }
  METHOD_EVIDENCE {
    string method_id PK, FK
    string url PK, FK
  }
  ISSUE_REFERENCE {
    string from_issue PK, FK
    string target_kind PK
    int target_number PK
    string relation
    string resolution_status
  }
  DIRECTION {
    string direction_id PK
    string objective_id FK
    string title
    string status
  }
  DIRECTION_DECISION {
    string direction_id PK, FK
    string decision_id PK, FK
  }
  DELIVERABLE {
    string deliverable_id PK
    string work_id FK
    string checkpoint_id FK
    string title
    string status
    string reference
  }
  VALIDATION {
    string validation_id PK
    string checkpoint_id FK
    string title
    string scope
    string status
  }
  METHOD_LOT {
    string method_id PK, FK
    string lot_id PK, FK
  }
  METHOD_STATE {
    string method_id PK, FK
    string state_id PK, FK
  }
  METHOD_FAMILY {
    string method_id PK, FK
    string family_id PK, FK
  }
  RELATION_TYPE {
    string type PK
    string meaning
  }
  MESH_ENTITY {
    string entity_id PK
    string kind
    string label
    string source_revision
    string provenance
    string status
    json metadata
  }
  MESH_RELATION {
    string from_id PK, FK
    string to_id PK, FK
    string predicate PK
    string provenance PK
    string type FK
    string source_revision
  }
  OBSERVATION {
    string observation_id PK
    string checkpoint_id FK
    string scope
    string status
    string evidence
    string source_revision
  }
  CHANGE {
    string change_id PK
    string checkpoint_id FK
    string operation
    string scope
    string before_ref
    string after_ref
    string status
  }
  UNRESOLVED_REFERENCE {
    string entity_id PK, FK
    string reason
    string next_action
    string status
  }
  PROJECT ||--o{ CHANTIER : "project_id"
  ISSUE ||--o{ CHANTIER : "issue_number"
  CHANTIER ||--o{ OBJECTIVE : "chantier_id"
  ISSUE ||--o{ OBJECTIVE : "authority_issue"
  CHANTIER ||--o{ DECISION : "chantier_id"
  DECISION |o--o{ DECISION : "supersedes"
  DECISION ||--o{ INSTRUCTION : "decision_id"
  LOT ||--o{ INSTRUCTION : "lot_id"
  CHANTIER ||--o{ MESSAGE : "chantier_id"
  MESSAGE |o--o{ MESSAGE : "previous"
  DECISION ||--o{ MESSAGE : "decision_id"
  CHANTIER ||--o{ AXIS : "chantier_id"
  AXIS ||--o{ LOT : "axis_id"
  CHANTIER ||--o{ STATE : "chantier_id"
  CHANTIER ||--o{ FAMILY : "chantier_id"
  LOT ||--o{ PLAN : "lot_id"
  ISSUE ||--o{ PLAN : "source_issue"
  LOT ||--o{ WORK : "lot_id"
  CHECKPOINT |o--o{ WORK : "checkpoint_id"
  CHANTIER ||--o{ CHECKPOINT : "chantier_id"
  CHECKPOINT |o--o{ CHECKPOINT : "previous"
  CHECKPOINT ||--o{ COMMIT : "checkpoint_id"
  LOT ||--o{ RISK : "lot_id"
  CHANTIER ||--o{ PROMPT : "chantier_id"
  OBJECTIVE ||--o{ OBJECTIVE_LOT : "objective_id"
  LOT ||--o{ OBJECTIVE_LOT : "lot_id"
  OBJECTIVE ||--o{ OBJECTIVE_STATE : "objective_id"
  STATE ||--o{ OBJECTIVE_STATE : "state_id"
  DECISION ||--o{ DECISION_OBJECTIVE : "decision_id"
  OBJECTIVE ||--o{ DECISION_OBJECTIVE : "objective_id"
  METHOD ||--o{ METHOD_ISSUE : "method_id"
  ISSUE ||--o{ METHOD_ISSUE : "issue_number"
  METHOD ||--o{ METHOD_PR : "method_id"
  PULL_REQUEST ||--o{ METHOD_PR : "pr_number"
  METHOD ||--o{ METHOD_EVIDENCE : "method_id"
  EVIDENCE ||--o{ METHOD_EVIDENCE : "url"
  ISSUE ||--o{ ISSUE_REFERENCE : "from_issue"
  OBJECTIVE ||--o{ DIRECTION : "objective_id"
  DIRECTION ||--o{ DIRECTION_DECISION : "direction_id"
  DECISION ||--o{ DIRECTION_DECISION : "decision_id"
  WORK ||--o{ DELIVERABLE : "work_id"
  CHECKPOINT |o--o{ DELIVERABLE : "checkpoint_id"
  CHECKPOINT |o--o{ VALIDATION : "checkpoint_id"
  METHOD ||--o{ METHOD_LOT : "method_id"
  LOT ||--o{ METHOD_LOT : "lot_id"
  METHOD ||--o{ METHOD_STATE : "method_id"
  STATE ||--o{ METHOD_STATE : "state_id"
  METHOD ||--o{ METHOD_FAMILY : "method_id"
  FAMILY ||--o{ METHOD_FAMILY : "family_id"
  MESH_ENTITY ||--o{ MESH_RELATION : "from_id"
  MESH_ENTITY ||--o{ MESH_RELATION : "to_id"
  RELATION_TYPE ||--o{ MESH_RELATION : "type"
  CHECKPOINT ||--o{ OBSERVATION : "checkpoint_id"
  CHECKPOINT ||--o{ CHANGE : "checkpoint_id"
  MESH_ENTITY ||--o{ UNRESOLVED_REFERENCE : "entity_id"
```

Aucune base SQL créée. Les PK/FK sont des contrats de projection; les données restent dans le JSON existant et ses sources. Les tables associatives dérivent des listes et ne sont pas des registres concurrents.

## Distribution des entités techniques

> Relevé du 17 décembre 2026, commit `63b4dcbcda83471a1e1a0d036734194dc72acb13`, non actualisé. Valeurs courantes : `node knowledge/discovery/query.mjs mesh --summary`.

| Type | Nombre |
|---|---:|
| project | 1 |
| chantier | 1 |
| issue | 142 |
| pr | 387 |
| source | 1037 |
| entry | 18 |
| axis | 12 |
| lot | 20 |
| state | 24 |
| family | 40 |
| objective | 6 |
| decision | 18 |
| direction | 6 |
| evidence | 128 |
| instruction | 18 |
| message | 13 |
| checkpoint | 14 |
| commit | 871 |
| plan | 20 |
| work | 14 |
| deliverable | 8 |
| validation | 5 |
| risk | 9 |
| method | 19 |
| prompt | 1 |
| checkpoint_plan | 1 |
| layer | 5 |
| directory | 161 |
| symbol | 15822 |
| call | 42308 |
| route | 50 |
| branch | 333 |
| continuity | 4 |
| profile | 2 |
| tool | 172 |
| contract | 172 |
| tool_location | 303 |
| observation | 27 |
| change | 8 |

## Relations qualifiées

> Relevé du 17 décembre 2026, commit `63b4dcbcda83471a1e1a0d036734194dc72acb13`, non actualisé. Valeurs courantes : `node knowledge/discovery/query.mjs mesh --summary`.

| Type | Signification | Relations observées dans cette projection |
|---|---|---:|
| PARENT_OR_ASSOCIATION | Existing logical registry, not a causal or runtime authority | 904 |
| SOURCE_CONTAINS | Exact Git tree path/identity at source SHA | 1198 |
| STATIC_IMPORT | Static import candidate, not runtime dependency proof | 712 |
| STATIC_SYMBOL | Syntax-indexed symbol at source SHA | 16103 |
| STATIC_CALL_OCCURRENCE | Call name occurrence; no resolved call target inferred | 42308 |
| STATIC_TEST_IMPORT | Test source import, not coverage proof | 327 |
| STATIC_TOOL_OCCURRENCE | Literal or resolved constant name location, not handler proof | 606 |
| PROFILE_CONTRACT | Exact catalogue name+digest under profile | 517 |
| GIT_HEAD_REFERENCE | Exact branch/PR head SHA at metadata snapshot | 766 |
| FIRST_PARENT_SEQUENCE | Ordered first-parent history only | 865 |
| PUBLIC_METADATA | Paginated non-atomic GitHub snapshot | 1709 |
| EXPLICIT_REFERENCE | Textual link only, not dependency | 41 |
| HISTORICAL_EVIDENCE | Historical checkpoint/provenance, revalidate applicability | 250 |
| CANDIDATE_RELEVANCE | Curated possible use; not attested causal link | 294 |
| UNRESOLVED | Missing or unknown source/target; do not infer | 0 |
| VERIFIED_FACT | Only direct evidence supports stated bounded fact | 0 |

Les relations répétées de même provenance et identité sont dédupliquées. Les volumes des index sources ne sont donc pas systématiquement égaux aux volumes d'arêtes. Aucune référence orpheline n'implique pas que la relation sémantique soit certifiée.

## Mandat, objectifs, orientations, décisions et instructions

113 nœuds · 187 relations

```mermaid
flowchart TD
  N1["WT-PROJECT-MCP-001 - Projet MCP / DOCUMENTARY_CANDIDATE"]
  N2["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N3["ACQUISITION - OSINT-ACQUISITION Acquisition des sources"]
  N4["STRUCTURE - OSINT-STRUCTURE Code, architecture et capacités"]
  N5["HISTORY - OSINT-HISTORY Historique GitHub et commits"]
  N6["EXPERIENCE - OSINT-EXPERIENCE Capitalisation des parcours"]
  N7["METHODS - OSINT-METHODS Méthodes de développement, audit, tests et livraison"]
  N8["INTEGRATION - OSINT-INTEGRATION Modèles de positionnement et intégration"]
  N9["RUNTIME - OSINT-RUNTIME Rapprochement code, infrastructure et runtime"]
  N10["INTELLIGENCE - OSINT-INTELLIGENCE Résolution des intentions et des inconnues"]
  N11["RESTITUTION - OSINT-RESTITUTION Restitution intelligente"]
  N12["CONTINUITY - OSINT-CONTINUITY Identité et traçabilité"]
  N13["REFRESH - OSINT-REFRESH Actualisation et maintenance"]
  N14["CERTIFICATION - OSINT-CERTIFICATION Couverture et non-régression"]
  N15["LOT-00 - OSINT-00 Identité, mandat, rattachement / VERIFIED_BY_STRUCTURE"]
  N16["LOT-01 - OSINT-01 Patrimoine source / VERIFIED_BY_STRUCTURE"]
  N17["LOT-02 - OSINT-02 Cartographie architecturale et fonctionnelle / VERIFIED_BY_STRUCTURE"]
  N18["LOT-03 - OSINT-03 Rapprochement GitHub et runtime / VERIFIED_BY_STRUCTURE"]
  N19["LOT-04 - OSINT-04 Acquisition issues et PR / COVERAGE_DEMONSTRATED"]
  N20["LOT-05 - OSINT-05 Commentaires, revues et décisions / COVERAGE_DEMONSTRATED"]
  N21["LOT-06 - OSINT-06 Commits et évolutions historiques / COVERAGE_DEMONSTRATED"]
  N22["LOT-07 - OSINT-07 Parcours de découverte / COVERAGE_DEMONSTRATED"]
  N23["LOT-08 - OSINT-08 Méthodes de développement / COVERAGE_DEMONSTRATED"]
  N24["LOT-09 - OSINT-09 Modèles d’intégration / COVERAGE_DEMONSTRATED"]
  N25["LOT-10 - OSINT-10 Audits et alignements / COVERAGE_DEMONSTRATED"]
  N26["LOT-11 - OSINT-11 Incidents et corrections / COVERAGE_DEMONSTRATED"]
  N27["LOT-12 - OSINT-12 Stratégies de tests / COVERAGE_DEMONSTRATED"]
  N28["LOT-13 - OSINT-13 Méthodes de livraison / COVERAGE_DEMONSTRATED"]
  N29["LOT-14 - OSINT-14 Restitution par intention / VERIFIED_BY_FUNCTION"]
  N30["LOT-15 - OSINT-15 Résolution des connaissances manquantes / VERIFIED_BY_FUNCTION"]
  N31["LOT-16 - OSINT-16 Traçabilité chronologique et hiérarchique / VERIFIED_BY_FUNCTION"]
  N32["LOT-17 - OSINT-17 Actualisation différentielle / AUTO_REFRESH_PROVEN"]
  N33["LOT-18 - OSINT-18 Certification de couverture et non-régression / CERTIFICATION_34_OF_35"]
  N34["LOT-19 - OSINT-19 Maintenance permanente / MAINTENANCE_PROVEN"]
  N35["OBJ-01 - Connaissance universelle du MCP / ACTIVE_OBJECTIVE_NOT_TERMINAL"]
  N36["OBJ-02 - Capitaliser le savoir-faire / ACTIVE_OBJECTIVE_NOT_TERMINAL"]
  N37["OBJ-03 - Réduire les redécouvertes / ACTIVE_OBJECTIVE_NOT_TERMINAL"]
  N38["OBJ-04 - Maintenir continuité et autonomie technique / ACTIVE_OBJECTIVE_NOT_TERMINAL"]
  N39["OBJ-05 - Actualiser durablement / ACTIVE_OBJECTIVE_NOT_TERMINAL"]
  N40["OBJ-06 - Certifier sans régression / ACTIVE_OBJECTIVE_NOT_TERMINAL"]
  N41["DEC-01 - Connaissance universelle, pas un chantier particulier / ACTIVE"]
  N42["DEC-02 - mcp/state/current, exposition permanente non déployable / ACTIVE"]
  N43["DEC-03 - Capitaliser méthodes et expériences, pas seulement résultats / ACTIVE"]
  N44["DEC-04 - Hiérarchie initiale sous #441 / SUPERSEDED"]
  N45["DEC-05 - Chantier technique autonome, parent projet MCP, autorité #529 / ACTIVE"]
  N46["DEC-06 - Identifiant permanent conservé; pas de registre runtime concurrent / ACTIVE"]
  N47["DEC-07 - Préservation, réutilisation, enrichissement différentiel / ACTIVE"]
  N48["DEC-08 - MCPWork 00–10 = source de méthode, pas processus universel / ACTIVE"]
  N49["DEC-09 - Traçabilité relationnelle profonde et Mermaid continu / REQUESTED_CURRENT_TURN"]
  N50["DEC-10 - Distinguer réalisé, prévu, restant, candidat, bloqué et non vérifié / ACTIVE"]
  N51["DEC-11 - Ne publier que sources publiques; ne pas exporter secrets ou liens privés / ACTIVE"]
  N52["DEC-12 - Conserver les admissions, propriétaires et gates natives / ACTIVE"]
  N53["DEC-13 - Maillage universel cumulatif, multi-échelle, continu et extensible; traçabilité de chaque relation / REQUESTED_CURRENT_TURN"]
  N54["DEC-14 - Autorité exclusive #529, continuité sans déviation / ACTIVE"]
  N55["DEC-15 - Traçabilité intégrale des interventions observables / ACTIVE"]
  N56["DEC-16 - Capitaliser la propre histoire de construction et les références candidates GRT/GSCC / ACTIVE"]
  N57["DEC-17 - Matérialiser les registres et l'histoire dans mcp/state/current / ACTIVE"]
  N58["DEC-18 - Sélection explicite EXTERNAL_GOVERNED_RECOVERY pour la reprise #529 / ACTIVE"]
  N59["DEC-19 - Traiter le défaut de Rejoin dans son propre chantier, pas dans #529 / ACTIVE"]
  N60["DEC-20 - Accepter les améliorations additives du plan, sans régression ni doublon / ACTIVE"]
  N61["DEC-21 - Utiliser un identifiant de communication sans séparateur spécial / ACTIVE"]
  N62["DEC-22 - Prendre CP-004-E comme référence de conception et recentrer les échanges sur #529 / ACTIVE"]
  N63["DEC-23 - Garder #529 ouverte en permanence, même après certification / ACTIVE"]
  N64["DEC-24 - Poursuivre jusqu'à la terminaison, chaque fusion restant soumise aux protections en vigueur / ACTIVE"]
  N65["DEC-25 - Inscrire les découvertes dans le programme, pas seulement dans la documentation / ACTIVE"]
  N66["DEC-26 - Capitaliser en continu tout le patrimoine, principe PCCPP / ACTIVE"]
  N67["DEC-27 - Partir de l'identité et de la constitution du chantier, sans Rejoin comme moteur de découverte / ACTIVE"]
  N68["DEC-28 - Regrouper les documents du chantier dans son dossier existant / ACTIVE"]
  N69["DEC-29 - Constituer URHKD comme sous-chantier méthodologique d'OSINT / ACTIVE"]
  N70["DEC-30 - Matérialiser les quatorze domaines de conservation d'URHKD / ACTIVE"]
  N71["DEC-31 - Conserver les six propositions du 2 janvier comme complément, sans les tenir pour validées / ACTIVE"]
  N72["DEC-32 - Donner un identifiant canonique à chaque proposition, décision et famille de mémoire / ACTIVE"]
  N73["DIR-01 - Observer et rapprocher l'ensemble du système / ACTIVE_DIRECTION"]
  N74["DIR-02 - Capitaliser les parcours réels / ACTIVE_DIRECTION"]
  N75["DIR-03 - Préparer par réutilisation et delta / ACTIVE_DIRECTION"]
  N76["DIR-04 - Organiser identité et suivi autonome / ACTIVE_DIRECTION"]
  N77["DIR-05 - Maintenir la connaissance sans concurrence / ACTIVE_DIRECTION"]
  N78["DIR-06 - Vérifier couverture, preuves et non-régression / ACTIVE_DIRECTION"]
  N79["REQ-01 - Lire dernier checkpoint #529 et vérifier SHA/HEAD avant mutation / REQUIRED"]
  N80["REQ-02 - Mobiliser connaissances déjà acquises, ne pas refaire les découvertes / REQUIRED"]
  N81["REQ-03 - Collecter delta depuis sources autorisées, archiver provenance et inconnues / REQUIRED"]
  N82["REQ-04 - Garder branche non déployable et ne pas modifier main sans parcours gouverné / REQUIRED"]
  N83["REQ-05 - Rattacher lot, résultat, décision et preuve à un ID stable / REQUIRED"]
  N84["REQ-06 - Enregistrer checkpoint append-only avec UTC, parent et NEXT_ACTION / REQUIRED"]
  N85["REQ-07 - Réutiliser publisher et maintenance existants; aucune duplication / REQUIRED"]
  N86["REQ-08 - Ne pas inférer permission, tâche, lock, session ou admission / REQUIRED"]
  N87["REQ-09 - Prouver tests et livraison, ne pas déclarer une exécution non observée / REQUIRED"]
  N88["REQ-10 - Rendre le graphe profond, relations de tables et statuts visibles / REQUIRED"]
  N89["REQ-11 - Exposer prompt permanent et reprendre sans demander les éléments déjà disponibles / REQUIRED"]
  N90["REQ-12 - Réutiliser MCPWork lorsque pertinent, et autres parcours selon le besoin / REQUIRED"]
  N91["REQ-13 - Relier les nouveaux éléments à des identités stables et des sources vérifiables; distinguer relations attestées, statiques, candidates et inconnues / REQUIRED"]
  N92["REQ-14 - Résoudre tout mandat, checkpoint et prochaine action depuis #529; préserver les preuves historiques. / REQUIRED"]
  N93["REQ-15 - Documenter les actions positives et négatives, preuves et inconnues sans inventer ni exporter de contenu privé. / REQUIRED"]
  N94["REQ-16 - Réutiliser les mécanismes antérieurs seulement sur preuve; conserver la provenance paraphrasée et les inconnues. / REQUIRED"]
  N95["REQ-17 - Synchroniser EXPERIENCE_PATHS.json puis régénérer les projections et tester leurs relations; ne pas assimiler un commentaire à une intégration. / REQUIRED"]
  N96["REQ-18 - Appliquer le candidat exact avec lease, préserver les protections et les propriétaires; certifier séparément Node, CI, résolveur et publisher. / REQUIRED"]
  N97["REQ-19 - Ne fermer #529 dans aucune livraison et signaler toute fermeture automatique. / REQUIRED"]
  N98["REQ-20 - Rattacher chaque découverte à un lot existant avant de la déclarer terminée. / REQUIRED"]
  N99["REQ-21 - Produire et relire les quatorze livrables d'URHKD dans son dossier. / REQUIRED"]
  N100["REQ-22 - Attribuer les identifiants selon la règle du registre, sans registre concurrent ni renumérotation. / REQUIRED"]
  N101["MSG-01 - Demande de connaissance permanente de tout le MCP, méthodes et parcours / RELATED_PUBLIC_CHECKPOINT"]
  N102["MSG-02 - Demande de capitaliser les expériences au-delà de #235 et #441 / RELATED_PUBLIC_CHECKPOINT"]
  N103["MSG-03 - Demande de créer un identifiant et des checkpoints permanents / RELATED_PUBLIC_CHECKPOINT"]
  N104["MSG-04 - Demande de rattachement hiérarchique initial / RELATED_PUBLIC_CHECKPOINT"]
  N105["MSG-05 - Correction : chantier technique autonome, issue propre / RELATED_PUBLIC_CHECKPOINT"]
  N106["MSG-06 - Demande de fiche et registre complets jusqu'au prompt de continuation / RELATED_PUBLIC_CHECKPOINT"]
  N107["MSG-07 - Demande actuelle : hiérarchie profonde, Mermaid continu, registres relationnels, objectifs/décisions/messages/travaux/statuts / RELATED_PUBLIC_CHECKPOINT"]
  N108["MSG-08 - Approfondir et étendre continuellement le maillage OSINT, relier chaque connaissance à l'ensemble et enrichir sans limite prédéfinie. / RELATED_PUBLIC_CHECKPOINT"]
  N109["MSG-09 - Réaffirmer #529 comme seule autorité active; #441 uniquement historique. / RELATED_PUBLIC_CHECKPOINT"]
  N110["MSG-10 - Conserver demandes, décisions, méthodes, interventions, preuves, points d’arrêt et suites dans les structures existantes. / RELATED_PUBLIC_CHECKPOINT"]
  N111["MSG-11 - Rendre retrouvable l'histoire de construction de la branche permanente et qualifier les références GRT/GSCC; source conversationnelle exacte non attestée. / RELATED_PUBLIC_CHECKPOINT"]
  N112["MSG-12 - Raccorder les résidus historiques #441 et les preuves #529 dans la branche permanente, sans registre concurrent. / RELATED_PUBLIC_CHECKPOINT"]
  N113["MSG-13 - Autoriser la reprise E2 du candidat existant de 72 opérations et les raccordements admissibles sans nouvelle branche permanente ni reprise des tâches tierces. / RELATED_PUBLIC_CHECKPOINT"]
  N1 -->|parent_direct| N2
  N2 -->|axe| N3
  N2 -->|axe| N4
  N2 -->|axe| N5
  N2 -->|axe| N6
  N2 -->|axe| N7
  N2 -->|axe| N8
  N2 -->|axe| N9
  N2 -->|axe| N10
  N2 -->|axe| N11
  N2 -->|axe| N12
  N2 -->|axe| N13
  N2 -->|axe| N14
  N12 -->|lot| N15
  N4 -->|lot| N16
  N4 -->|lot| N17
  N9 -->|lot| N18
  N3 -->|lot| N19
  N3 -->|lot| N20
  N5 -->|lot| N21
  N6 -->|lot| N22
  N7 -->|lot| N23
  N8 -->|lot| N24
  N7 -->|lot| N25
  N6 -->|lot| N26
  N7 -->|lot| N27
  N7 -->|lot| N28
  N11 -->|lot| N29
  N10 -->|lot| N30
  N12 -->|lot| N31
  N13 -->|lot| N32
  N14 -->|lot| N33
  N13 -->|lot| N34
  N2 -->|objectif| N35
  N35 -->|mobilise| N16
  N35 -->|mobilise| N17
  N35 -->|mobilise| N18
  N35 -->|mobilise| N19
  N35 -->|mobilise| N20
  N35 -->|mobilise| N21
  N2 -->|objectif| N36
  N36 -->|mobilise| N22
  N36 -->|mobilise| N23
  N36 -->|mobilise| N24
  N36 -->|mobilise| N25
  N36 -->|mobilise| N26
  N36 -->|mobilise| N27
  N36 -->|mobilise| N28
  N2 -->|objectif| N37
  N37 -->|mobilise| N29
  N37 -->|mobilise| N30
  N2 -->|objectif| N38
  N38 -->|mobilise| N15
  N38 -->|mobilise| N31
  N2 -->|objectif| N39
  N39 -->|mobilise| N32
  N39 -->|mobilise| N34
  N2 -->|objectif| N40
  N40 -->|mobilise| N33
  N35 -->|orientation| N73
  N73 -->|decision| N41
  N73 -->|decision| N42
  N73 -->|decision| N47
  N73 -->|decision| N53
  N36 -->|orientation| N74
  N74 -->|decision| N41
  N74 -->|decision| N43
  N74 -->|decision| N47
  N74 -->|decision| N48
  N74 -->|decision| N53
  N74 -->|decision| N56
  N37 -->|orientation| N75
  N75 -->|decision| N41
  N75 -->|decision| N43
  N75 -->|decision| N47
  N75 -->|decision| N48
  N38 -->|orientation| N76
  N76 -->|decision| N44
  N76 -->|decision| N45
  N76 -->|decision| N46
  N76 -->|decision| N49
  N76 -->|decision| N50
  N76 -->|decision| N51
  N76 -->|decision| N53
  N76 -->|decision| N54
  N76 -->|decision| N55
  N76 -->|decision| N56
  N76 -->|decision| N57
  N39 -->|orientation| N77
  N77 -->|decision| N42
  N77 -->|decision| N47
  N77 -->|decision| N52
  N77 -->|decision| N53
  N77 -->|decision| N54
  N77 -->|decision| N57
  N40 -->|orientation| N78
  N78 -->|decision| N47
  N78 -->|decision| N49
  N78 -->|decision| N50
  N78 -->|decision| N51
  N78 -->|decision| N52
  N78 -->|decision| N53
  N78 -->|decision| N55
  N78 -->|decision| N57
  N45 -->|remplace_sans_effacer| N44
  N45 -->|instruction| N79
  N79 -->|applique_au_lot| N15
  N47 -->|instruction| N80
  N80 -->|applique_au_lot| N22
  N47 -->|instruction| N81
  N81 -->|applique_au_lot| N20
  N42 -->|instruction| N82
  N82 -->|applique_au_lot| N28
  N46 -->|instruction| N83
  N83 -->|applique_au_lot| N31
  N46 -->|instruction| N84
  N84 -->|applique_au_lot| N31
  N47 -->|instruction| N85
  N85 -->|applique_au_lot| N32
  N52 -->|instruction| N86
  N86 -->|applique_au_lot| N18
  N50 -->|instruction| N87
  N87 -->|applique_au_lot| N33
  N49 -->|instruction| N88
  N88 -->|applique_au_lot| N31
  N46 -->|instruction| N89
  N89 -->|applique_au_lot| N29
  N48 -->|instruction| N90
  N90 -->|applique_au_lot| N23
  N53 -->|instruction| N91
  N91 -->|applique_au_lot| N31
  N54 -->|instruction| N92
  N92 -->|applique_au_lot| N31
  N55 -->|instruction| N93
  N93 -->|applique_au_lot| N31
  N56 -->|instruction| N94
  N94 -->|applique_au_lot| N31
  N57 -->|instruction| N95
  N95 -->|applique_au_lot| N31
  N58 -->|instruction| N96
  N96 -->|applique_au_lot| N31
  N63 -->|instruction| N97
  N97 -->|applique_au_lot| N15
  N65 -->|instruction| N98
  N98 -->|applique_au_lot| N34
  N70 -->|instruction| N99
  N99 -->|applique_au_lot| N20
  N72 -->|instruction| N100
  N100 -->|applique_au_lot| N31
  N2 -->|demande_paraphrasee| N101
  N101 -->|cadrage| N41
  N2 -->|demande_paraphrasee| N102
  N101 -->|chronologie| N102
  N102 -->|cadrage| N43
  N2 -->|demande_paraphrasee| N103
  N102 -->|chronologie| N103
  N103 -->|cadrage| N46
  N2 -->|demande_paraphrasee| N104
  N103 -->|chronologie| N104
  N104 -->|cadrage| N44
  N2 -->|demande_paraphrasee| N105
  N104 -->|chronologie| N105
  N105 -->|cadrage| N45
  N2 -->|demande_paraphrasee| N106
  N105 -->|chronologie| N106
  N106 -->|cadrage| N46
  N2 -->|demande_paraphrasee| N107
  N106 -->|chronologie| N107
  N107 -->|cadrage| N49
  N2 -->|demande_paraphrasee| N108
  N107 -->|chronologie| N108
  N108 -->|cadrage| N53
  N2 -->|demande_paraphrasee| N109
  N108 -->|chronologie| N109
  N109 -->|cadrage| N54
  N2 -->|demande_paraphrasee| N110
  N109 -->|chronologie| N110
  N110 -->|cadrage| N55
  N2 -->|demande_paraphrasee| N111
  N110 -->|chronologie| N111
  N111 -->|cadrage| N56
  N2 -->|demande_paraphrasee| N112
  N111 -->|chronologie| N112
  N112 -->|cadrage| N57
  N2 -->|demande_paraphrasee| N113
  N112 -->|chronologie| N113
  N113 -->|cadrage| N58
```

## Plans, travaux, livrables, risques et validations

250 nœuds · 468 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["ACQUISITION - OSINT-ACQUISITION Acquisition des sources"]
  N3["STRUCTURE - OSINT-STRUCTURE Code, architecture et capacités"]
  N4["HISTORY - OSINT-HISTORY Historique GitHub et commits"]
  N5["EXPERIENCE - OSINT-EXPERIENCE Capitalisation des parcours"]
  N6["METHODS - OSINT-METHODS Méthodes de développement, audit, tests et livraison"]
  N7["INTEGRATION - OSINT-INTEGRATION Modèles de positionnement et intégration"]
  N8["RUNTIME - OSINT-RUNTIME Rapprochement code, infrastructure et runtime"]
  N9["INTELLIGENCE - OSINT-INTELLIGENCE Résolution des intentions et des inconnues"]
  N10["RESTITUTION - OSINT-RESTITUTION Restitution intelligente"]
  N11["CONTINUITY - OSINT-CONTINUITY Identité et traçabilité"]
  N12["REFRESH - OSINT-REFRESH Actualisation et maintenance"]
  N13["CERTIFICATION - OSINT-CERTIFICATION Couverture et non-régression"]
  N14["LOT-00 - OSINT-00 Identité, mandat, rattachement / VERIFIED_BY_STRUCTURE"]
  N15["LOT-01 - OSINT-01 Patrimoine source / VERIFIED_BY_STRUCTURE"]
  N16["LOT-02 - OSINT-02 Cartographie architecturale et fonctionnelle / VERIFIED_BY_STRUCTURE"]
  N17["LOT-03 - OSINT-03 Rapprochement GitHub et runtime / VERIFIED_BY_STRUCTURE"]
  N18["LOT-04 - OSINT-04 Acquisition issues et PR / COVERAGE_DEMONSTRATED"]
  N19["LOT-05 - OSINT-05 Commentaires, revues et décisions / COVERAGE_DEMONSTRATED"]
  N20["LOT-06 - OSINT-06 Commits et évolutions historiques / COVERAGE_DEMONSTRATED"]
  N21["LOT-07 - OSINT-07 Parcours de découverte / COVERAGE_DEMONSTRATED"]
  N22["LOT-08 - OSINT-08 Méthodes de développement / COVERAGE_DEMONSTRATED"]
  N23["LOT-09 - OSINT-09 Modèles d’intégration / COVERAGE_DEMONSTRATED"]
  N24["LOT-10 - OSINT-10 Audits et alignements / COVERAGE_DEMONSTRATED"]
  N25["LOT-11 - OSINT-11 Incidents et corrections / COVERAGE_DEMONSTRATED"]
  N26["LOT-12 - OSINT-12 Stratégies de tests / COVERAGE_DEMONSTRATED"]
  N27["LOT-13 - OSINT-13 Méthodes de livraison / COVERAGE_DEMONSTRATED"]
  N28["LOT-14 - OSINT-14 Restitution par intention / VERIFIED_BY_FUNCTION"]
  N29["LOT-15 - OSINT-15 Résolution des connaissances manquantes / VERIFIED_BY_FUNCTION"]
  N30["LOT-16 - OSINT-16 Traçabilité chronologique et hiérarchique / VERIFIED_BY_FUNCTION"]
  N31["LOT-17 - OSINT-17 Actualisation différentielle / AUTO_REFRESH_PROVEN"]
  N32["LOT-18 - OSINT-18 Certification de couverture et non-régression / CERTIFICATION_34_OF_35"]
  N33["LOT-19 - OSINT-19 Maintenance permanente / MAINTENANCE_PROVEN"]
  N34["CP-001 - CP-001 141 issues and 19 methods projected / HISTORICAL_CHECKPOINT"]
  N35["CP-002 - CP-002 prepare integration, tests and documentation; 13 in-memory assertions; Node suite unexecuted / HISTORICAL_CHECKPOINT"]
  N36["CP-003 - CP-003 Universal framework identity, 24 dimensions, archive references, continuity lookup and checkpoint protocol; Node full suite not executed / HISTORICAL_CHECKPOINT"]
  N37["CP-003-A - CP-003-A Historical hierarchy recorded before owner-directed reclassification; superseded as active hierarchy, preserved as historical evidence / HISTORICAL_CHECKPOINT"]
  N38["CP-003-B - CP-003-B Own authority #529 created and connected; 19 methods preserved; 142 observed issues; 13 tests present, full suite not run / HISTORICAL_CHECKPOINT"]
  N39["CP-003-C - CP-003-C Identity and tracking consolidation; 12 axes, 20 lots, 24 states, 40 families, permanent prompt; full Node suite unexecuted / HISTORICAL_CHECKPOINT"]
  N40["CP-003-D - CP-003-D Graphe relationnel 620 nœuds, 1171 relations, 36 tables; contrôles structurels réussis, suite Node non exécutée / HISTORICAL_CHECKPOINT"]
  N41["CP-004-A - CP-004-A Observation historique différentielle et CI en échec; aucune écriture; rejoin non admis / HISTORICAL_CHECKPOINT"]
  N42["CP-004-A-E1 - CP-004-A-E1 Preuve CI: inventaire Markdown 296 vs 303; publisher existant; aucune suite discovery exécutée / HISTORICAL_CHECKPOINT"]
  N43["CP-004-B - CP-004-B Maillage OSINT technique multi-échelle et delta implémentés; suite Node et certification non attestées / HISTORICAL_CHECKPOINT"]
  N44["CP-004-C - CP-004-C Automatisation existante raccordée; admission runtime non attestée; aucun fichier modifié / HISTORICAL_CHECKPOINT"]
  N45["CP-004-C-E1 - CP-004-C-E1 Exécution immédiate du mandat et preuve matérielle de la projection; suite discovery non exécutée / HISTORICAL_CHECKPOINT"]
  N46["CP-004-D - CP-004-D Diagnostic natif de continuité et deux preuves historiques qualifiées; raccordement résolveur et publisher à faire; aucun fichier modifié / HISTORICAL_CHECKPOINT"]
  N47["CP-004-E - CP-004-E Matérialisation atomique du delta 72 et des preuves E2; certification partielle / HISTORICAL_CHECKPOINT"]
  N48["CP-004-D-C7795537313 - CP-004-D-C7795537313 complément technique : raccordement dynamique de #529 au résolveur natif et au publisher / HISTORICAL_CHECKPOINT"]
  N49["CP-004-E-C7796348251 - CP-004-E-C7796348251 preuve différentielle du correctif CI documentaire (candidat, non publié) / HISTORICAL_CHECKPOINT"]
  N50["CP-004-E-C7796522235 - CP-004-E-C7796522235 rapprochement du candidat historique de traçabilité transmis par le propriétaire / HISTORICAL_CHECKPOINT"]
  N51["CP-004-E-C7796607250 - CP-004-E-C7796607250 contrôle de disponibilité de la recette autonome / HISTORICAL_CHECKPOINT"]
  N52["CP-004-E-C7796680048 - CP-004-E-C7796680048 preuve matérielle de recette partielle du chargeur canonique / HISTORICAL_CHECKPOINT"]
  N53["CP-004-E-C7796883265 - CP-004-E-C7796883265 preuve de recette différentielle complémentaire LOT-17 18 / HISTORICAL_CHECKPOINT"]
  N54["CP-004-E-C7796975938 - CP-004-E-C7796975938 vue unique de terminaison des 20 plans existants / HISTORICAL_CHECKPOINT"]
  N55["CP-004-E-C7797182737 - CP-004-E-C7797182737 intégration complémentaire historique et plans (construction matérialisée, certification partielle) / HISTORICAL_CHECKPOINT"]
  N56["CP-004-E-C7797384714 - CP-004-E-C7797384714 LOT-15, WORK-13 : recette de restitution des inconnues (candidat borné) / HISTORICAL_CHECKPOINT"]
  N57["CP-004-E-C7797440535 - CP-004-E-C7797440535 LOT-15, WORK-13 : qualification des intentions et inconnues intégrée (NON CERTIFIÉ) / HISTORICAL_CHECKPOINT"]
  N58["CP-004-E-C7797874257 - CP-004-E-C7797874257 LOT-12 13 18 : diagnostic exact du blocage CI et réattestation runtime (non certifié) / HISTORICAL_CHECKPOINT"]
  N59["CP-004-E-C7797989925 - CP-004-E-C7797989925 LOT-12 13 18 candidat de correction CI et recette native soumis, non fusionné / HISTORICAL_CHECKPOINT"]
  N60["CP-004-E-C7798014357 - CP-004-E-C7798014357 LOT-12 13 18 preuves intermédiaires CI PR #530 / HISTORICAL_CHECKPOINT"]
  N61["CP-004-E-C7798074805 - CP-004-E-C7798074805 LOT-12 13 18 recette Node native exacte et CI complète SUCCESS, PR prête pour revue / HISTORICAL_CHECKPOINT"]
  N62["CP-004-E-C7798136705 - CP-004-E-C7798136705 LOT-17 19 18 cycle natif avec delta réel et qualification du complément de travail (candidat non intégré) / HISTORICAL_CHECKPOINT"]
  N63["CP-004-E-C7798245949 - CP-004-E-C7798245949 LOT-12 13 14 17 18 intégration #530 et finition Discovery #531 / HISTORICAL_CHECKPOINT"]
  N64["CP-004-E-C7798329444 - CP-004-E-C7798329444 LOT-17 19 raccordement publisher : candidat d'actualisation du complément WORK CONTEXT / HISTORICAL_CHECKPOINT"]
  N65["CP-004-E-C7798583238 - CP-004-E-C7798583238 LOT-03 10 14 15 18 recette réelle du rapprochement runtime et matrice des 24 dimensions (partielle) / HISTORICAL_CHECKPOINT"]
  N66["CP-004-E-C7798926322 - CP-004-E-C7798926322 LOT-14 15 17 18 19 qualification de FAMILY-05 et conditions de clôture / HISTORICAL_CHECKPOINT"]
  N67["CP-004-E-C7799013105 - CP-004-E-C7799013105 LOT-14 15 17 18 #531 intégrée et restitution directe #532 soumise / HISTORICAL_CHECKPOINT"]
  N68["CP-004-E-C7799054122 - CP-004-E-C7799054122 LOT-14 15 18 cohérence des vues existantes #532 / HISTORICAL_CHECKPOINT"]
  N69["CP-005 - CP-005 structure documentaire et recette de fusion simulée / HISTORICAL_CHECKPOINT"]
  N70["CP-006 - CP-006 post-merge progression and WORK CONTEXT alignment / HISTORICAL_CHECKPOINT"]
  N71["CP-007 - CP-007 Autonomy Demonstration Results (19 décembre 2026) / HISTORICAL_CHECKPOINT"]
  N72["CP-008 - CP-008 Terminal Certification Assessment / HISTORICAL_CHECKPOINT"]
  N73["CP-009 - CP-009 Pre-delivery status and external blockers / HISTORICAL_CHECKPOINT"]
  N74["CP-010 - CP-010 MCP reconnected, runtime certification complete / HISTORICAL_CHECKPOINT"]
  N75["CP-011 - CP-011 PR #540 merged, TC-20 progressed / HISTORICAL_CHECKPOINT"]
  N76["CP-012 - CP-012 WORK CONTEXT structural fix and test coverage / HISTORICAL_CHECKPOINT"]
  N77["CP-013 - CP-013 Publisher structural fix + PR #542 merged / HISTORICAL_CHECKPOINT"]
  N78["CP-014 - CP-014 Publication validation and certification progress / HISTORICAL_CHECKPOINT"]
  N79["CP-015 - CP-015 Certification Matrix Reexamination (13 criteria) / HISTORICAL_CHECKPOINT"]
  N80["CP-016 - CP-016 Post-publication verification / HISTORICAL_CHECKPOINT"]
  N81["CP-017 - CP-017 Post-correction head field + no-delta cycle + relations verification / HISTORICAL_CHECKPOINT"]
  N82["CP-018 - CP-018 Full certification reconciliation, 20-LOT audit, cold restart verification / HISTORICAL_CHECKPOINT"]
  N83["CP-019 - CP-019 LOTs 14-16 enrichment + Mermaid regeneration + merge conflict resolution / HISTORICAL_CHECKPOINT"]
  N84["CP-020 - CP-020 Security refactor: renderOsintMermaid deterministic main-only / HISTORICAL_CHECKPOINT"]
  N85["CP-021 - CP-021 Recette comparative Mermaid + LOTs 0-3 + poursuite autonome / HISTORICAL_CHECKPOINT"]
  N86["CP-022 - CP-022 Correction prerequis planifie et recette exacte / HISTORICAL_CHECKPOINT"]
  N87["CP-022-C7879692727 - CP-022-C7879692727 Checkpoint du 2026-12-20 / HISTORICAL_CHECKPOINT"]
  N88["CP-023 - CP-023 Diagnostic de continuité et état de convergence / HISTORICAL_CHECKPOINT"]
  N89["CP-024 - CP-024 Corrections pré-fusion items 1-3, réconciliation TC / HISTORICAL_CHECKPOINT"]
  N90["CP-025 - CP-025 Exhaustive LOTs Criteria Proofs Matrix LOT Promotions / HISTORICAL_CHECKPOINT"]
  N91["CP-026 - CP-026 Corrected TC Matrix TC-01-01 Integration / HISTORICAL_CHECKPOINT"]
  N92["CP-027 - CP-027 Terminal Recette Preparation 5-Point Directive Completion / HISTORICAL_CHECKPOINT"]
  N93["CP-028 - CP-028 TC-12 Correction, Certification Matrix Reconciliation Recipe Verification / HISTORICAL_CHECKPOINT"]
  N94["CP-029 - CP-029 Certification Matrix Tests + Publisher Coverage + Full Diagnostic / HISTORICAL_CHECKPOINT"]
  N95["CP-030 - CP-030 Material Tests Extension + Resume Refresh + Non-Regression / HISTORICAL_CHECKPOINT"]
  N96["CP-032 - CP-032 Reconciled Audit Catalog with #529 #441 Original Sources / HISTORICAL_CHECKPOINT"]
  N97["CP-033 - CP-033 README auto-generation + LOT criteria evidence catalog / HISTORICAL_CHECKPOINT"]
  N98["CP-034 - CP-034 enrichMethodPaths + E2E Integration Recipes + Pipeline Verification / HISTORICAL_CHECKPOINT"]
  N99["CP-035 - CP-035 Register Reconciliation, PR-Branch Relations, No-Delta Stability + Identity Completeness / HISTORICAL_CHECKPOINT"]
  N100["CP-036 - CP-036 LOT naming reconciliation and canonical alignment / HISTORICAL_CHECKPOINT"]
  N101["CP-037 - CP-037 Enrichment finalization and structure verification / HISTORICAL_CHECKPOINT"]
  N102["CP-032-C7934600182 - CP-032-C7934600182 5 corrections pré-merge (review 7934325465) / HISTORICAL_CHECKPOINT"]
  N103["CP-033-C7934801005 - CP-033-C7934801005 Local simulation + LOT restitution demonstrations / HISTORICAL_CHECKPOINT"]
  N104["CP-038 - CP-038 ACK corrélé de continuité et état terminal pré-fusion / HISTORICAL_CHECKPOINT"]
  N105["CP-039 - CP-039 Réconciliation matérielle CP-004-E CP-038 et transfert #529 / HISTORICAL_CHECKPOINT"]
  N106["CP-040 - CP-040 Réconciliation exhaustive par critère (97 62 LOT + 35 framework) / HISTORICAL_CHECKPOINT"]
  N107["CP-041 - CP-041 Matrice de rapprochement #552 #529 et correction CP-040 / HISTORICAL_CHECKPOINT"]
  N108["CP-042 - CP-042 Post-merge corrections and Discovery test parity / HISTORICAL_CHECKPOINT"]
  N109["CP-043 - CP-043 Resume path fix and PR #554 #556 progression / HISTORICAL_CHECKPOINT"]
  N110["CP-044 - CP-044 31 31 Discovery tests achieved, publisher fully operational / HISTORICAL_CHECKPOINT"]
  N111["CP-045 - CP-045 TC-35 TERMINAL CERTIFICATION Proof Package / HISTORICAL_CHECKPOINT"]
  N112["CP-046 - CP-046 Certification terminale TC-35 PASS Passage en maintenance / HISTORICAL_CHECKPOINT"]
  N113["CP-047 - CP-047 Finalization directive reconciliation / HISTORICAL_CHECKPOINT"]
  N114["CP-049 - CP-049 PR #559 merged, Governed Deploy SUCCESS, all tests GREEN / HISTORICAL_CHECKPOINT"]
  N115["CP-050 - CP-050 Certification MCP Rejoin Continuity live resolution / HISTORICAL_CHECKPOINT"]
  N116["CP-053 - CP-053 Double fusion PR #207 (OAuth) + PR #518 (IAM) / HISTORICAL_CHECKPOINT"]
  N117["CP-054 - CP-054 Governed Deploy SUCCESS (run 51452829017) / HISTORICAL_CHECKPOINT"]
  N118["CP-063 - CP-063 Documentation Drift Resolution / HISTORICAL_CHECKPOINT"]
  N119["CP-064 - CP-064 Documentation Drift RESOLVED All Four Chantiers Fully Deployed / HISTORICAL_CHECKPOINT"]
  N120["CP-065 - CP-065 Comprehensive Certification Matrix All Four Chantiers / HISTORICAL_CHECKPOINT"]
  N121["CP-066 - CP-066 ChatGPT Audit Corrections Applied / HISTORICAL_CHECKPOINT"]
  N122["CP-067 - CP-067 Source URL coherence fix and Discovery 31 31 restoration / HISTORICAL_CHECKPOINT"]
  N123["CP-070 - CP-070 Maintenance différentielle et recette #529 / HISTORICAL_CHECKPOINT"]
  N124["CP-071 - CP-071 Contrôles sur la publication et impact documentaire / HISTORICAL_CHECKPOINT"]
  N125["CP-072 - CP-072 Livraison vérifiée sur S1, certification intégrale non acquise / HISTORICAL_CHECKPOINT"]
  N126["CP-073 - CP-073 Rapprochement matériel des preuves OSINT et UTL, 28 décembre 2026 UTC / HISTORICAL_CHECKPOINT"]
  N127["CP-074 - CP-074 Connexion d’audit rétablie et réconciliation du modèle en cours / HISTORICAL_CHECKPOINT"]
  N128["CP-075 - CP-075 Checkpoint du 2026-12-28 / HISTORICAL_CHECKPOINT"]
  N129["CP-076 - CP-076 Checkpoint du 2026-12-28 / HISTORICAL_CHECKPOINT"]
  N130["CP-077 - CP-077 Checkpoint du 2026-12-28 / HISTORICAL_CHECKPOINT"]
  N131["CP-078 - CP-078 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N132["CP-079 - CP-079 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N133["CP-080 - CP-080 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N134["CP-081 - CP-081 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N135["CP-082 - CP-082 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N136["CP-083 - CP-083 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N137["CP-084 - CP-084 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N138["CP-085 - CP-085 Enrichissements documentaires sections 23 26 et matrice des 29 sujets / HISTORICAL_CHECKPOINT"]
  N139["CP-086 - CP-086 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N140["CP-087 - CP-087 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N141["CP-088 - CP-088 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N142["CP-089 - CP-089 Bilan sections 21-36 du mandat complémentaire / HISTORICAL_CHECKPOINT"]
  N143["CP-089-C8246637445 - CP-089-C8246637445 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N144["CP-090 - CP-090 Corrections du bilan sections 21-36 appliquées / HISTORICAL_CHECKPOINT"]
  N145["CP-091 - CP-091 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N146["CP-089-C8247642534 - CP-089-C8247642534 22 Event Type Catalogue + 28 Registry Complete / HISTORICAL_CHECKPOINT"]
  N147["CP-092 - CP-092 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N148["CP-093 - CP-093 Corrections relay sur EVIDENCE INDEX ( 28, 29, 35) / HISTORICAL_CHECKPOINT"]
  N149["CP-094 - CP-094 Confrontations 23, 27, 31 14 16 COVERED / HISTORICAL_CHECKPOINT"]
  N150["CP-095 - CP-095 16 16 sections COVERED Bilan 21- 36 complet / HISTORICAL_CHECKPOINT"]
  N151["CP-096 - CP-096 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N152["CP-097 - CP-097 Rectification CP-096 appliquée / HISTORICAL_CHECKPOINT"]
  N153["CP-098 - CP-098 Corrections complètes des tables de confrontation (relay CP-096) / HISTORICAL_CHECKPOINT"]
  N154["CP-099 - CP-099 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N155["CP-099-C8263328923 - CP-099-C8263328923 27 Confrontation Detail Table Complete / HISTORICAL_CHECKPOINT"]
  N156["CP-100 - CP-100 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N157["CP-101 - CP-101 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N158["CP-102 - CP-102 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N159["CP-103 - CP-103 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N160["CP-104 - CP-104 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N161["CP-105 - CP-105 Sous-chantier WT-MCP-URHKD-20261231-01 inscrit / HISTORICAL_CHECKPOINT"]
  N162["CP-106 - CP-106 URHKD, neuf domaines sur quatorze / HISTORICAL_CHECKPOINT"]
  N163["CP-107 - CP-107 URHKD, quatorze livrables produits, registre complété / HISTORICAL_CHECKPOINT"]
  N164["CP-108 - CP-108 Registre actualisé, méthodes documentées, incidents reliés / HISTORICAL_CHECKPOINT"]
  N165["CP-109 - CP-109 Propositions et familles de mémoire identifiées / HISTORICAL_CHECKPOINT"]
  N166["CP-110 - CP-110 Checkpoint du 2027-01-02 / HISTORICAL_CHECKPOINT"]
  N167["CP-111 - CP-111 Maillage complété et publication contrôlée avant fusion / HISTORICAL_CHECKPOINT"]
  N168["CP-111-C8305662824 - CP-111-C8305662824 Corrections des entités 29 (maillage hiérarchique) / HISTORICAL_CHECKPOINT"]
  N169["CP-112 - CP-112 Lot 28 compteur + 31 motifs (2 janvier 2027) / HISTORICAL_CHECKPOINT"]
  N170["CP-113 - CP-113 Section 29 : 41 entités sur 42 / HISTORICAL_CHECKPOINT"]
  N171["PLAN-00 - Vérifier identité et issue; maintenir rattachements — Déroulé proposé : Contrôler projet/chantier/issue/branch, distinguer ancien parent, rejoin et journal dynamique #529; préserver les deux admissions. / IDENTITY_RECORDED"]
  N172["PLAN-01 - Index exact du code; symboles et modules — Déroulé proposé : Revalider manifeste, source SHA/tree, digests, fichiers, modules, symboles et tests; traiter les écarts. / STRUCTURAL_BASELINE_EXISTS"]
  N173["PLAN-02 - Graphe imports/appels/contrats; distinguer candidats — Déroulé proposé : Relier Mermaid code par dépôt/dossier/fichier/symbole/import/appel/contrat/test; navigation et impact inverse. / STRUCTURAL_BASELINE_EXISTS"]
  N174["PLAN-03 - Observer GitHub/S1/runtime, contradictions — Déroulé proposé : Observer Live State, transport, profils HTTP/autonome, catalogue et contrats; rapprocher code/runtime; preuves privées protégées, écart #525 avec propriétaire. / BASELINE_EXISTS_FRESH_VERIFICATION_REQUIRED"]
  N175["PLAN-04 - Actualiser métadonnées issues/PR et références — Déroulé proposé : Réutiliser index GitHub, pagination, fraîcheur, issues/PR/branches/états; rattacher les chantiers sources. / PARTIAL"]
  N176["PLAN-05 - Lire commentaires/revues/décisions nouveaux — Déroulé proposé : Consommer archives commentaires/revues/décisions avant collecte; qualifier provenance et état, seulement nouveaux éléments/lacunes. / PARTIAL"]
  N177["PLAN-06 - Réutiliser chronologie, compléter commits manquants — Déroulé proposé : Réconcilier chronologie et commits depuis archives, first-parent et commits de construction; préserver parents et SHA. / NOT_EXHAUSTIVELY_QUALIFIED"]
  N178["PLAN-07 - Extraire démarches de découverte et acquis — Déroulé proposé : Qualifier 19 parcours existants et lacunes par preuves, conserver méthodes historiques et étapes, préparer recherche par intention. / PARTIAL"]
  N179["PLAN-08 - Qualifier modèles de développement par domaine — Déroulé proposé : Structurer méthodes, contrats, emplacements, dépendances, contrôles et critères; familles par delta. / PARTIAL"]
  N180["PLAN-09 - Cartographier emplacements, handlers et dépendances — Déroulé proposé : Rapprocher outils, contrats, handlers si prouvés, routes et tests, modèles d'intégration et collisions. / PARTIAL"]
  N181["PLAN-10 - Capitaliser méthodes d'audit et d'alignement — Déroulé proposé : Capitaliser audits et alignements G1/GitHub/S1/runtime, diagnostic et contradictions; méthode ≠ autorité. / PARTIAL"]
  N182["PLAN-11 - Relier incidents, causes, essais et résolution — Déroulé proposé : Rattacher incidents, causes prouvées/inconnues, tentatives échouées, corrections, tests et résultats. / PARTIAL"]
  N183["PLAN-12 - Retrouver tests, fixtures et assertions — Déroulé proposé : Retrouver fixtures/tests; exécuter dès que possible suite discovery native exacte en pré-recette et après changements; distinguer tests adaptés/unitaires/CI/comportement. / PARTIAL"]
  N184["PLAN-13 - Rapprocher CI, revues, fusion et runtime — Déroulé proposé : Qualifier GitHub→CI→review→main→Governed Deploy→attestation; préserver autorités; branche de projection non déployable. / PARTIAL"]
  N185["PLAN-14 - Restituer par intention, issue, PR et ID — Déroulé proposé : Finaliser restitution par intention, outil, fichier, issue, PR, ID, méthode, impact; deux cartographies et journal natif sans accorder de droits. / INITIAL_IMPLEMENTATION"]
  N186["PLAN-15 - Gérer inconnues et domaine nouveau — Déroulé proposé : Résoudre nouvelle intention/inconnue : identifier manque, source autorisée, acquisition minimale, qualification et ajout cumulatif. / IMPLEMENTED_UNCERTIFIED"]
  N187["PLAN-16 - Conserver IDs, décisions, messages et checkpoints — Déroulé proposé : Réconcilier candidat 72 et résidus #441; chronologie, provenance, décisions, messages, changements et graphes; activité continue. / INITIAL_IMPLEMENTATION"]
  N188["PLAN-17 - Actualiser par événements et delta — Déroulé proposé : Raccorder refresh suppléments au publisher existant avec propriétaire, observer événements et comparer snapshots; conservation preuves et régénération. / NOT_AUTOMATICALLY_REFRESHED"]
  N189["PLAN-18 - Exécuter recette et qualification couverture — Déroulé proposé : Recette terminale après validation continue : suite Node native, CI documentaire/code exact SHA, rendu/PK-FK, matrice 24 states, couverture, cold-start, maintenance et réconci / EXACT_NODE_SUITE_PENDING"]
  N190["PLAN-19 - Maintenir via mécanismes existants — Déroulé proposé : Réutiliser pilotage périodique et publisher, fraîcheur/readback, éviter nouvel exécuteur, coordonner #525. / MAINTENANCE_LINK_PENDING"]
  N191["WORK-01 - Identité autonome et issue propre / REALIZED"]
  N192["WORK-02 - Projection des 19 parcours et 142 issues / REALIZED_PARTIAL_COVERAGE"]
  N193["WORK-03 - Moteur prepare et exposition du registre / IMPLEMENTED_UNCERTIFIED"]
  N194["WORK-04 - Raccordement des archives existantes / REFERENCED_NOT_FULLY_CONSUMED"]
  N195["WORK-05 - Recette Node exacte / TO_DO"]
  N196["WORK-06 - Exploitation des commentaires, revues et CI / REALIZED_PARTIAL_COVERAGE"]
  N197["WORK-07 - Qualification des méthodes et modèles d’intégration / TO_DO"]
  N198["WORK-08 - Qualification de la couverture par state / TO_DO"]
  N199["WORK-09 - Raccordement actualisation différentielle / IMPLEMENTED_UNCERTIFIED"]
  N200["WORK-10 - Maintenance existante / IMPLEMENTED_UNCERTIFIED"]
  N201["WORK-11 - Écart PR #525 fusionnée / queue REVIEW / RELATED_OWNER_RECONCILIATION"]
  N202["WORK-12 - Graphe et modèle relationnel de pilotage / IMPLEMENTED_UNCERTIFIED"]
  N203["WORK-13 - Résolution des nouvelles intentions et inconnues / IMPLEMENTED_UNCERTIFIED"]
  N204["WORK-14 - Maillage technique et historique multi-échelle / IMPLEMENTED_UNCERTIFIED"]
  N205["WORK-529-20261227-00 - Identifier les registres / REALIZED"]
  N206["WORK-529-20261227-01 - Comparer les schémas / REALIZED_PARTIAL_COVERAGE"]
  N207["WORK-529-20261227-02 - Vérifier la hiérarchie / REALIZED"]
  N208["WORK-529-20261227-03 - Rapprocher la persistance avec #617 / REALIZED_PARTIAL_COVERAGE"]
  N209["WORK-529-20261227-04 - Réconcilier les sources historiques / REALIZED"]
  N210["WORK-529-20261227-05 - Conserver les apports du 27 décembre / REALIZED"]
  N211["WORK-529-20261227-06 - Contrôler la filiation des versions / REALIZED"]
  N212["WORK-529-20261227-07 - Résoudre les identifiants documentaires / REALIZED"]
  N213["WORK-529-20261227-08 - Qualifier les circuits UTL / REALIZED"]
  N214["WORK-529-20261227-09 - Rapprocher Programme, MCPWork et CCKM / REALIZED_PARTIAL_COVERAGE"]
  N215["WORK-529-20261227-12 - Rejouer les contrôles / REALIZED"]
  N216["WORK-529-20261227-13 - Vérifier la livraison / REALIZED"]
  N217["WORK-529-20261227-14 - Qualifier les témoins UTL / REALIZED"]
  N218["WORK-529-20261227-15 - Qualifier les lacunes / REALIZED_PARTIAL_COVERAGE"]
  N219["WORK-529-20261227-16 - Tracer la filiation récursive / REALIZED"]
  N220["WORK-529-20261227-17 - Vérifier la réingestion / REALIZED"]
  N221["WORK-529-20261227-18 - Rejouer la recette après publication / REALIZED"]
  N222["WORK-529-20261227-19 - Surveiller les écarts / REALIZED_PARTIAL_COVERAGE"]
  N223["DEL-01 - Identité et issue #529 / REALIZED"]
  N224["DEL-02 - Projection expérience et issues / REALIZED_PARTIAL_COVERAGE"]
  N225["DEL-03 - Moteur prepare et registre / IMPLEMENTED_UNCERTIFIED"]
  N226["DEL-04 - Archives historiques référencées / REFERENCED_NOT_FULLY_CONSUMED"]
  N227["DEL-05 - Rapport de recette exacte Node / TO_DO"]
  N228["DEL-06 - Qualification des 24 states / TO_DO"]
  N229["DEL-07 - Actualisation différentielle attestée / TO_DO"]
  N230["DEL-08 - Graphe Mermaid intégral et vues thématiques / IMPLEMENTATION_IN_CURRENT_PASS"]
  N231["VAL-01 - Assertions en mémoire sur CP-002 / REPORTED_PASS"]
  N232["VAL-02 - Contrôles identité et continuité CP-003-C / REPORTED_PASS"]
  N233["VAL-03 - Recette Node intégrale / NOT_EXECUTED"]
  N234["VAL-04 - Validation du modèle relationnel / IMPLEMENTATION_IN_CURRENT_PASS"]
  N235["VAL-05 - CI exact HEAD CP-003-D / FAILURE_REPORTED_AND_LOG_READ"]
  N236["VAL-06 - Audit du dictionnaire des 42 tables / REPORTED_PASS"]
  N237["VAL-07 - Interruption d'une publication / REPORTED_PASS"]
  N238["VAL-08 - Conservation des champs d'identité / REPORTED_PASS"]
  N239["RISK-01 - Couverture sémantique non exhaustive / OPEN"]
  N240["RISK-02 - Suite Node exacte non exécutée / SETTLED_REPORTED"]
  N241["RISK-03 - Actualisation des compléments non raccordée / SETTLED_REPORTED"]
  N242["RISK-04 - Lecture automatisation 404 / BLOCKED_READBACK"]
  N243["RISK-05 - PR #525 fusionnée et queue REVIEW / RELATED_OWNER_RECONCILIATION"]
  N244["RISK-06 - Risque de publier une information privée / CONTROL_REQUIRED"]
  N245["RISK-07 - Sources historiques obsolètes / CONTROL_REQUIRED"]
  N246["RISK-08 - Graphe très grand : limites du moteur de rendu / CONTROL_REQUIRED"]
  N247["RISK-09 - CI de documentation en échec sur branche de connaissance / OPEN_REQUIRES_GOVERNED_RECONCILIATION"]
  N248["RISK-10 - Clôture documentaire en échec après déploiement / OPEN"]
  N249["RISK-11 - Rejoin et le registre ne voient pas les mêmes checkpoints / CONTROL_REQUIRED"]
  N250["RISK-12 - Citations de références restées à une ancienne révision / CONTROL_REQUIRED"]
  N1 -->|axe| N2
  N1 -->|axe| N3
  N1 -->|axe| N4
  N1 -->|axe| N5
  N1 -->|axe| N6
  N1 -->|axe| N7
  N1 -->|axe| N8
  N1 -->|axe| N9
  N1 -->|axe| N10
  N1 -->|axe| N11
  N1 -->|axe| N12
  N1 -->|axe| N13
  N11 -->|lot| N14
  N3 -->|lot| N15
  N3 -->|lot| N16
  N8 -->|lot| N17
  N2 -->|lot| N18
  N2 -->|lot| N19
  N4 -->|lot| N20
  N5 -->|lot| N21
  N6 -->|lot| N22
  N7 -->|lot| N23
  N6 -->|lot| N24
  N5 -->|lot| N25
  N6 -->|lot| N26
  N6 -->|lot| N27
  N10 -->|lot| N28
  N9 -->|lot| N29
  N11 -->|lot| N30
  N12 -->|lot| N31
  N13 -->|lot| N32
  N12 -->|lot| N33
  N1 -->|checkpoint| N34
  N1 -->|checkpoint| N35
  N1 -->|checkpoint| N36
  N1 -->|checkpoint| N37
  N1 -->|checkpoint| N38
  N1 -->|checkpoint| N39
  N1 -->|checkpoint| N40
  N1 -->|checkpoint| N41
  N1 -->|checkpoint| N42
  N1 -->|checkpoint| N43
  N1 -->|checkpoint| N44
  N1 -->|checkpoint| N45
  N1 -->|checkpoint| N46
  N1 -->|checkpoint| N47
  N1 -->|checkpoint| N48
  N1 -->|checkpoint| N49
  N1 -->|checkpoint| N50
  N1 -->|checkpoint| N51
  N1 -->|checkpoint| N52
  N1 -->|checkpoint| N53
  N1 -->|checkpoint| N54
  N1 -->|checkpoint| N55
  N1 -->|checkpoint| N56
  N1 -->|checkpoint| N57
  N1 -->|checkpoint| N58
  N1 -->|checkpoint| N59
  N1 -->|checkpoint| N60
  N1 -->|checkpoint| N61
  N1 -->|checkpoint| N62
  N1 -->|checkpoint| N63
  N1 -->|checkpoint| N64
  N1 -->|checkpoint| N65
  N1 -->|checkpoint| N66
  N1 -->|checkpoint| N67
  N1 -->|checkpoint| N68
  N1 -->|checkpoint| N69
  N1 -->|checkpoint| N70
  N1 -->|checkpoint| N71
  N1 -->|checkpoint| N72
  N1 -->|checkpoint| N73
  N1 -->|checkpoint| N74
  N1 -->|checkpoint| N75
  N1 -->|checkpoint| N76
  N1 -->|checkpoint| N77
  N1 -->|checkpoint| N78
  N1 -->|checkpoint| N79
  N1 -->|checkpoint| N80
  N1 -->|checkpoint| N81
  N1 -->|checkpoint| N82
  N1 -->|checkpoint| N83
  N1 -->|checkpoint| N84
  N1 -->|checkpoint| N85
  N1 -->|checkpoint| N86
  N1 -->|checkpoint| N87
  N1 -->|checkpoint| N88
  N1 -->|checkpoint| N89
  N1 -->|checkpoint| N90
  N1 -->|checkpoint| N91
  N1 -->|checkpoint| N92
  N1 -->|checkpoint| N93
  N1 -->|checkpoint| N94
  N1 -->|checkpoint| N95
  N1 -->|checkpoint| N96
  N1 -->|checkpoint| N97
  N1 -->|checkpoint| N98
  N1 -->|checkpoint| N99
  N1 -->|checkpoint| N100
  N1 -->|checkpoint| N101
  N1 -->|checkpoint| N102
  N1 -->|checkpoint| N103
  N1 -->|checkpoint| N104
  N1 -->|checkpoint| N105
  N1 -->|checkpoint| N106
  N1 -->|checkpoint| N107
  N1 -->|checkpoint| N108
  N1 -->|checkpoint| N109
  N1 -->|checkpoint| N110
  N1 -->|checkpoint| N111
  N1 -->|checkpoint| N112
  N1 -->|checkpoint| N113
  N1 -->|checkpoint| N114
  N1 -->|checkpoint| N115
  N1 -->|checkpoint| N116
  N1 -->|checkpoint| N117
  N1 -->|checkpoint| N118
  N1 -->|checkpoint| N119
  N1 -->|checkpoint| N120
  N1 -->|checkpoint| N121
  N1 -->|checkpoint| N122
  N1 -->|checkpoint| N123
  N1 -->|checkpoint| N124
  N1 -->|checkpoint| N125
  N1 -->|checkpoint| N126
  N1 -->|checkpoint| N127
  N1 -->|checkpoint| N128
  N1 -->|checkpoint| N129
  N1 -->|checkpoint| N130
  N1 -->|checkpoint| N131
  N1 -->|checkpoint| N132
  N1 -->|checkpoint| N133
  N1 -->|checkpoint| N134
  N1 -->|checkpoint| N135
  N1 -->|checkpoint| N136
  N1 -->|checkpoint| N137
  N1 -->|checkpoint| N138
  N1 -->|checkpoint| N139
  N1 -->|checkpoint| N140
  N1 -->|checkpoint| N141
  N1 -->|checkpoint| N142
  N1 -->|checkpoint| N143
  N1 -->|checkpoint| N144
  N1 -->|checkpoint| N145
  N1 -->|checkpoint| N146
  N1 -->|checkpoint| N147
  N1 -->|checkpoint| N148
  N1 -->|checkpoint| N149
  N1 -->|checkpoint| N150
  N1 -->|checkpoint| N151
  N1 -->|checkpoint| N152
  N1 -->|checkpoint| N153
  N1 -->|checkpoint| N154
  N1 -->|checkpoint| N155
  N1 -->|checkpoint| N156
  N1 -->|checkpoint| N157
  N1 -->|checkpoint| N158
  N1 -->|checkpoint| N159
  N1 -->|checkpoint| N160
  N1 -->|checkpoint| N161
  N1 -->|checkpoint| N162
  N1 -->|checkpoint| N163
  N1 -->|checkpoint| N164
  N1 -->|checkpoint| N165
  N1 -->|checkpoint| N166
  N1 -->|checkpoint| N167
  N1 -->|checkpoint| N168
  N1 -->|checkpoint| N169
  N1 -->|checkpoint| N170
  N34 -->|suite_chronologique| N35
  N35 -->|suite_chronologique| N36
  N36 -->|suite_chronologique| N37
  N37 -->|suite_chronologique| N38
  N38 -->|suite_chronologique| N39
  N39 -->|suite_chronologique| N40
  N40 -->|suite_chronologique| N41
  N41 -->|suite_chronologique| N42
  N42 -->|suite_chronologique| N43
  N43 -->|suite_chronologique| N44
  N44 -->|suite_chronologique| N45
  N45 -->|suite_chronologique| N46
  N46 -->|suite_chronologique| N47
  N47 -->|suite_chronologique| N48
  N48 -->|suite_chronologique| N49
  N49 -->|suite_chronologique| N50
  N50 -->|suite_chronologique| N51
  N51 -->|suite_chronologique| N52
  N52 -->|suite_chronologique| N53
  N53 -->|suite_chronologique| N54
  N54 -->|suite_chronologique| N55
  N55 -->|suite_chronologique| N56
  N56 -->|suite_chronologique| N57
  N57 -->|suite_chronologique| N58
  N58 -->|suite_chronologique| N59
  N59 -->|suite_chronologique| N60
  N60 -->|suite_chronologique| N61
  N61 -->|suite_chronologique| N62
  N62 -->|suite_chronologique| N63
  N63 -->|suite_chronologique| N64
  N64 -->|suite_chronologique| N65
  N65 -->|suite_chronologique| N66
  N66 -->|suite_chronologique| N67
  N67 -->|suite_chronologique| N68
  N68 -->|suite_chronologique| N69
  N69 -->|suite_chronologique| N70
  N70 -->|suite_chronologique| N71
  N71 -->|suite_chronologique| N72
  N72 -->|suite_chronologique| N73
  N73 -->|suite_chronologique| N74
  N74 -->|suite_chronologique| N75
  N75 -->|suite_chronologique| N76
  N76 -->|suite_chronologique| N77
  N77 -->|suite_chronologique| N78
  N78 -->|suite_chronologique| N79
  N79 -->|suite_chronologique| N80
  N80 -->|suite_chronologique| N81
  N81 -->|suite_chronologique| N82
  N82 -->|suite_chronologique| N83
  N83 -->|suite_chronologique| N84
  N84 -->|suite_chronologique| N85
  N85 -->|suite_chronologique| N86
  N86 -->|suite_chronologique| N87
  N87 -->|suite_chronologique| N88
  N88 -->|suite_chronologique| N89
  N89 -->|suite_chronologique| N90
  N90 -->|suite_chronologique| N91
  N91 -->|suite_chronologique| N92
  N92 -->|suite_chronologique| N93
  N93 -->|suite_chronologique| N94
  N94 -->|suite_chronologique| N95
  N95 -->|suite_chronologique| N96
  N96 -->|suite_chronologique| N97
  N97 -->|suite_chronologique| N98
  N98 -->|suite_chronologique| N99
  N99 -->|suite_chronologique| N100
  N100 -->|suite_chronologique| N101
  N101 -->|suite_chronologique| N102
  N102 -->|suite_chronologique| N103
  N103 -->|suite_chronologique| N104
  N104 -->|suite_chronologique| N105
  N105 -->|suite_chronologique| N106
  N106 -->|suite_chronologique| N107
  N107 -->|suite_chronologique| N108
  N108 -->|suite_chronologique| N109
  N109 -->|suite_chronologique| N110
  N110 -->|suite_chronologique| N111
  N111 -->|suite_chronologique| N112
  N112 -->|suite_chronologique| N113
  N113 -->|suite_chronologique| N114
  N114 -->|suite_chronologique| N115
  N115 -->|suite_chronologique| N116
  N116 -->|suite_chronologique| N117
  N117 -->|suite_chronologique| N118
  N118 -->|suite_chronologique| N119
  N119 -->|suite_chronologique| N120
  N120 -->|suite_chronologique| N121
  N121 -->|suite_chronologique| N122
  N122 -->|suite_chronologique| N123
  N123 -->|suite_chronologique| N124
  N124 -->|suite_chronologique| N125
  N125 -->|suite_chronologique| N126
  N126 -->|suite_chronologique| N127
  N127 -->|suite_chronologique| N128
  N128 -->|suite_chronologique| N129
  N129 -->|suite_chronologique| N130
  N130 -->|suite_chronologique| N131
  N131 -->|suite_chronologique| N132
  N132 -->|suite_chronologique| N133
  N133 -->|suite_chronologique| N134
  N134 -->|suite_chronologique| N135
  N135 -->|suite_chronologique| N136
  N136 -->|suite_chronologique| N137
  N137 -->|suite_chronologique| N138
  N138 -->|suite_chronologique| N139
  N139 -->|suite_chronologique| N140
  N140 -->|suite_chronologique| N141
  N141 -->|suite_chronologique| N142
  N142 -->|suite_chronologique| N143
  N143 -->|suite_chronologique| N144
  N144 -->|suite_chronologique| N145
  N145 -->|suite_chronologique| N146
  N146 -->|suite_chronologique| N147
  N147 -->|suite_chronologique| N148
  N148 -->|suite_chronologique| N149
  N149 -->|suite_chronologique| N150
  N150 -->|suite_chronologique| N151
  N151 -->|suite_chronologique| N152
  N152 -->|suite_chronologique| N153
  N153 -->|suite_chronologique| N154
  N154 -->|suite_chronologique| N155
  N155 -->|suite_chronologique| N156
  N156 -->|suite_chronologique| N157
  N157 -->|suite_chronologique| N158
  N158 -->|suite_chronologique| N159
  N159 -->|suite_chronologique| N160
  N160 -->|suite_chronologique| N161
  N161 -->|suite_chronologique| N162
  N162 -->|suite_chronologique| N163
  N163 -->|suite_chronologique| N164
  N164 -->|suite_chronologique| N165
  N165 -->|suite_chronologique| N166
  N166 -->|suite_chronologique| N167
  N167 -->|suite_chronologique| N168
  N168 -->|suite_chronologique| N169
  N169 -->|suite_chronologique| N170
  N14 -->|plan| N171
  N15 -->|plan| N172
  N16 -->|plan| N173
  N17 -->|plan| N174
  N18 -->|plan| N175
  N19 -->|plan| N176
  N20 -->|plan| N177
  N21 -->|plan| N178
  N22 -->|plan| N179
  N23 -->|plan| N180
  N24 -->|plan| N181
  N25 -->|plan| N182
  N26 -->|plan| N183
  N27 -->|plan| N184
  N28 -->|plan| N185
  N29 -->|plan| N186
  N30 -->|plan| N187
  N31 -->|plan| N188
  N32 -->|plan| N189
  N33 -->|plan| N190
  N14 -->|prerequis_planifie| N172
  N15 -->|prerequis_planifie| N173
  N15 -->|prerequis_planifie| N174
  N15 -->|prerequis_planifie| N175
  N18 -->|prerequis_planifie| N176
  N30 -->|prerequis_planifie| N176
  N18 -->|prerequis_planifie| N177
  N30 -->|prerequis_planifie| N177
  N19 -->|prerequis_planifie| N178
  N20 -->|prerequis_planifie| N178
  N21 -->|prerequis_planifie| N179
  N16 -->|prerequis_planifie| N180
  N21 -->|prerequis_planifie| N180
  N22 -->|prerequis_planifie| N180
  N17 -->|prerequis_planifie| N181
  N21 -->|prerequis_planifie| N181
  N19 -->|prerequis_planifie| N182
  N21 -->|prerequis_planifie| N182
  N16 -->|prerequis_planifie| N183
  N21 -->|prerequis_planifie| N183
  N19 -->|prerequis_planifie| N184
  N20 -->|prerequis_planifie| N184
  N24 -->|prerequis_planifie| N184
  N26 -->|prerequis_planifie| N184
  N16 -->|prerequis_planifie| N185
  N17 -->|prerequis_planifie| N185
  N21 -->|prerequis_planifie| N185
  N22 -->|prerequis_planifie| N185
  N23 -->|prerequis_planifie| N185
  N24 -->|prerequis_planifie| N185
  N25 -->|prerequis_planifie| N185
  N26 -->|prerequis_planifie| N185
  N27 -->|prerequis_planifie| N185
  N30 -->|prerequis_planifie| N185
  N28 -->|prerequis_planifie| N186
  N14 -->|prerequis_planifie| N187
  N15 -->|prerequis_planifie| N188
  N18 -->|prerequis_planifie| N188
  N19 -->|prerequis_planifie| N188
  N20 -->|prerequis_planifie| N188
  N28 -->|prerequis_planifie| N188
  N29 -->|prerequis_planifie| N188
  N30 -->|prerequis_planifie| N188
  N14 -->|prerequis_planifie| N189
  N15 -->|prerequis_planifie| N189
  N16 -->|prerequis_planifie| N189
  N17 -->|prerequis_planifie| N189
  N18 -->|prerequis_planifie| N189
  N19 -->|prerequis_planifie| N189
  N20 -->|prerequis_planifie| N189
  N21 -->|prerequis_planifie| N189
  N22 -->|prerequis_planifie| N189
  N23 -->|prerequis_planifie| N189
  N24 -->|prerequis_planifie| N189
  N25 -->|prerequis_planifie| N189
  N26 -->|prerequis_planifie| N189
  N27 -->|prerequis_planifie| N189
  N28 -->|prerequis_planifie| N189
  N29 -->|prerequis_planifie| N189
  N30 -->|prerequis_planifie| N189
  N31 -->|prerequis_planifie| N189
  N33 -->|prerequis_planifie| N189
  N31 -->|prerequis_planifie| N190
  N14 -->|travail| N191
  N191 -->|trace| N38
  N18 -->|travail| N192
  N192 -->|trace| N34
  N28 -->|travail| N193
  N193 -->|trace| N39
  N20 -->|travail| N194
  N194 -->|trace| N36
  N32 -->|travail| N195
  N19 -->|travail| N196
  N196 -->|trace| N46
  N22 -->|travail| N197
  N32 -->|travail| N198
  N31 -->|travail| N199
  N199 -->|trace| N43
  N33 -->|travail| N200
  N200 -->|trace| N44
  N17 -->|travail| N201
  N30 -->|travail| N202
  N202 -->|trace| N40
  N29 -->|travail| N203
  N203 -->|trace| N47
  N30 -->|travail| N204
  N204 -->|trace| N43
  N14 -->|travail| N205
  N15 -->|travail| N206
  N16 -->|travail| N207
  N17 -->|travail| N208
  N18 -->|travail| N209
  N19 -->|travail| N210
  N20 -->|travail| N211
  N21 -->|travail| N212
  N22 -->|travail| N213
  N23 -->|travail| N214
  N26 -->|travail| N215
  N27 -->|travail| N216
  N28 -->|travail| N217
  N29 -->|travail| N218
  N30 -->|travail| N219
  N31 -->|travail| N220
  N32 -->|travail| N221
  N33 -->|travail| N222
  N191 -->|livrable| N223
  N223 -->|trace| N38
  N192 -->|livrable| N224
  N224 -->|trace| N34
  N193 -->|livrable| N225
  N225 -->|trace| N39
  N194 -->|livrable| N226
  N226 -->|trace| N36
  N195 -->|livrable| N227
  N198 -->|livrable| N228
  N199 -->|livrable| N229
  N202 -->|livrable| N230
  N1 -->|validation| N231
  N231 -->|trace| N35
  N1 -->|validation| N232
  N232 -->|trace| N39
  N1 -->|validation| N233
  N1 -->|validation| N234
  N1 -->|validation| N235
  N235 -->|trace| N42
  N1 -->|validation| N236
  N236 -->|trace| N161
  N1 -->|validation| N237
  N237 -->|trace| N162
  N1 -->|validation| N238
  N238 -->|trace| N162
  N32 -->|risque| N239
  N32 -->|risque| N240
  N31 -->|risque| N241
  N33 -->|risque| N242
  N17 -->|risque| N243
  N19 -->|risque| N244
  N29 -->|risque| N245
  N30 -->|risque| N246
  N32 -->|risque| N247
  N32 -->|risque| N248
  N28 -->|risque| N249
  N33 -->|risque| N250
```

## États, méthodes, lots et familles

104 nœuds · 315 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["LOT-00 - OSINT-00 Identité, mandat, rattachement / VERIFIED_BY_STRUCTURE"]
  N3["LOT-01 - OSINT-01 Patrimoine source / VERIFIED_BY_STRUCTURE"]
  N4["LOT-02 - OSINT-02 Cartographie architecturale et fonctionnelle / VERIFIED_BY_STRUCTURE"]
  N5["LOT-03 - OSINT-03 Rapprochement GitHub et runtime / VERIFIED_BY_STRUCTURE"]
  N6["LOT-04 - OSINT-04 Acquisition issues et PR / COVERAGE_DEMONSTRATED"]
  N7["LOT-05 - OSINT-05 Commentaires, revues et décisions / COVERAGE_DEMONSTRATED"]
  N8["LOT-06 - OSINT-06 Commits et évolutions historiques / COVERAGE_DEMONSTRATED"]
  N9["LOT-07 - OSINT-07 Parcours de découverte / COVERAGE_DEMONSTRATED"]
  N10["LOT-08 - OSINT-08 Méthodes de développement / COVERAGE_DEMONSTRATED"]
  N11["LOT-09 - OSINT-09 Modèles d’intégration / COVERAGE_DEMONSTRATED"]
  N12["LOT-10 - OSINT-10 Audits et alignements / COVERAGE_DEMONSTRATED"]
  N13["LOT-11 - OSINT-11 Incidents et corrections / COVERAGE_DEMONSTRATED"]
  N14["LOT-12 - OSINT-12 Stratégies de tests / COVERAGE_DEMONSTRATED"]
  N15["LOT-13 - OSINT-13 Méthodes de livraison / COVERAGE_DEMONSTRATED"]
  N16["LOT-14 - OSINT-14 Restitution par intention / VERIFIED_BY_FUNCTION"]
  N17["LOT-15 - OSINT-15 Résolution des connaissances manquantes / VERIFIED_BY_FUNCTION"]
  N18["LOT-16 - OSINT-16 Traçabilité chronologique et hiérarchique / VERIFIED_BY_FUNCTION"]
  N19["LOT-17 - OSINT-17 Actualisation différentielle / AUTO_REFRESH_PROVEN"]
  N20["LOT-18 - OSINT-18 Certification de couverture et non-régression / CERTIFICATION_34_OF_35"]
  N21["LOT-19 - OSINT-19 Maintenance permanente / MAINTENANCE_PROVEN"]
  N22["STATE-01 - STATE-01 source code / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N23["STATE-02 - STATE-02 architecture / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N24["STATE-03 - STATE-03 capabilities / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N25["STATE-04 - STATE-04 dependencies / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N26["STATE-05 - STATE-05 GitHub repository / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N27["STATE-06 - STATE-06 servers / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N28["STATE-07 - STATE-07 runtime / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N29["STATE-08 - STATE-08 integrations / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N30["STATE-09 - STATE-09 programs / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N31["STATE-10 - STATE-10 work / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N32["STATE-11 - STATE-11 candidate developments / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N33["STATE-12 - STATE-12 historical developments / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N34["STATE-13 - STATE-13 discovery / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N35["STATE-14 - STATE-14 understanding / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N36["STATE-15 - STATE-15 positioning / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N37["STATE-16 - STATE-16 intervention / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N38["STATE-17 - STATE-17 audit / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N39["STATE-18 - STATE-18 alignment / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N40["STATE-19 - STATE-19 tests / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N41["STATE-20 - STATE-20 delivery / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N42["STATE-21 - STATE-21 governance / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N43["STATE-22 - STATE-22 continuity / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N44["STATE-23 - STATE-23 incidents and resolutions / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N45["STATE-24 - STATE-24 knowledge coverage / INDIVIDUAL_SEMANTIC_COVERAGE_NOT_CERTIFIED"]
  N46["FAMILY-01 - FAMILY-01 Ajout d'une fonction MCP / PROPOSED_OPEN_TAXONOMY"]
  N47["FAMILY-02 - FAMILY-02 Ajout groupé de fonctions / PROPOSED_OPEN_TAXONOMY"]
  N48["FAMILY-03 - FAMILY-03 Ajout de module / PROPOSED_OPEN_TAXONOMY"]
  N49["FAMILY-04 - FAMILY-04 Extension de module / PROPOSED_OPEN_TAXONOMY"]
  N50["FAMILY-05 - FAMILY-05 Intervention chirurgicale / PROPOSED_OPEN_TAXONOMY"]
  N51["FAMILY-06 - FAMILY-06 Correction de bug / PROPOSED_OPEN_TAXONOMY"]
  N52["FAMILY-07 - FAMILY-07 Résolution d'incident / PROPOSED_OPEN_TAXONOMY"]
  N53["FAMILY-08 - FAMILY-08 Audit général / PROPOSED_OPEN_TAXONOMY"]
  N54["FAMILY-09 - FAMILY-09 Audit ciblé / PROPOSED_OPEN_TAXONOMY"]
  N55["FAMILY-10 - FAMILY-10 Audit architectural / PROPOSED_OPEN_TAXONOMY"]
  N56["FAMILY-11 - FAMILY-11 Audit de sécurité / PROPOSED_OPEN_TAXONOMY"]
  N57["FAMILY-12 - FAMILY-12 Audit fonctionnel / PROPOSED_OPEN_TAXONOMY"]
  N58["FAMILY-13 - FAMILY-13 Audit documentaire / PROPOSED_OPEN_TAXONOMY"]
  N59["FAMILY-14 - FAMILY-14 Alignement GitHub/serveur / PROPOSED_OPEN_TAXONOMY"]
  N60["FAMILY-15 - FAMILY-15 Alignement code/runtime / PROPOSED_OPEN_TAXONOMY"]
  N61["FAMILY-16 - FAMILY-16 Alignement documentaire / PROPOSED_OPEN_TAXONOMY"]
  N62["FAMILY-17 - FAMILY-17 Réconciliation globale / PROPOSED_OPEN_TAXONOMY"]
  N63["FAMILY-18 - FAMILY-18 Reprise de chantier / PROPOSED_OPEN_TAXONOMY"]
  N64["FAMILY-19 - FAMILY-19 Reprise de PR / PROPOSED_OPEN_TAXONOMY"]
  N65["FAMILY-20 - FAMILY-20 Intégration de développements parallèles / PROPOSED_OPEN_TAXONOMY"]
  N66["FAMILY-21 - FAMILY-21 Authentification / PROPOSED_OPEN_TAXONOMY"]
  N67["FAMILY-22 - FAMILY-22 Continuité des connexions / PROPOSED_OPEN_TAXONOMY"]
  N68["FAMILY-23 - FAMILY-23 Gestion des identités / PROPOSED_OPEN_TAXONOMY"]
  N69["FAMILY-24 - FAMILY-24 Gestion des sessions / PROPOSED_OPEN_TAXONOMY"]
  N70["FAMILY-25 - FAMILY-25 Gestion des tâches / PROPOSED_OPEN_TAXONOMY"]
  N71["FAMILY-26 - FAMILY-26 Communication inter-agents / PROPOSED_OPEN_TAXONOMY"]
  N72["FAMILY-27 - FAMILY-27 Évolution du cockpit / PROPOSED_OPEN_TAXONOMY"]
  N73["FAMILY-28 - FAMILY-28 Provisionnement / PROPOSED_OPEN_TAXONOMY"]
  N74["FAMILY-29 - FAMILY-29 Sauvegardes / PROPOSED_OPEN_TAXONOMY"]
  N75["FAMILY-30 - FAMILY-30 Maintenance d'infrastructure / PROPOSED_OPEN_TAXONOMY"]
  N76["FAMILY-31 - FAMILY-31 Automatisations / PROPOSED_OPEN_TAXONOMY"]
  N77["FAMILY-32 - FAMILY-32 Repositories et CUG/GRT/GRGS / PROPOSED_OPEN_TAXONOMY"]
  N78["FAMILY-33 - FAMILY-33 Développement multiprojet / PROPOSED_OPEN_TAXONOMY"]
  N79["FAMILY-34 - FAMILY-34 Construction des tests / PROPOSED_OPEN_TAXONOMY"]
  N80["FAMILY-35 - FAMILY-35 Non-régression / PROPOSED_OPEN_TAXONOMY"]
  N81["FAMILY-36 - FAMILY-36 CI / PROPOSED_OPEN_TAXONOMY"]
  N82["FAMILY-37 - FAMILY-37 Déploiement gouverné / PROPOSED_OPEN_TAXONOMY"]
  N83["FAMILY-38 - FAMILY-38 Rollback et récupération / PROPOSED_OPEN_TAXONOMY"]
  N84["FAMILY-39 - FAMILY-39 Qualification et certification / PROPOSED_OPEN_TAXONOMY"]
  N85["FAMILY-40 - FAMILY-40 Maintenance de connaissance / PROPOSED_OPEN_TAXONOMY"]
  N86["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP / HISTORICAL_DELIVERY_REPORTED"]
  N87["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections / CANDIDATE_NOT_CERTIFIED"]
  N88["METHOD:S1-RECOVERY - Récupération et alignement serveur / HISTORICAL_NO_GO_AND_SUPERSESSION"]
  N89["METHOD:PROTECTED-DELIVERY - Intégration et protection de main / HISTORICAL_DELIVERY_REPORTED"]
  N90["METHOD:GITHUB-EXPOSURE - Couverture Git/GitHub et exposition cliente / HISTORICAL_AUDIT_REPORTED"]
  N91["METHOD:SSH-OIDC - Incident SSH OIDC repository / HISTORICAL_DELIVERY_REPORTED"]
  N92["METHOD:TLS-RECOVERY - Rétablissement TLS et reprise gouvernée / HISTORICAL_DELIVERY_REPORTED"]
  N93["METHOD:TARGET-BINDING - Sélection de cible et multiprojet / HISTORICAL_DELIVERY_REPORTED"]
  N94["METHOD:AUTOCONTINUE - Continuité sans gates humaines artificielles / HISTORICAL_DELIVERY_REPORTED"]
  N95["METHOD:DISPATCH - Distribution autonome et reprise propriétaire / HISTORICAL_DELIVERY_REPORTED"]
  N96["METHOD:COCKPIT - Extension frontend sur l'exposition MCP existante / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N97["METHOD:PROVISIONING-AUDIT - Audit de provisionnement et contrats de domaine / HISTORICAL_AUDIT_REPORTED"]
  N98["METHOD:AGENT-BUS - Coordination inter-agents et partage des surfaces / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N99["METHOD:OAUTH-CONTINUITY - Évolution OAuth et reprise de branche existante / HISTORICAL_DELIVERY_REPORTED"]
  N100["METHOD:E2-RECOVERY - Deux portes d'entrée et reçus de continuité / HISTORICAL_DELIVERY_REPORTED"]
  N101["METHOD:GD-U - Évolution du provisionnement universel / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N102["METHOD:LOOP-MEMORY - Filiation des prescriptions, mémoire et reprise / HISTORICAL_AUDIT_REPORTED"]
  N103["METHOD:AILM - Maintenance, sauvegardes et cycle de vie infrastructure / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N104["METHOD:KNOWLEDGE-RECONCILIATION - Réconciliation et connaissance permanente / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N1 -->|dimension| N22
  N1 -->|dimension| N23
  N1 -->|dimension| N24
  N1 -->|dimension| N25
  N1 -->|dimension| N26
  N1 -->|dimension| N27
  N1 -->|dimension| N28
  N1 -->|dimension| N29
  N1 -->|dimension| N30
  N1 -->|dimension| N31
  N1 -->|dimension| N32
  N1 -->|dimension| N33
  N1 -->|dimension| N34
  N1 -->|dimension| N35
  N1 -->|dimension| N36
  N1 -->|dimension| N37
  N1 -->|dimension| N38
  N1 -->|dimension| N39
  N1 -->|dimension| N40
  N1 -->|dimension| N41
  N1 -->|dimension| N42
  N1 -->|dimension| N43
  N1 -->|dimension| N44
  N1 -->|dimension| N45
  N1 -->|famille| N46
  N1 -->|famille| N47
  N1 -->|famille| N48
  N1 -->|famille| N49
  N1 -->|famille| N50
  N1 -->|famille| N51
  N1 -->|famille| N52
  N1 -->|famille| N53
  N1 -->|famille| N54
  N1 -->|famille| N55
  N1 -->|famille| N56
  N1 -->|famille| N57
  N1 -->|famille| N58
  N1 -->|famille| N59
  N1 -->|famille| N60
  N1 -->|famille| N61
  N1 -->|famille| N62
  N1 -->|famille| N63
  N1 -->|famille| N64
  N1 -->|famille| N65
  N1 -->|famille| N66
  N1 -->|famille| N67
  N1 -->|famille| N68
  N1 -->|famille| N69
  N1 -->|famille| N70
  N1 -->|famille| N71
  N1 -->|famille| N72
  N1 -->|famille| N73
  N1 -->|famille| N74
  N1 -->|famille| N75
  N1 -->|famille| N76
  N1 -->|famille| N77
  N1 -->|famille| N78
  N1 -->|famille| N79
  N1 -->|famille| N80
  N1 -->|famille| N81
  N1 -->|famille| N82
  N1 -->|famille| N83
  N1 -->|famille| N84
  N1 -->|famille| N85
  N1 -->|methode_capitalisee| N86
  N1 -->|methode_capitalisee| N87
  N1 -->|methode_capitalisee| N88
  N1 -->|methode_capitalisee| N89
  N1 -->|methode_capitalisee| N90
  N1 -->|methode_capitalisee| N91
  N1 -->|methode_capitalisee| N92
  N1 -->|methode_capitalisee| N93
  N1 -->|methode_capitalisee| N94
  N1 -->|methode_capitalisee| N95
  N1 -->|methode_capitalisee| N96
  N1 -->|methode_capitalisee| N97
  N1 -->|methode_capitalisee| N98
  N1 -->|methode_capitalisee| N99
  N1 -->|methode_capitalisee| N100
  N1 -->|methode_capitalisee| N101
  N1 -->|methode_capitalisee| N102
  N1 -->|methode_capitalisee| N103
  N1 -->|methode_capitalisee| N104
  N9 -->|methode_candidate| N86
  N10 -->|methode_candidate| N86
  N11 -->|methode_candidate| N86
  N14 -->|methode_candidate| N86
  N15 -->|methode_candidate| N86
  N22 -->|methode_candidate| N86
  N24 -->|methode_candidate| N86
  N25 -->|methode_candidate| N86
  N34 -->|methode_candidate| N86
  N36 -->|methode_candidate| N86
  N40 -->|methode_candidate| N86
  N41 -->|methode_candidate| N86
  N46 -->|methode_candidate| N86
  N47 -->|methode_candidate| N86
  N79 -->|methode_candidate| N86
  N80 -->|methode_candidate| N86
  N81 -->|methode_candidate| N86
  N82 -->|methode_candidate| N86
  N10 -->|methode_candidate| N87
  N11 -->|methode_candidate| N87
  N14 -->|methode_candidate| N87
  N24 -->|methode_candidate| N87
  N25 -->|methode_candidate| N87
  N31 -->|methode_candidate| N87
  N32 -->|methode_candidate| N87
  N36 -->|methode_candidate| N87
  N40 -->|methode_candidate| N87
  N49 -->|methode_candidate| N87
  N70 -->|methode_candidate| N87
  N79 -->|methode_candidate| N87
  N5 -->|methode_candidate| N88
  N12 -->|methode_candidate| N88
  N13 -->|methode_candidate| N88
  N27 -->|methode_candidate| N88
  N28 -->|methode_candidate| N88
  N38 -->|methode_candidate| N88
  N39 -->|methode_candidate| N88
  N44 -->|methode_candidate| N88
  N52 -->|methode_candidate| N88
  N59 -->|methode_candidate| N88
  N60 -->|methode_candidate| N88
  N62 -->|methode_candidate| N88
  N83 -->|methode_candidate| N88
  N14 -->|methode_candidate| N89
  N15 -->|methode_candidate| N89
  N20 -->|methode_candidate| N89
  N26 -->|methode_candidate| N89
  N32 -->|methode_candidate| N89
  N40 -->|methode_candidate| N89
  N41 -->|methode_candidate| N89
  N42 -->|methode_candidate| N89
  N64 -->|methode_candidate| N89
  N65 -->|methode_candidate| N89
  N80 -->|methode_candidate| N89
  N81 -->|methode_candidate| N89
  N82 -->|methode_candidate| N89
  N11 -->|methode_candidate| N90
  N12 -->|methode_candidate| N90
  N14 -->|methode_candidate| N90
  N24 -->|methode_candidate| N90
  N26 -->|methode_candidate| N90
  N29 -->|methode_candidate| N90
  N38 -->|methode_candidate| N90
  N40 -->|methode_candidate| N90
  N56 -->|methode_candidate| N90
  N57 -->|methode_candidate| N90
  N60 -->|methode_candidate| N90
  N77 -->|methode_candidate| N90
  N11 -->|methode_candidate| N91
  N13 -->|methode_candidate| N91
  N29 -->|methode_candidate| N91
  N37 -->|methode_candidate| N91
  N40 -->|methode_candidate| N91
  N44 -->|methode_candidate| N91
  N51 -->|methode_candidate| N91
  N52 -->|methode_candidate| N91
  N66 -->|methode_candidate| N91
  N67 -->|methode_candidate| N91
  N77 -->|methode_candidate| N91
  N5 -->|methode_candidate| N92
  N13 -->|methode_candidate| N92
  N15 -->|methode_candidate| N92
  N27 -->|methode_candidate| N92
  N28 -->|methode_candidate| N92
  N39 -->|methode_candidate| N92
  N41 -->|methode_candidate| N92
  N44 -->|methode_candidate| N92
  N52 -->|methode_candidate| N92
  N75 -->|methode_candidate| N92
  N82 -->|methode_candidate| N92
  N83 -->|methode_candidate| N92
  N5 -->|methode_candidate| N93
  N11 -->|methode_candidate| N93
  N27 -->|methode_candidate| N93
  N29 -->|methode_candidate| N93
  N36 -->|methode_candidate| N93
  N42 -->|methode_candidate| N93
  N68 -->|methode_candidate| N93
  N73 -->|methode_candidate| N93
  N78 -->|methode_candidate| N93
  N15 -->|methode_candidate| N94
  N18 -->|methode_candidate| N94
  N21 -->|methode_candidate| N94
  N31 -->|methode_candidate| N94
  N41 -->|methode_candidate| N94
  N42 -->|methode_candidate| N94
  N43 -->|methode_candidate| N94
  N63 -->|methode_candidate| N94
  N76 -->|methode_candidate| N94
  N82 -->|methode_candidate| N94
  N11 -->|methode_candidate| N95
  N18 -->|methode_candidate| N95
  N30 -->|methode_candidate| N95
  N31 -->|methode_candidate| N95
  N42 -->|methode_candidate| N95
  N43 -->|methode_candidate| N95
  N63 -->|methode_candidate| N95
  N69 -->|methode_candidate| N95
  N70 -->|methode_candidate| N95
  N71 -->|methode_candidate| N95
  N10 -->|methode_candidate| N96
  N11 -->|methode_candidate| N96
  N23 -->|methode_candidate| N96
  N25 -->|methode_candidate| N96
  N29 -->|methode_candidate| N96
  N36 -->|methode_candidate| N96
  N48 -->|methode_candidate| N96
  N49 -->|methode_candidate| N96
  N72 -->|methode_candidate| N96
  N5 -->|methode_candidate| N97
  N12 -->|methode_candidate| N97
  N27 -->|methode_candidate| N97
  N29 -->|methode_candidate| N97
  N38 -->|methode_candidate| N97
  N39 -->|methode_candidate| N97
  N54 -->|methode_candidate| N97
  N57 -->|methode_candidate| N97
  N73 -->|methode_candidate| N97
  N10 -->|methode_candidate| N98
  N11 -->|methode_candidate| N98
  N18 -->|methode_candidate| N98
  N23 -->|methode_candidate| N98
  N29 -->|methode_candidate| N98
  N31 -->|methode_candidate| N98
  N43 -->|methode_candidate| N98
  N69 -->|methode_candidate| N98
  N70 -->|methode_candidate| N98
  N71 -->|methode_candidate| N98
  N11 -->|methode_candidate| N99
  N13 -->|methode_candidate| N99
  N14 -->|methode_candidate| N99
  N29 -->|methode_candidate| N99
  N32 -->|methode_candidate| N99
  N40 -->|methode_candidate| N99
  N44 -->|methode_candidate| N99
  N52 -->|methode_candidate| N99
  N66 -->|methode_candidate| N99
  N67 -->|methode_candidate| N99
  N68 -->|methode_candidate| N99
  N15 -->|methode_candidate| N100
  N18 -->|methode_candidate| N100
  N41 -->|methode_candidate| N100
  N42 -->|methode_candidate| N100
  N43 -->|methode_candidate| N100
  N50 -->|methode_candidate| N100
  N63 -->|methode_candidate| N100
  N69 -->|methode_candidate| N100
  N82 -->|methode_candidate| N100
  N83 -->|methode_candidate| N100
  N5 -->|methode_candidate| N101
  N11 -->|methode_candidate| N101
  N27 -->|methode_candidate| N101
  N29 -->|methode_candidate| N101
  N36 -->|methode_candidate| N101
  N73 -->|methode_candidate| N101
  N74 -->|methode_candidate| N101
  N77 -->|methode_candidate| N101
  N8 -->|methode_candidate| N102
  N9 -->|methode_candidate| N102
  N18 -->|methode_candidate| N102
  N33 -->|methode_candidate| N102
  N34 -->|methode_candidate| N102
  N43 -->|methode_candidate| N102
  N45 -->|methode_candidate| N102
  N58 -->|methode_candidate| N102
  N63 -->|methode_candidate| N102
  N85 -->|methode_candidate| N102
  N5 -->|methode_candidate| N103
  N12 -->|methode_candidate| N103
  N13 -->|methode_candidate| N103
  N15 -->|methode_candidate| N103
  N27 -->|methode_candidate| N103
  N28 -->|methode_candidate| N103
  N39 -->|methode_candidate| N103
  N41 -->|methode_candidate| N103
  N44 -->|methode_candidate| N103
  N73 -->|methode_candidate| N103
  N74 -->|methode_candidate| N103
  N75 -->|methode_candidate| N103
  N84 -->|methode_candidate| N103
  N3 -->|methode_candidate| N104
  N4 -->|methode_candidate| N104
  N5 -->|methode_candidate| N104
  N8 -->|methode_candidate| N104
  N9 -->|methode_candidate| N104
  N12 -->|methode_candidate| N104
  N16 -->|methode_candidate| N104
  N18 -->|methode_candidate| N104
  N19 -->|methode_candidate| N104
  N20 -->|methode_candidate| N104
  N21 -->|methode_candidate| N104
  N22 -->|methode_candidate| N104
  N23 -->|methode_candidate| N104
  N24 -->|methode_candidate| N104
  N25 -->|methode_candidate| N104
  N26 -->|methode_candidate| N104
  N28 -->|methode_candidate| N104
  N33 -->|methode_candidate| N104
  N34 -->|methode_candidate| N104
  N38 -->|methode_candidate| N104
  N39 -->|methode_candidate| N104
  N43 -->|methode_candidate| N104
  N45 -->|methode_candidate| N104
  N53 -->|methode_candidate| N104
  N55 -->|methode_candidate| N104
  N58 -->|methode_candidate| N104
  N59 -->|methode_candidate| N104
  N60 -->|methode_candidate| N104
  N61 -->|methode_candidate| N104
  N62 -->|methode_candidate| N104
  N84 -->|methode_candidate| N104
  N85 -->|methode_candidate| N104
```

## Continuité chronologique, commits et prompt

189 nœuds · 336 relations

```mermaid
flowchart TD
  N1["WT-PROJECT-MCP-001 - Projet MCP / DOCUMENTARY_CANDIDATE"]
  N2["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N3["ISSUE-441 - #441 CHANTIER WT-MCP-GLOBAL-RECONCILIATION-20261121-01 Réconciliation globale continue — GitHub, runtime, documentation, registres et E2 / open"]
  N4["ISSUE-529 - #529 CHANTIER TECHNIQUE AUTONOME WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / open"]
  N5["CP-001 - CP-001 141 issues and 19 methods projected / HISTORICAL_CHECKPOINT"]
  N6["CP-002 - CP-002 prepare integration, tests and documentation; 13 in-memory assertions; Node suite unexecuted / HISTORICAL_CHECKPOINT"]
  N7["CP-003 - CP-003 Universal framework identity, 24 dimensions, archive references, continuity lookup and checkpoint protocol; Node full suite not executed / HISTORICAL_CHECKPOINT"]
  N8["CP-003-A - CP-003-A Historical hierarchy recorded before owner-directed reclassification; superseded as active hierarchy, preserved as historical evidence / HISTORICAL_CHECKPOINT"]
  N9["CP-003-B - CP-003-B Own authority #529 created and connected; 19 methods preserved; 142 observed issues; 13 tests present, full suite not run / HISTORICAL_CHECKPOINT"]
  N10["CP-003-C - CP-003-C Identity and tracking consolidation; 12 axes, 20 lots, 24 states, 40 families, permanent prompt; full Node suite unexecuted / HISTORICAL_CHECKPOINT"]
  N11["CP-003-D - CP-003-D Graphe relationnel 620 nœuds, 1171 relations, 36 tables; contrôles structurels réussis, suite Node non exécutée / HISTORICAL_CHECKPOINT"]
  N12["CP-004-A - CP-004-A Observation historique différentielle et CI en échec; aucune écriture; rejoin non admis / HISTORICAL_CHECKPOINT"]
  N13["CP-004-A-E1 - CP-004-A-E1 Preuve CI: inventaire Markdown 296 vs 303; publisher existant; aucune suite discovery exécutée / HISTORICAL_CHECKPOINT"]
  N14["CP-004-B - CP-004-B Maillage OSINT technique multi-échelle et delta implémentés; suite Node et certification non attestées / HISTORICAL_CHECKPOINT"]
  N15["CP-004-C - CP-004-C Automatisation existante raccordée; admission runtime non attestée; aucun fichier modifié / HISTORICAL_CHECKPOINT"]
  N16["CP-004-C-E1 - CP-004-C-E1 Exécution immédiate du mandat et preuve matérielle de la projection; suite discovery non exécutée / HISTORICAL_CHECKPOINT"]
  N17["CP-004-D - CP-004-D Diagnostic natif de continuité et deux preuves historiques qualifiées; raccordement résolveur et publisher à faire; aucun fichier modifié / HISTORICAL_CHECKPOINT"]
  N18["CP-004-E - CP-004-E Matérialisation atomique du delta 72 et des preuves E2; certification partielle / HISTORICAL_CHECKPOINT"]
  N19["CP-004-D-C7795537313 - CP-004-D-C7795537313 complément technique : raccordement dynamique de #529 au résolveur natif et au publisher / HISTORICAL_CHECKPOINT"]
  N20["CP-004-E-C7796348251 - CP-004-E-C7796348251 preuve différentielle du correctif CI documentaire (candidat, non publié) / HISTORICAL_CHECKPOINT"]
  N21["CP-004-E-C7796522235 - CP-004-E-C7796522235 rapprochement du candidat historique de traçabilité transmis par le propriétaire / HISTORICAL_CHECKPOINT"]
  N22["CP-004-E-C7796607250 - CP-004-E-C7796607250 contrôle de disponibilité de la recette autonome / HISTORICAL_CHECKPOINT"]
  N23["CP-004-E-C7796680048 - CP-004-E-C7796680048 preuve matérielle de recette partielle du chargeur canonique / HISTORICAL_CHECKPOINT"]
  N24["CP-004-E-C7796883265 - CP-004-E-C7796883265 preuve de recette différentielle complémentaire LOT-17 18 / HISTORICAL_CHECKPOINT"]
  N25["CP-004-E-C7796975938 - CP-004-E-C7796975938 vue unique de terminaison des 20 plans existants / HISTORICAL_CHECKPOINT"]
  N26["CP-004-E-C7797182737 - CP-004-E-C7797182737 intégration complémentaire historique et plans (construction matérialisée, certification partielle) / HISTORICAL_CHECKPOINT"]
  N27["CP-004-E-C7797384714 - CP-004-E-C7797384714 LOT-15, WORK-13 : recette de restitution des inconnues (candidat borné) / HISTORICAL_CHECKPOINT"]
  N28["CP-004-E-C7797440535 - CP-004-E-C7797440535 LOT-15, WORK-13 : qualification des intentions et inconnues intégrée (NON CERTIFIÉ) / HISTORICAL_CHECKPOINT"]
  N29["CP-004-E-C7797874257 - CP-004-E-C7797874257 LOT-12 13 18 : diagnostic exact du blocage CI et réattestation runtime (non certifié) / HISTORICAL_CHECKPOINT"]
  N30["CP-004-E-C7797989925 - CP-004-E-C7797989925 LOT-12 13 18 candidat de correction CI et recette native soumis, non fusionné / HISTORICAL_CHECKPOINT"]
  N31["CP-004-E-C7798014357 - CP-004-E-C7798014357 LOT-12 13 18 preuves intermédiaires CI PR #530 / HISTORICAL_CHECKPOINT"]
  N32["CP-004-E-C7798074805 - CP-004-E-C7798074805 LOT-12 13 18 recette Node native exacte et CI complète SUCCESS, PR prête pour revue / HISTORICAL_CHECKPOINT"]
  N33["CP-004-E-C7798136705 - CP-004-E-C7798136705 LOT-17 19 18 cycle natif avec delta réel et qualification du complément de travail (candidat non intégré) / HISTORICAL_CHECKPOINT"]
  N34["CP-004-E-C7798245949 - CP-004-E-C7798245949 LOT-12 13 14 17 18 intégration #530 et finition Discovery #531 / HISTORICAL_CHECKPOINT"]
  N35["CP-004-E-C7798329444 - CP-004-E-C7798329444 LOT-17 19 raccordement publisher : candidat d'actualisation du complément WORK CONTEXT / HISTORICAL_CHECKPOINT"]
  N36["CP-004-E-C7798583238 - CP-004-E-C7798583238 LOT-03 10 14 15 18 recette réelle du rapprochement runtime et matrice des 24 dimensions (partielle) / HISTORICAL_CHECKPOINT"]
  N37["CP-004-E-C7798926322 - CP-004-E-C7798926322 LOT-14 15 17 18 19 qualification de FAMILY-05 et conditions de clôture / HISTORICAL_CHECKPOINT"]
  N38["CP-004-E-C7799013105 - CP-004-E-C7799013105 LOT-14 15 17 18 #531 intégrée et restitution directe #532 soumise / HISTORICAL_CHECKPOINT"]
  N39["CP-004-E-C7799054122 - CP-004-E-C7799054122 LOT-14 15 18 cohérence des vues existantes #532 / HISTORICAL_CHECKPOINT"]
  N40["CP-005 - CP-005 structure documentaire et recette de fusion simulée / HISTORICAL_CHECKPOINT"]
  N41["CP-006 - CP-006 post-merge progression and WORK CONTEXT alignment / HISTORICAL_CHECKPOINT"]
  N42["CP-007 - CP-007 Autonomy Demonstration Results (19 décembre 2026) / HISTORICAL_CHECKPOINT"]
  N43["CP-008 - CP-008 Terminal Certification Assessment / HISTORICAL_CHECKPOINT"]
  N44["CP-009 - CP-009 Pre-delivery status and external blockers / HISTORICAL_CHECKPOINT"]
  N45["CP-010 - CP-010 MCP reconnected, runtime certification complete / HISTORICAL_CHECKPOINT"]
  N46["CP-011 - CP-011 PR #540 merged, TC-20 progressed / HISTORICAL_CHECKPOINT"]
  N47["CP-012 - CP-012 WORK CONTEXT structural fix and test coverage / HISTORICAL_CHECKPOINT"]
  N48["CP-013 - CP-013 Publisher structural fix + PR #542 merged / HISTORICAL_CHECKPOINT"]
  N49["CP-014 - CP-014 Publication validation and certification progress / HISTORICAL_CHECKPOINT"]
  N50["CP-015 - CP-015 Certification Matrix Reexamination (13 criteria) / HISTORICAL_CHECKPOINT"]
  N51["CP-016 - CP-016 Post-publication verification / HISTORICAL_CHECKPOINT"]
  N52["CP-017 - CP-017 Post-correction head field + no-delta cycle + relations verification / HISTORICAL_CHECKPOINT"]
  N53["CP-018 - CP-018 Full certification reconciliation, 20-LOT audit, cold restart verification / HISTORICAL_CHECKPOINT"]
  N54["CP-019 - CP-019 LOTs 14-16 enrichment + Mermaid regeneration + merge conflict resolution / HISTORICAL_CHECKPOINT"]
  N55["CP-020 - CP-020 Security refactor: renderOsintMermaid deterministic main-only / HISTORICAL_CHECKPOINT"]
  N56["CP-021 - CP-021 Recette comparative Mermaid + LOTs 0-3 + poursuite autonome / HISTORICAL_CHECKPOINT"]
  N57["CP-022 - CP-022 Correction prerequis planifie et recette exacte / HISTORICAL_CHECKPOINT"]
  N58["CP-022-C7879692727 - CP-022-C7879692727 Checkpoint du 2026-12-20 / HISTORICAL_CHECKPOINT"]
  N59["CP-023 - CP-023 Diagnostic de continuité et état de convergence / HISTORICAL_CHECKPOINT"]
  N60["CP-024 - CP-024 Corrections pré-fusion items 1-3, réconciliation TC / HISTORICAL_CHECKPOINT"]
  N61["CP-025 - CP-025 Exhaustive LOTs Criteria Proofs Matrix LOT Promotions / HISTORICAL_CHECKPOINT"]
  N62["CP-026 - CP-026 Corrected TC Matrix TC-01-01 Integration / HISTORICAL_CHECKPOINT"]
  N63["CP-027 - CP-027 Terminal Recette Preparation 5-Point Directive Completion / HISTORICAL_CHECKPOINT"]
  N64["CP-028 - CP-028 TC-12 Correction, Certification Matrix Reconciliation Recipe Verification / HISTORICAL_CHECKPOINT"]
  N65["CP-029 - CP-029 Certification Matrix Tests + Publisher Coverage + Full Diagnostic / HISTORICAL_CHECKPOINT"]
  N66["CP-030 - CP-030 Material Tests Extension + Resume Refresh + Non-Regression / HISTORICAL_CHECKPOINT"]
  N67["CP-032 - CP-032 Reconciled Audit Catalog with #529 #441 Original Sources / HISTORICAL_CHECKPOINT"]
  N68["CP-033 - CP-033 README auto-generation + LOT criteria evidence catalog / HISTORICAL_CHECKPOINT"]
  N69["CP-034 - CP-034 enrichMethodPaths + E2E Integration Recipes + Pipeline Verification / HISTORICAL_CHECKPOINT"]
  N70["CP-035 - CP-035 Register Reconciliation, PR-Branch Relations, No-Delta Stability + Identity Completeness / HISTORICAL_CHECKPOINT"]
  N71["CP-036 - CP-036 LOT naming reconciliation and canonical alignment / HISTORICAL_CHECKPOINT"]
  N72["CP-037 - CP-037 Enrichment finalization and structure verification / HISTORICAL_CHECKPOINT"]
  N73["CP-032-C7934600182 - CP-032-C7934600182 5 corrections pré-merge (review 7934325465) / HISTORICAL_CHECKPOINT"]
  N74["CP-033-C7934801005 - CP-033-C7934801005 Local simulation + LOT restitution demonstrations / HISTORICAL_CHECKPOINT"]
  N75["CP-038 - CP-038 ACK corrélé de continuité et état terminal pré-fusion / HISTORICAL_CHECKPOINT"]
  N76["CP-039 - CP-039 Réconciliation matérielle CP-004-E CP-038 et transfert #529 / HISTORICAL_CHECKPOINT"]
  N77["CP-040 - CP-040 Réconciliation exhaustive par critère (97 62 LOT + 35 framework) / HISTORICAL_CHECKPOINT"]
  N78["CP-041 - CP-041 Matrice de rapprochement #552 #529 et correction CP-040 / HISTORICAL_CHECKPOINT"]
  N79["CP-042 - CP-042 Post-merge corrections and Discovery test parity / HISTORICAL_CHECKPOINT"]
  N80["CP-043 - CP-043 Resume path fix and PR #554 #556 progression / HISTORICAL_CHECKPOINT"]
  N81["CP-044 - CP-044 31 31 Discovery tests achieved, publisher fully operational / HISTORICAL_CHECKPOINT"]
  N82["CP-045 - CP-045 TC-35 TERMINAL CERTIFICATION Proof Package / HISTORICAL_CHECKPOINT"]
  N83["CP-046 - CP-046 Certification terminale TC-35 PASS Passage en maintenance / HISTORICAL_CHECKPOINT"]
  N84["CP-047 - CP-047 Finalization directive reconciliation / HISTORICAL_CHECKPOINT"]
  N85["CP-049 - CP-049 PR #559 merged, Governed Deploy SUCCESS, all tests GREEN / HISTORICAL_CHECKPOINT"]
  N86["CP-050 - CP-050 Certification MCP Rejoin Continuity live resolution / HISTORICAL_CHECKPOINT"]
  N87["CP-053 - CP-053 Double fusion PR #207 (OAuth) + PR #518 (IAM) / HISTORICAL_CHECKPOINT"]
  N88["CP-054 - CP-054 Governed Deploy SUCCESS (run 51452829017) / HISTORICAL_CHECKPOINT"]
  N89["CP-063 - CP-063 Documentation Drift Resolution / HISTORICAL_CHECKPOINT"]
  N90["CP-064 - CP-064 Documentation Drift RESOLVED All Four Chantiers Fully Deployed / HISTORICAL_CHECKPOINT"]
  N91["CP-065 - CP-065 Comprehensive Certification Matrix All Four Chantiers / HISTORICAL_CHECKPOINT"]
  N92["CP-066 - CP-066 ChatGPT Audit Corrections Applied / HISTORICAL_CHECKPOINT"]
  N93["CP-067 - CP-067 Source URL coherence fix and Discovery 31 31 restoration / HISTORICAL_CHECKPOINT"]
  N94["CP-070 - CP-070 Maintenance différentielle et recette #529 / HISTORICAL_CHECKPOINT"]
  N95["CP-071 - CP-071 Contrôles sur la publication et impact documentaire / HISTORICAL_CHECKPOINT"]
  N96["CP-072 - CP-072 Livraison vérifiée sur S1, certification intégrale non acquise / HISTORICAL_CHECKPOINT"]
  N97["CP-073 - CP-073 Rapprochement matériel des preuves OSINT et UTL, 28 décembre 2026 UTC / HISTORICAL_CHECKPOINT"]
  N98["CP-074 - CP-074 Connexion d’audit rétablie et réconciliation du modèle en cours / HISTORICAL_CHECKPOINT"]
  N99["CP-075 - CP-075 Checkpoint du 2026-12-28 / HISTORICAL_CHECKPOINT"]
  N100["CP-076 - CP-076 Checkpoint du 2026-12-28 / HISTORICAL_CHECKPOINT"]
  N101["CP-077 - CP-077 Checkpoint du 2026-12-28 / HISTORICAL_CHECKPOINT"]
  N102["CP-078 - CP-078 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N103["CP-079 - CP-079 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N104["CP-080 - CP-080 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N105["CP-081 - CP-081 Checkpoint du 2026-12-30 / HISTORICAL_CHECKPOINT"]
  N106["CP-082 - CP-082 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N107["CP-083 - CP-083 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N108["CP-084 - CP-084 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N109["CP-085 - CP-085 Enrichissements documentaires sections 23 26 et matrice des 29 sujets / HISTORICAL_CHECKPOINT"]
  N110["CP-086 - CP-086 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N111["CP-087 - CP-087 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N112["CP-088 - CP-088 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N113["CP-089 - CP-089 Bilan sections 21-36 du mandat complémentaire / HISTORICAL_CHECKPOINT"]
  N114["CP-089-C8246637445 - CP-089-C8246637445 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N115["CP-090 - CP-090 Corrections du bilan sections 21-36 appliquées / HISTORICAL_CHECKPOINT"]
  N116["CP-091 - CP-091 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N117["CP-089-C8247642534 - CP-089-C8247642534 22 Event Type Catalogue + 28 Registry Complete / HISTORICAL_CHECKPOINT"]
  N118["CP-092 - CP-092 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N119["CP-093 - CP-093 Corrections relay sur EVIDENCE INDEX ( 28, 29, 35) / HISTORICAL_CHECKPOINT"]
  N120["CP-094 - CP-094 Confrontations 23, 27, 31 14 16 COVERED / HISTORICAL_CHECKPOINT"]
  N121["CP-095 - CP-095 16 16 sections COVERED Bilan 21- 36 complet / HISTORICAL_CHECKPOINT"]
  N122["CP-096 - CP-096 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N123["CP-097 - CP-097 Rectification CP-096 appliquée / HISTORICAL_CHECKPOINT"]
  N124["CP-098 - CP-098 Corrections complètes des tables de confrontation (relay CP-096) / HISTORICAL_CHECKPOINT"]
  N125["CP-099 - CP-099 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N126["CP-099-C8263328923 - CP-099-C8263328923 27 Confrontation Detail Table Complete / HISTORICAL_CHECKPOINT"]
  N127["CP-100 - CP-100 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N128["CP-101 - CP-101 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N129["CP-102 - CP-102 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N130["CP-103 - CP-103 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N131["CP-104 - CP-104 Checkpoint du 2026-12-31 / HISTORICAL_CHECKPOINT"]
  N132["CP-105 - CP-105 Sous-chantier WT-MCP-URHKD-20261231-01 inscrit / HISTORICAL_CHECKPOINT"]
  N133["CP-106 - CP-106 URHKD, neuf domaines sur quatorze / HISTORICAL_CHECKPOINT"]
  N134["CP-107 - CP-107 URHKD, quatorze livrables produits, registre complété / HISTORICAL_CHECKPOINT"]
  N135["CP-108 - CP-108 Registre actualisé, méthodes documentées, incidents reliés / HISTORICAL_CHECKPOINT"]
  N136["CP-109 - CP-109 Propositions et familles de mémoire identifiées / HISTORICAL_CHECKPOINT"]
  N137["CP-110 - CP-110 Checkpoint du 2027-01-02 / HISTORICAL_CHECKPOINT"]
  N138["CP-111 - CP-111 Maillage complété et publication contrôlée avant fusion / HISTORICAL_CHECKPOINT"]
  N139["CP-111-C8305662824 - CP-111-C8305662824 Corrections des entités 29 (maillage hiérarchique) / HISTORICAL_CHECKPOINT"]
  N140["CP-112 - CP-112 Lot 28 compteur + 31 motifs (2 janvier 2027) / HISTORICAL_CHECKPOINT"]
  N141["CP-113 - CP-113 Section 29 : 41 entités sur 42 / HISTORICAL_CHECKPOINT"]
  N142["COMMIT:32b89cf574fadfc4753c311ef460d01cda55b733 - 32b89cf574fadfc4753c311ef460d01cda55b733 / COMMIT_REFERENCE"]
  N143["COMMIT:b7172d6bccd0036c285b841eb5601d7ba14a682c - b7172d6bccd0036c285b841eb5601d7ba14a682c / COMMIT_REFERENCE"]
  N144["COMMIT:deba66ed55b4ee4a92df51b29802200bb8ae10af - deba66ed55b4ee4a92df51b29802200bb8ae10af / COMMIT_REFERENCE"]
  N145["COMMIT:1d6e5f00b7040140068017e7621e63d7a76ee7ed - 1d6e5f00b7040140068017e7621e63d7a76ee7ed / COMMIT_REFERENCE"]
  N146["COMMIT:3070360148e87dade0d74bce3f322978cbcbadf1 - 3070360148e87dade0d74bce3f322978cbcbadf1 / COMMIT_REFERENCE"]
  N147["COMMIT:6ccb06478bf9d65aa42c46f044edfec21799f5a3 - 6ccb06478bf9d65aa42c46f044edfec21799f5a3 / COMMIT_REFERENCE"]
  N148["COMMIT:18b4db7a1b2ef06f485cca59e99968e89388d2b8 - 18b4db7a1b2ef06f485cca59e99968e89388d2b8 / COMMIT_REFERENCE"]
  N149["COMMIT:9ad59ae625bf26d4ef04a245724a0ec0bc2a640c - 9ad59ae625bf26d4ef04a245724a0ec0bc2a640c / COMMIT_REFERENCE"]
  N150["COMMIT:62d21e7593e741f3b8e28efe563c02b4c86728f4 - 62d21e7593e741f3b8e28efe563c02b4c86728f4 / COMMIT_REFERENCE"]
  N151["COMMIT:c5a7e07adce3b484a41a06c12fcdf4499e4d33a8 - c5a7e07adce3b484a41a06c12fcdf4499e4d33a8 / COMMIT_REFERENCE"]
  N152["COMMIT:d28e8d880b70d88622d64e877a97b1118071166a - d28e8d880b70d88622d64e877a97b1118071166a / COMMIT_REFERENCE"]
  N153["COMMIT:17a683c5be59f3764c966b2c86731a2991ca3d9b - 17a683c5be59f3764c966b2c86731a2991ca3d9b / COMMIT_REFERENCE"]
  N154["COMMIT:40d0b309356bca927442ffc3b1131e242b6834a5 - 40d0b309356bca927442ffc3b1131e242b6834a5 / COMMIT_REFERENCE"]
  N155["COMMIT:e942544c4b2c186444c3cb5162f4663967a4f97b - e942544c4b2c186444c3cb5162f4663967a4f97b / COMMIT_REFERENCE"]
  N156["COMMIT:7e2cd3026ddfe3a20ad8447b172268b56e2188d3 - 7e2cd3026ddfe3a20ad8447b172268b56e2188d3 / COMMIT_REFERENCE"]
  N157["COMMIT:3a5b2352a22ed82e0ed7816da18dfd29a123912f - 3a5b2352a22ed82e0ed7816da18dfd29a123912f / COMMIT_REFERENCE"]
  N158["COMMIT:49856af23d5dcecb0f7aa4fb7c167678dc0b10ce - 49856af23d5dcecb0f7aa4fb7c167678dc0b10ce / COMMIT_REFERENCE"]
  N159["COMMIT:629bab7bb7ead3245214d2a2f4c915f172c0165f - 629bab7bb7ead3245214d2a2f4c915f172c0165f / COMMIT_REFERENCE"]
  N160["COMMIT:032d39692a6db9a4e152b3e8cbafdf6a1b6b5cc9 - 032d39692a6db9a4e152b3e8cbafdf6a1b6b5cc9 / COMMIT_REFERENCE"]
  N161["COMMIT:b6d00a4a4d4fb338feaed5afc172c8027a4e0eaa - b6d00a4a4d4fb338feaed5afc172c8027a4e0eaa / COMMIT_REFERENCE"]
  N162["COMMIT:0f3d9712cad819ca23fefd8dfd73b3bcaa8da00a - 0f3d9712cad819ca23fefd8dfd73b3bcaa8da00a / COMMIT_REFERENCE"]
  N163["COMMIT:18a9bdd993075395241ec74adf3264a038ac7e2b - 18a9bdd993075395241ec74adf3264a038ac7e2b / COMMIT_REFERENCE"]
  N164["COMMIT:6b21dc0cbf4aea4f7ca5c170ea1ca4374efde35a - 6b21dc0cbf4aea4f7ca5c170ea1ca4374efde35a / COMMIT_REFERENCE"]
  N165["COMMIT:14b7dbfedda90e408783be1bdbef6f02e41d1ce6 - 14b7dbfedda90e408783be1bdbef6f02e41d1ce6 / COMMIT_REFERENCE"]
  N166["COMMIT:dfa1bbc333d396f03716f358457a7f078c208d15 - dfa1bbc333d396f03716f358457a7f078c208d15 / COMMIT_REFERENCE"]
  N167["COMMIT:275ad26ebebba251445d6516899f98ed03a75e10 - 275ad26ebebba251445d6516899f98ed03a75e10 / COMMIT_REFERENCE"]
  N168["COMMIT:26aa9a1aa4e46e997cba377508993f6e766fc4fc - 26aa9a1aa4e46e997cba377508993f6e766fc4fc / COMMIT_REFERENCE"]
  N169["COMMIT:7cc3e938eaba565b42b0135237fed77a81622825 - 7cc3e938eaba565b42b0135237fed77a81622825 / COMMIT_REFERENCE"]
  N170["COMMIT:6d2b4e24f2a9bb47db35f66ae7f5ccccd2986149 - 6d2b4e24f2a9bb47db35f66ae7f5ccccd2986149 / COMMIT_REFERENCE"]
  N171["COMMIT:599329e079930e6ff56270dc96c3ccd41e361e7d - 599329e079930e6ff56270dc96c3ccd41e361e7d / COMMIT_REFERENCE"]
  N172["COMMIT:1b589f7129e80f8c0aeca06a222c4f286b352595 - 1b589f7129e80f8c0aeca06a222c4f286b352595 / COMMIT_REFERENCE"]
  N173["COMMIT:bfe523304e6c9abc4a62c67c40c78c6451555365 - bfe523304e6c9abc4a62c67c40c78c6451555365 / COMMIT_REFERENCE"]
  N174["COMMIT:8f77ebecaf52fe326076dee4e44513cdc6c40e51 - 8f77ebecaf52fe326076dee4e44513cdc6c40e51 / COMMIT_REFERENCE"]
  N175["COMMIT:8833daa5d9ee37396dfe3d2cf2c37e9a47c78e32 - 8833daa5d9ee37396dfe3d2cf2c37e9a47c78e32 / COMMIT_REFERENCE"]
  N176["COMMIT:a88d229f0ba8f79de6e1f90ef45c439be26543c1 - a88d229f0ba8f79de6e1f90ef45c439be26543c1 / COMMIT_REFERENCE"]
  N177["COMMIT:8874b67c2e4903d125bbf2b70793b40d5d04ae55 - 8874b67c2e4903d125bbf2b70793b40d5d04ae55 / COMMIT_REFERENCE"]
  N178["COMMIT:d1df991987d34ad8a487720b9ab0d551b2683ea0 - d1df991987d34ad8a487720b9ab0d551b2683ea0 / COMMIT_REFERENCE"]
  N179["COMMIT:ab1b652884feb2ba6373a8ffced1d92ed35c898f - ab1b652884feb2ba6373a8ffced1d92ed35c898f / COMMIT_REFERENCE"]
  N180["COMMIT:fc48425d0792d9a59d55b88a0dc8f193f6b4c38f - fc48425d0792d9a59d55b88a0dc8f193f6b4c38f / COMMIT_REFERENCE"]
  N181["COMMIT:a96cf13a251e8ebdf28fceb731f177fce1c9b4cc - a96cf13a251e8ebdf28fceb731f177fce1c9b4cc / COMMIT_REFERENCE"]
  N182["COMMIT:dbe5771938c1f90d2e9b3fc5d84cc256b30206b7 - dbe5771938c1f90d2e9b3fc5d84cc256b30206b7 / COMMIT_REFERENCE"]
  N183["COMMIT:2d7bfe4bd07a4d61cc816a4a90248998b4643167 - 2d7bfe4bd07a4d61cc816a4a90248998b4643167 / COMMIT_REFERENCE"]
  N184["COMMIT:718dc456026bda622db37897e7f64da2d644e22f - 718dc456026bda622db37897e7f64da2d644e22f / COMMIT_REFERENCE"]
  N185["COMMIT:b8fc4aae73283c2fd92869c54aac7555ee853de5 - b8fc4aae73283c2fd92869c54aac7555ee853de5 / COMMIT_REFERENCE"]
  N186["COMMIT:e0a502f683726f223a6c7451c8e1b72e7c760fd7 - e0a502f683726f223a6c7451c8e1b72e7c760fd7 / COMMIT_REFERENCE"]
  N187["COMMIT:0b5832035f067ec24da958f1907e42a7ef57dc8f - 0b5832035f067ec24da958f1907e42a7ef57dc8f / COMMIT_REFERENCE"]
  N188["PROMPT - Prompt permanent de continuation / ACTIVE"]
  N189["TC-35-TERMINAL-CERTIFICATION - 20 LOTs historiques, TC-35 consigné dans CP-046. Vérifier les compléments #529 e / HISTORICAL"]
  N1 -->|parent_direct| N2
  N2 -->|autorite_propre| N4
  N2 -->|origine_historique_non_parent| N3
  N4 -->|reference_explicite_non_semantique| N3
  N2 -->|historical_origin| N3
  N2 -->|knowledge_source| N3
  N2 -->|experience_source| N3
  N2 -->|related_workstream| N3
  N2 -->|checkpoint| N5
  N2 -->|checkpoint| N6
  N2 -->|checkpoint| N7
  N2 -->|checkpoint| N8
  N2 -->|checkpoint| N9
  N2 -->|checkpoint| N10
  N2 -->|checkpoint| N11
  N2 -->|checkpoint| N12
  N2 -->|checkpoint| N13
  N2 -->|checkpoint| N14
  N2 -->|checkpoint| N15
  N2 -->|checkpoint| N16
  N2 -->|checkpoint| N17
  N2 -->|checkpoint| N18
  N2 -->|checkpoint| N19
  N2 -->|checkpoint| N20
  N2 -->|checkpoint| N21
  N2 -->|checkpoint| N22
  N2 -->|checkpoint| N23
  N2 -->|checkpoint| N24
  N2 -->|checkpoint| N25
  N2 -->|checkpoint| N26
  N2 -->|checkpoint| N27
  N2 -->|checkpoint| N28
  N2 -->|checkpoint| N29
  N2 -->|checkpoint| N30
  N2 -->|checkpoint| N31
  N2 -->|checkpoint| N32
  N2 -->|checkpoint| N33
  N2 -->|checkpoint| N34
  N2 -->|checkpoint| N35
  N2 -->|checkpoint| N36
  N2 -->|checkpoint| N37
  N2 -->|checkpoint| N38
  N2 -->|checkpoint| N39
  N2 -->|checkpoint| N40
  N2 -->|checkpoint| N41
  N2 -->|checkpoint| N42
  N2 -->|checkpoint| N43
  N2 -->|checkpoint| N44
  N2 -->|checkpoint| N45
  N2 -->|checkpoint| N46
  N2 -->|checkpoint| N47
  N2 -->|checkpoint| N48
  N2 -->|checkpoint| N49
  N2 -->|checkpoint| N50
  N2 -->|checkpoint| N51
  N2 -->|checkpoint| N52
  N2 -->|checkpoint| N53
  N2 -->|checkpoint| N54
  N2 -->|checkpoint| N55
  N2 -->|checkpoint| N56
  N2 -->|checkpoint| N57
  N2 -->|checkpoint| N58
  N2 -->|checkpoint| N59
  N2 -->|checkpoint| N60
  N2 -->|checkpoint| N61
  N2 -->|checkpoint| N62
  N2 -->|checkpoint| N63
  N2 -->|checkpoint| N64
  N2 -->|checkpoint| N65
  N2 -->|checkpoint| N66
  N2 -->|checkpoint| N67
  N2 -->|checkpoint| N68
  N2 -->|checkpoint| N69
  N2 -->|checkpoint| N70
  N2 -->|checkpoint| N71
  N2 -->|checkpoint| N72
  N2 -->|checkpoint| N73
  N2 -->|checkpoint| N74
  N2 -->|checkpoint| N75
  N2 -->|checkpoint| N76
  N2 -->|checkpoint| N77
  N2 -->|checkpoint| N78
  N2 -->|checkpoint| N79
  N2 -->|checkpoint| N80
  N2 -->|checkpoint| N81
  N2 -->|checkpoint| N82
  N2 -->|checkpoint| N83
  N2 -->|checkpoint| N84
  N2 -->|checkpoint| N85
  N2 -->|checkpoint| N86
  N2 -->|checkpoint| N87
  N2 -->|checkpoint| N88
  N2 -->|checkpoint| N89
  N2 -->|checkpoint| N90
  N2 -->|checkpoint| N91
  N2 -->|checkpoint| N92
  N2 -->|checkpoint| N93
  N2 -->|checkpoint| N94
  N2 -->|checkpoint| N95
  N2 -->|checkpoint| N96
  N2 -->|checkpoint| N97
  N2 -->|checkpoint| N98
  N2 -->|checkpoint| N99
  N2 -->|checkpoint| N100
  N2 -->|checkpoint| N101
  N2 -->|checkpoint| N102
  N2 -->|checkpoint| N103
  N2 -->|checkpoint| N104
  N2 -->|checkpoint| N105
  N2 -->|checkpoint| N106
  N2 -->|checkpoint| N107
  N2 -->|checkpoint| N108
  N2 -->|checkpoint| N109
  N2 -->|checkpoint| N110
  N2 -->|checkpoint| N111
  N2 -->|checkpoint| N112
  N2 -->|checkpoint| N113
  N2 -->|checkpoint| N114
  N2 -->|checkpoint| N115
  N2 -->|checkpoint| N116
  N2 -->|checkpoint| N117
  N2 -->|checkpoint| N118
  N2 -->|checkpoint| N119
  N2 -->|checkpoint| N120
  N2 -->|checkpoint| N121
  N2 -->|checkpoint| N122
  N2 -->|checkpoint| N123
  N2 -->|checkpoint| N124
  N2 -->|checkpoint| N125
  N2 -->|checkpoint| N126
  N2 -->|checkpoint| N127
  N2 -->|checkpoint| N128
  N2 -->|checkpoint| N129
  N2 -->|checkpoint| N130
  N2 -->|checkpoint| N131
  N2 -->|checkpoint| N132
  N2 -->|checkpoint| N133
  N2 -->|checkpoint| N134
  N2 -->|checkpoint| N135
  N2 -->|checkpoint| N136
  N2 -->|checkpoint| N137
  N2 -->|checkpoint| N138
  N2 -->|checkpoint| N139
  N2 -->|checkpoint| N140
  N2 -->|checkpoint| N141
  N5 -->|suite_chronologique| N6
  N6 -->|suite_chronologique| N7
  N7 -->|suite_chronologique| N8
  N8 -->|suite_chronologique| N9
  N9 -->|suite_chronologique| N10
  N10 -->|suite_chronologique| N11
  N11 -->|suite_chronologique| N12
  N12 -->|suite_chronologique| N13
  N13 -->|suite_chronologique| N14
  N14 -->|suite_chronologique| N15
  N15 -->|suite_chronologique| N16
  N16 -->|suite_chronologique| N17
  N17 -->|suite_chronologique| N18
  N18 -->|suite_chronologique| N19
  N19 -->|suite_chronologique| N20
  N20 -->|suite_chronologique| N21
  N21 -->|suite_chronologique| N22
  N22 -->|suite_chronologique| N23
  N23 -->|suite_chronologique| N24
  N24 -->|suite_chronologique| N25
  N25 -->|suite_chronologique| N26
  N26 -->|suite_chronologique| N27
  N27 -->|suite_chronologique| N28
  N28 -->|suite_chronologique| N29
  N29 -->|suite_chronologique| N30
  N30 -->|suite_chronologique| N31
  N31 -->|suite_chronologique| N32
  N32 -->|suite_chronologique| N33
  N33 -->|suite_chronologique| N34
  N34 -->|suite_chronologique| N35
  N35 -->|suite_chronologique| N36
  N36 -->|suite_chronologique| N37
  N37 -->|suite_chronologique| N38
  N38 -->|suite_chronologique| N39
  N39 -->|suite_chronologique| N40
  N40 -->|suite_chronologique| N41
  N41 -->|suite_chronologique| N42
  N42 -->|suite_chronologique| N43
  N43 -->|suite_chronologique| N44
  N44 -->|suite_chronologique| N45
  N45 -->|suite_chronologique| N46
  N46 -->|suite_chronologique| N47
  N47 -->|suite_chronologique| N48
  N48 -->|suite_chronologique| N49
  N49 -->|suite_chronologique| N50
  N50 -->|suite_chronologique| N51
  N51 -->|suite_chronologique| N52
  N52 -->|suite_chronologique| N53
  N53 -->|suite_chronologique| N54
  N54 -->|suite_chronologique| N55
  N55 -->|suite_chronologique| N56
  N56 -->|suite_chronologique| N57
  N57 -->|suite_chronologique| N58
  N58 -->|suite_chronologique| N59
  N59 -->|suite_chronologique| N60
  N60 -->|suite_chronologique| N61
  N61 -->|suite_chronologique| N62
  N62 -->|suite_chronologique| N63
  N63 -->|suite_chronologique| N64
  N64 -->|suite_chronologique| N65
  N65 -->|suite_chronologique| N66
  N66 -->|suite_chronologique| N67
  N67 -->|suite_chronologique| N68
  N68 -->|suite_chronologique| N69
  N69 -->|suite_chronologique| N70
  N70 -->|suite_chronologique| N71
  N71 -->|suite_chronologique| N72
  N72 -->|suite_chronologique| N73
  N73 -->|suite_chronologique| N74
  N74 -->|suite_chronologique| N75
  N75 -->|suite_chronologique| N76
  N76 -->|suite_chronologique| N77
  N77 -->|suite_chronologique| N78
  N78 -->|suite_chronologique| N79
  N79 -->|suite_chronologique| N80
  N80 -->|suite_chronologique| N81
  N81 -->|suite_chronologique| N82
  N82 -->|suite_chronologique| N83
  N83 -->|suite_chronologique| N84
  N84 -->|suite_chronologique| N85
  N85 -->|suite_chronologique| N86
  N86 -->|suite_chronologique| N87
  N87 -->|suite_chronologique| N88
  N88 -->|suite_chronologique| N89
  N89 -->|suite_chronologique| N90
  N90 -->|suite_chronologique| N91
  N91 -->|suite_chronologique| N92
  N92 -->|suite_chronologique| N93
  N93 -->|suite_chronologique| N94
  N94 -->|suite_chronologique| N95
  N95 -->|suite_chronologique| N96
  N96 -->|suite_chronologique| N97
  N97 -->|suite_chronologique| N98
  N98 -->|suite_chronologique| N99
  N99 -->|suite_chronologique| N100
  N100 -->|suite_chronologique| N101
  N101 -->|suite_chronologique| N102
  N102 -->|suite_chronologique| N103
  N103 -->|suite_chronologique| N104
  N104 -->|suite_chronologique| N105
  N105 -->|suite_chronologique| N106
  N106 -->|suite_chronologique| N107
  N107 -->|suite_chronologique| N108
  N108 -->|suite_chronologique| N109
  N109 -->|suite_chronologique| N110
  N110 -->|suite_chronologique| N111
  N111 -->|suite_chronologique| N112
  N112 -->|suite_chronologique| N113
  N113 -->|suite_chronologique| N114
  N114 -->|suite_chronologique| N115
  N115 -->|suite_chronologique| N116
  N116 -->|suite_chronologique| N117
  N117 -->|suite_chronologique| N118
  N118 -->|suite_chronologique| N119
  N119 -->|suite_chronologique| N120
  N120 -->|suite_chronologique| N121
  N121 -->|suite_chronologique| N122
  N122 -->|suite_chronologique| N123
  N123 -->|suite_chronologique| N124
  N124 -->|suite_chronologique| N125
  N125 -->|suite_chronologique| N126
  N126 -->|suite_chronologique| N127
  N127 -->|suite_chronologique| N128
  N128 -->|suite_chronologique| N129
  N129 -->|suite_chronologique| N130
  N130 -->|suite_chronologique| N131
  N131 -->|suite_chronologique| N132
  N132 -->|suite_chronologique| N133
  N133 -->|suite_chronologique| N134
  N134 -->|suite_chronologique| N135
  N135 -->|suite_chronologique| N136
  N136 -->|suite_chronologique| N137
  N137 -->|suite_chronologique| N138
  N138 -->|suite_chronologique| N139
  N139 -->|suite_chronologique| N140
  N140 -->|suite_chronologique| N141
  N5 -->|commit| N142
  N6 -->|commit| N143
  N6 -->|commit| N144
  N6 -->|commit| N145
  N7 -->|commit| N146
  N7 -->|commit| N147
  N7 -->|commit| N148
  N7 -->|commit| N149
  N8 -->|commit| N150
  N8 -->|commit| N151
  N8 -->|commit| N152
  N8 -->|commit| N153
  N9 -->|commit| N154
  N9 -->|commit| N155
  N9 -->|commit| N156
  N9 -->|commit| N157
  N10 -->|commit| N158
  N10 -->|commit| N159
  N10 -->|commit| N160
  N10 -->|commit| N161
  N10 -->|commit| N162
  N11 -->|commit| N163
  N11 -->|commit| N164
  N11 -->|commit| N165
  N11 -->|commit| N166
  N11 -->|commit| N167
  N11 -->|commit| N168
  N11 -->|commit| N169
  N11 -->|commit| N170
  N11 -->|commit| N171
  N14 -->|commit| N172
  N14 -->|commit| N173
  N14 -->|commit| N174
  N14 -->|commit| N175
  N14 -->|commit| N176
  N14 -->|commit| N177
  N14 -->|commit| N178
  N14 -->|commit| N179
  N14 -->|commit| N180
  N14 -->|commit| N181
  N14 -->|commit| N182
  N14 -->|commit| N183
  N14 -->|commit| N184
  N14 -->|commit| N185
  N18 -->|commit| N186
  N18 -->|commit| N187
  N2 -->|continuation| N188
  N188 -->|relire_autorite| N4
  N188 -->|point_reprise_historique| N9
  N188 -->|point_reprise_historique| N10
  N188 -->|point_reprise_historique| N13
  N188 -->|point_reprise_historique| N17
  N188 -->|point_reprise_historique| N18
  N188 -->|dernier_point_reprise_snapshot| N18
  N188 -->|prochaine_action| N189
```

## Sources, points d'entrée et méthodes

125 nœuds · 213 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["SOURCE:docs/governance/agent-historical-continuity-breadcrumbs-20261016.md - docs/governance/agent-historical-continuity-breadcrumbs-20261016.md / PINNED_SOURCE_BLOB"]
  N3["SOURCE:docs/governance/architecture-chronology-issue65-20261009.json - docs/governance/architecture-chronology-issue65-20261009.json / PINNED_SOURCE_BLOB"]
  N4["SOURCE:docs/governance/gwb02-review-coverage-manifest-20261015.json - docs/governance/gwb02-review-coverage-manifest-20261015.json / PINNED_SOURCE_BLOB"]
  N5["SOURCE:docs/governance/gwb03-pr-review-findings-triage-20261015.json - docs/governance/gwb03-pr-review-findings-triage-20261015.json / PINNED_SOURCE_BLOB"]
  N6["SOURCE:docs/governance/gwb04-94-blueprint-source-test-trace-20261015.json - docs/governance/gwb04-94-blueprint-source-test-trace-20261015.json / PINNED_SOURCE_BLOB"]
  N7["SOURCE:docs/governance/program-backlog-convergence.json - docs/governance/program-backlog-convergence.json / PINNED_SOURCE_BLOB"]
  N8["SOURCE:docs/gwc/canonical-memory/current.json - docs/gwc/canonical-memory/current.json / PINNED_SOURCE_BLOB"]
  N9["SOURCE:scripts/documentary-hierarchy.mjs - scripts/documentary-hierarchy.mjs / PINNED_SOURCE_BLOB"]
  N10["SOURCE:src/governance/workEntryTrace.ts - src/governance/workEntryTrace.ts / PINNED_SOURCE_BLOB"]
  N11["SOURCE:src/governance/workEntryContinuityIndex.ts - src/governance/workEntryContinuityIndex.ts / PINNED_SOURCE_BLOB"]
  N12["SOURCE:capsules/grt-repository-creation/src/resume.mjs - capsules/grt-repository-creation/src/resume.mjs / PINNED_SOURCE_BLOB"]
  N13["SOURCE:AGENTS.md - AGENTS.md / PINNED_SOURCE_BLOB"]
  N14["SOURCE:CLAUDE.md - CLAUDE.md / PINNED_SOURCE_BLOB"]
  N15["SOURCE:README.md - README.md / PINNED_SOURCE_BLOB"]
  N16["SOURCE:SUIVI.md - SUIVI.md / PINNED_SOURCE_BLOB"]
  N17["SOURCE:SOURCE_OF_TRUTH.md - SOURCE_OF_TRUTH.md / PINNED_SOURCE_BLOB"]
  N18["SOURCE:NO_REGRESSION_POLICY.md - NO_REGRESSION_POLICY.md / PINNED_SOURCE_BLOB"]
  N19["SOURCE:.mcp/branch-governance.json - .mcp/branch-governance.json / PINNED_SOURCE_BLOB"]
  N20["SOURCE:.mcp/github-first-operational-policy.json - .mcp/github-first-operational-policy.json / PINNED_SOURCE_BLOB"]
  N21["SOURCE:.mcp/function-cartography.json - .mcp/function-cartography.json / PINNED_SOURCE_BLOB"]
  N22["SOURCE:.mcp/identity-policy.json - .mcp/identity-policy.json / PINNED_SOURCE_BLOB"]
  N23["SOURCE:scripts/knowledge-projection.mjs - scripts/knowledge-projection.mjs / PINNED_SOURCE_BLOB"]
  N24["SOURCE:tests/knowledge-projection.test.mjs - tests/knowledge-projection.test.mjs / PINNED_SOURCE_BLOB"]
  N25["SOURCE:.github/workflows/mcp-knowledge-publication.yml - .github/workflows/mcp-knowledge-publication.yml / PINNED_SOURCE_BLOB"]
  N26["SOURCE:.github/workflows/mcp-ci.yml - .github/workflows/mcp-ci.yml / PINNED_SOURCE_BLOB"]
  N27["SOURCE:.github/workflows/mcp-deploy.yml - .github/workflows/mcp-deploy.yml / PINNED_SOURCE_BLOB"]
  N28["SOURCE:docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md - docs/runbooks/GITHUB_FIRST_GOVERNED_RECOVERY.md / PINNED_SOURCE_BLOB"]
  N29["SOURCE:docs/governance/mcp-priority-convergence-map-20261015.json - docs/governance/mcp-priority-convergence-map-20261015.json / PINNED_SOURCE_BLOB"]
  N30["SOURCE:src/liveState/types.ts - src/liveState/types.ts / PINNED_SOURCE_BLOB"]
  N31["SOURCE:src/currentState/service.ts - src/currentState/service.ts / PINNED_SOURCE_BLOB"]
  N32["ENTRY:knowledge/START_HERE.md - knowledge/START_HERE.md / EXPOSURE_REFERENCE"]
  N33["ENTRY:knowledge/CURRENT_STATE.json - knowledge/CURRENT_STATE.json / EXPOSURE_REFERENCE"]
  N34["ENTRY:knowledge/README.md - knowledge/README.md / EXPOSURE_REFERENCE"]
  N35["ENTRY:knowledge/SOURCE_INDEX.json - knowledge/SOURCE_INDEX.json / EXPOSURE_REFERENCE"]
  N36["ENTRY:knowledge/ARCHITECTURE_INDEX.json - knowledge/ARCHITECTURE_INDEX.json / EXPOSURE_REFERENCE"]
  N37["ENTRY:knowledge/CAPABILITY_INDEX.json - knowledge/CAPABILITY_INDEX.json / EXPOSURE_REFERENCE"]
  N38["ENTRY:knowledge/GITHUB_WORK_INDEX.json - knowledge/GITHUB_WORK_INDEX.json / EXPOSURE_REFERENCE"]
  N39["ENTRY:knowledge/HISTORY_INDEX.json - knowledge/HISTORY_INDEX.json / EXPOSURE_REFERENCE"]
  N40["ENTRY:knowledge/CONTINUITY_INDEX.json - knowledge/CONTINUITY_INDEX.json / EXPOSURE_REFERENCE"]
  N41["ENTRY:knowledge/discovery/README.md - knowledge/discovery/README.md / EXPOSURE_REFERENCE"]
  N42["ENTRY:knowledge/discovery/query.mjs - knowledge/discovery/query.mjs / EXPOSURE_REFERENCE"]
  N43["ENTRY:knowledge/discovery/query.test.mjs - knowledge/discovery/query.test.mjs / EXPOSURE_REFERENCE"]
  N44["ENTRY:knowledge/discovery/EXPERIENCE_PATHS.json - knowledge/discovery/EXPERIENCE_PATHS.json / EXPOSURE_REFERENCE"]
  N45["ENTRY:knowledge/discovery/TOOL_SOURCE_LINKS.json - knowledge/discovery/TOOL_SOURCE_LINKS.json / EXPOSURE_REFERENCE"]
  N46["ENTRY:knowledge/discovery/WORK_CONTEXT.json - knowledge/discovery/WORK_CONTEXT.json / EXPOSURE_REFERENCE"]
  N47["ENTRY:knowledge/discovery/GITHUB_CODE_ARCHITECTURE.md - knowledge/discovery/GITHUB_CODE_ARCHITECTURE.md / EXPOSURE_REFERENCE"]
  N48["ENTRY:knowledge/discovery/MCP_SOURCE_TOOLS.md - knowledge/discovery/MCP_SOURCE_TOOLS.md / EXPOSURE_REFERENCE"]
  N49["ENTRY:knowledge/discovery/INTERVENTION_FLOW.md - knowledge/discovery/INTERVENTION_FLOW.md / EXPOSURE_REFERENCE"]
  N50["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP / HISTORICAL_DELIVERY_REPORTED"]
  N51["SOURCE:src/tools/currentState.ts - src/tools/currentState.ts / STATIC_PATH_CANDIDATE"]
  N52["SOURCE:src/currentState/toolCatalog.ts - src/currentState/toolCatalog.ts / STATIC_PATH_CANDIDATE"]
  N53["SOURCE:src/currentState/capabilityDiscovery.ts - src/currentState/capabilityDiscovery.ts / STATIC_PATH_CANDIDATE"]
  N54["SOURCE:tests/capabilityCatalogueTools.test.ts - tests/capabilityCatalogueTools.test.ts / STATIC_PATH_CANDIDATE"]
  N55["SOURCE:tests/capabilityDiscoveryProjection.test.ts - tests/capabilityDiscoveryProjection.test.ts / STATIC_PATH_CANDIDATE"]
  N56["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections / CANDIDATE_NOT_CERTIFIED"]
  N57["SOURCE:src/operationalMemory/taskQueue.ts - src/operationalMemory/taskQueue.ts / STATIC_PATH_CANDIDATE"]
  N58["SOURCE:src/tools/governedTasks.ts - src/tools/governedTasks.ts / STATIC_PATH_CANDIDATE"]
  N59["METHOD:S1-RECOVERY - Récupération et alignement serveur / HISTORICAL_NO_GO_AND_SUPERSESSION"]
  N60["SOURCE:docs/audits/2026-08-05/ALIGNMENT_EXECUTION_STATUS_PRE_RECOVERY.md - docs/audits/2026-08-05/ALIGNMENT_EXECUTION_STATUS_PRE_RECOVERY.md / STATIC_PATH_CANDIDATE"]
  N61["SOURCE:docs/audits/2026-08-05/MCP_PRE29_RECOVERY_AUDIT.md - docs/audits/2026-08-05/MCP_PRE29_RECOVERY_AUDIT.md / STATIC_PATH_CANDIDATE"]
  N62["SOURCE:docs/audits/2026-08-05/MCP_RUNTIME_RECOVERY_ATTESTATION.md - docs/audits/2026-08-05/MCP_RUNTIME_RECOVERY_ATTESTATION.md / STATIC_PATH_CANDIDATE"]
  N63["SOURCE:docs/gwc/canonical-memory/pr95-e-gwc4-intake003-recovery-complete/bundle.json - docs/gwc/canonical-memory/pr95-e-gwc4-intake003-recovery-complete/bundle.json / STATIC_PATH_CANDIDATE"]
  N64["SOURCE:docs/gwc/canonical-memory/pr95-e-gwc4-intake003-recovery-complete/sources/gwc4-intake003-recovery.json - docs/gwc/canonical-memory/pr95-e-gwc4-intake003-recovery-complete/sources/gwc4-intake003-recovery.json / STATIC_PATH_CANDIDATE"]
  N65["SOURCE:tests/externalGovernedRecoveryProfile.test.ts - tests/externalGovernedRecoveryProfile.test.ts / STATIC_PATH_CANDIDATE"]
  N66["SOURCE:tests/externalGovernedRecoverySelection.test.ts - tests/externalGovernedRecoverySelection.test.ts / STATIC_PATH_CANDIDATE"]
  N67["METHOD:PROTECTED-DELIVERY - Intégration et protection de main / HISTORICAL_DELIVERY_REPORTED"]
  N68["METHOD:GITHUB-EXPOSURE - Couverture Git/GitHub et exposition cliente / HISTORICAL_AUDIT_REPORTED"]
  N69["SOURCE:src/governance/toolSurfaceAttestation.ts - src/governance/toolSurfaceAttestation.ts / STATIC_PATH_CANDIDATE"]
  N70["SOURCE:tests/clientToolSurfaceCoverage.test.ts - tests/clientToolSurfaceCoverage.test.ts / STATIC_PATH_CANDIDATE"]
  N71["METHOD:SSH-OIDC - Incident SSH OIDC repository / HISTORICAL_DELIVERY_REPORTED"]
  N72["SOURCE:.github/workflows/repository-ssh-ca-bootstrap.yml - .github/workflows/repository-ssh-ca-bootstrap.yml / STATIC_PATH_CANDIDATE"]
  N73["SOURCE:capsules/grt-repository-creation/src/resume.d.mts - capsules/grt-repository-creation/src/resume.d.mts / STATIC_PATH_CANDIDATE"]
  N74["SOURCE:capsules/grt-repository-creation/test/grt-fixture.json - capsules/grt-repository-creation/test/grt-fixture.json / STATIC_PATH_CANDIDATE"]
  N75["SOURCE:capsules/grt-repository-creation/test/isolation.test.mjs - capsules/grt-repository-creation/test/isolation.test.mjs / STATIC_PATH_CANDIDATE"]
  N76["SOURCE:capsules/grt-repository-creation/test/resume.test.mjs - capsules/grt-repository-creation/test/resume.test.mjs / STATIC_PATH_CANDIDATE"]
  N77["SOURCE:docs/governance/cug-grt-capsule.md - docs/governance/cug-grt-capsule.md / STATIC_PATH_CANDIDATE"]
  N78["SOURCE:docs/governance/pr350-provisioning-grt-s1-checkpoint-20261023.md - docs/governance/pr350-provisioning-grt-s1-checkpoint-20261023.md / STATIC_PATH_CANDIDATE"]
  N79["METHOD:TLS-RECOVERY - Rétablissement TLS et reprise gouvernée / HISTORICAL_DELIVERY_REPORTED"]
  N80["SOURCE:docs/reports/MCP_CODE_INVENTORY_20260708_175029.md - docs/reports/MCP_CODE_INVENTORY_20260708_175029.md / STATIC_PATH_CANDIDATE"]
  N81["SOURCE:scripts/mcp-autonomy-e2e-certification.mjs - scripts/mcp-autonomy-e2e-certification.mjs / STATIC_PATH_CANDIDATE"]
  N82["METHOD:TARGET-BINDING - Sélection de cible et multiprojet / HISTORICAL_DELIVERY_REPORTED"]
  N83["SOURCE:.mcp/server-map.json - .mcp/server-map.json / STATIC_PATH_CANDIDATE"]
  N84["SOURCE:src/operationalMemory/targetScope.ts - src/operationalMemory/targetScope.ts / STATIC_PATH_CANDIDATE"]
  N85["METHOD:AUTOCONTINUE - Continuité sans gates humaines artificielles / HISTORICAL_DELIVERY_REPORTED"]
  N86["SOURCE:tests/programIntakes220to222Convergence.test.ts - tests/programIntakes220to222Convergence.test.ts / STATIC_PATH_CANDIDATE"]
  N87["METHOD:DISPATCH - Distribution autonome et reprise propriétaire / HISTORICAL_DELIVERY_REPORTED"]
  N88["SOURCE:src/governance/nextWorkProjection.ts - src/governance/nextWorkProjection.ts / STATIC_PATH_CANDIDATE"]
  N89["SOURCE:src/governance/programBlueprintMaterialization.ts - src/governance/programBlueprintMaterialization.ts / STATIC_PATH_CANDIDATE"]
  N90["METHOD:COCKPIT - Extension frontend sur l'exposition MCP existante / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N91["SOURCE:src/server.ts - src/server.ts / STATIC_PATH_CANDIDATE"]
  N92["SOURCE:src/governedContext/dashboard.ts - src/governedContext/dashboard.ts / STATIC_PATH_CANDIDATE"]
  N93["SOURCE:src/cug/page.ts - src/cug/page.ts / STATIC_PATH_CANDIDATE"]
  N94["SOURCE:src/cug/journeyGuide.ts - src/cug/journeyGuide.ts / STATIC_PATH_CANDIDATE"]
  N95["SOURCE:tests/governedDashboard.test.ts - tests/governedDashboard.test.ts / STATIC_PATH_CANDIDATE"]
  N96["METHOD:PROVISIONING-AUDIT - Audit de provisionnement et contrats de domaine / HISTORICAL_AUDIT_REPORTED"]
  N97["SOURCE:src/provisioning/routes.ts - src/provisioning/routes.ts / STATIC_PATH_CANDIDATE"]
  N98["METHOD:AGENT-BUS - Coordination inter-agents et partage des surfaces / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N99["SOURCE:.mcp/agents.json - .mcp/agents.json / STATIC_PATH_CANDIDATE"]
  N100["SOURCE:AGENTS_ARCHITECTURE.md - AGENTS_ARCHITECTURE.md / STATIC_PATH_CANDIDATE"]
  N101["SOURCE:MCP_AGENT_ROLES.md - MCP_AGENT_ROLES.md / STATIC_PATH_CANDIDATE"]
  N102["SOURCE:MCP_AGENT_RULES.md - MCP_AGENT_RULES.md / STATIC_PATH_CANDIDATE"]
  N103["SOURCE:docs/AGENTS_ARCHITECTURE.md - docs/AGENTS_ARCHITECTURE.md / STATIC_PATH_CANDIDATE"]
  N104["SOURCE:docs/governance/universal-agent-coordination-plan.md - docs/governance/universal-agent-coordination-plan.md / STATIC_PATH_CANDIDATE"]
  N105["METHOD:OAUTH-CONTINUITY - Évolution OAuth et reprise de branche existante / HISTORICAL_DELIVERY_REPORTED"]
  N106["SOURCE:src/oauth.ts - src/oauth.ts / STATIC_PATH_CANDIDATE"]
  N107["METHOD:E2-RECOVERY - Deux portes d'entrée et reçus de continuité / HISTORICAL_DELIVERY_REPORTED"]
  N108["SOURCE:src/deploy/githubOidc.ts - src/deploy/githubOidc.ts / STATIC_PATH_CANDIDATE"]
  N109["METHOD:GD-U - Évolution du provisionnement universel / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N110["SOURCE:.github/workflows/mcp-auto-intake-discovery.yml - .github/workflows/mcp-auto-intake-discovery.yml / STATIC_PATH_CANDIDATE"]
  N111["SOURCE:.github/workflows/mcp-readonly-evidence.yml - .github/workflows/mcp-readonly-evidence.yml / STATIC_PATH_CANDIDATE"]
  N112["SOURCE:.github/workflows/repository-creation-capsule-ci.yml - .github/workflows/repository-creation-capsule-ci.yml / STATIC_PATH_CANDIDATE"]
  N113["SOURCE:.github/workflows/stablecoin-fast-forward.yml - .github/workflows/stablecoin-fast-forward.yml / STATIC_PATH_CANDIDATE"]
  N114["METHOD:LOOP-MEMORY - Filiation des prescriptions, mémoire et reprise / HISTORICAL_AUDIT_REPORTED"]
  N115["SOURCE:memory/LOOP_ENGINEERING_INSTRUCTIONS_DOCX_EXTRACT_20260702.md - memory/LOOP_ENGINEERING_INSTRUCTIONS_DOCX_EXTRACT_20260702.md / STATIC_PATH_CANDIDATE"]
  N116["METHOD:AILM - Maintenance, sauvegardes et cycle de vie infrastructure / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N117["SOURCE:BACKUP_RESTORE.md - BACKUP_RESTORE.md / STATIC_PATH_CANDIDATE"]
  N118["SOURCE:docs/BACKUP_RESTORE.md - docs/BACKUP_RESTORE.md / STATIC_PATH_CANDIDATE"]
  N119["SOURCE:docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/AILM-492_IMPLEMENTATION_CHECKPOINT.md - docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/AILM-492_IMPLEMENTATION_CHECKPOINT.md / STATIC_PATH_CANDIDATE"]
  N120["SOURCE:docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__AGENTS.md - docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__AGENTS.md / STATIC_PATH_CANDIDATE"]
  N121["SOURCE:docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__CONTINUITY.md - docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__CONTINUITY.md / STATIC_PATH_CANDIDATE"]
  N122["SOURCE:docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__DECISIONS.md - docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__DECISIONS.md / STATIC_PATH_CANDIDATE"]
  N123["SOURCE:docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__DOCUMENT_AUTHORITIES.md - docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__DOCUMENT_AUTHORITIES.md / STATIC_PATH_CANDIDATE"]
  N124["SOURCE:docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__EVIDENCE_INDEX.md - docs/projects/WT-PROJECT-MCP-001/chantiers/PLESK-FREEBOX-BACKUP-20261120-01/PLESK-FREEBOX-BACKUP-20261120-01__EVIDENCE_INDEX.md / STATIC_PATH_CANDIDATE"]
  N125["METHOD:KNOWLEDGE-RECONCILIATION - Réconciliation et connaissance permanente / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N1 -->|methode_capitalisee| N50
  N50 -->|positionnement_candidat| N51
  N50 -->|positionnement_candidat| N52
  N50 -->|positionnement_candidat| N53
  N50 -->|positionnement_candidat| N54
  N50 -->|positionnement_candidat| N55
  N1 -->|methode_capitalisee| N56
  N56 -->|positionnement_candidat| N57
  N56 -->|positionnement_candidat| N58
  N56 -->|positionnement_candidat| N51
  N1 -->|methode_capitalisee| N59
  N59 -->|positionnement_candidat| N60
  N59 -->|positionnement_candidat| N61
  N59 -->|positionnement_candidat| N62
  N59 -->|positionnement_candidat| N63
  N59 -->|positionnement_candidat| N64
  N59 -->|positionnement_candidat| N28
  N59 -->|positionnement_candidat| N65
  N59 -->|positionnement_candidat| N66
  N1 -->|methode_capitalisee| N67
  N67 -->|positionnement_candidat| N19
  N67 -->|positionnement_candidat| N26
  N67 -->|positionnement_candidat| N27
  N1 -->|methode_capitalisee| N68
  N68 -->|positionnement_candidat| N69
  N68 -->|positionnement_candidat| N21
  N68 -->|positionnement_candidat| N70
  N1 -->|methode_capitalisee| N71
  N71 -->|positionnement_candidat| N72
  N71 -->|positionnement_candidat| N73
  N71 -->|positionnement_candidat| N12
  N71 -->|positionnement_candidat| N74
  N71 -->|positionnement_candidat| N75
  N71 -->|positionnement_candidat| N76
  N71 -->|positionnement_candidat| N77
  N71 -->|positionnement_candidat| N78
  N1 -->|methode_capitalisee| N79
  N79 -->|positionnement_candidat| N60
  N79 -->|positionnement_candidat| N61
  N79 -->|positionnement_candidat| N62
  N79 -->|positionnement_candidat| N63
  N79 -->|positionnement_candidat| N64
  N79 -->|positionnement_candidat| N80
  N79 -->|positionnement_candidat| N28
  N79 -->|positionnement_candidat| N81
  N1 -->|methode_capitalisee| N82
  N82 -->|positionnement_candidat| N83
  N82 -->|positionnement_candidat| N84
  N82 -->|positionnement_candidat| N30
  N1 -->|methode_capitalisee| N85
  N85 -->|positionnement_candidat| N14
  N85 -->|positionnement_candidat| N7
  N85 -->|positionnement_candidat| N86
  N1 -->|methode_capitalisee| N87
  N87 -->|positionnement_candidat| N88
  N87 -->|positionnement_candidat| N89
  N87 -->|positionnement_candidat| N57
  N87 -->|positionnement_candidat| N58
  N1 -->|methode_capitalisee| N90
  N90 -->|positionnement_candidat| N91
  N90 -->|positionnement_candidat| N92
  N90 -->|positionnement_candidat| N93
  N90 -->|positionnement_candidat| N94
  N90 -->|positionnement_candidat| N95
  N1 -->|methode_capitalisee| N96
  N96 -->|positionnement_candidat| N97
  N96 -->|positionnement_candidat| N30
  N1 -->|methode_capitalisee| N98
  N98 -->|positionnement_candidat| N99
  N98 -->|positionnement_candidat| N13
  N98 -->|positionnement_candidat| N100
  N98 -->|positionnement_candidat| N101
  N98 -->|positionnement_candidat| N102
  N98 -->|positionnement_candidat| N103
  N98 -->|positionnement_candidat| N2
  N98 -->|positionnement_candidat| N104
  N1 -->|methode_capitalisee| N105
  N105 -->|positionnement_candidat| N106
  N1 -->|methode_capitalisee| N107
  N107 -->|positionnement_candidat| N20
  N107 -->|positionnement_candidat| N28
  N107 -->|positionnement_candidat| N108
  N107 -->|positionnement_candidat| N27
  N1 -->|methode_capitalisee| N109
  N109 -->|positionnement_candidat| N110
  N109 -->|positionnement_candidat| N26
  N109 -->|positionnement_candidat| N27
  N109 -->|positionnement_candidat| N25
  N109 -->|positionnement_candidat| N111
  N109 -->|positionnement_candidat| N112
  N109 -->|positionnement_candidat| N72
  N109 -->|positionnement_candidat| N113
  N1 -->|methode_capitalisee| N114
  N114 -->|positionnement_candidat| N13
  N114 -->|positionnement_candidat| N115
  N1 -->|methode_capitalisee| N116
  N116 -->|positionnement_candidat| N117
  N116 -->|positionnement_candidat| N118
  N116 -->|positionnement_candidat| N119
  N116 -->|positionnement_candidat| N120
  N116 -->|positionnement_candidat| N121
  N116 -->|positionnement_candidat| N122
  N116 -->|positionnement_candidat| N123
  N116 -->|positionnement_candidat| N124
  N1 -->|methode_capitalisee| N125
  N125 -->|positionnement_candidat| N23
  N125 -->|positionnement_candidat| N24
  N125 -->|positionnement_candidat| N25
  N1 -->|source_referencee| N2
  N1 -->|source_referencee| N3
  N1 -->|source_referencee| N4
  N1 -->|source_referencee| N5
  N1 -->|source_referencee| N6
  N1 -->|source_referencee| N7
  N1 -->|source_referencee| N8
  N1 -->|source_referencee| N9
  N1 -->|source_referencee| N10
  N1 -->|source_referencee| N11
  N1 -->|source_referencee| N12
  N1 -->|source_referencee| N13
  N1 -->|source_referencee| N14
  N1 -->|source_referencee| N15
  N1 -->|source_referencee| N16
  N1 -->|source_referencee| N17
  N1 -->|source_referencee| N18
  N1 -->|source_referencee| N19
  N1 -->|source_referencee| N20
  N1 -->|source_referencee| N21
  N1 -->|source_referencee| N22
  N1 -->|source_referencee| N23
  N1 -->|source_referencee| N24
  N1 -->|source_referencee| N25
  N1 -->|source_referencee| N26
  N1 -->|source_referencee| N27
  N1 -->|source_referencee| N28
  N1 -->|source_referencee| N29
  N1 -->|source_referencee| N30
  N1 -->|source_referencee| N31
  N1 -->|point_entree| N32
  N1 -->|point_entree| N33
  N1 -->|point_entree| N34
  N1 -->|point_entree| N35
  N1 -->|point_entree| N36
  N1 -->|point_entree| N37
  N1 -->|point_entree| N38
  N1 -->|point_entree| N39
  N1 -->|point_entree| N40
  N1 -->|point_entree| N41
  N1 -->|point_entree| N42
  N1 -->|point_entree| N43
  N1 -->|point_entree| N44
  N1 -->|point_entree| N45
  N1 -->|point_entree| N46
  N1 -->|point_entree| N47
  N1 -->|point_entree| N48
  N1 -->|point_entree| N49
  N1 -->|source_referencee| N51
  N1 -->|source_referencee| N52
  N1 -->|source_referencee| N53
  N1 -->|source_referencee| N54
  N1 -->|source_referencee| N55
  N1 -->|source_referencee| N57
  N1 -->|source_referencee| N58
  N1 -->|source_referencee| N60
  N1 -->|source_referencee| N61
  N1 -->|source_referencee| N62
  N1 -->|source_referencee| N63
  N1 -->|source_referencee| N64
  N1 -->|source_referencee| N65
  N1 -->|source_referencee| N66
  N1 -->|source_referencee| N69
  N1 -->|source_referencee| N70
  N1 -->|source_referencee| N72
  N1 -->|source_referencee| N73
  N1 -->|source_referencee| N74
  N1 -->|source_referencee| N75
  N1 -->|source_referencee| N76
  N1 -->|source_referencee| N77
  N1 -->|source_referencee| N78
  N1 -->|source_referencee| N80
  N1 -->|source_referencee| N81
  N1 -->|source_referencee| N83
  N1 -->|source_referencee| N84
  N1 -->|source_referencee| N86
  N1 -->|source_referencee| N88
  N1 -->|source_referencee| N89
  N1 -->|source_referencee| N91
  N1 -->|source_referencee| N92
  N1 -->|source_referencee| N93
  N1 -->|source_referencee| N94
  N1 -->|source_referencee| N95
  N1 -->|source_referencee| N97
  N1 -->|source_referencee| N99
  N1 -->|source_referencee| N100
  N1 -->|source_referencee| N101
  N1 -->|source_referencee| N102
  N1 -->|source_referencee| N103
  N1 -->|source_referencee| N104
  N1 -->|source_referencee| N106
  N1 -->|source_referencee| N108
  N1 -->|source_referencee| N110
  N1 -->|source_referencee| N111
  N1 -->|source_referencee| N112
  N1 -->|source_referencee| N113
  N1 -->|source_referencee| N115
  N1 -->|source_referencee| N117
  N1 -->|source_referencee| N118
  N1 -->|source_referencee| N119
  N1 -->|source_referencee| N120
  N1 -->|source_referencee| N121
  N1 -->|source_referencee| N122
  N1 -->|source_referencee| N123
  N1 -->|source_referencee| N124
```

## Issues historiques — tranche 1

60 nœuds · 64 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["ISSUE-2 - #2 MCP blocker Authorize GitHub/Codex/MCP connector on chainsolutions-wealthtech / open"]
  N3["ISSUE-3 - #3 MCP blocker Collect private server inventory and operator approval evidence / open"]
  N4["ISSUE-17 - #17 P0 — Restore S1 to clean baseline 097dac9 with snapshot and rollback / closed"]
  N5["ISSUE-24 - #24 Protect main with mandatory MCP CI and pull requests / closed"]
  N6["ISSUE-29 - #29 Attestation read-only S1 — terminée, verdict NO-GO pour alignement direct / closed"]
  N7["ISSUE-32 - #32 P0 — Prepare isolated S1 recovery candidate from protected main / open"]
  N8["ISSUE-101 - #101 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N9["ISSUE-103 - #103 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N10["ISSUE-105 - #105 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N11["ISSUE-106 - #106 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N12["ISSUE-107 - #107 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N13["ISSUE-109 - #109 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N14["ISSUE-110 - #110 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N15["ISSUE-112 - #112 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N16["ISSUE-113 - #113 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N17["ISSUE-114 - #114 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N18["ISSUE-115 - #115 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N19["ISSUE-116 - #116 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N20["ISSUE-118 - #118 MCP_STABLECOIN_FAST_FORWARD_REQUEST / closed"]
  N21["ISSUE-119 - #119 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N22["ISSUE-120 - #120 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N23["ISSUE-121 - #121 MCP_STABLECOIN_FAST_FORWARD_REQUEST / closed"]
  N24["ISSUE-122 - #122 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N25["ISSUE-123 - #123 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N26["ISSUE-125 - #125 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N27["ISSUE-128 - #128 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N28["ISSUE-129 - #129 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N29["ISSUE-131 - #131 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N30["ISSUE-132 - #132 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N31["ISSUE-134 - #134 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N32["ISSUE-135 - #135 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N33["ISSUE-137 - #137 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N34["ISSUE-138 - #138 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N35["ISSUE-140 - #140 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N36["ISSUE-141 - #141 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N37["ISSUE-143 - #143 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N38["ISSUE-144 - #144 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N39["ISSUE-147 - #147 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N40["ISSUE-148 - #148 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N41["ISSUE-150 - #150 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N42["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP / HISTORICAL_DELIVERY_REPORTED"]
  N43["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections / CANDIDATE_NOT_CERTIFIED"]
  N44["METHOD:S1-RECOVERY - Récupération et alignement serveur / HISTORICAL_NO_GO_AND_SUPERSESSION"]
  N45["METHOD:PROTECTED-DELIVERY - Intégration et protection de main / HISTORICAL_DELIVERY_REPORTED"]
  N46["METHOD:GITHUB-EXPOSURE - Couverture Git/GitHub et exposition cliente / HISTORICAL_AUDIT_REPORTED"]
  N47["METHOD:SSH-OIDC - Incident SSH OIDC repository / HISTORICAL_DELIVERY_REPORTED"]
  N48["METHOD:TLS-RECOVERY - Rétablissement TLS et reprise gouvernée / HISTORICAL_DELIVERY_REPORTED"]
  N49["METHOD:TARGET-BINDING - Sélection de cible et multiprojet / HISTORICAL_DELIVERY_REPORTED"]
  N50["METHOD:AUTOCONTINUE - Continuité sans gates humaines artificielles / HISTORICAL_DELIVERY_REPORTED"]
  N51["METHOD:DISPATCH - Distribution autonome et reprise propriétaire / HISTORICAL_DELIVERY_REPORTED"]
  N52["METHOD:COCKPIT - Extension frontend sur l'exposition MCP existante / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N53["METHOD:PROVISIONING-AUDIT - Audit de provisionnement et contrats de domaine / HISTORICAL_AUDIT_REPORTED"]
  N54["METHOD:AGENT-BUS - Coordination inter-agents et partage des surfaces / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N55["METHOD:OAUTH-CONTINUITY - Évolution OAuth et reprise de branche existante / HISTORICAL_DELIVERY_REPORTED"]
  N56["METHOD:E2-RECOVERY - Deux portes d'entrée et reçus de continuité / HISTORICAL_DELIVERY_REPORTED"]
  N57["METHOD:GD-U - Évolution du provisionnement universel / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N58["METHOD:LOOP-MEMORY - Filiation des prescriptions, mémoire et reprise / HISTORICAL_AUDIT_REPORTED"]
  N59["METHOD:AILM - Maintenance, sauvegardes et cycle de vie infrastructure / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N60["METHOD:KNOWLEDGE-RECONCILIATION - Réconciliation et connaissance permanente / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N7 -->|reference_explicite_non_semantique| N6
  N1 -->|methode_capitalisee| N42
  N1 -->|methode_capitalisee| N43
  N1 -->|methode_capitalisee| N44
  N44 -->|source_issue| N4
  N44 -->|source_issue| N6
  N44 -->|source_issue| N7
  N1 -->|methode_capitalisee| N45
  N45 -->|source_issue| N5
  N1 -->|methode_capitalisee| N46
  N1 -->|methode_capitalisee| N47
  N1 -->|methode_capitalisee| N48
  N1 -->|methode_capitalisee| N49
  N1 -->|methode_capitalisee| N50
  N1 -->|methode_capitalisee| N51
  N1 -->|methode_capitalisee| N52
  N1 -->|methode_capitalisee| N53
  N1 -->|methode_capitalisee| N54
  N1 -->|methode_capitalisee| N55
  N1 -->|methode_capitalisee| N56
  N1 -->|methode_capitalisee| N57
  N1 -->|methode_capitalisee| N58
  N1 -->|methode_capitalisee| N59
  N1 -->|methode_capitalisee| N60
  N1 -->|issue_observee_ou_reference| N2
  N1 -->|issue_observee_ou_reference| N3
  N1 -->|issue_observee_ou_reference| N4
  N1 -->|issue_observee_ou_reference| N5
  N1 -->|issue_observee_ou_reference| N6
  N1 -->|issue_observee_ou_reference| N7
  N1 -->|issue_observee_ou_reference| N8
  N1 -->|issue_observee_ou_reference| N9
  N1 -->|issue_observee_ou_reference| N10
  N1 -->|issue_observee_ou_reference| N11
  N1 -->|issue_observee_ou_reference| N12
  N1 -->|issue_observee_ou_reference| N13
  N1 -->|issue_observee_ou_reference| N14
  N1 -->|issue_observee_ou_reference| N15
  N1 -->|issue_observee_ou_reference| N16
  N1 -->|issue_observee_ou_reference| N17
  N1 -->|issue_observee_ou_reference| N18
  N1 -->|issue_observee_ou_reference| N19
  N1 -->|issue_observee_ou_reference| N20
  N1 -->|issue_observee_ou_reference| N21
  N1 -->|issue_observee_ou_reference| N22
  N1 -->|issue_observee_ou_reference| N23
  N1 -->|issue_observee_ou_reference| N24
  N1 -->|issue_observee_ou_reference| N25
  N1 -->|issue_observee_ou_reference| N26
  N1 -->|issue_observee_ou_reference| N27
  N1 -->|issue_observee_ou_reference| N28
  N1 -->|issue_observee_ou_reference| N29
  N1 -->|issue_observee_ou_reference| N30
  N1 -->|issue_observee_ou_reference| N31
  N1 -->|issue_observee_ou_reference| N32
  N1 -->|issue_observee_ou_reference| N33
  N1 -->|issue_observee_ou_reference| N34
  N1 -->|issue_observee_ou_reference| N35
  N1 -->|issue_observee_ou_reference| N36
  N1 -->|issue_observee_ou_reference| N37
  N1 -->|issue_observee_ou_reference| N38
  N1 -->|issue_observee_ou_reference| N39
  N1 -->|issue_observee_ou_reference| N40
  N1 -->|issue_observee_ou_reference| N41
```

## Issues historiques — tranche 2

60 nœuds · 74 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["ISSUE-151 - #151 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N3["ISSUE-152 - #152 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N4["ISSUE-153 - #153 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N5["ISSUE-155 - #155 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N6["ISSUE-156 - #156 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N7["ISSUE-157 - #157 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N8["ISSUE-158 - #158 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N9["ISSUE-160 - #160 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N10["ISSUE-161 - #161 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N11["ISSUE-162 - #162 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N12["ISSUE-163 - #163 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N13["ISSUE-165 - #165 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N14["ISSUE-166 - #166 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N15["ISSUE-167 - #167 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N16["ISSUE-169 - #169 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N17["ISSUE-170 - #170 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N18["ISSUE-172 - #172 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N19["ISSUE-173 - #173 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N20["ISSUE-175 - #175 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N21["ISSUE-177 - #177 PROGRAM INTAKE GIT/GITHUB CAPABILITY COMPLETION — governed full control plane / open"]
  N22["ISSUE-179 - #179 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N23["ISSUE-180 - #180 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N24["ISSUE-182 - #182 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N25["ISSUE-183 - #183 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N26["ISSUE-185 - #185 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N27["ISSUE-186 - #186 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N28["ISSUE-190 - #190 Governed SSH CA Bootstrap / open"]
  N29["ISSUE-192 - #192 PROGRAM INTAKE Governed Repository Template — repository-ssh OIDC certificate broker returns 403 / closed"]
  N30["ISSUE-197 - #197 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N31["ISSUE-198 - #198 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N32["ISSUE-201 - #201 PROGRAM INTAKE Governed Repository Template — expired public MCP TLS certificate blocks BOTH discovery / closed"]
  N33["ISSUE-204 - #204 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N34["ISSUE-205 - #205 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N35["ISSUE-206 - #206 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N36["ISSUE-220 - #220 PROGRAM INTAKE B3.2 — owner decision: operator-configured server target, extensible multi-project / closed"]
  N37["ISSUE-221 - #221 PROGRAM INTAKE PROGRAM_AUTO_CONTINUE — forbid self-created human gates for deducible technical decisions / closed"]
  N38["ISSUE-222 - #222 PROGRAM INTAKE Autonomous task dispatch loop — converge to canonical target architecture / closed"]
  N39["ISSUE-235 - #235 PROGRAM INTAKE MCP COMPLETE-TO-TERMINAL — continuous governed completion / open"]
  N40["ISSUE-236 - #236 PROGRAM INTAKE MCP SUPER ADMIN COCKPIT — total governed control-plane frontend / open"]
  N41["ISSUE-262 - #262 F-03 provisioning: S1-dependent known limits before the first target / open"]
  N42["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP / HISTORICAL_DELIVERY_REPORTED"]
  N43["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections / CANDIDATE_NOT_CERTIFIED"]
  N44["METHOD:S1-RECOVERY - Récupération et alignement serveur / HISTORICAL_NO_GO_AND_SUPERSESSION"]
  N45["METHOD:PROTECTED-DELIVERY - Intégration et protection de main / HISTORICAL_DELIVERY_REPORTED"]
  N46["METHOD:GITHUB-EXPOSURE - Couverture Git/GitHub et exposition cliente / HISTORICAL_AUDIT_REPORTED"]
  N47["METHOD:SSH-OIDC - Incident SSH OIDC repository / HISTORICAL_DELIVERY_REPORTED"]
  N48["METHOD:TLS-RECOVERY - Rétablissement TLS et reprise gouvernée / HISTORICAL_DELIVERY_REPORTED"]
  N49["METHOD:TARGET-BINDING - Sélection de cible et multiprojet / HISTORICAL_DELIVERY_REPORTED"]
  N50["METHOD:AUTOCONTINUE - Continuité sans gates humaines artificielles / HISTORICAL_DELIVERY_REPORTED"]
  N51["METHOD:DISPATCH - Distribution autonome et reprise propriétaire / HISTORICAL_DELIVERY_REPORTED"]
  N52["METHOD:COCKPIT - Extension frontend sur l'exposition MCP existante / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N53["METHOD:PROVISIONING-AUDIT - Audit de provisionnement et contrats de domaine / HISTORICAL_AUDIT_REPORTED"]
  N54["METHOD:AGENT-BUS - Coordination inter-agents et partage des surfaces / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N55["METHOD:OAUTH-CONTINUITY - Évolution OAuth et reprise de branche existante / HISTORICAL_DELIVERY_REPORTED"]
  N56["METHOD:E2-RECOVERY - Deux portes d'entrée et reçus de continuité / HISTORICAL_DELIVERY_REPORTED"]
  N57["METHOD:GD-U - Évolution du provisionnement universel / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N58["METHOD:LOOP-MEMORY - Filiation des prescriptions, mémoire et reprise / HISTORICAL_AUDIT_REPORTED"]
  N59["METHOD:AILM - Maintenance, sauvegardes et cycle de vie infrastructure / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N60["METHOD:KNOWLEDGE-RECONCILIATION - Réconciliation et connaissance permanente / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N1 -->|method_source_not_universal_parent| N39
  N1 -->|knowledge_source| N39
  N1 -->|knowledge_source| N21
  N1 -->|knowledge_source| N40
  N1 -->|methode_capitalisee| N42
  N42 -->|source_issue| N39
  N1 -->|methode_capitalisee| N43
  N43 -->|source_issue| N39
  N1 -->|methode_capitalisee| N44
  N1 -->|methode_capitalisee| N45
  N1 -->|methode_capitalisee| N46
  N46 -->|source_issue| N21
  N46 -->|source_issue| N39
  N1 -->|methode_capitalisee| N47
  N47 -->|source_issue| N29
  N1 -->|methode_capitalisee| N48
  N48 -->|source_issue| N32
  N1 -->|methode_capitalisee| N49
  N49 -->|source_issue| N36
  N1 -->|methode_capitalisee| N50
  N50 -->|source_issue| N37
  N1 -->|methode_capitalisee| N51
  N51 -->|source_issue| N38
  N1 -->|methode_capitalisee| N52
  N52 -->|source_issue| N40
  N1 -->|methode_capitalisee| N53
  N53 -->|source_issue| N41
  N1 -->|methode_capitalisee| N54
  N1 -->|methode_capitalisee| N55
  N1 -->|methode_capitalisee| N56
  N1 -->|methode_capitalisee| N57
  N1 -->|methode_capitalisee| N58
  N1 -->|methode_capitalisee| N59
  N1 -->|methode_capitalisee| N60
  N1 -->|issue_observee_ou_reference| N2
  N1 -->|issue_observee_ou_reference| N3
  N1 -->|issue_observee_ou_reference| N4
  N1 -->|issue_observee_ou_reference| N5
  N1 -->|issue_observee_ou_reference| N6
  N1 -->|issue_observee_ou_reference| N7
  N1 -->|issue_observee_ou_reference| N8
  N1 -->|issue_observee_ou_reference| N9
  N1 -->|issue_observee_ou_reference| N10
  N1 -->|issue_observee_ou_reference| N11
  N1 -->|issue_observee_ou_reference| N12
  N1 -->|issue_observee_ou_reference| N13
  N1 -->|issue_observee_ou_reference| N14
  N1 -->|issue_observee_ou_reference| N15
  N1 -->|issue_observee_ou_reference| N16
  N1 -->|issue_observee_ou_reference| N17
  N1 -->|issue_observee_ou_reference| N18
  N1 -->|issue_observee_ou_reference| N19
  N1 -->|issue_observee_ou_reference| N20
  N1 -->|issue_observee_ou_reference| N21
  N1 -->|issue_observee_ou_reference| N22
  N1 -->|issue_observee_ou_reference| N23
  N1 -->|issue_observee_ou_reference| N24
  N1 -->|issue_observee_ou_reference| N25
  N1 -->|issue_observee_ou_reference| N26
  N1 -->|issue_observee_ou_reference| N27
  N1 -->|issue_observee_ou_reference| N28
  N1 -->|issue_observee_ou_reference| N29
  N1 -->|issue_observee_ou_reference| N30
  N1 -->|issue_observee_ou_reference| N31
  N1 -->|issue_observee_ou_reference| N32
  N1 -->|issue_observee_ou_reference| N33
  N1 -->|issue_observee_ou_reference| N34
  N1 -->|issue_observee_ou_reference| N35
  N1 -->|issue_observee_ou_reference| N36
  N1 -->|issue_observee_ou_reference| N37
  N1 -->|issue_observee_ou_reference| N38
  N1 -->|issue_observee_ou_reference| N39
  N1 -->|issue_observee_ou_reference| N40
  N1 -->|issue_observee_ou_reference| N41
```

## Issues historiques — tranche 3

60 nœuds · 62 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["ISSUE-264 - #264 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N3["ISSUE-265 - #265 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N4["ISSUE-266 - #266 MCP_READONLY_EVIDENCE_REQUEST / closed"]
  N5["ISSUE-268 - #268 F-04 observe-binding: known limits after PR #267 / open"]
  N6["ISSUE-276 - #276 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N7["ISSUE-277 - #277 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N8["ISSUE-278 - #278 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N9["ISSUE-279 - #279 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N10["ISSUE-280 - #280 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N11["ISSUE-281 - #281 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N12["ISSUE-282 - #282 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N13["ISSUE-283 - #283 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N14["ISSUE-284 - #284 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N15["ISSUE-285 - #285 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N16["ISSUE-286 - #286 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N17["ISSUE-287 - #287 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N18["ISSUE-288 - #288 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N19["ISSUE-297 - #297 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N20["ISSUE-298 - #298 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N21["ISSUE-299 - #299 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N22["ISSUE-301 - #301 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N23["ISSUE-302 - #302 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N24["ISSUE-303 - #303 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N25["ISSUE-306 - #306 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N26["ISSUE-307 - #307 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N27["ISSUE-308 - #308 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N28["ISSUE-309 - #309 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N29["ISSUE-310 - #310 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N30["ISSUE-313 - #313 PROGRAM INTAKE MCP AGENT BUS LIVE — communication gouvernée inter-agents / open"]
  N31["ISSUE-314 - #314 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N32["ISSUE-315 - #315 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N33["ISSUE-316 - #316 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N34["ISSUE-322 - #322 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N35["ISSUE-323 - #323 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N36["ISSUE-324 - #324 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N37["ISSUE-325 - #325 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N38["ISSUE-326 - #326 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N39["ISSUE-327 - #327 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N40["ISSUE-328 - #328 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N41["ISSUE-331 - #331 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N42["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP / HISTORICAL_DELIVERY_REPORTED"]
  N43["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections / CANDIDATE_NOT_CERTIFIED"]
  N44["METHOD:S1-RECOVERY - Récupération et alignement serveur / HISTORICAL_NO_GO_AND_SUPERSESSION"]
  N45["METHOD:PROTECTED-DELIVERY - Intégration et protection de main / HISTORICAL_DELIVERY_REPORTED"]
  N46["METHOD:GITHUB-EXPOSURE - Couverture Git/GitHub et exposition cliente / HISTORICAL_AUDIT_REPORTED"]
  N47["METHOD:SSH-OIDC - Incident SSH OIDC repository / HISTORICAL_DELIVERY_REPORTED"]
  N48["METHOD:TLS-RECOVERY - Rétablissement TLS et reprise gouvernée / HISTORICAL_DELIVERY_REPORTED"]
  N49["METHOD:TARGET-BINDING - Sélection de cible et multiprojet / HISTORICAL_DELIVERY_REPORTED"]
  N50["METHOD:AUTOCONTINUE - Continuité sans gates humaines artificielles / HISTORICAL_DELIVERY_REPORTED"]
  N51["METHOD:DISPATCH - Distribution autonome et reprise propriétaire / HISTORICAL_DELIVERY_REPORTED"]
  N52["METHOD:COCKPIT - Extension frontend sur l'exposition MCP existante / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N53["METHOD:PROVISIONING-AUDIT - Audit de provisionnement et contrats de domaine / HISTORICAL_AUDIT_REPORTED"]
  N54["METHOD:AGENT-BUS - Coordination inter-agents et partage des surfaces / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N55["METHOD:OAUTH-CONTINUITY - Évolution OAuth et reprise de branche existante / HISTORICAL_DELIVERY_REPORTED"]
  N56["METHOD:E2-RECOVERY - Deux portes d'entrée et reçus de continuité / HISTORICAL_DELIVERY_REPORTED"]
  N57["METHOD:GD-U - Évolution du provisionnement universel / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N58["METHOD:LOOP-MEMORY - Filiation des prescriptions, mémoire et reprise / HISTORICAL_AUDIT_REPORTED"]
  N59["METHOD:AILM - Maintenance, sauvegardes et cycle de vie infrastructure / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N60["METHOD:KNOWLEDGE-RECONCILIATION - Réconciliation et connaissance permanente / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N1 -->|knowledge_source| N30
  N1 -->|methode_capitalisee| N42
  N1 -->|methode_capitalisee| N43
  N1 -->|methode_capitalisee| N44
  N1 -->|methode_capitalisee| N45
  N1 -->|methode_capitalisee| N46
  N1 -->|methode_capitalisee| N47
  N1 -->|methode_capitalisee| N48
  N1 -->|methode_capitalisee| N49
  N1 -->|methode_capitalisee| N50
  N1 -->|methode_capitalisee| N51
  N1 -->|methode_capitalisee| N52
  N1 -->|methode_capitalisee| N53
  N53 -->|source_issue| N5
  N1 -->|methode_capitalisee| N54
  N54 -->|source_issue| N30
  N1 -->|methode_capitalisee| N55
  N1 -->|methode_capitalisee| N56
  N1 -->|methode_capitalisee| N57
  N1 -->|methode_capitalisee| N58
  N1 -->|methode_capitalisee| N59
  N1 -->|methode_capitalisee| N60
  N1 -->|issue_observee_ou_reference| N2
  N1 -->|issue_observee_ou_reference| N3
  N1 -->|issue_observee_ou_reference| N4
  N1 -->|issue_observee_ou_reference| N5
  N1 -->|issue_observee_ou_reference| N6
  N1 -->|issue_observee_ou_reference| N7
  N1 -->|issue_observee_ou_reference| N8
  N1 -->|issue_observee_ou_reference| N9
  N1 -->|issue_observee_ou_reference| N10
  N1 -->|issue_observee_ou_reference| N11
  N1 -->|issue_observee_ou_reference| N12
  N1 -->|issue_observee_ou_reference| N13
  N1 -->|issue_observee_ou_reference| N14
  N1 -->|issue_observee_ou_reference| N15
  N1 -->|issue_observee_ou_reference| N16
  N1 -->|issue_observee_ou_reference| N17
  N1 -->|issue_observee_ou_reference| N18
  N1 -->|issue_observee_ou_reference| N19
  N1 -->|issue_observee_ou_reference| N20
  N1 -->|issue_observee_ou_reference| N21
  N1 -->|issue_observee_ou_reference| N22
  N1 -->|issue_observee_ou_reference| N23
  N1 -->|issue_observee_ou_reference| N24
  N1 -->|issue_observee_ou_reference| N25
  N1 -->|issue_observee_ou_reference| N26
  N1 -->|issue_observee_ou_reference| N27
  N1 -->|issue_observee_ou_reference| N28
  N1 -->|issue_observee_ou_reference| N29
  N1 -->|issue_observee_ou_reference| N30
  N1 -->|issue_observee_ou_reference| N31
  N1 -->|issue_observee_ou_reference| N32
  N1 -->|issue_observee_ou_reference| N33
  N1 -->|issue_observee_ou_reference| N34
  N1 -->|issue_observee_ou_reference| N35
  N1 -->|issue_observee_ou_reference| N36
  N1 -->|issue_observee_ou_reference| N37
  N1 -->|issue_observee_ou_reference| N38
  N1 -->|issue_observee_ou_reference| N39
  N1 -->|issue_observee_ou_reference| N40
  N1 -->|issue_observee_ou_reference| N41
```

## Issues historiques — tranche 4

42 nœuds · 62 relations

```mermaid
flowchart TD
  N1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / AUTONOMOUS_TRANSVERSAL_TECHNICAL_ENGINEERING_WORKSTREAM"]
  N2["ISSUE-332 - #332 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N3["ISSUE-333 - #333 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N4["ISSUE-335 - #335 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N5["ISSUE-336 - #336 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N6["ISSUE-338 - #338 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N7["ISSUE-339 - #339 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N8["ISSUE-340 - #340 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N9["ISSUE-341 - #341 P0 — Second canal OIDC de diagnostic HTTP OAuth sur S1 (lecture seule, gouverné) / open"]
  N10["ISSUE-343 - #343 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N11["ISSUE-344 - #344 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N12["ISSUE-346 - #346 P1 — Persistance OAuth gouvernée : codes atomiques, sessions et renouvellement / open"]
  N13["ISSUE-347 - #347 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N14["ISSUE-349 - #349 Évolution additive — provisionnement S1/S2 : domaines, répertoires, GitHub et archivage / open"]
  N15["ISSUE-359 - #359 PILOT-E2-01 — traçabilité vérifiable des deux entrées de nouveaux chantiers MCP / closed"]
  N16["ISSUE-397 - #397 DESIGN WT-LE-WORK-20261111-001 Travail récursif ID + mémoire — registre et parcours fondateurs Loop Engineering / open"]
  N17["ISSUE-425 - #425 CUG/GRT/GRGS — raccorder les parcours d'admission réels au frontend sans régression / open"]
  N18["ISSUE-441 - #441 CHANTIER WT-MCP-GLOBAL-RECONCILIATION-20261121-01 Réconciliation globale continue — GitHub, runtime, documentation, registres et E2 / open"]
  N19["ISSUE-492 - #492 PROGRAM INTAKE MCP AILM — gestion autonome des capacités, sauvegardes, maintenance et rétention / open"]
  N20["ISSUE-522 - #522 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N21["ISSUE-523 - #523 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N22["ISSUE-528 - #528 MCP_READONLY_EVIDENCE_REQUEST / open"]
  N23["ISSUE-529 - #529 CHANTIER TECHNIQUE AUTONOME WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK / open"]
  N24["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP / HISTORICAL_DELIVERY_REPORTED"]
  N25["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections / CANDIDATE_NOT_CERTIFIED"]
  N26["METHOD:S1-RECOVERY - Récupération et alignement serveur / HISTORICAL_NO_GO_AND_SUPERSESSION"]
  N27["METHOD:PROTECTED-DELIVERY - Intégration et protection de main / HISTORICAL_DELIVERY_REPORTED"]
  N28["METHOD:GITHUB-EXPOSURE - Couverture Git/GitHub et exposition cliente / HISTORICAL_AUDIT_REPORTED"]
  N29["METHOD:SSH-OIDC - Incident SSH OIDC repository / HISTORICAL_DELIVERY_REPORTED"]
  N30["METHOD:TLS-RECOVERY - Rétablissement TLS et reprise gouvernée / HISTORICAL_DELIVERY_REPORTED"]
  N31["METHOD:TARGET-BINDING - Sélection de cible et multiprojet / HISTORICAL_DELIVERY_REPORTED"]
  N32["METHOD:AUTOCONTINUE - Continuité sans gates humaines artificielles / HISTORICAL_DELIVERY_REPORTED"]
  N33["METHOD:DISPATCH - Distribution autonome et reprise propriétaire / HISTORICAL_DELIVERY_REPORTED"]
  N34["METHOD:COCKPIT - Extension frontend sur l'exposition MCP existante / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N35["METHOD:PROVISIONING-AUDIT - Audit de provisionnement et contrats de domaine / HISTORICAL_AUDIT_REPORTED"]
  N36["METHOD:AGENT-BUS - Coordination inter-agents et partage des surfaces / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N37["METHOD:OAUTH-CONTINUITY - Évolution OAuth et reprise de branche existante / HISTORICAL_DELIVERY_REPORTED"]
  N38["METHOD:E2-RECOVERY - Deux portes d'entrée et reçus de continuité / HISTORICAL_DELIVERY_REPORTED"]
  N39["METHOD:GD-U - Évolution du provisionnement universel / DOCUMENTED_METHOD_NOT_FULLY_CERTIFIED"]
  N40["METHOD:LOOP-MEMORY - Filiation des prescriptions, mémoire et reprise / HISTORICAL_AUDIT_REPORTED"]
  N41["METHOD:AILM - Maintenance, sauvegardes et cycle de vie infrastructure / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N42["METHOD:KNOWLEDGE-RECONCILIATION - Réconciliation et connaissance permanente / HISTORICAL_PARTIAL_DELIVERY_REPORTED"]
  N1 -->|autorite_propre| N23
  N1 -->|origine_historique_non_parent| N18
  N16 -->|reference_explicite_non_semantique| N16
  N18 -->|reference_explicite_non_semantique| N15
  N23 -->|reference_explicite_non_semantique| N18
  N1 -->|historical_origin| N18
  N1 -->|knowledge_source| N12
  N1 -->|knowledge_source| N14
  N1 -->|knowledge_source| N16
  N1 -->|knowledge_source| N17
  N1 -->|knowledge_source| N19
  N1 -->|knowledge_source| N18
  N1 -->|experience_source| N18
  N1 -->|related_workstream| N18
  N1 -->|methode_capitalisee| N24
  N1 -->|methode_capitalisee| N25
  N1 -->|methode_capitalisee| N26
  N1 -->|methode_capitalisee| N27
  N1 -->|methode_capitalisee| N28
  N1 -->|methode_capitalisee| N29
  N1 -->|methode_capitalisee| N30
  N1 -->|methode_capitalisee| N31
  N1 -->|methode_capitalisee| N32
  N1 -->|methode_capitalisee| N33
  N1 -->|methode_capitalisee| N34
  N34 -->|source_issue| N17
  N1 -->|methode_capitalisee| N35
  N1 -->|methode_capitalisee| N36
  N1 -->|methode_capitalisee| N37
  N37 -->|source_issue| N12
  N1 -->|methode_capitalisee| N38
  N38 -->|source_issue| N15
  N38 -->|source_issue| N19
  N1 -->|methode_capitalisee| N39
  N39 -->|source_issue| N14
  N1 -->|methode_capitalisee| N40
  N40 -->|source_issue| N16
  N1 -->|methode_capitalisee| N41
  N41 -->|source_issue| N19
  N41 -->|source_issue| N15
  N1 -->|methode_capitalisee| N42
  N42 -->|source_issue| N18
  N1 -->|issue_observee_ou_reference| N2
  N1 -->|issue_observee_ou_reference| N3
  N1 -->|issue_observee_ou_reference| N4
  N1 -->|issue_observee_ou_reference| N5
  N1 -->|issue_observee_ou_reference| N6
  N1 -->|issue_observee_ou_reference| N7
  N1 -->|issue_observee_ou_reference| N8
  N1 -->|issue_observee_ou_reference| N9
  N1 -->|issue_observee_ou_reference| N10
  N1 -->|issue_observee_ou_reference| N11
  N1 -->|issue_observee_ou_reference| N12
  N1 -->|issue_observee_ou_reference| N13
  N1 -->|issue_observee_ou_reference| N14
  N1 -->|issue_observee_ou_reference| N15
  N1 -->|issue_observee_ou_reference| N16
  N1 -->|issue_observee_ou_reference| N17
  N1 -->|issue_observee_ou_reference| N19
  N1 -->|issue_observee_ou_reference| N20
  N1 -->|issue_observee_ou_reference| N21
  N1 -->|issue_observee_ou_reference| N22
```

## Vues ciblées du maillage technique

> Relevé du 17 décembre 2026, commit `63b4dcbcda83471a1e1a0d036734194dc72acb13`, non actualisé. Valeurs courantes : `node knowledge/discovery/query.mjs mesh --summary`.

Ces vues sont des extraits de profondeur 2 et au plus 80 nœuds; les identifiants sont stables dans les données, les identifiants graphiques M1... sont locaux à chaque vue. La navigation est non causale et suit les relations dans les deux sens.

### `TOOL:mcp_get_capability_catalogue`

6 nœuds · 5 relations · troncature : non

```mermaid
flowchart TD
  M1["SOURCE:src/tools/currentState.ts - src/tools/currentState.ts"]
  M2["PROFILE:standalone - standalone"]
  M3["TOOL:mcp_get_capability_catalogue - mcp_get_capability_catalogue"]
  M4["CONTRACT:mcp_get_capability_catalogue:9c98aea151437b94bdad4335a9d7a4d98e5b82e6cb4a97b71a3c9212da8bee81 - mcp_get_capability_catalogue"]
  M5["PROFILE:http - http"]
  M6["TOOL_LOCATION:mcp_get_capability_catalogue:src/tools/currentState.ts:89 - mcp_get_capability_catalogue @ src/tools/currentState.ts:89"]
  M2 -->|exposes_contract| M4
  M4 -->|contract_for| M3
  M5 -->|exposes_contract| M4
  M3 -->|name_occurrence| M6
  M6 -->|occurs_in| M1
```

### `SOURCE:src/tools/currentState.ts`

80 nœuds · 122 relations · troncature : oui

```mermaid
flowchart TD
  M1["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M2["SOURCE:src/currentState/service.ts - src/currentState/service.ts"]
  M3["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP"]
  M4["SOURCE:src/tools/currentState.ts - src/tools/currentState.ts"]
  M5["SOURCE:src/currentState/toolCatalog.ts - src/currentState/toolCatalog.ts"]
  M6["SOURCE:src/currentState/capabilityDiscovery.ts - src/currentState/capabilityDiscovery.ts"]
  M7["METHOD:CAPABILITY-QUEUE - Extension de la file de tâches par projections"]
  M8["SOURCE:src/tools/governedTasks.ts - src/tools/governedTasks.ts"]
  M9["SOURCE:src/governance/nextWorkProjection.ts - src/governance/nextWorkProjection.ts"]
  M10["SOURCE:src/governance/programBlueprintMaterialization.ts - src/governance/programBlueprintMaterialization.ts"]
  M11["MESH:architecture - architecture"]
  M12["SOURCE:src/liveState/engine.ts - src/liveState/engine.ts"]
  M13["SOURCE:src/provisioning/universalCapabilityDiscovery.ts - src/provisioning/universalCapabilityDiscovery.ts"]
  M14["DIRECTORY:src/tools - src/tools"]
  M15["SOURCE:src/tools/governedContext.ts - src/tools/governedContext.ts"]
  M16["SOURCE:src/tools/governedSessions.ts - src/tools/governedSessions.ts"]
  M17["SOURCE:src/tools/readOnly.ts - src/tools/readOnly.ts"]
  M18["symbol:src/tools/currentState.ts:CURRENT_STATE_RESOURCE_URI:14:VariableDeclaration:1 - CURRENT_STATE_RESOURCE_URI"]
  M19["symbol:src/tools/currentState.ts:sharedService:16:VariableDeclaration:1 - sharedService"]
  M20["symbol:src/tools/currentState.ts:deployedProgram:17:VariableDeclaration:1 - deployedProgram"]
  M21["symbol:src/tools/currentState.ts:loadDeployedProgramSource:24:FunctionDeclaration:1 - loadDeployedProgramSource"]
  M22["symbol:src/tools/currentState.ts:pending:25:VariableDeclaration:1 - pending"]
  M23["symbol:src/tools/currentState.ts:getCurrentStateService:33:FunctionDeclaration:1 - getCurrentStateService"]
  M24["symbol:src/tools/currentState.ts:taskDependencies:35:VariableDeclaration:1 - taskDependencies"]
  M25["symbol:src/tools/currentState.ts:operational:36:VariableDeclaration:1 - operational"]
  M26["symbol:src/tools/currentState.ts:errorCode:47:FunctionDeclaration:1 - errorCode"]
  M27["symbol:src/tools/currentState.ts:message:48:VariableDeclaration:1 - message"]
  M28["symbol:src/tools/currentState.ts:registerCurrentStateTools:52:FunctionDeclaration:1 - registerCurrentStateTools"]
  M29["symbol:src/tools/currentState.ts:inventory:53:VariableDeclaration:1 - inventory"]
  M30["symbol:src/tools/currentState.ts:error:66:VariableDeclaration:1 - error"]
  M31["symbol:src/tools/currentState.ts:error:79:VariableDeclaration:1 - error"]
  M32["symbol:src/tools/currentState.ts:reply:86:VariableDeclaration:1 - reply"]
  M33["symbol:src/tools/currentState.ts:missing:87:VariableDeclaration:1 - missing"]
  M34["symbol:src/tools/currentState.ts:name:88:VariableDeclaration:1 - name"]
  M35["symbol:src/tools/currentState.ts:current:95:VariableDeclaration:1 - current"]
  M36["symbol:src/tools/currentState.ts:tools:96:VariableDeclaration:1 - tools"]
  M37["symbol:src/tools/currentState.ts:current:112:VariableDeclaration:1 - current"]
  M38["symbol:src/tools/currentState.ts:contract:113:VariableDeclaration:1 - contract"]
  M39["symbol:src/tools/currentState.ts:current:125:VariableDeclaration:1 - current"]
  M40["symbol:src/tools/currentState.ts:contract:126:VariableDeclaration:1 - contract"]
  M41["symbol:src/tools/currentState.ts:page:135:VariableDeclaration:1 - page"]
  M42["symbol:src/tools/currentState.ts:expectedDigest:136:VariableDeclaration:1 - expectedDigest"]
  M43["symbol:src/tools/currentState.ts:expectedRevision:137:VariableDeclaration:1 - expectedRevision"]
  M44["symbol:src/tools/currentState.ts:readAnnotations:138:VariableDeclaration:1 - readAnnotations"]
  M45["symbol:src/tools/currentState.ts:evidenceReply:139:VariableDeclaration:1 - evidenceReply"]
  M46["symbol:src/tools/currentState.ts:inventoryError:143:VariableDeclaration:1 - inventoryError"]
  M47["symbol:src/tools/currentState.ts:current:148:VariableDeclaration:1 - current"]
  M48["symbol:src/tools/currentState.ts:current:154:VariableDeclaration:1 - current"]
  M49["symbol:src/tools/currentState.ts:current:163:VariableDeclaration:1 - current"]
  M50["symbol:src/tools/currentState.ts:contract:164:VariableDeclaration:1 - contract"]
  M51["symbol:src/tools/currentState.ts:current:171:VariableDeclaration:1 - current"]
  M52["symbol:src/tools/currentState.ts:contract:172:VariableDeclaration:1 - contract"]
  M53["symbol:src/tools/currentState.ts:current:178:VariableDeclaration:1 - current"]
  M54["symbol:src/tools/currentState.ts:contract:179:VariableDeclaration:1 - contract"]
  M55["symbol:src/tools/currentState.ts:current:186:VariableDeclaration:1 - current"]
  M56["symbol:src/tools/currentState.ts:error:188:VariableDeclaration:1 - error"]
  M57["symbol:src/tools/currentState.ts:current:194:VariableDeclaration:1 - current"]
  M58["symbol:src/tools/currentState.ts:error:196:VariableDeclaration:1 - error"]
  M59["symbol:src/tools/currentState.ts:current:202:VariableDeclaration:1 - current"]
  M60["symbol:src/tools/currentState.ts:error:204:VariableDeclaration:1 - error"]
  M61["call:src/tools/currentState.ts:all:25::1 - all"]
  M62["call:src/tools/currentState.ts:loadProgramProjection:25::1 - loadProgramProjection"]
  M63["call:src/tools/currentState.ts:loadReadinessLibrary:25::1 - loadReadinessLibrary"]
  M64["call:src/tools/currentState.ts:then:25::1 - then"]
  M65["call:src/tools/currentState.ts:catch:27::1 - catch"]
  M66["call:src/tools/currentState.ts:getGovernedTaskToolDependencies:35::1 - getGovernedTaskToolDependencies"]
  M67["call:src/tools/currentState.ts:getGovernedSessionToolDependencies:36::1 - getGovernedSessionToolDependencies"]
  M68["call:src/tools/currentState.ts:createCurrentStateService:37::1 - createCurrentStateService"]
  M69["call:src/tools/currentState.ts:test:49::1 - test"]
  M70["call:src/tools/currentState.ts:getCurrentStateService:52::1 - getCurrentStateService"]
  M71["call:src/tools/currentState.ts:getInventory:53::1 - getInventory"]
  M72["call:src/tools/currentState.ts:sessionRequestFromToolExtra:53::1 - sessionRequestFromToolExtra"]
  M73["call:src/tools/currentState.ts:registerResource:54::1 - registerResource"]
  M74["call:src/tools/currentState.ts:inventory:65::1 - inventory"]
  M75["call:src/tools/currentState.ts:stringify:65::1 - stringify"]
  M76["call:src/tools/currentState.ts:errorCode:67::1 - errorCode"]
  M77["call:src/tools/currentState.ts:stringify:67::1 - stringify"]
  M78["call:src/tools/currentState.ts:registerTool:71::1 - registerTool"]
  M79["call:src/tools/currentState.ts:inventory:78::1 - inventory"]
  M80["call:src/tools/currentState.ts:stringify:78::1 - stringify"]
  M1 -->|methode_capitalisee| M3
  M3 -->|positionnement_candidat| M4
  M3 -->|positionnement_candidat| M5
  M3 -->|positionnement_candidat| M6
  M1 -->|methode_capitalisee| M7
  M7 -->|positionnement_candidat| M8
  M7 -->|positionnement_candidat| M4
  M1 -->|source_referencee| M2
  M1 -->|source_referencee| M4
  M1 -->|source_referencee| M5
  M1 -->|source_referencee| M6
  M1 -->|source_referencee| M8
  M1 -->|source_referencee| M9
  M1 -->|source_referencee| M10
  M1 -->|layer| M11
  M14 -->|contains_file| M4
  M14 -->|contains_file| M15
  M14 -->|contains_file| M16
  M14 -->|contains_file| M8
  M14 -->|contains_file| M17
  M11 -->|module| M6
  M11 -->|module| M2
  M11 -->|module| M5
  M11 -->|module| M9
  M11 -->|module| M10
  M11 -->|module| M12
  M11 -->|module| M13
  M11 -->|module| M4
  M11 -->|module| M15
  M11 -->|module| M16
  M11 -->|module| M8
  M11 -->|module| M17
  M6 -->|static_import| M2
  M6 -->|static_import| M5
  M2 -->|static_import| M5
  M2 -->|static_import| M9
  M2 -->|static_import| M12
  M9 -->|static_import| M10
  M4 -->|static_import| M6
  M4 -->|static_import| M2
  M4 -->|static_import| M5
  M4 -->|static_import| M9
  M4 -->|static_import| M10
  M4 -->|static_import| M12
  M4 -->|static_import| M13
  M4 -->|static_import| M16
  M4 -->|static_import| M8
  M15 -->|static_import| M12
  M15 -->|static_import| M4
  M15 -->|static_import| M16
  M16 -->|static_import| M12
  M8 -->|static_import| M10
  M8 -->|static_import| M12
  M8 -->|static_import| M16
  M17 -->|static_import| M5
  M17 -->|static_import| M13
  M17 -->|static_import| M4
  M17 -->|static_import| M15
  M17 -->|static_import| M16
  M4 -->|declares_or_contains_symbol| M18
  M4 -->|declares_or_contains_symbol| M19
  M4 -->|declares_or_contains_symbol| M20
  M4 -->|declares_or_contains_symbol| M21
  M4 -->|declares_or_contains_symbol| M22
  M4 -->|declares_or_contains_symbol| M23
  M4 -->|declares_or_contains_symbol| M24
  M4 -->|declares_or_contains_symbol| M25
  M4 -->|declares_or_contains_symbol| M26
  M4 -->|declares_or_contains_symbol| M27
  M4 -->|declares_or_contains_symbol| M28
  M4 -->|declares_or_contains_symbol| M29
  M4 -->|declares_or_contains_symbol| M30
  M4 -->|declares_or_contains_symbol| M31
  M4 -->|declares_or_contains_symbol| M32
  M4 -->|declares_or_contains_symbol| M33
  M4 -->|declares_or_contains_symbol| M34
  M4 -->|declares_or_contains_symbol| M35
  M4 -->|declares_or_contains_symbol| M36
  M4 -->|declares_or_contains_symbol| M37
  M4 -->|declares_or_contains_symbol| M38
  M4 -->|declares_or_contains_symbol| M39
  M4 -->|declares_or_contains_symbol| M40
  M4 -->|declares_or_contains_symbol| M41
  M4 -->|declares_or_contains_symbol| M42
  M4 -->|declares_or_contains_symbol| M43
  M4 -->|declares_or_contains_symbol| M44
  M4 -->|declares_or_contains_symbol| M45
  M4 -->|declares_or_contains_symbol| M46
  M4 -->|declares_or_contains_symbol| M47
  M4 -->|declares_or_contains_symbol| M48
  M4 -->|declares_or_contains_symbol| M49
  M4 -->|declares_or_contains_symbol| M50
  M4 -->|declares_or_contains_symbol| M51
  M4 -->|declares_or_contains_symbol| M52
  M4 -->|declares_or_contains_symbol| M53
  M4 -->|declares_or_contains_symbol| M54
  M4 -->|declares_or_contains_symbol| M55
  M4 -->|declares_or_contains_symbol| M56
  M4 -->|declares_or_contains_symbol| M57
  M4 -->|declares_or_contains_symbol| M58
  M4 -->|declares_or_contains_symbol| M59
  M4 -->|declares_or_contains_symbol| M60
  M4 -->|contains_call_name| M61
  M4 -->|contains_call_name| M62
  M4 -->|contains_call_name| M63
  M4 -->|contains_call_name| M64
  M4 -->|contains_call_name| M65
  M4 -->|contains_call_name| M66
  M4 -->|contains_call_name| M67
  M4 -->|contains_call_name| M68
  M4 -->|contains_call_name| M69
  M4 -->|contains_call_name| M70
  M4 -->|contains_call_name| M71
  M4 -->|contains_call_name| M72
  M4 -->|contains_call_name| M73
  M4 -->|contains_call_name| M74
  M4 -->|contains_call_name| M75
  M4 -->|contains_call_name| M76
  M4 -->|contains_call_name| M77
  M4 -->|contains_call_name| M78
  M4 -->|contains_call_name| M79
  M4 -->|contains_call_name| M80
```

### `METHOD:CAPABILITY-ADDITIVE`

80 nœuds · 133 relations · troncature : oui

```mermaid
flowchart TD
  M1["WT-PROJECT-MCP-001 - Projet MCP"]
  M2["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M3["ISSUE-177 - #177 PROGRAM INTAKE GIT/GITHUB CAPABILITY COMPLETION — governed full control plane"]
  M4["ISSUE-235 - #235 PROGRAM INTAKE MCP COMPLETE-TO-TERMINAL — continuous governed completion"]
  M5["ISSUE-236 - #236 PROGRAM INTAKE MCP SUPER ADMIN COCKPIT — total governed control-plane frontend"]
  M6["ISSUE-313 - #313 PROGRAM INTAKE MCP AGENT BUS LIVE — communication gouvernée inter-agents"]
  M7["ISSUE-346 - #346 P1 — Persistance OAuth gouvernée : codes atomiques, sessions et renouvellement"]
  M8["ISSUE-349 - #349 Évolution additive — provisionnement S1/S2 : domaines, répertoires, GitHub et archivage"]
  M9["ISSUE-397 - #397 DESIGN WT-LE-WORK-20261111-001 Travail récursif ID + mémoire — registre et parcours fondateurs Loop Engineering"]
  M10["ISSUE-425 - #425 CUG/GRT/GRGS — raccorder les parcours d'admission réels au frontend sans régression"]
  M11["ISSUE-441 - #441 CHANTIER WT-MCP-GLOBAL-RECONCILIATION-20261121-01 Réconciliation globale continue — GitHub, runtime, documentation, registres et E2"]
  M12["ISSUE-492 - #492 PROGRAM INTAKE MCP AILM — gestion autonome des capacités, sauvegardes, maintenance et rétention"]
  M13["ISSUE-529 - #529 CHANTIER TECHNIQUE AUTONOME WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M14["PR-502 - PR #502"]
  M15["PR-504 - PR #504"]
  M16["PR-511 - PR #511"]
  M17["PR-507 - PR #507"]
  M18["PR-524 - PR #524"]
  M19["PR-525 - PR #525"]
  M20["PR-514 - PR #514"]
  M21["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-ACQUISITION - OSINT-ACQUISITION Acquisition des sources"]
  M22["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STRUCTURE - OSINT-STRUCTURE Code, architecture et capacités"]
  M23["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-HISTORY - OSINT-HISTORY Historique GitHub et commits"]
  M24["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-EXPERIENCE - OSINT-EXPERIENCE Capitalisation des parcours"]
  M25["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-METHODS - OSINT-METHODS Méthodes de développement, audit, tests et livraison"]
  M26["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-INTEGRATION - OSINT-INTEGRATION Modèles de positionnement et intégration"]
  M27["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-RUNTIME - OSINT-RUNTIME Rapprochement code, infrastructure et runtime"]
  M28["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-INTELLIGENCE - OSINT-INTELLIGENCE Résolution des intentions et des inconnues"]
  M29["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-RESTITUTION - OSINT-RESTITUTION Restitution intelligente"]
  M30["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-CONTINUITY - OSINT-CONTINUITY Identité et traçabilité"]
  M31["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-REFRESH - OSINT-REFRESH Actualisation et maintenance"]
  M32["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-CERTIFICATION - OSINT-CERTIFICATION Couverture et non-régression"]
  M33["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-07 - OSINT-07 Parcours de découverte"]
  M34["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-08 - OSINT-08 Méthodes de développement"]
  M35["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-09 - OSINT-09 Modèles d’intégration"]
  M36["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-12 - OSINT-12 Stratégies de tests"]
  M37["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-13 - OSINT-13 Méthodes de livraison"]
  M38["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-01 - STATE-01 source code"]
  M39["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-02 - STATE-02 architecture"]
  M40["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-03 - STATE-03 capabilities"]
  M41["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-04 - STATE-04 dependencies"]
  M42["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-05 - STATE-05 GitHub repository"]
  M43["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-06 - STATE-06 servers"]
  M44["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-07 - STATE-07 runtime"]
  M45["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-08 - STATE-08 integrations"]
  M46["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-09 - STATE-09 programs"]
  M47["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-10 - STATE-10 work"]
  M48["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-11 - STATE-11 candidate developments"]
  M49["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-12 - STATE-12 historical developments"]
  M50["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-13 - STATE-13 discovery"]
  M51["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-14 - STATE-14 understanding"]
  M52["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-15 - STATE-15 positioning"]
  M53["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-16 - STATE-16 intervention"]
  M54["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-17 - STATE-17 audit"]
  M55["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-18 - STATE-18 alignment"]
  M56["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-19 - STATE-19 tests"]
  M57["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-20 - STATE-20 delivery"]
  M58["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-21 - STATE-21 governance"]
  M59["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-22 - STATE-22 continuity"]
  M60["FAMILY-01 - FAMILY-01 Ajout d'une fonction MCP"]
  M61["FAMILY-02 - FAMILY-02 Ajout groupé de fonctions"]
  M62["FAMILY-34 - FAMILY-34 Construction des tests"]
  M63["FAMILY-35 - FAMILY-35 Non-régression"]
  M64["FAMILY-36 - FAMILY-36 CI"]
  M65["FAMILY-37 - FAMILY-37 Déploiement gouverné"]
  M66["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336100128 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336100128"]
  M67["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP"]
  M68["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235 - https://github.com/Patricked-code/MCP/issues/235"]
  M69["EVIDENCE:https://github.com/Patricked-code/MCP/pull/502 - https://github.com/Patricked-code/MCP/pull/502"]
  M70["EVIDENCE:https://github.com/Patricked-code/MCP/pull/504 - https://github.com/Patricked-code/MCP/pull/504"]
  M71["EVIDENCE:https://github.com/Patricked-code/MCP/pull/511 - https://github.com/Patricked-code/MCP/pull/511"]
  M72["EVIDENCE:https://github.com/Patricked-code/MCP/pull/507 - https://github.com/Patricked-code/MCP/pull/507"]
  M73["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7333796706 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7333796706"]
  M74["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7334832597 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7334832597"]
  M75["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336370526 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336370526"]
  M76["SOURCE:src/tools/currentState.ts - src/tools/currentState.ts"]
  M77["SOURCE:src/currentState/toolCatalog.ts - src/currentState/toolCatalog.ts"]
  M78["SOURCE:src/currentState/capabilityDiscovery.ts - src/currentState/capabilityDiscovery.ts"]
  M79["SOURCE:tests/capabilityCatalogueTools.test.ts - tests/capabilityCatalogueTools.test.ts"]
  M80["SOURCE:tests/capabilityDiscoveryProjection.test.ts - tests/capabilityDiscoveryProjection.test.ts"]
  M1 -->|parent_direct| M2
  M2 -->|autorite_propre| M13
  M2 -->|origine_historique_non_parent| M11
  M6 -->|reference_explicite_non_semantique| M4
  M9 -->|reference_explicite_non_semantique| M9
  M13 -->|reference_explicite_non_semantique| M11
  M13 -->|reference_explicite_non_semantique| M19
  M2 -->|historical_origin| M11
  M2 -->|knowledge_publication_foundation| M18
  M2 -->|publication_dependency_reconcile_queue| M19
  M2 -->|method_source_not_universal_parent| M4
  M2 -->|method_source_not_universal_parent| M20
  M2 -->|knowledge_source| M4
  M2 -->|knowledge_source| M3
  M2 -->|knowledge_source| M5
  M2 -->|knowledge_source| M6
  M2 -->|knowledge_source| M7
  M2 -->|knowledge_source| M8
  M2 -->|knowledge_source| M9
  M2 -->|knowledge_source| M10
  M2 -->|knowledge_source| M12
  M2 -->|knowledge_source| M11
  M2 -->|experience_source| M11
  M2 -->|related_workstream| M11
  M2 -->|axe| M21
  M2 -->|axe| M22
  M2 -->|axe| M23
  M2 -->|axe| M24
  M2 -->|axe| M25
  M2 -->|axe| M26
  M2 -->|axe| M27
  M2 -->|axe| M28
  M2 -->|axe| M29
  M2 -->|axe| M30
  M2 -->|axe| M31
  M2 -->|axe| M32
  M24 -->|lot| M33
  M25 -->|lot| M34
  M26 -->|lot| M35
  M25 -->|lot| M36
  M25 -->|lot| M37
  M2 -->|dimension| M38
  M2 -->|dimension| M39
  M2 -->|dimension| M40
  M2 -->|dimension| M41
  M2 -->|dimension| M42
  M2 -->|dimension| M43
  M2 -->|dimension| M44
  M2 -->|dimension| M45
  M2 -->|dimension| M46
  M2 -->|dimension| M47
  M2 -->|dimension| M48
  M2 -->|dimension| M49
  M2 -->|dimension| M50
  M2 -->|dimension| M51
  M2 -->|dimension| M52
  M2 -->|dimension| M53
  M2 -->|dimension| M54
  M2 -->|dimension| M55
  M2 -->|dimension| M56
  M2 -->|dimension| M57
  M2 -->|dimension| M58
  M2 -->|dimension| M59
  M2 -->|famille| M60
  M2 -->|famille| M61
  M2 -->|famille| M62
  M2 -->|famille| M63
  M2 -->|famille| M64
  M2 -->|famille| M65
  M2 -->|methode_capitalisee| M67
  M67 -->|source_issue| M4
  M67 -->|source_pr| M14
  M67 -->|source_pr| M15
  M67 -->|source_pr| M16
  M67 -->|source_pr| M17
  M67 -->|preuve_ou_provenance| M68
  M67 -->|preuve_ou_provenance| M69
  M67 -->|preuve_ou_provenance| M70
  M67 -->|preuve_ou_provenance| M71
  M67 -->|preuve_ou_provenance| M72
  M67 -->|preuve_ou_provenance| M73
  M67 -->|preuve_ou_provenance| M74
  M67 -->|preuve_ou_provenance| M75
  M67 -->|preuve_ou_provenance| M66
  M67 -->|positionnement_candidat| M76
  M67 -->|positionnement_candidat| M77
  M67 -->|positionnement_candidat| M78
  M67 -->|positionnement_candidat| M79
  M67 -->|positionnement_candidat| M80
  M33 -->|methode_candidate| M67
  M34 -->|methode_candidate| M67
  M35 -->|methode_candidate| M67
  M36 -->|methode_candidate| M67
  M37 -->|methode_candidate| M67
  M38 -->|methode_candidate| M67
  M40 -->|methode_candidate| M67
  M41 -->|methode_candidate| M67
  M50 -->|methode_candidate| M67
  M52 -->|methode_candidate| M67
  M56 -->|methode_candidate| M67
  M57 -->|methode_candidate| M67
  M60 -->|methode_candidate| M67
  M61 -->|methode_candidate| M67
  M62 -->|methode_candidate| M67
  M63 -->|methode_candidate| M67
  M64 -->|methode_candidate| M67
  M65 -->|methode_candidate| M67
  M2 -->|issue_observee_ou_reference| M3
  M2 -->|issue_observee_ou_reference| M4
  M2 -->|issue_observee_ou_reference| M5
  M2 -->|issue_observee_ou_reference| M6
  M2 -->|issue_observee_ou_reference| M7
  M2 -->|issue_observee_ou_reference| M8
  M2 -->|issue_observee_ou_reference| M9
  M2 -->|issue_observee_ou_reference| M10
  M2 -->|issue_observee_ou_reference| M12
  M2 -->|pr_referencee| M14
  M2 -->|pr_referencee| M15
  M2 -->|pr_referencee| M16
  M2 -->|pr_referencee| M17
  M2 -->|pr_referencee| M18
  M2 -->|pr_referencee| M19
  M2 -->|pr_referencee| M20
  M2 -->|source_referencee| M76
  M2 -->|source_referencee| M77
  M2 -->|source_referencee| M78
  M2 -->|source_referencee| M79
  M2 -->|source_referencee| M80
  M78 -->|static_import| M77
  M76 -->|static_import| M78
  M76 -->|static_import| M77
  M79 -->|test_imports| M77
  M80 -->|test_imports| M78
```

### `PR-511`

80 nœuds · 151 relations · troncature : oui

```mermaid
flowchart TD
  M1["WT-PROJECT-MCP-001 - Projet MCP"]
  M2["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M3["ISSUE-177 - #177 PROGRAM INTAKE GIT/GITHUB CAPABILITY COMPLETION — governed full control plane"]
  M4["ISSUE-235 - #235 PROGRAM INTAKE MCP COMPLETE-TO-TERMINAL — continuous governed completion"]
  M5["ISSUE-236 - #236 PROGRAM INTAKE MCP SUPER ADMIN COCKPIT — total governed control-plane frontend"]
  M6["ISSUE-313 - #313 PROGRAM INTAKE MCP AGENT BUS LIVE — communication gouvernée inter-agents"]
  M7["ISSUE-346 - #346 P1 — Persistance OAuth gouvernée : codes atomiques, sessions et renouvellement"]
  M8["ISSUE-349 - #349 Évolution additive — provisionnement S1/S2 : domaines, répertoires, GitHub et archivage"]
  M9["ISSUE-397 - #397 DESIGN WT-LE-WORK-20261111-001 Travail récursif ID + mémoire — registre et parcours fondateurs Loop Engineering"]
  M10["ISSUE-425 - #425 CUG/GRT/GRGS — raccorder les parcours d'admission réels au frontend sans régression"]
  M11["ISSUE-441 - #441 CHANTIER WT-MCP-GLOBAL-RECONCILIATION-20261121-01 Réconciliation globale continue — GitHub, runtime, documentation, registres et E2"]
  M12["ISSUE-492 - #492 PROGRAM INTAKE MCP AILM — gestion autonome des capacités, sauvegardes, maintenance et rétention"]
  M13["ISSUE-529 - #529 CHANTIER TECHNIQUE AUTONOME WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M14["PR-502 - PR #502"]
  M15["PR-504 - PR #504"]
  M16["PR-511 - PR #511"]
  M17["PR-507 - PR #507"]
  M18["PR-524 - PR #524"]
  M19["PR-525 - PR #525"]
  M20["PR-514 - PR #514"]
  M21["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-ACQUISITION - OSINT-ACQUISITION Acquisition des sources"]
  M22["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STRUCTURE - OSINT-STRUCTURE Code, architecture et capacités"]
  M23["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-HISTORY - OSINT-HISTORY Historique GitHub et commits"]
  M24["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-EXPERIENCE - OSINT-EXPERIENCE Capitalisation des parcours"]
  M25["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-METHODS - OSINT-METHODS Méthodes de développement, audit, tests et livraison"]
  M26["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-INTEGRATION - OSINT-INTEGRATION Modèles de positionnement et intégration"]
  M27["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-RUNTIME - OSINT-RUNTIME Rapprochement code, infrastructure et runtime"]
  M28["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-INTELLIGENCE - OSINT-INTELLIGENCE Résolution des intentions et des inconnues"]
  M29["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-RESTITUTION - OSINT-RESTITUTION Restitution intelligente"]
  M30["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-CONTINUITY - OSINT-CONTINUITY Identité et traçabilité"]
  M31["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-REFRESH - OSINT-REFRESH Actualisation et maintenance"]
  M32["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-CERTIFICATION - OSINT-CERTIFICATION Couverture et non-régression"]
  M33["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-07 - OSINT-07 Parcours de découverte"]
  M34["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-08 - OSINT-08 Méthodes de développement"]
  M35["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-09 - OSINT-09 Modèles d’intégration"]
  M36["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-12 - OSINT-12 Stratégies de tests"]
  M37["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-LOT-13 - OSINT-13 Méthodes de livraison"]
  M38["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-01 - STATE-01 source code"]
  M39["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-02 - STATE-02 architecture"]
  M40["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-03 - STATE-03 capabilities"]
  M41["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-04 - STATE-04 dependencies"]
  M42["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-05 - STATE-05 GitHub repository"]
  M43["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-06 - STATE-06 servers"]
  M44["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-07 - STATE-07 runtime"]
  M45["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-08 - STATE-08 integrations"]
  M46["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-09 - STATE-09 programs"]
  M47["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-10 - STATE-10 work"]
  M48["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-11 - STATE-11 candidate developments"]
  M49["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-12 - STATE-12 historical developments"]
  M50["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-13 - STATE-13 discovery"]
  M51["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-14 - STATE-14 understanding"]
  M52["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-15 - STATE-15 positioning"]
  M53["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-16 - STATE-16 intervention"]
  M54["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-17 - STATE-17 audit"]
  M55["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-18 - STATE-18 alignment"]
  M56["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-19 - STATE-19 tests"]
  M57["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-20 - STATE-20 delivery"]
  M58["FAMILY-01 - FAMILY-01 Ajout d'une fonction MCP"]
  M59["FAMILY-02 - FAMILY-02 Ajout groupé de fonctions"]
  M60["FAMILY-34 - FAMILY-34 Construction des tests"]
  M61["FAMILY-35 - FAMILY-35 Non-régression"]
  M62["FAMILY-36 - FAMILY-36 CI"]
  M63["FAMILY-37 - FAMILY-37 Déploiement gouverné"]
  M64["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336100128 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336100128"]
  M65["METHOD:CAPABILITY-ADDITIVE - Ajout groupé de capacités MCP"]
  M66["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235 - https://github.com/Patricked-code/MCP/issues/235"]
  M67["EVIDENCE:https://github.com/Patricked-code/MCP/pull/502 - https://github.com/Patricked-code/MCP/pull/502"]
  M68["EVIDENCE:https://github.com/Patricked-code/MCP/pull/504 - https://github.com/Patricked-code/MCP/pull/504"]
  M69["EVIDENCE:https://github.com/Patricked-code/MCP/pull/511 - https://github.com/Patricked-code/MCP/pull/511"]
  M70["EVIDENCE:https://github.com/Patricked-code/MCP/pull/507 - https://github.com/Patricked-code/MCP/pull/507"]
  M71["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7333796706 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7333796706"]
  M72["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7334832597 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7334832597"]
  M73["EVIDENCE:https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336370526 - https://github.com/Patricked-code/MCP/issues/235#issuecomment-7336370526"]
  M74["SOURCE:src/tools/currentState.ts - src/tools/currentState.ts"]
  M75["SOURCE:src/currentState/toolCatalog.ts - src/currentState/toolCatalog.ts"]
  M76["SOURCE:src/currentState/capabilityDiscovery.ts - src/currentState/capabilityDiscovery.ts"]
  M77["SOURCE:tests/capabilityCatalogueTools.test.ts - tests/capabilityCatalogueTools.test.ts"]
  M78["SOURCE:tests/capabilityDiscoveryProjection.test.ts - tests/capabilityDiscoveryProjection.test.ts"]
  M79["MESH:repository - repository"]
  M80["COMMIT:15524560438a82a45868a77093d3a2f803e549cb - 15524560438a82a45868a77093d3a2f803e549cb"]
  M1 -->|parent_direct| M2
  M2 -->|autorite_propre| M13
  M2 -->|origine_historique_non_parent| M11
  M6 -->|reference_explicite_non_semantique| M4
  M9 -->|reference_explicite_non_semantique| M9
  M13 -->|reference_explicite_non_semantique| M11
  M13 -->|reference_explicite_non_semantique| M19
  M2 -->|historical_origin| M11
  M2 -->|knowledge_publication_foundation| M18
  M2 -->|publication_dependency_reconcile_queue| M19
  M2 -->|method_source_not_universal_parent| M4
  M2 -->|method_source_not_universal_parent| M20
  M2 -->|knowledge_source| M4
  M2 -->|knowledge_source| M3
  M2 -->|knowledge_source| M5
  M2 -->|knowledge_source| M6
  M2 -->|knowledge_source| M7
  M2 -->|knowledge_source| M8
  M2 -->|knowledge_source| M9
  M2 -->|knowledge_source| M10
  M2 -->|knowledge_source| M12
  M2 -->|knowledge_source| M11
  M2 -->|experience_source| M11
  M2 -->|related_workstream| M11
  M2 -->|axe| M21
  M2 -->|axe| M22
  M2 -->|axe| M23
  M2 -->|axe| M24
  M2 -->|axe| M25
  M2 -->|axe| M26
  M2 -->|axe| M27
  M2 -->|axe| M28
  M2 -->|axe| M29
  M2 -->|axe| M30
  M2 -->|axe| M31
  M2 -->|axe| M32
  M24 -->|lot| M33
  M25 -->|lot| M34
  M26 -->|lot| M35
  M25 -->|lot| M36
  M25 -->|lot| M37
  M2 -->|dimension| M38
  M2 -->|dimension| M39
  M2 -->|dimension| M40
  M2 -->|dimension| M41
  M2 -->|dimension| M42
  M2 -->|dimension| M43
  M2 -->|dimension| M44
  M2 -->|dimension| M45
  M2 -->|dimension| M46
  M2 -->|dimension| M47
  M2 -->|dimension| M48
  M2 -->|dimension| M49
  M2 -->|dimension| M50
  M2 -->|dimension| M51
  M2 -->|dimension| M52
  M2 -->|dimension| M53
  M2 -->|dimension| M54
  M2 -->|dimension| M55
  M2 -->|dimension| M56
  M2 -->|dimension| M57
  M2 -->|famille| M58
  M2 -->|famille| M59
  M2 -->|famille| M60
  M2 -->|famille| M61
  M2 -->|famille| M62
  M2 -->|famille| M63
  M2 -->|methode_capitalisee| M65
  M65 -->|source_issue| M4
  M65 -->|source_pr| M14
  M65 -->|source_pr| M15
  M65 -->|source_pr| M16
  M65 -->|source_pr| M17
  M65 -->|preuve_ou_provenance| M66
  M65 -->|preuve_ou_provenance| M67
  M65 -->|preuve_ou_provenance| M68
  M65 -->|preuve_ou_provenance| M69
  M65 -->|preuve_ou_provenance| M70
  M65 -->|preuve_ou_provenance| M71
  M65 -->|preuve_ou_provenance| M72
  M65 -->|preuve_ou_provenance| M73
  M65 -->|preuve_ou_provenance| M64
  M65 -->|positionnement_candidat| M74
  M65 -->|positionnement_candidat| M75
  M65 -->|positionnement_candidat| M76
  M65 -->|positionnement_candidat| M77
  M65 -->|positionnement_candidat| M78
  M33 -->|methode_candidate| M65
  M34 -->|methode_candidate| M65
  M35 -->|methode_candidate| M65
  M36 -->|methode_candidate| M65
  M37 -->|methode_candidate| M65
  M38 -->|methode_candidate| M65
  M40 -->|methode_candidate| M65
  M41 -->|methode_candidate| M65
  M50 -->|methode_candidate| M65
  M52 -->|methode_candidate| M65
  M56 -->|methode_candidate| M65
  M57 -->|methode_candidate| M65
  M58 -->|methode_candidate| M65
  M59 -->|methode_candidate| M65
  M60 -->|methode_candidate| M65
  M61 -->|methode_candidate| M65
  M62 -->|methode_candidate| M65
  M63 -->|methode_candidate| M65
  M2 -->|issue_observee_ou_reference| M3
  M2 -->|issue_observee_ou_reference| M4
  M2 -->|issue_observee_ou_reference| M5
  M2 -->|issue_observee_ou_reference| M6
  M2 -->|issue_observee_ou_reference| M7
  M2 -->|issue_observee_ou_reference| M8
  M2 -->|issue_observee_ou_reference| M9
  M2 -->|issue_observee_ou_reference| M10
  M2 -->|issue_observee_ou_reference| M12
  M2 -->|pr_referencee| M14
  M2 -->|pr_referencee| M15
  M2 -->|pr_referencee| M16
  M2 -->|pr_referencee| M17
  M2 -->|pr_referencee| M18
  M2 -->|pr_referencee| M19
  M2 -->|pr_referencee| M20
  M2 -->|source_referencee| M74
  M2 -->|source_referencee| M75
  M2 -->|source_referencee| M76
  M2 -->|source_referencee| M77
  M2 -->|source_referencee| M78
  M2 -->|layer| M79
  M76 -->|static_import| M75
  M74 -->|static_import| M76
  M74 -->|static_import| M75
  M77 -->|test_imports| M75
  M78 -->|test_imports| M76
  M79 -->|issue_metadata| M3
  M79 -->|issue_metadata| M4
  M79 -->|issue_metadata| M5
  M79 -->|issue_metadata| M6
  M79 -->|issue_metadata| M7
  M79 -->|issue_metadata| M8
  M79 -->|issue_metadata| M9
  M79 -->|issue_metadata| M10
  M79 -->|issue_metadata| M11
  M79 -->|issue_metadata| M12
  M79 -->|issue_metadata| M13
  M79 -->|pr_metadata| M14
  M79 -->|pr_metadata| M15
  M79 -->|pr_metadata| M17
  M79 -->|pr_metadata| M16
  M16 -->|pr_head| M80
  M79 -->|pr_metadata| M20
  M79 -->|pr_metadata| M18
  M79 -->|pr_metadata| M19
```

### `ISSUE-529`

80 nœuds · 115 relations · troncature : oui

```mermaid
flowchart TD
  M1["WT-PROJECT-MCP-001 - Projet MCP"]
  M2["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 - MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M3["ISSUE-177 - #177 PROGRAM INTAKE GIT/GITHUB CAPABILITY COMPLETION — governed full control plane"]
  M4["ISSUE-235 - #235 PROGRAM INTAKE MCP COMPLETE-TO-TERMINAL — continuous governed completion"]
  M5["ISSUE-236 - #236 PROGRAM INTAKE MCP SUPER ADMIN COCKPIT — total governed control-plane frontend"]
  M6["ISSUE-313 - #313 PROGRAM INTAKE MCP AGENT BUS LIVE — communication gouvernée inter-agents"]
  M7["ISSUE-346 - #346 P1 — Persistance OAuth gouvernée : codes atomiques, sessions et renouvellement"]
  M8["ISSUE-349 - #349 Évolution additive — provisionnement S1/S2 : domaines, répertoires, GitHub et archivage"]
  M9["ISSUE-397 - #397 DESIGN WT-LE-WORK-20261111-001 Travail récursif ID + mémoire — registre et parcours fondateurs Loop Engineering"]
  M10["ISSUE-425 - #425 CUG/GRT/GRGS — raccorder les parcours d'admission réels au frontend sans régression"]
  M11["ISSUE-441 - #441 CHANTIER WT-MCP-GLOBAL-RECONCILIATION-20261121-01 Réconciliation globale continue — GitHub, runtime, documentation, registres et E2"]
  M12["ISSUE-492 - #492 PROGRAM INTAKE MCP AILM — gestion autonome des capacités, sauvegardes, maintenance et rétention"]
  M13["ISSUE-529 - #529 CHANTIER TECHNIQUE AUTONOME WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01 MCP UNIVERSAL INTELLIGENT KNOWLEDGE OSINT FRAMEWORK"]
  M14["PR-524 - PR #524"]
  M15["PR-525 - PR #525"]
  M16["PR-514 - PR #514"]
  M17["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-ACQUISITION - OSINT-ACQUISITION Acquisition des sources"]
  M18["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STRUCTURE - OSINT-STRUCTURE Code, architecture et capacités"]
  M19["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-HISTORY - OSINT-HISTORY Historique GitHub et commits"]
  M20["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-EXPERIENCE - OSINT-EXPERIENCE Capitalisation des parcours"]
  M21["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-METHODS - OSINT-METHODS Méthodes de développement, audit, tests et livraison"]
  M22["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-INTEGRATION - OSINT-INTEGRATION Modèles de positionnement et intégration"]
  M23["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-RUNTIME - OSINT-RUNTIME Rapprochement code, infrastructure et runtime"]
  M24["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-INTELLIGENCE - OSINT-INTELLIGENCE Résolution des intentions et des inconnues"]
  M25["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-RESTITUTION - OSINT-RESTITUTION Restitution intelligente"]
  M26["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-CONTINUITY - OSINT-CONTINUITY Identité et traçabilité"]
  M27["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-REFRESH - OSINT-REFRESH Actualisation et maintenance"]
  M28["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-CERTIFICATION - OSINT-CERTIFICATION Couverture et non-régression"]
  M29["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-01 - STATE-01 source code"]
  M30["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-02 - STATE-02 architecture"]
  M31["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-03 - STATE-03 capabilities"]
  M32["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-04 - STATE-04 dependencies"]
  M33["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-05 - STATE-05 GitHub repository"]
  M34["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-06 - STATE-06 servers"]
  M35["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-07 - STATE-07 runtime"]
  M36["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-08 - STATE-08 integrations"]
  M37["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-09 - STATE-09 programs"]
  M38["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-10 - STATE-10 work"]
  M39["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-11 - STATE-11 candidate developments"]
  M40["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-12 - STATE-12 historical developments"]
  M41["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-13 - STATE-13 discovery"]
  M42["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-14 - STATE-14 understanding"]
  M43["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-15 - STATE-15 positioning"]
  M44["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-16 - STATE-16 intervention"]
  M45["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-17 - STATE-17 audit"]
  M46["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-18 - STATE-18 alignment"]
  M47["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-19 - STATE-19 tests"]
  M48["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-20 - STATE-20 delivery"]
  M49["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-21 - STATE-21 governance"]
  M50["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-22 - STATE-22 continuity"]
  M51["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-23 - STATE-23 incidents and resolutions"]
  M52["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-STATE-24 - STATE-24 knowledge coverage"]
  M53["FAMILY-01 - FAMILY-01 Ajout d'une fonction MCP"]
  M54["FAMILY-02 - FAMILY-02 Ajout groupé de fonctions"]
  M55["FAMILY-03 - FAMILY-03 Ajout de module"]
  M56["FAMILY-04 - FAMILY-04 Extension de module"]
  M57["FAMILY-05 - FAMILY-05 Intervention chirurgicale"]
  M58["FAMILY-06 - FAMILY-06 Correction de bug"]
  M59["FAMILY-07 - FAMILY-07 Résolution d'incident"]
  M60["FAMILY-08 - FAMILY-08 Audit général"]
  M61["FAMILY-09 - FAMILY-09 Audit ciblé"]
  M62["FAMILY-10 - FAMILY-10 Audit architectural"]
  M63["FAMILY-11 - FAMILY-11 Audit de sécurité"]
  M64["FAMILY-12 - FAMILY-12 Audit fonctionnel"]
  M65["FAMILY-13 - FAMILY-13 Audit documentaire"]
  M66["FAMILY-14 - FAMILY-14 Alignement GitHub/serveur"]
  M67["FAMILY-15 - FAMILY-15 Alignement code/runtime"]
  M68["FAMILY-16 - FAMILY-16 Alignement documentaire"]
  M69["FAMILY-17 - FAMILY-17 Réconciliation globale"]
  M70["FAMILY-18 - FAMILY-18 Reprise de chantier"]
  M71["FAMILY-19 - FAMILY-19 Reprise de PR"]
  M72["FAMILY-20 - FAMILY-20 Intégration de développements parallèles"]
  M73["FAMILY-21 - FAMILY-21 Authentification"]
  M74["FAMILY-22 - FAMILY-22 Continuité des connexions"]
  M75["FAMILY-23 - FAMILY-23 Gestion des identités"]
  M76["FAMILY-24 - FAMILY-24 Gestion des sessions"]
  M77["FAMILY-25 - FAMILY-25 Gestion des tâches"]
  M78["FAMILY-26 - FAMILY-26 Communication inter-agents"]
  M79["WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01-PROMPT - Prompt permanent de continuation"]
  M80["MESH:repository - repository"]
  M1 -->|parent_direct| M2
  M2 -->|autorite_propre| M13
  M2 -->|origine_historique_non_parent| M11
  M6 -->|reference_explicite_non_semantique| M4
  M9 -->|reference_explicite_non_semantique| M9
  M13 -->|reference_explicite_non_semantique| M11
  M13 -->|reference_explicite_non_semantique| M15
  M2 -->|historical_origin| M11
  M2 -->|knowledge_publication_foundation| M14
  M2 -->|publication_dependency_reconcile_queue| M15
  M2 -->|method_source_not_universal_parent| M4
  M2 -->|method_source_not_universal_parent| M16
  M2 -->|knowledge_source| M4
  M2 -->|knowledge_source| M3
  M2 -->|knowledge_source| M5
  M2 -->|knowledge_source| M6
  M2 -->|knowledge_source| M7
  M2 -->|knowledge_source| M8
  M2 -->|knowledge_source| M9
  M2 -->|knowledge_source| M10
  M2 -->|knowledge_source| M12
  M2 -->|knowledge_source| M11
  M2 -->|experience_source| M11
  M2 -->|related_workstream| M11
  M2 -->|axe| M17
  M2 -->|axe| M18
  M2 -->|axe| M19
  M2 -->|axe| M20
  M2 -->|axe| M21
  M2 -->|axe| M22
  M2 -->|axe| M23
  M2 -->|axe| M24
  M2 -->|axe| M25
  M2 -->|axe| M26
  M2 -->|axe| M27
  M2 -->|axe| M28
  M2 -->|dimension| M29
  M2 -->|dimension| M30
  M2 -->|dimension| M31
  M2 -->|dimension| M32
  M2 -->|dimension| M33
  M2 -->|dimension| M34
  M2 -->|dimension| M35
  M2 -->|dimension| M36
  M2 -->|dimension| M37
  M2 -->|dimension| M38
  M2 -->|dimension| M39
  M2 -->|dimension| M40
  M2 -->|dimension| M41
  M2 -->|dimension| M42
  M2 -->|dimension| M43
  M2 -->|dimension| M44
  M2 -->|dimension| M45
  M2 -->|dimension| M46
  M2 -->|dimension| M47
  M2 -->|dimension| M48
  M2 -->|dimension| M49
  M2 -->|dimension| M50
  M2 -->|dimension| M51
  M2 -->|dimension| M52
  M2 -->|famille| M53
  M2 -->|famille| M54
  M2 -->|famille| M55
  M2 -->|famille| M56
  M2 -->|famille| M57
  M2 -->|famille| M58
  M2 -->|famille| M59
  M2 -->|famille| M60
  M2 -->|famille| M61
  M2 -->|famille| M62
  M2 -->|famille| M63
  M2 -->|famille| M64
  M2 -->|famille| M65
  M2 -->|famille| M66
  M2 -->|famille| M67
  M2 -->|famille| M68
  M2 -->|famille| M69
  M2 -->|famille| M70
  M2 -->|famille| M71
  M2 -->|famille| M72
  M2 -->|famille| M73
  M2 -->|famille| M74
  M2 -->|famille| M75
  M2 -->|famille| M76
  M2 -->|famille| M77
  M2 -->|famille| M78
  M2 -->|issue_observee_ou_reference| M3
  M2 -->|issue_observee_ou_reference| M4
  M2 -->|issue_observee_ou_reference| M5
  M2 -->|issue_observee_ou_reference| M6
  M2 -->|issue_observee_ou_reference| M7
  M2 -->|issue_observee_ou_reference| M8
  M2 -->|issue_observee_ou_reference| M9
  M2 -->|issue_observee_ou_reference| M10
  M2 -->|issue_observee_ou_reference| M12
  M2 -->|pr_referencee| M14
  M2 -->|pr_referencee| M15
  M2 -->|pr_referencee| M16
  M2 -->|continuation| M79
  M79 -->|relire_autorite| M13
  M2 -->|layer| M80
  M80 -->|issue_metadata| M3
  M80 -->|issue_metadata| M4
  M80 -->|issue_metadata| M5
  M80 -->|issue_metadata| M6
  M80 -->|issue_metadata| M7
  M80 -->|issue_metadata| M8
  M80 -->|issue_metadata| M9
  M80 -->|issue_metadata| M10
  M80 -->|issue_metadata| M11
  M80 -->|issue_metadata| M12
  M80 -->|issue_metadata| M13
  M80 -->|pr_metadata| M16
  M80 -->|pr_metadata| M14
  M80 -->|pr_metadata| M15
```

## Enrichissement différentiel permanent

1. Observe exact source and current authority
2. Compare identities, digests and revision
3. Identify additions, changed facts, removed or superseded evidence and unknowns
4. Acquire missing evidence only; record provenance and scope
5. Reconcile and classify contradiction without deleting history
6. Link through stable IDs and typed predicates; validate referential integrity
7. Regenerate derived projections and focused views
8. Test exact code and preserve gates; record limitations
9. Append checkpoint with current and next action
10. Reuse on next intent

```sh
node knowledge/discovery/query.mjs relations --mermaid > knowledge/discovery/OSINT_RELATIONS.mmd
node knowledge/discovery/query.mjs relations --er
node knowledge/discovery/query.mjs mesh --summary
node knowledge/discovery/query.mjs mesh --focus 'TOOL:mcp_get_capability_catalogue' --depth 3 --limit 120 --mermaid
node knowledge/discovery/query.mjs mesh --mermaid > /tmp/mcp-osint-full.mmd
node knowledge/discovery/query.mjs mesh > /tmp/mcp-osint-previous.json
# After the next verified refresh, compare without applying any change:
node knowledge/discovery/query.mjs mesh-delta < /tmp/mcp-osint-previous.json
node --test knowledge/discovery/query.test.mjs
```

Le delta sépare added, changed, notObserved et unchanged. Une non-observation n'est ni suppression ni réfutation. Les snapshots doivent rester accessibles et leurs preuves être rattachées à #529. Comparabilité limitée à la disponibilité des suppléments; pas de certification de couverture. Le publisher existant reste à raccorder au refresh des compléments; conserver les gates ; le défaut CI docs historique a été corrigé par #530. Le mode mesh ne publie aucune donnée runtime privée.

Dernier diagnostic technique consommé : [CP-004-D](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7795537313). [Candidat historique](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796023604), [reprise E2](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796165372) et [contrôle indépendant](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796168993) raccordés au modèle ; recette native 26/26 attestée sur #531 ; raccordement publisher non certifié. Lire le dernier checkpoint correspondant à l'identifiant dans #529 avant toute reprise.

## Filiation et plan de terminaison réconciliés

Les 14 preuves fondatrices #441 sont désormais référencées dans le registre existant. Les 20 plans comportent un ordre logique, des prérequis planifiés et des preuves publiques (relations candidates, non dépendances runtime). CP-004-E et son commit sont rattachés. Source du complément : [candidat 123](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796208412), [réconciliation](https://github.com/Patricked-code/MCP/issues/529#issuecomment-7796309965). Recette originale Node et CI attestées sur #531 ; nouvelle recette et publisher restent à certifier ; le présent graphe n'est pas une autorité de mutation.
