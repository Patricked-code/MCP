# Mission

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

Concevoir puis réaliser, sous gouvernance, le **MCP AGENT BUS LIVE** : couche de communication universelle, permanente, N:N, indépendante des agents, clients, transports et sessions particuliers, permettant à des participants autorisés (agents, humains, services, workflows) de publier, recevoir, relire et acquitter des messages gouvernés rattachés à un `FLOW_ID` durable.

Contraintes : un seul journal (`src/operationalMemory/eventJournal.ts`), aucun second bus/registre/moteur ; les moteurs spécialisés (OSINT, CCKM, UEW, gouvernance) restent propriétaires de leurs traitements ; information ≠ instruction ; aucun réveil prétendu.

Sources : corps de #313 (BUS-00..04), [CP16](https://github.com/Patricked-code/MCP/issues/313#issuecomment-7878940406), [contribution consolidée](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8296327230).
