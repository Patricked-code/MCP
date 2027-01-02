# Exigences et traçabilité

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **LAB** : `mcp/lab-agent-bus-live-313` · **État** : DOCUMENTED_CANDIDATE, LOT 1 préparatoire.

| Exigence | Intention | Lot | Test d'acceptation (BUS-02) | État |
|---|---|---|---|---|
| R-01 Un seul journal | I-01 | SP-01 | Aucun nouveau store ; diff limité à `eventJournal.ts` additif | SPÉCIFIÉ |
| R-02 N:N, ≥3 participants | I-01 | SP-01/02 | T-03 | SPÉCIFIÉ |
| R-03 FLOW_ID attribué par le serveur, ni secret ni permission | I-02 | SP-01 | T-05, T-10 | OUVERT (Q-E3) |
| R-04 États accepté/livré/acquitté distincts, ACK par destinataire et étape | I-03 | SP-01 | T-06 | SPÉCIFIÉ (ébauche) |
| R-05 Replay par curseur après reconnexion | I-03 | SP-01 | T-07 | Composant candidat #320 |
| R-06 Filtrage des droits côté serveur avant diffusion et replay | I-03 | SP-01 | T-09 | SPÉCIFIÉ |
| R-07 Anti-usurpation (identité attribuée par le serveur) | I-03 | SP-01 | T-10 | SPÉCIFIÉ |
| R-08 Contenu hors journal, par référence et empreinte | I-03 | SP-01 | T-11 | OUVERT (Q-E1) |
| R-09 Aucun message ne crée Task, claim ou lock | I-06 | SP-01 | T-12 | SPÉCIFIÉ |
| R-10 Indépendance vis-à-vis de Claude et ChatGPT | I-04 | SP-P0 | T-13 | PARTIEL |
| R-11 Transports réutilisés depuis #647 | I-04 | SP-03 | revue de diff | D-12 |
| R-12 Programme propre distinct de #235 | I-08 | — | revue documentaire | FAIT |
