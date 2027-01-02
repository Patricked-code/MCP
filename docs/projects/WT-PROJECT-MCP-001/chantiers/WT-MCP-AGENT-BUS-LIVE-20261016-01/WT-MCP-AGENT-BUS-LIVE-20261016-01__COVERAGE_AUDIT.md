# Matrice fichier / fonction

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

Réponse à [8298019244](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298019244). Légende : **A** document autonome, **S** section d'un document existant, **H** hérité (autorité hors dossier).

| Fonction demandée | Traitement | Document |
|---|---|---|
| GENESIS / PASSPORT / MANIFEST | S | `__MISSION` (identité), `__IDENTIFIERS` (identifiants), `__DOCUMENT_AUTHORITIES` (manifeste des documents) |
| START_HERE | A (natif, comme AUTONOMY-24X7) | `__START_HERE` |
| MANDATE | A (natif) | `__MANDATE` |
| ENVIRONMENT / BINDINGS | A | `__ENVIRONMENT` |
| FLOW / CHANNEL / PARTICIPANT et attribution | A | `__IDENTIFIERS` |
| COMMUNICATION_PROTOCOL | A | `__COMMUNICATION_PROTOCOL` |
| KNOWLEDGE / DISCOVERIES | A | `__DISCOVERIES` (fiches), `__ARCHITECTURE` (connaissance) |
| OPEN_ENGINEERING (recettes reproductibles) | S | `__ARCHITECTURE` (adaptateur PR-signal), `__COMMUNICATION_PROTOCOL` |
| REQUIREMENTS / TRACEABILITY | A | `__REQUIREMENTS` |
| Programme propre | S (suffisant) | `__ROADMAP` |
| DEPENDENCIES / COLLISIONS | A | `__DEPENDENCIES` |
| EXPERIMENTS / LAB | S | `__TEST_PLAN` (R-*), `__ENVIRONMENT` (LAB) |
| TEST_PLAN / CERTIFICATION | A | `__TEST_PLAN` |
| RISKS / SECURITY | A | `__RISKS` ; H : OAuth/WRITE gate |
| RUNBOOK / RECOVERY | S | `__START_HERE`, `__CONTINUITY` |
| CHECKPOINTS / PROGRESS | S (suffisant) | `__SUIVI`, `__TASKS` |
| Schémas JSON | A (documentaire, candidat) | `__MESSAGE_ENVELOPE_V1.schema.json` |
| Couverture des sources | S | `__EVIDENCE_INDEX` |
| 40 familles | S | `__CARTOGRAPHY` |

## Grille des 36 dimensions (réponse à [8298204515](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298204515))
Grille candidate : ce sont des **axes de lecture**, pas 36 registres. Chaque dimension renvoie à l'endroit où elle est déjà portée.

