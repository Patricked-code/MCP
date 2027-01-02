# Cartographie — 40 familles et 80 fonctions

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

Source : [8297212323](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297212323) (40 familles, Open Engineering) et annexe de [8296327230](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8296327230) (80 fonctions). Rapprochement progressif ; aucune création de dossier ni d'agent.

## Matrice 40 familles (état initial)
| # | Famille | Existant observé pour ce chantier | État |
|---|---|---|---|
| 01 | Constitution/identité | `__MISSION`, CP16 | PARTIEL |
| 02 | Autorités | `__SOURCE_OF_TRUTH`, `__DOCUMENT_AUTHORITIES` | PARTIEL |
| 03 | Gouvernance/gates | CLAUDE.md, AGENTS.md, backlog V2 (hérité) | HÉRITÉ |
| 04 | Instructions/provenance | #313 `[BUS-MSG]` | PARTIEL |
| 05 | Programmes propres | `__ROADMAP` | PARTIEL |
| 06 | Planification | `__ROADMAP`, `__IMPLEMENTATION_PLAN` | PARTIEL |
| 07 | Travaux/tâches | `__TASKS`, `__TODO` | PARTIEL |
| 08 | Suivi/avancement | `__SUIVI` | PARTIEL |
| 09 | Journaux typés | `__SUIVI` ; `eventJournal.ts` (runtime) | PARTIEL |
| 10 | Mémoire canonique | `__MEMORY` ; docs/gwc/canonical-memory (hérité) | À RAPPROCHER |
| 11 | Connaissance/graphe | CCKM #555 | À RAPPROCHER |
| 12 | Recherche/OSINT | #529 | À RAPPROCHER |
| 13 | Idées | — | MANQUANT |
| 14 | Exigences | `__INTENTIONS` | PARTIEL |
| 15 | Architecture/ADR | `__ARCHITECTURE`, `__DECISIONS` | PARTIEL |
| 16 | Cartographies | ce fichier ; UNIMAP #633 | PARTIEL |
| 17 | Contrats | CP16 (candidat) | PARTIEL |
| 18 | Schémas/modèles | — | MANQUANT |
| 19 | Registres fédérés | registres MCP existants | À RAPPROCHER |
| 20 | Agents | annexe 80 fonctions, `__AGENTS` | PARTIEL |
| 21 | Sessions autonomes | `sessionService.ts` | À RAPPROCHER |
| 22 | Environnements/bindings | `transportBindings.ts` | À RAPPROCHER |
| 23 | Communication Bus/Flow/ACK | #313, CP16 | PARTIEL |
| 24 | Continuité | `__CONTINUITY` | PARTIEL |
| 25 | Autonomie | AUTONOMY-24X7 | À RAPPROCHER |
| 26 | Workflows/runbooks | docs/runbooks | À RAPPROCHER |
| 27 | Open Engineering | UEW #621 | À RAPPROCHER |
| 28 | LAB | branche LAB | PARTIEL |
| 29 | Artefacts/versions | commits LAB | PARTIEL |
| 30 | Données/lineage | — | MANQUANT |
| 31 | Décisions | `__DECISIONS` | PARTIEL |
| 32 | Risques/incidents | — | MANQUANT |
| 33 | Sécurité | OAuth/WRITE gate (hérité) | HÉRITÉ |
| 34 | Tests | — (BUS-02) | MANQUANT |
| 35 | Preuves/certification | `__EVIDENCE_INDEX` | PARTIEL |
| 36 | Réalisation technique | — (BUS-03) | BLOQUÉ |
| 37 | Livraison/exploitation | Governed Deploy (hérité) | HÉRITÉ |
| 38 | Réconciliation | #441 | À RAPPROCHER |
| 39 | Réutilisation/transmission | — | MANQUANT |
| 40 | Clôture/conservation | — | MANQUANT |

## 80 fonctions candidates
Douze familles (Admission, Investigation, Historique et mémoire, Connaissance, Idées et besoins, Programmes, Architecture, Documentation, Réalisation, Validation, Exploitation, Continuité). Catalogue non instancié ; rapprochement avec GRT #270/#289/#291/#292 à faire (BL-T09).
