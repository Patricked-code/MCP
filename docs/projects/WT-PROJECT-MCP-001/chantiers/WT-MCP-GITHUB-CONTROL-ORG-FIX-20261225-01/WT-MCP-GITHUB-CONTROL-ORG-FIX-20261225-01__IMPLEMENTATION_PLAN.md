# Procédure de rapprochement IAM-09 pour S1 et S2

## 1. Choisir le périmètre et contrôler les collisions

Relire la dernière décision de [#606](https://github.com/Patricked-code/MCP/issues/606) et le [contrat IAM-09](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7497499191). Identifier le consommateur, le serveur, le propriétaire, le dépôt, l’opération et son autorité. Suspendre l’opération concernée en cas d’ambiguïté, de refus ou de travail concurrent.

## 2. Vérifier la sélection sur S1

Lire `github_durable_accounts_status` sans publier son contenu brut. Vérifier le login et la référence déclarée. Pour une organisation, vérifier aussi l’appartenance. Appliquer le contexte de dépôt exact avant celui du propriétaire. Ne substituer ni un autre utilisateur ni la référence dédiée au journal E2 après un refus. Le statut actif et une authentification réussie ne prouvent aucun droit d’écriture.

Après CI et revue, utiliser Governed Deploy puis comparer main, Git S1, révision du conteneur et configuration montée. Recetter `github_get_repository_state` sur les six cas de `tests/githubControlRegistry.test.ts`. Contrôler le nom complet et l’ID du dépôt. Vérifier les refus hors registre, hors contexte, compte inactif et opération réservée aux organisations. Aucune écriture de test sur un dépôt tiers.

## 3. Identifier les consommateurs S2

Lire les correspondances `repoMappings` de `data/mcp-git-registry.json` avec le filtre S2. Utiliser uniquement les clés admises par `git_status_project_s2`. Comparer les URL de lecture et d’envoi au dépôt déclaré, sans persister les URL brutes. Vérifier à chaque reprise les autorisations réelles.

| Clé du projet | Dépôt de référence | Limite au 27 décembre 2026 |
|---|---|---|
| api_opcv | Wealthtechinnovations/api_opcv | Lecture, déploiement désactivé |
| front_end_opcvm | Wealthtechinnovations/front_end_opcvm | Lecture, déploiement désactivé |
| stablecoin_frontend | Patricked-code/Stablecoin | Lecture, déploiement désactivé |

Ces correspondances identifient les consommateurs. Elles n’autorisent aucune destination de stockage de secret. Le nom du propriétaire dans une URL ne prouve pas l’identité qui s’authentifie.

## 4. Décider si une synchronisation est nécessaire

L’ancienne attente d’import depuis S2 ne déclenche aucune réplication vers S2. Pour un consommateur Git S2, demander à l’autorité IAM de l’environnement une preuve de la référence sélectionnée pour le chemin exact et le compte d’exécution concerné. Préserver les autres propriétaires, GitLab et les configurations existantes. Un routage générique commun aux deux utilisateurs ne prouve pas la séparation.

Si le consommateur a besoin d’un provisionnement, l’autorité doit valider le mécanisme de gestion des secrets, les deux destinations distinctes, les accès minimaux, le retour arrière et l’opération pour le dépôt visé. Arrêter si une destination ou le mécanisme manque. Aucun outil de statut Git, de déploiement ou d’exécution de scripts métier ne remplace cette autorité. Ne rien écrire sur S1 ou dans le magasin global de Git.

## 5. Attester et tracer

Obtenir par l’interface IAM habilitée de S2, pour chaque destination, un reçu récent avec date UTC, provenance vérifiable, référence logique, identité GitHub et ID, dépôt et ID, opération de lecture et résultat. Vérifier le routage pour les deux comptes et le refus d’un contexte différent sans repli. Écarter une preuve incomplète, contradictoire ou périmée. Après un refus ou une divergence, suspendre toute nouvelle opération et faire appliquer le retour arrière par l’autorité ayant effectué le changement.

Conserver séparément les résultats d’installation, d’authentification et d’égalité inter-hôtes. Un même login ne démontre pas l’égalité de deux credentials. Sans preuve indépendante, laisser les champs IAM-09 concernés à `UNVERIFIED`. Consigner les résultats expurgés et les liens aux reçus autorisés dans [#606](https://github.com/Patricked-code/MCP/issues/606). Ne publier ni valeur, empreinte de jeton, chemin privé ou identifiant de session.

## 6. Contrôler les reçus indépendants S2

Suivre la [demande adressée à l’autorité IAM](https://github.com/Patricked-code/MCP/issues/441#issuecomment-8085852439). Attendre qu’elle identifie le mécanisme habilité et ses destinations avant tout provisionnement. Pour chaque consommateur de la section 3, comparer les résultats à la configuration en vigueur. Ne pas déduire le compte authentifié du propriétaire du dépôt.

| Contrôle | Preuve à confronter à la politique | Motif de suspension |
|---|---|---|
| Installation | Reçu S2 de l’autorité de provisionnement pour deux références logiques distinctes, avec le périmètre et le compte d’exécution autorisés | Destination non approuvée, commune ou indéterminée |
| Identité | Observation GitHub depuis S2 pour chaque référence, avec login, identifiant numérique et horodatage | Réponse non authentifiée, identité différente ou preuve périmée |
| Routage | Référence effectivement choisie par le consommateur pour le dépôt exact et résultat de lecture, avec identifiant GitHub du dépôt | Sélection générique, plusieurs références possibles ou dépôt inattendu |
| Refus | Décision IAM sur un contexte interdit, sans recours à une seconde référence | Substitution de compte ou opération inattendue |
| Concordance entre hôtes | Verdict distinct de l’autorité IAM, uniquement si une égalité est requise | Aucune comparaison indépendante disponible |

Une autorisation de synchroniser définit le périmètre du travail. L’autorité d’environnement détermine les destinations. En l’absence de reçus, conserver les valeurs inconnues, inscrire la dépendance dans #606 et préserver l’installation existante. Ne joindre au journal public que le verdict expurgé et une référence non sensible.

## 7. Utiliser le mécanisme natif étendu (#637)

Le registre durable existant déclare les références logiques S2 par compte, leur ID numérique GitHub attendu et leur profil canonique. Le chemin de configuration est résolu uniquement sur S2 et n'est pas retourné. Le collecteur refuse les profils non conformes, doublons, compte inactif, source non déclarée et correspondance hors périmètre. Il vérifie l'identité système, la propriété et les modes du stockage, l'origin du checkout, puis exécute uniquement les GET GitHub CLI `user` et `repos/{owner}/{repo}` avec environnement isolé et sans repli. Aucun token n'est lu par l'appelant, aucune valeur renvoyée, aucun Git config modifié.

Utiliser `mcp_iam_get_s2_github_cli_evidence` ou l'interface OIDC read-only native avec `target=s2`, `probe=mcp_iam09_s2_github_cli`. Le résultat doit porter sur les mappings S2 admis ; comparer ID, statut et empreinte de reçu à l'[index de preuve](./WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01__EVIDENCE_INDEX.md). La vue `/iam/credential-registry/s2` reste liée au périmètre IAM autorisé, à l'authentification web et à la limitation de lecture. Elle ne modifie aucun droit. Le contrat CLI ne doit pas être utilisé comme dispositif de configuration de helper Git ni de synchronisation des tokens. Pour ces opérations, conserver les conditions des sections 4–6 et l'autorité IAM existante.

## 8. Attestation du transport indépendamment du credential GitHub

Le probe #642 atteste le helper isolé et non la configuration locale. Le client SSH historique authentifie le client mais ne vérifie pas explicitement une empreinte de serveur. L'extension IAM-09 utilise le pin public Ed25519 OpenSSH `SHA256:...` fourni par l'autorité S2 indépendante, avec la configuration facultative `S2_HOST_KEY_SHA256` dans le mécanisme de configuration de déploiement existant. Ne pas déduire le pin de la connexion même, ne pas utiliser TOFU, ni publier de clé privée. Si absent, le reçu reste UNVERIFIED et les lectures historiques sont préservées ; si déclaré, pin invalide ou divergence = refus sans fallback. La validation GitHub /user reste distincte. La rotation du pin suit l'autorité de transport, elle ne change pas les PAT. Seul un reçu live avec VERIFIED_PIN permet d'attester le transport. Le pin est public mais sa provenance doit être contrôlée. Le routage Git persistant nécessite encore une admission opérateur S2 pour les fichiers de configuration et consommateurs exacts, leurs propriétaires système, les permissions, le retour arrière et la recette. Ne pas utiliser le transport de preuve read-only à cette fin.
