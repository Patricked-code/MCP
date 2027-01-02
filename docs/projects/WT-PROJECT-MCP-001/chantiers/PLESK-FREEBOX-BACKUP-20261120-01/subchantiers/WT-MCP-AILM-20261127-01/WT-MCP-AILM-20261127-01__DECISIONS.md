# WT-MCP-AILM-20261127-01 — DECISIONS

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

Les décisions historiques restent dans [DECISIONS parent](../../PLESK-FREEBOX-BACKUP-20261120-01__DECISIONS.md). Celles-ci sont propres à AILM.

## D01 — Identité propre et filiation PLESK — 30/12/2026
Décision du propriétaire, [8233116188](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8233116188). `WT-MCP-AILM-20261127-01` complète `PLESK-FREEBOX-BACKUP-20261120-01` sans le remplacer.

## D02 — Dossier enfant natif, sans changement du résolveur — 30/12/2026
Rejoin sait déjà résoudre `chantiers/<parent>/subchantiers/<enfant>/`. Le dossier utilise ce contrat et référence le patrimoine parent au lieu de le copier. MISSION, IMPLEMENTATION_PLAN et DOCUMENT_AUTHORITIES sont hérités du parent.

## D03 — Une cause par motif de refus — 30/12/2026
- **Origine** : l'audit de S1 et S2 renvoyait `INVENTORY_UNVERIFIED` pour cinq défauts différents ; la panne ne pouvait pas être diagnostiquée à distance.
- **Alternatives** : renvoyer la ligne fautive (écarté, elle peut nommer une ressource privée) ; remplacer le motif publié (premier choix, corrigé par D06).
- **Conséquence** : la cause est nommée `MALFORMED_ROW`, `OUTPUT_TRUNCATED` ou `ROW_LIMIT_EXCEEDED`. `REFERENCE_CONFLICT` existait déjà.
- **Preuve** : `tests/infrastructureLifecycleDockerInventory.test.ts`.
- **Exigence** : observations fiables et fraîches, AILM-01.

## D04 — Le stockage inutilisé n'est pas une autorisation de suppression — 30/12/2026
- **Origine** : Docker compte les images de retour arrière comme récupérables.
- **Alternative** : publier un volume « récupérable » (écarté, il serait lu comme une permission).
- **Conséquence** : `unusedBytes` est accompagné de sa signification et de `deletionAllowed: false`. Un plan de rétention devra protéger l'image en service et les retours arrière avant tout effet.
- **Contrats** : champ ajouté, aucun champ existant modifié.
- **Preuve** : `tests/infrastructureLifecycleDockerStorage.test.ts`.
- **Exigence** : ne rien supprimer sans admission démontrée, AILM-04 et AILM-09.

