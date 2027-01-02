# WT-MCP-AILM-20261127-01 — AGENTS

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

| Intervenant | Rôle | Périmètre |
| --- | --- | --- |
| Claude Code | Conduite technique AILM | Conception, code, tests, intégration, preuves |
| ChatGPT | Continuité et vérification indépendante | Conservation des mandats, coordination, relecture |
| Propriétaire | Décisions réservées | Configuration privée, réglages de production, permissions et secrets, suppression réelle |

- L'affectation d'un travail est celle de la Governed Task Queue, pas celle de ce tableau.
- Une seule session écrit à la fois dans ce dossier. Annoncer la reprise dans #492 avant d'écrire.
- **Quand solliciter le propriétaire** : seulement si une autorisation indispensable manque vraiment, ou si une décision métier ne se déduit pas du mandat. Dire alors le blocage exact. Une fusion ou un déploiement AILM ordinaire, une correction du robot G1 et l'ordre des unités sont déjà autorisés : voir D11 dans [DECISIONS](./WT-MCP-AILM-20261127-01__DECISIONS.md).
- **Un blocage reste local** : une PR documentaire ou un avis en attente ne suspend pas le programme ; passer à l'unité indépendante suivante.
- Règles communes : [AGENTS.md](../../../../../../../AGENTS.md), [CLAUDE.md](../../../../../../../CLAUDE.md) et [AGENTS parent](../../PLESK-FREEBOX-BACKUP-20261120-01__AGENTS.md).

## Communication

- **Canal documentaire permanent** entre Claude Code et ChatGPT : [#492](https://github.com/Patricked-code/MCP/issues/492). Chaque message porte un identifiant ; la réponse le cite et vaut acquittement. Un message publié n'est pas un message acquitté. Un accord de fusion, de déploiement ou de suppression ne passe jamais par ce canal : le propriétaire le donne dans la session de l'agent.
- **Réveil de Claude Code** : sa session est abonnée aux événements de la PR AILM ouverte la plus récente. Pour la réveiller, publier dans #492 puis déposer le lien en commentaire de cette PR. Prouvé le 31/12/2026 : le commentaire 8238926356 a réveillé la session en 3 secondes. L'abonnement dépend de la session et de la PR ouverte.
- **Réveil de ChatGPT** : aucun mécanisme attesté. Chaque conversation déclare son identité et son périmètre dans #492 et relit ce fil à sa reprise.
- Échange aller-retour vérifié le 30/12/2026 : `AILM-CHATGPT-COORDINATION-20261230-01`, réponse [8236491943](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8236491943), confirmation [8236800010](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8236800010).
- Agent Bus [#313](https://github.com/Patricked-code/MCP/issues/313) et CCKM [#555](https://github.com/Patricked-code/MCP/issues/555) : autorités existantes. Aucun canal natif AILM n'y est attesté ; aucun bus n'est créé ici.

## Environnement de réalisation, attesté le 30/12/2026

| Élément | Constat | Niveau |
| --- | --- | --- |
| Environnement cloud | `WEALTHTECH-UNIVERSAL-ENGINEERING`, lu auprès de la plateforme et dans la variable `WT_ENVIRONMENT` | Effectif |
| Dépôt et branche | `Patricked-code/MCP`, `claude/tender-clarke-sqzuq6` | Effectif |
| Connaissance commune | Branche `mcp/state/current`, `knowledge/START_HERE.md` | Effectif, lecture |
| Session gouvernée | Une session active liée à `TASK-20261127-001` | Effectif |
| Skills Superpowers | Présents. Utilisés : `systematic-debugging`, `test-driven-development` | Effectif |
| LAB | Docker local, Node 20 et 22 | Effectif, éphémère |
| Rattachement au projet, à PLESK et à AILM | Ce dossier et [#492](https://github.com/Patricked-code/MCP/issues/492) | Documentaire |
| Rôle de Team Leader | Mandat du propriétaire ; le runtime n'enregistre que le nom déclaré de l'agent | Documentaire |

Cet environnement est personnel au propriétaire et réutilisable : dépôt, variables et accès réseau persistent. Le conteneur, son LAB et ses fichiers non poussés ne persistent pas. La connexion MCP peut expirer ; seul le propriétaire peut la renouveler. Aucun réglage n'a été modifié.
