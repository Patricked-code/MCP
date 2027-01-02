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
