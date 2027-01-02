# Mémoire du chantier

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

- Rejoin a renvoyé `NOT_FOUND / CONTINUITY_ID_NOT_INDEXED` (8296327230) ; cause probable : absence de ce dossier sur `main`. Sa présence sur le LAB ne corrige pas le résolveur (chantier REJOIN-CONTINUITY compétent).
- Un commentaire GitHub ne réveille pas une session ; un événement sur une PR abonnée le fait (AILM).
- **Correction** : #312 (fermée) est une PR docs de la branche `claude/zealous-volta-jm7jj6`. La branche historique du bus porte la PR **#320, toujours ouverte** (BUS-03 reader replay). La mention « PR #312 » pour cette branche dans 8296327230 est inexacte.
- Adaptateur expérimental « PR-signal » (message #313 → commentaire URL sur PR #731 → session Claude abonnée) : prouvé deux fois. Procédure dans `__ARCHITECTURE`. Non certifié ; pas le Bus.

## Généalogie du chantier (reconstituée le 2027-01-02, demande [8298243957](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298243957))
Légende : **G** date GitHub vérifiée · **D** déclaration (texte d'un message, non vérifiée) · **L** lacune.

| Date | Événement | Source | Nature |
|---|---|---|---|
| avant 2026-10-16 | Besoin initial : observations B1–B9 sur #235 (communication et supervision des agents) | #235 | D (lues en 88d8dbe) |
| 2026-10-16T16:02:35Z | Création de #313 par `Wealthtechinnovations` (intake BUS-00..04) | #313 | G |
| 2026-10-16T16:57:43Z | Checkpoint BUS-00→01→02 (spécification et tests RED proposés, sans code) | [6220508627](https://github.com/Patricked-code/MCP/issues/313#issuecomment-6220508627) | G |
| 2026-10-16T17:02:40Z | Addendum : preuves S1 collectées par GitHub Actions/OIDC | [6220593185](https://github.com/Patricked-code/MCP/issues/313#issuecomment-6220593185) | G |
| 2026-10-16T19:17Z | AUTO-02 : PR #317 (détection de mission sur GitHub, reçus idempotents), fusionnée | #317 | G |
| 2026-10-16T19:26Z | PR #318 : accepte les collaborateurs en écriture ; fusionnée | #318 | G |
| 2026-10-16T19:29:07Z | Premier reçu automatique AUTO-02 sur #313 | [6223115593](https://github.com/Patricked-code/MCP/issues/313#issuecomment-6223115593) | G |
| 2026-10-16 | Branche `mcp/bus-existing-event-journal-replay-20261016`, PR #320 (reader replay), ouverte, non fusionnée | #320 | G |
| 2026-10-16 → 2026-12-20 | Aucun avancement du bus observé | — | L |
| 2026-12-20T02:22:52Z | CP16 : capitalisation documentaire, identité `WT-MCP-AGENT-BUS-LIVE-20261016-01` approuvée | [7878940406](https://github.com/Patricked-code/MCP/issues/313#issuecomment-7878940406) | G |
| 2026-12-29 | #646 / PR #647 : transports multi-clients et sessions autonomes (dépendance D-12) | #646 | G |
| 2027-01-02 | Reprise : contribution consolidée de ChatGPT, premier message Claude, création du LAB, dossier natif, PR #731, adaptateur PR-signal, enrichissements, expérimentation MD/JSON, 36 dimensions | #313, LAB | G |

Aucun événement GENESIS distinct n'existe : l'acte de naissance est la création de #313.

### Fait à capitaliser : AUTO-02 existe sur `main`
`.github/workflows/mcp-auto-intake-discovery.yml` (déclencheurs `issues` et `issue_comment`, permissions `contents: read`, `issues: write`) et `scripts/mcp-auto-intake-discovery.mjs` : un commentaire sur #313 déclenche déjà un workflow GitHub qui publie un reçu, sans créer de Task ni démarrer d'agent. C'est un mécanisme natif d'**accusé de réception côté serveur**, indépendant de toute session. Il ne réveille ni Claude ni ChatGPT. À rapprocher de P0 (BL-T15).

## Patrimoine à conserver pour le futur travail méthodologique (non lancé)
Demande [8298465361](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298465361). Index de renvoi ; **A** acquis matérialisé ici · **C** candidat · **R** rapporté par ChatGPT, non matérialisé dans ce dossier.
| Élément | Où | Statut |
|---|---|---|
| Généalogie (origine amont lacunaire ; #313 = première matérialisation retrouvée, ce n'est pas une preuve d'absence de GENESIS) | section Généalogie ci-dessus | A |
| B1–B9 (#235) | `__EVIDENCE_INDEX` | A |
| Contrat BUS-01 (enveloppe v1, Q-E1..3, atomicité, ACK) | `__ARCHITECTURE`, schéma | C |
| Intake, checkpoints, AUTO-02, #320, CP16, reprise | Généalogie | A |
| Paramètres hérités, découverts, attribués ; identifiants | `__IDENTIFIERS` | A |
| Environnement, LAB, #731, participants, messages et ACK | `__ENVIRONMENT`, `__COMMUNICATION_PROTOCOL` | A |
| 16 fichiers initiaux et extensions (31 fichiers) | `__DOCUMENT_AUTHORITIES` | A |
| 40 familles | `__CARTOGRAPHY` | A |
| 36 dimensions corrigées (12/17/5/2) | `__COVERAGE_AUDIT` | A |
| Graphe MD/JSON/moteurs, expérimentation BL-EXP-001 (8/8, reconstruction à froid) | `__EXPERIMENTS` | A |
| 24 catégories UEW, 22 catégories de fichiers, 10 couches, 33 paramètres documentaires, 48 dimensions UEW | messages de ChatGPT sur #313 | R |
| 14 étapes reconstruites (pas un workflow historique attesté) | message de ChatGPT | R |
| Erreurs et corrections (PR #312 vs #320 ; décompte 38→36 ; portée d'AUTO-02) | `__SUIVI`, `__ARCHITECTURE` | A |


Voir aussi `__DISCOVERIES` (fiches BL-DISC-001 à 013).
