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
| KNOWLEDGE / DISCOVERIES | S | `__MEMORY` (faits), `__ARCHITECTURE` (découvertes techniques) |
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