| # | Dimension | Portée par | État |
|---|---|---|---|
| 1 | Familles documentaires | `__CARTOGRAPHY` (40 familles) | PARTIEL |
| 2 | Autorités | `__SOURCE_OF_TRUTH`, `__DOCUMENT_AUTHORITIES` | COUVERT |
| 3 | Catégories de fichiers | `markdown-inventory.json` (category) | HÉRITÉ |
| 4 | Rôles (normatif, contrat, objet, moteur, projection, journal) | `__EXPERIMENTS`, modèle des rôles | COUVERT (cas PR-signal) |
| 5 | Architecture harmonisée | `__DOCUMENT_AUTHORITIES` (9 groupes) | PARTIEL |
| 6 | Typologies d'objets | fiche par document (type) | PARTIEL |
| 7 | Contrats documentaires | schémas `*.schema.json` | PARTIEL |
| 8 | Contrats techniques | enveloppe v1 (candidat) | PARTIEL |
| 9 | Schémas | 2 schémas, validés ajv strict | COUVERT (LAB) |
| 10 | Registres | aucun nouveau ; registres natifs `.mcp/*.json` | HÉRITÉ |
| 11 | Identifiants | `__IDENTIFIERS` | COUVERT (NOT_ASSIGNED) |
| 12 | Paramètres | — | MANQUANT |
| 13 | Relations | graphe de production | PARTIEL |
| 14 | Hiérarchies | projet → chantier → sous-chantier (natif) | HÉRITÉ |
| 15 | Filiation | matrice GRT/MCP/UEW | PARTIEL (GRT non vérifié) |
| 16 | Héritage | en-tête commun des fichiers | PARTIEL |
| 17 | Rangement physique | dossier plat, `missionPath()` | COUVERT |
| 18 | Rangement logique | 9 groupes | COUVERT |
| 19 | Moteurs | ajv (existant), banc LAB | PARTIEL |
| 20 | Résolveurs | `missionContinuity.ts` (lit `main`) | HÉRITÉ |
| 21 | Générateurs | projection du banc | PARTIEL |
| 22 | Workflows | CI `validate` (`docs:check`) | HÉRITÉ |
| 23 | Événements | PR-signal, journal opérationnel | PARTIEL |
| 24 | États | `status` de BL-EXP, états du chantier | PARTIEL |
| 25 | Cycles de vie | PROPOSED → EXPERIMENTAL → PROVEN_EXPERIMENTAL → ABANDONED | PARTIEL |
| 26 | Projections | vue régénérée + empreinte | COUVERT (LAB) |
| 27 | Gouvernance | `__MANDATE`, gates | COUVERT |
| 28 | Validation | ajv + contrôles de cohérence | COUVERT (LAB) |
| 29 | Preuves | `__EVIDENCE_INDEX` | COUVERT |
| 30 | Certification | `NOT_CERTIFIED` forcé ; critères dans `__TEST_PLAN` | PARTIEL |
| 31 | Continuité | `__START_HERE`, `__CONTINUITY`, `__CURRENT_STATE` | COUVERT |
| 32 | Capitalisation | `__MEMORY` | PARTIEL |
| 33 | Réconciliation | `__COVERAGE_AUDIT`, `__DEPENDENCIES` | PARTIEL |
| 34 | Récursivité | — | MANQUANT |
| 35 | Interopérabilité | JSON Schema 2020-12 (standard) | PARTIEL |
| 36 | Expérimentation | `__EXPERIMENTS` | COUVERT |

Décompte (catégories exclusives, une par ligne) : **12 COUVERT, 17 PARTIEL, 5 HÉRITÉ, 2 MANQUANT = 36**. Corrige le décompte 14+16+6+2 publié dans 8298216000.

## Matrice multidimensionnelle — cas PR-signal
| Objet | Famille | Format | Rôle | Autorité (par champ) | Producteur | Consommateur | Contrat | État | Dépendances | Preuve | Héritage | Résolution |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `__ARCHITECTURE` § PR-signal | 23 Communication | Markdown | normatif | contenu : ce chantier | Claude | humains, fiche | — | EXPERIMENTAL | #731, abonnement | 3 réveils | en-tête commun | chemin + titre exact |
| `__EXPERIMENT_PR_SIGNAL.json` | 36 Expérimentation | JSON | objet structuré | `status`/`limits` : ce chantier ; `evidence.ref` : GitHub ; `certification`/`grantsPermission` : forcés par le schéma | Claude | banc, projection | `__EXPERIMENT_RECORD.schema.json` | PROVEN_EXPERIMENTAL | section normative | 8/8 PASS | `chantierId` constant | `recordId` unique |
| `__EXPERIMENT_RECORD.schema.json` | 18 Schémas | JSON Schema | contrat | ce chantier | Claude | ajv | JSON Schema 2020-12 | candidat | ajv | compile strict | — | `$id` |
| Banc (texte dans `__EXPERIMENTS`) | 19 Moteurs | JS (non commité comme code) | moteur | — | Claude | session | schéma + règles | LAB | ajv, gh | reconstruction à froid | — | exécution locale |
| Projection | 26 Projections | Markdown généré | vue | dérivée, jamais éditée | banc | humains | empreinte SHA-256 | régénérable | fiche | `c567ecdb…` | — | recalcul |
| #313 / `__SUIVI` | 29 Preuves | commentaires, Markdown | journal | GitHub (horodatage, ID) | tous | tous | `[BUS-MSG]` | append-only | — | IDs de commentaires | — | ID GitHub |

## Écarts
- Dimensions 12 (paramètres) et 34 (récursivité) : aucun support ici ; à rapprocher des métamodèles UEW (dimensions et récursivité PBS/FBS/WBS) dès que les permaliens sont disponibles.
- Métamodèle GRT non comparé directement (dépôt inaccessible).


Voir aussi `__DISCOVERIES` (fiches BL-DISC-001 à 013).