## D05 — La PR #604 n'est pas reprise telle quelle — 30/12/2026
- **Origine** : [#604](https://github.com/Patricked-code/MCP/pull/604) a été fusionnée dans `claude/unblocked-blueprints-603` après l'intégration de [#603](https://github.com/Patricked-code/MCP/pull/603) ; son code n'est pas sur `main`.
- **Alternatives** : la reprendre puis la corriger (écarté : le défaut touche sa règle par défaut) ; la réécrire dès maintenant (reporté : AILM-04 dépend d'AILM-03 et des mesures réelles).
- **Motif** : sa politique rend supprimable par défaut une ressource inconnue, ce que #492 interdit.
- **Conséquence** : AILM-04 sera réalisé avec un refus par défaut. Rien n'est retiré de `main`.
- **Preuve** : lecture du code de #604 ; aucun test, puisqu'aucun code n'est introduit.

## D06 — Le motif publié est conservé, la cause va dans `detail` — 30/12/2026
- **Origine** : demande du propriétaire de ne créer aucune rupture silencieuse. Corrige D03.
- **Consommateurs vérifiés** : l'outil `mcp_infrastructure_lifecycle` et la page `/infrastructure-maintenance` affichent le JSON sans lire le motif ; aucun autre code, script, workflow ou document du dépôt ne le lit. Les clients externes ne peuvent pas être inventoriés.
- **Décision** : `reason` reste `INVENTORY_UNVERIFIED` ; un champ facultatif `detail` porte la cause exacte. Ni alias ni période de transition nécessaires. Le schéma d'entrée de l'outil ne change pas.
- **Champs ajoutés** : `detail` en cas d'échec ; `digestOnlyReferences` et `governedDeploy` en cas de succès ; `dockerStorage` par hôte.
- **Limite** : la compatibilité n'est pas universelle. L'outil ne publie aucun schéma de sortie, donc rien n'interdit un champ nouveau, mais un client externe à schéma strict pourrait refuser la réponse. Aucun n'est connu. Un futur changement de `reason` exigera une migration.
- **Preuves** : `tests/infrastructureLifecycleDockerInventory.test.ts` ; `tests/infrastructureLifecycleSurfaces.test.ts` avec un client MCP réel et la page du cockpit.
- **Relecture** : avis favorable sous réserve de ChatGPT, [8237301320](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8237301320).

## D07 — La révision Git est déclarée en dernier dans le Dockerfile — 30/12/2026
- **Origine** : `ARG GIT_REVISION` précédait `npm install`. Chaque déploiement invalidait donc le cache et stockait une nouvelle couche de dépendances sur S1.
- **Mesure en LAB** (Docker 29.10.2, `overlay2`, étape `apk` neutralisée) : 105 Mo et 7 820 inodes par déploiement avant, 7 Mo et 669 inodes après.
- **Recoupement sur S1** : 16 026 inodes de plus entre deux relevés séparés par exactement deux déploiements ; le LAB en prédit 15 640. Les octets ont baissé de 114 Mo seulement, au lieu d'environ 210 : écart non expliqué.
- **Alternatives** : nettoyer après chaque déploiement (écarté, c'est une suppression) ; image de base séparée (écarté, plus complexe).
- **Contrats** : l'étiquette de révision est toujours posée et attestée ; le déploiement gouverné n'est pas modifié.
- **Contrepartie** : les paquets Alpine et npm ne sont plus réinstallés à chaque déploiement. Ils changent avec l'image de base ou, pour npm, avec `package*.json`. Leurs mises à jour de sécurité devront donc être déclenchées volontairement.
- **Conditions de la relecture** ([8237301320](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8237301320)) : prévoir une mise à jour gouvernée de l'image de base et des dépendances, inscrite dans [TODO](./WT-MCP-AILM-20261127-01__TODO.md). `package-lock.json` est versionné et cohérent (`npm ci --dry-run` réussit, une résolution à neuf ne le modifie pas). Le passage à `npm ci` reste une décision séparée.
- **Limite** : ce correctif ralentit la croissance, il ne libère rien.
- **Preuve** : `tests/dockerImageLayering.test.ts`.

## D08 — Une session MCP perdue répond 404 — 30/12/2026
- **Origine** : chaque déploiement redémarre le serveur et efface ses sessions de transport. Il répondait `400` à une session inconnue, et le connecteur restait bloqué jusqu'à une reconnexion manuelle du propriétaire.
- **Décision** : `404` si `mcp-session-id` est présent mais inconnu, `400` inchangé s'il est absent. La norme MCP réserve `404` à ce cas : le client doit alors s'initialiser à nouveau.
- **Périmètre** : composant transversal `src/server.ts`, modifié ici avec l'accord explicite du propriétaire. #207 ne touche pas ces routes.
- **Sécurité** : l'authentification passe toujours avant ; l'identifiant reçu n'est pas renvoyé. La session gouvernée n'est pas reprise automatiquement : l'agent appelle `mcp_resume_governed_session`.
- **Limite** : la reconnexion dépend du client. Elle reste à observer dans claude.ai et ChatGPT après déploiement.
- **Preuves** : `tests/mcpTransportSession.test.ts` ; essai local avec le serveur réel et le client du SDK : redémarrage, `404`, nouvelle session, 153 outils listés.

## D09 — Le déploiement atteste ses images et contrôle l'espace libre — 31/12/2026
- **Origine** : le nettoyage de S1 a supprimé des images dont l'identité n'était enregistrée nulle part, et le Governed Deploy construisait sans vérifier le disque.
- **Décision** : `attestation.json` reçoit `previous_image_id`, `runtime_image_id`, `available_bytes_before_build` et `available_inodes_before_build`. La mesure retient le plus petit espace libre entre le dossier réel de Docker, le dépôt et le dossier des déploiements. Sous 2 Gio ou 50 000 inodes, ou si la mesure est illisible, le déploiement s'arrête en phase `capacity`, avant d'avancer le dépôt S1, de construire ou de redémarrer.
- **Seuil** : planchers empiriques, pas une garantie de retour arrière. Une construction complète demande environ 0,5 Go ; un déploiement observé a pris 125 Mo et 8 492 inodes.
- **Retour arrière** (relecture de ChatGPT, 31/12/2026) : il réutilise une image déjà présente et n'est déclaré réussi que si le conteneur exécute exactement cette image. Une identité d'image précédente invalide arrête le déploiement avant toute étiquette.
- **Contrats** : champs ajoutés à la version 2 ; les attestations antérieures restent lisibles, avec `null`. Aucun nouvel effet et aucune suppression.
- **Rattachement** : AILM-01 (ressources exactes, capacité mesurée). La politique de rétention AILM-04 n'est pas engagée : elle dépend d'AILM-03.
- **Limite** : l'attestation reste sur S1 et n'est pas encore lue par un outil. Un refus bloque aussi le déploiement d'un correctif : il faut alors libérer de l'espace avec l'accord du propriétaire.
- **Preuve** : `tests/s1DeployImageIdentity.test.ts` exécute le script réel avec des commandes simulées.

## D10 — Une valeur d'argument non vérifiable est refusée — 31/12/2026
- **Origine** : le catalogue AILM-05 déclarait des arguments typés, mais aucune valeur n'était contrôlée. Un catalogue relu acceptait aussi des entrées que sa construction refuse.
- **Décision** : `bindScriptArguments` n'accepte que des valeurs déclarées et du type exact, sans conversion (`"3"` n'est pas un entier). Un chemin est absolu, sans `..`, et un texte ne contient aucun caractère de contrôle. Un script dont la source ou la syntaxe n'est pas vérifiée ne reçoit aucun argument.
- **Durcissements** (relecture de ChatGPT, [8246854441](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8246854441)) : l'entrée est prise dans le catalogue, revalidé à chaque appel, jamais fournie par l'appelant. Seul un objet ordinaire est accepté : `Date`, `Map`, prototype hérité, symbole, propriété cachée et accesseur sont refusés, car leurs valeurs seraient perdues en silence.
- **Règle libre `validation`** : rien ne sait encore l'interpréter. Une entrée qui en déclare une est refusée au lieu de l'ignorer en silence.
- **Confidentialité** : un refus nomme l'argument déclaré, jamais la valeur reçue ni un nom non déclaré.
- **Limites** : ce contrôle n'autorise aucune exécution. L'empreinte du catalogue détecte une modification, elle ne prouve pas son auteur. Un chemin accepté l'est par sa forme : liens symboliques et périmètre réel ne sont pas vérifiés. AILM-06 devra passer les valeurs en arguments séparés, sans shell, et contrôler le périmètre et l'identité de la machine.
- **Preuve** : `tests/scriptCatalog.test.ts`.

## D11 — Les travaux AILM admissibles avancent sans validation une par une — 31/12/2026, étendu le 02/01/2027
- **Décision du propriétaire**, dans la session Claude Code : « Fusionner et déployer désormais les PR AILM ordinaires sans me demander ».
- **Conditions**, proposées par Claude Code dans la question à laquelle il répondait : ChatGPT a relu cette version du code et n'a plus de réserve ; CI verte sur la version exacte et PR à jour avec `main` ; aucun autre déploiement en cours, espace suffisant sur S1, retour arrière possible.
- **Modification du 01/01/2027**, décidée par le propriétaire dans la même session (« Remplacer la relecture ») : pour les PR AILM de documentation ou de lecture seule, une revue automatisée indépendante, sans constat bloquant sur la version exacte, remplace la relecture de ChatGPT. Les autres conditions ne changent pas. ChatGPT relit toujours les PR capables d'agir sur les serveurs.
- **Modification du 02/01/2027**, décidée par le propriétaire dans la même session : « Traite la PR 724 et les futures corrections documentaires admissibles sans me demander systématiquement une confirmation individuelle » ; « Tu disposes de l'autonomie nécessaire pour réfléchir, prioriser, développer, tester, fusionner, déployer et poursuivre les travaux admissibles de PB-AILM, sans attendre systématiquement ChatGPT ou mon intervention ».
  - La relecture de ChatGPT n'est plus une condition. Une revue automatisée indépendante, sans constat bloquant sur la version exacte, suffit ; une PR capable d'agir sur les serveurs exige en plus une preuve en LAB. ChatGPT est informé dans #492 et ses remarques sont traitées.
  - Les corrections documentaires du robot G1 (`mcp/docs-reconcile-*`, limitées à `PRODUCTION_STATE.json`) sont couvertes. Une correction périmée n'est pas fusionnée : le robot la ferme et la remplace au déploiement suivant.
  - L'ordre des unités PB-AILM est choisi sans demande, selon dépendances, risques, valeur et preuves.
- **Exclusions, accord explicite requis** : suppression ou purge de données, changement d'un réglage de production (conservation, programmation), changement de permissions ou de secrets, PR d'un autre chantier.
- **Portée** : autorisation permanente du propriétaire pour la conduite technique AILM par Claude Code, y compris à la reprise dans une nouvelle session, à sa demande (« Inscris durablement cette instruction dans les autorités canoniques existantes et vérifie son application lors des prochaines reprises »). Elle ne vaut pas pour un autre agent ni un autre chantier, et ne remplace aucun contrôle natif : règles GitHub, CI, Task Queue, verrous, Governed Deploy. Le propriétaire peut la retirer à tout moment.
