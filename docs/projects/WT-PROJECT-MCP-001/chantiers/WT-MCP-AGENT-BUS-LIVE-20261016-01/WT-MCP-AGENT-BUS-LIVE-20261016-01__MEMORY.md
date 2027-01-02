# Mémoire du chantier

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

- Rejoin a renvoyé `NOT_FOUND / CONTINUITY_ID_NOT_INDEXED` (8296327230) ; cause probable : absence de ce dossier sur `main`. Sa présence sur le LAB ne corrige pas le résolveur (chantier REJOIN-CONTINUITY compétent).
- Un commentaire GitHub ne réveille pas une session ; un événement sur une PR abonnée le fait (AILM).
- **Correction** : #312 (fermée) est une PR docs de la branche `claude/zealous-volta-jm7jj6`. La branche historique du bus porte la PR **#320, toujours ouverte** (BUS-03 reader replay). La mention « PR #312 » pour cette branche dans 8296327230 est inexacte.
- Adaptateur expérimental « PR-signal » (message #313 → commentaire URL sur PR #731 → session Claude abonnée) : prouvé deux fois. Procédure dans `__ARCHITECTURE`. Non certifié ; pas le Bus.
