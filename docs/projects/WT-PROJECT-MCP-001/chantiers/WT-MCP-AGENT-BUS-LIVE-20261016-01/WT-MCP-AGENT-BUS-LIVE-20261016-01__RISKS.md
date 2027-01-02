# Risques et sécurité

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

| ID | Risque | Mesure |
|---|---|---|
| RK-01 | Prendre un message pour une instruction exécutable | R-09 ; le message reste une donnée |
| RK-02 | Usurpation d'émetteur ou de FLOW | Identités attribuées par le serveur (R-07) |
| RK-03 | Fuite de contenu sensible dans le journal | Allowlist et redaction existantes ; contenu par référence (R-08) |
| RK-04 | Second bus ou journal concurrent | R-01 ; D-12 |
| RK-05 | Collision avec #647, #319 | `__DEPENDENCIES` |
| RK-06 | Croire à un réveil permanent | Adaptateur PR-signal marqué expérimental |
| RK-07 | Merge accidentel de #731 | Titre et corps NO-MERGE ; brouillon |
| RK-08 | Boucle de messages entre agents | Idempotence, déduplication, budgets (SP-TC) |
| RK-09 | Perte de continuité à la fermeture d'une session | Canal durable #313 ; `__START_HERE` |
