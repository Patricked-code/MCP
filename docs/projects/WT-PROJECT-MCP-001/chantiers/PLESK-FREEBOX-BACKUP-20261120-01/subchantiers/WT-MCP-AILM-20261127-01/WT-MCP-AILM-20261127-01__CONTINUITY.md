# WT-MCP-AILM-20261127-01 — CONTINUITY

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

- **Reprise** : appeler `mcp_rejoin_continuity` avec `WT-MCP-AILM-20261127-01`. En cas de panne de Rejoin, lire ce dossier puis [#492](https://github.com/Patricked-code/MCP/issues/492).
- **Parent** : `PLESK-FREEBOX-BACKUP-20261120-01`, [CONTINUITY parent](../../PLESK-FREEBOX-BACKUP-20261120-01__CONTINUITY.md).
- **Ordre de lecture** : [SUIVI](./WT-MCP-AILM-20261127-01__SUIVI.md), [TASKS](./WT-MCP-AILM-20261127-01__TASKS.md), [DECISIONS](./WT-MCP-AILM-20261127-01__DECISIONS.md), [EVIDENCE_INDEX](./WT-MCP-AILM-20261127-01__EVIDENCE_INDEX.md), puis [MANDATE](./WT-MCP-AILM-20261127-01__MANDATE.md) si nécessaire.
- **Contrôle d'autonomie à chaque reprise** : lire D11 dans [DECISIONS](./WT-MCP-AILM-20261127-01__DECISIONS.md) et l'appliquer. Avant toute question au propriétaire, vérifier qu'elle porte sur une exclusion de D11 ou sur une décision métier non déductible ; sinon agir et laisser les preuves.
- **Avant d'écrire** : relire `main`, les PR ouvertes, la file de tâches, les sessions et les verrous. Si le HEAD a bougé : arrêter, réobserver, réconcilier, vérifier, puis écrire.
- **Checkpoints** : publiés en commentaires de #492, avec l'identifiant AILM, le mot « checkpoint » au début et une ligne `NEXT_ACTION_CURRENT:`. Le marqueur ci-dessous déclare ce journal. Rejoin ignore encore ce marqueur pour un sous-chantier ; l'évolution est demandée au chantier Rejoin (#430).

<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":492} -->

## Message de jonction permanent

À transmettre tel quel à une nouvelle conversation ou à un nouvel agent autorisé :

> Rejoins le sous-chantier AILM `WT-MCP-AILM-20261127-01` du dépôt `Patricked-code/MCP`, enfant de `PLESK-FREEBOX-BACKUP-20261120-01`, programme `PB-AILM`. Suis l'accueil de `AGENTS.md`, appelle `mcp_rejoin_continuity` avec cet identifiant, puis lis CONTINUITY, SUIVI et TASKS dans son dossier `subchantiers/`. Lis les derniers commentaires de l'issue #492 : checkpoints, messages non acquittés, dernière prochaine action. Vérifie `main`, les PR, la file de tâches et les sessions avant d'écrire. Annonce ta reprise dans #492.

| Pour retrouver | Où |
| --- | --- |
| Mandat | [MANDATE](./WT-MCP-AILM-20261127-01__MANDATE.md) |
| Programme et tâches | [ROADMAP](./WT-MCP-AILM-20261127-01__ROADMAP.md), [TASKS](./WT-MCP-AILM-20261127-01__TASKS.md), [TODO](./WT-MCP-AILM-20261127-01__TODO.md) |
| Architecture et composants | [ARCHITECTURE](./WT-MCP-AILM-20261127-01__ARCHITECTURE.md), [CARTOGRAPHY](./WT-MCP-AILM-20261127-01__CARTOGRAPHY.md) |
| Rôles, environnement, canaux | [AGENTS](./WT-MCP-AILM-20261127-01__AGENTS.md) |
| Preuves et décisions | [EVIDENCE_INDEX](./WT-MCP-AILM-20261127-01__EVIDENCE_INDEX.md), [DECISIONS](./WT-MCP-AILM-20261127-01__DECISIONS.md) |
| Communication et checkpoints | [#492](https://github.com/Patricked-code/MCP/issues/492), canal documentaire permanent |

`NOT_FOUND` dans Rejoin ne prouve pas l'absence du sous-chantier : tant que ce dossier n'est pas sur `main`, il se lit sur la branche de la [PR #657](https://github.com/Patricked-code/MCP/pull/657).

## Reprise : ce qui est prouvé

- Reprise de la même session gouvernée après une coupure de connexion, le 30/12/2026 à 22:43 UTC, sans nouvelle session ni nouvelle affectation : **observée**.
- Résolution par le seul identifiant AILM : **testée** sur les fichiers du dépôt, pas en production.
- Reprise depuis une autre conversation ou par un autre agent : **non qualifiée**.

La prochaine action courante est tenue dans [SUIVI](./WT-MCP-AILM-20261127-01__SUIVI.md) uniquement.
