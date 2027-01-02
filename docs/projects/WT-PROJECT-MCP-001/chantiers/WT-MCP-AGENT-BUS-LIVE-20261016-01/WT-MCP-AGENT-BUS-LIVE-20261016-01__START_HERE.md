# Démarrage à froid

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

1. **Ne pas** utiliser `mcp_rejoin_continuity` (D-01) : le dossier n'est pas sur `main`, donc non indexé.
2. Lire `__DISCOVERIES` (ce que l'on sait de neuf), puis ce dossier sur la branche `mcp/lab-agent-bus-live-313` : `__MANDATE` (ce qui est permis), `__SUIVI` (dernier état et NEXT_ACTION), `__DECISIONS`.
3. Relire l'instruction persistante [8297492137](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297492137) (D-08).
4. Lire #313 depuis le curseur de `__EVIDENCE_INDEX` ; accuser réception selon `__COMMUNICATION_PROTOCOL`.
5. Réobserver le HEAD du LAB avant toute écriture ; un writer par fichier (`__DOCUMENT_AUTHORITIES`).
6. Poursuivre `NEXT_ACTION`, puis publier commit + `[BUS-MSG]`.

En cas d'incident (CI rouge sur #731, HEAD déplacé, conflit) : voir `__CONTINUITY`, section Reprise.
