# État courant (instantané unique)

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313`.
> Fonction reprise du `CURRENT_STATE` / `NEXT_ACTION` de GRT (rapporté, non vérifié). Ce fichier est **remplacé** à chaque itération ; l'historique reste dans `__SUIVI` et Git.

| Champ | Valeur |
|---|---|
| Observé le | 2027-01-02T04:55Z |
| Phase | LOT 1 préparatoire (documentaire) |
| Statut global | DOCUMENTED_CANDIDATE ; BUS-03 `STOP_WRITE` ; `BUS_LIVE_OPERATIONAL` non déclaré |
| Sous-programmes | SP-P0 partiel (canal + adaptateur PR-signal prouvé) ; SP-00 en cours ; SP-01 ébauche enveloppe ; SP-02 plan de tests écrit ; SP-03/04 bloqués |
| Identifiants | FLOW_ID, BUS_ID, PARTICIPANT_ID : NOT_ASSIGNED ; CONTINUITY_ID non indexé |
| Dépendances bloquantes | #647 (transports/sessions), gate STOP_WRITE, indexation sur `main` |
| Dernier message #313 traité | 8298103359 |
| **NEXT_ACTION** | Lire #646, #213/#215, #395, #389 ; réduire les familles MANQUANT |
