# Identifiants, contrats candidats et état d'attribution

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

| Identifiant | Rôle | Contrat candidat | Autorité d'attribution | État |
|---|---|---|---|---|
| CONTINUITY_ID `WT-MCP-AGENT-BUS-LIVE-20261016-01` | Identité du chantier | Nommage des chantiers existants | Dossier sur `main` (résolveur `missionContinuity.ts`) | HISTORIQUE, non indexé |
| PROJECT_ID `WT-PROJECT-MCP-001` | Projet parent | Dossiers `docs/projects/` | Existant | DÉCLARÉ |
| BUS_ID | Instance du bus | CP16 | À définir en BUS-01 | NOT_ASSIGNED |
| FLOW_ID | Point de jonction durable | CP16 (champs FLOW_*) | À définir en BUS-01 (Q-E3) | NOT_ASSIGNED |
| CHANNEL_ID / TOPIC_ID | Sous-périmètres de diffusion | CP16 | BUS-01 | NOT_ASSIGNED |
| PARTICIPANT_ID | Participant authentifié | Enveloppe v1 (`senderParticipantId`) | Serveur, depuis l'identité OAuth/session | NOT_ASSIGNED |
| MESSAGE_ID | Message | Enveloppe v1 | Serveur | Aujourd'hui : ID de commentaire GitHub (canal documentaire) |
| AGENT_ID | Instance d'agent | `.mcp/agents.json` (PR #321 : `MCP-AGENT-AUTO-INTAKE-BUS-001`, hors `main`) | Registre agents existant | HISTORIQUE, sans titulaire |
| SESSION_ID | Session autonome | `sessionService.ts`, PR #647 | Service de sessions existant | Non attribué pour ce chantier |

Règle : aucun identifiant runtime n'est créé dans ce dossier. Le schéma documentaire candidat de l'enveloppe est `WT-MCP-AGENT-BUS-LIVE-20261016-01__MESSAGE_ENVELOPE_V1.schema.json`.
