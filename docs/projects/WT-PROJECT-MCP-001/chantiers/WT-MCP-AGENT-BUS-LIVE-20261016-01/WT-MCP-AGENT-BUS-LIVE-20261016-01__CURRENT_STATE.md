# État courant (instantané unique)

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313`. Remplacé à chaque itération ; l'historique est dans `__SUIVI` et Git.

Observé le 2027-01-02T04:05Z. Priorité du propriétaire ([8298243957](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298243957)) : **finir BUS LIVE** ; le travail méthodologique universel est différé.

## État par lot (BUS-00 → 04)
| Lot | Critère de fin | État | Dépendances | Permission manquante |
|---|---|---|---|---|
| BUS-00 Réconciliation | Sources lues, autorités réconciliées | LISTE ÉPUISÉE : toutes les sources pertinentes lues ou écartées ; à approfondir #346 (OAuth) et #604 (rétention, hors `main`) | — | aucune (LOT 1) |
| BUS-01 Spécification | Enveloppe, FLOW, ACK, droits, replay spécifiés et relus | ÉBAUCHE : enveloppe v1 + schéma ; Q-E1..3 PROPOSÉES (à valider) | réponses de ChatGPT et du propriétaire | aucune (LOT 1) |
| BUS-02 Tests RED | T-01..T-15 écrits en échec | SPÉCIFIÉS dans `__TEST_PLAN`, non écrits | BUS-01 | écriture de tests (`tests/`) : hors LOT 1 |
| BUS-03 Implémentation | Tests verts, additive, sans régression | BLOQUÉ | BUS-02 ; `STOP_WRITE` ; #647 ; #320 | levée de `STOP_WRITE`, branche de réalisation, code `src/` |
| BUS-04 Certification | C-01/C-02 sur transport déployé | BLOQUÉ | BUS-03 ; Governed Deploy | merge, déploiement |

## Réconciliations
- #235 : parent, non modifié ; B1–B9 intégrées.
- #320 : composant candidat intact (D-10), CI verte à `05db818`, à rejouer sur `main` actuel lors de BUS-03.
- `STOP_WRITE` : non levé.

## Plan de clôture
12 étapes C1–C12 dans `__ROADMAP` : C1 fait ; C3, C4 en cours ; C5 dossier préparé ; C6 fait (local) ; C2, C7–C12 bloqués par des gates.

## NEXT_ACTION (unique)
Attendre les réponses à Q-E1..Q-E4 et les décisions du propriétaire sur les dossiers BUS-02 et BUS-03 ; entre-temps, à chaque réveil, lire #313 et intégrer. Aucune autre étape admissible en LOT 1 ne reste sans dépendance.
