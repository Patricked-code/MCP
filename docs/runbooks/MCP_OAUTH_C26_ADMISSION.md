# OAuth P0 / C26 — admission gouvernée sur l'autorité existante

**Source de vérité :** `Patricked-code/MCP` issue #235, PR #207 (owner `Wealthtechinnovations`), issue #346. Ce runbook ne crée **ni deuxième programme, ni seconde file, ni serveur OAuth, ni session**, et ne vaut pas autorisation de déploiement.

## Préconditions obligatoires

1. GitHub `main`, S1 HEAD et Docker runtime `FULLY_ALIGNED`, arborescence S1 propre. Préserver Regulatory et ses locks.
2. PR #207 à un **SHA exact** dont CI push et pull_request sont `SUCCESS`, sans conflits. Examen indépendant de sécurité sur ce même SHA, explicitement `APPROVED` avant fusion.
3. Identifier la seule autorité de stockage `/app/data`, le système de fichiers, les autres processus écrivains et les éventuels replicas distants. Un `docker ps` local ne peut **pas** prouver l'absence de replicas sur d'autres hôtes.
4. Pas de nouvelle session C26 ni d'accès programmé tant que son principal, son transport et son Bootstrap Receipt ne sont pas réellement attestés.
5. Aucun secret, code OAuth, refresh token ou cookie ne doit être communiqué dans GitHub, les journaux ou les conversations.

## Préflight de topologie S1 — opérateur habilité, lecture seule

Le MCP actuellement déployé n'expose pas les `.Mounts` Docker pour éviter une divulgation de chemins sensibles. L'outil existant `mcp_runtime_image_attestation_s1` **ne certifie donc pas cette propriété**. Le contrôle suivant est réservé à la console S1 d'un opérateur autorisé, et produit uniquement des statuts, sans valeurs de secret :

```bash
set -euo pipefail
container='wealthtech_mcp_ssh_bridge'
root='/opt/apps/wealthtech-mcp-ssh-bridge'
data="$(realpath -e "$root/data")"
secret_dir="$(realpath -e "$root/secrets")"

inspect_mount() {
  local target="$1" source="$2" actual
  actual="$(docker inspect --type container \
    --format "{{range .Mounts}}{{if eq .Destination \"$target\"}}{{.Type}}|{{.Source}}|{{.RW}}{{end}}{{end}}" \
    "$container")"
  test "$actual" = "bind|$source|true"
}
inspect_mount '/app/data' "$data" && echo 'OAUTH_DATA_BIND=PASS'
inspect_mount '/app/secrets' "$secret_dir" && echo 'OAUTH_SECRETS_BIND=PASS'

fstype="$(findmnt -n -T "$data" -o FSTYPE)"
case "$fstype" in
  ext4|xfs|btrfs|zfs) echo 'OAUTH_LOCAL_FS_CLASS=PASS' ;;
  *) echo 'OAUTH_LOCAL_FS_CLASS=UNVERIFIED'; exit 1 ;;
esac

# Le nombre ne constitue pas une preuve d'absence d'instances hors S1.
test "$(docker ps --filter 'name=^/wealthtech_mcp_ssh_bridge$' \
  --format '{{.Names}}' | wc -l)" -eq 1
echo 'OAUTH_S1_NAMED_CONTAINER_COUNT=1'

credential="$root/secrets/mcp-c26-oauth-login-token"
if test -f "$credential" && test ! -L "$credential" \
  && test "$(stat -c %a "$credential")" = 600; then
  echo 'C26_SECRET_FILE_PERMISSIONS=PASS'
else
  echo 'C26_SECRET_FILE_PERMISSIONS=NOT_PROVISIONED_OR_BLOCKED'
fi
```

Un résultat `PASS` sur S1 ne certifie **pas** une autre machine : l'inventaire des autres hôtes, instances Docker et écrivains reste nécessaire. Le verrou `mkdir` de la PR #207 n'est autorisé que sur un même filesystem local POSIX disposant de `mkdir` et `rename` atomiques ; **aucun NFS/volume isolé par replica** ne peut être déclaré compatible sans attestation dédiée.

## Secret OAuth distinct C26 — jamais dans le dépôt

- Utiliser le montage `./secrets:/app/secrets` déjà déclaré par `docker-compose.yml`, avec un fichier ordinaire `mcp-c26-oauth-login-token`, mode `0600`, secret aléatoire fort, différent de `MCP_AUTH_TOKEN`.
- Générer et conserver le secret directement par une procédure S1/coffre autorisée, hors Git et hors conversation. Ne jamais copier sa valeur dans les preuves.
- Une absence de fichier, un lien symbolique, des droits trop ouverts ou le réemploi du Bearer administrateur laisse **C26 désactivé**.
- Le login C26 n'autorise que `/oauth/authorize`. Son cookie chiffré et authentifié se limite à `Path=/oauth` et porte toujours l'attribut `Secure`. Le principal OAuth attendu est exactement `oauth:wealthtech-mcp-c26-agent`.
- Garder une session navigateur distincte de Regulatory : en présence d'un cookie administrateur valide, l'identité administrateur conserve la priorité.

## Admission, déploiement et certification

1. Faire examiner la PR #207 et ses tests (concurrence 2 processus, replay/rotation, autorisation-code one-time, redémarrage, PKCE, consentement, isolation C26/Regulatory) par un examinateur habilité **distinct de l'auteur**. Une pré-revue `COMMENT` n'est pas `APPROVED`.
2. Après preuves de topologie et de secret, fusionner **uniquement** par les protections `main` existantes, puis laisser `MCP Governed Deploy` faire la CI, le déploiement, les attestations et le rollback.
3. Vérifier à nouveau GitHub main = S1 HEAD = Docker SHA et `FULLY_ALIGNED`, santé OAuth, absence de régression Bearer historique. Rejeter tout drift.
4. Reconnecter une **liaison OAuth C26 distincte** depuis ChatGPT avec le secret dédié, par la page de consentement du MCP ; ne jamais transférer le contexte Regulatory. Vérifier côté MCP le `principalId`, le `connectionContextId`, le fingerprint du transport, la session et le Bootstrap Receipt **C26 propre**.
5. Exécuter **un véritable run SCHEDULED non interactif** avec la connexion attendue. Les appels interactifs et les préférences `Tout autoriser` ne prouvent pas la capacité non interactive. Ne réactiver l'automatisation horaire existante qu'après ce résultat `PASS`.
6. Admission agent codeur P2, claim sous véritable session C26, code/PR/CI/revue/déploiement governés, puis certificat C27 avec preuves end-to-end. Si un gate échoue, laisser l'automatisation suspendue et déclarer le blocage, **pas de GLOBAL_MCP_COMPLETE**.

## Verrou abandonné

Les répertoires `*.transaction-lock` laissés après interruption bloquent volontairement les écritures. La récupération exige une preuve opérateur qu'aucun writer de ce fichier ne peut encore s'exécuter, puis un contrôle de la révision persistée **avant** toute intervention. Aucune suppression automatique fondée sur une durée ou un PID historique n'est autorisée.


## 12/12/2026 — Rattachement CC-V2 : proposition de réconciliation (propriétaire #207)

- Mandat transversal de continuité des connexions, distinct de la tâche historique `TASK-20260929-001` constatée CANCELLED (Live State V1753, file révision 250). Il ne faut ni restaurer cette tâche ni convertir le blueprint de planification A3.2 READY en Task runtime ou en droit. Le mandat actuel est [CC-V2 de la mission existante](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7632698969), dont [l'entrée E2 a été explicitement sélectionnée](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7640776349).
- Le programme historique de la branche #207, ses preuves TLS #201 et les assertions A3.3 restent consultables au [HEAD propriétaire antérieur](https://github.com/Patricked-code/MCP/tree/b1f1654c40fa9b0f416e3388a2441eb0f60f1b80). La réconciliation candidate préserve le Program Backlog, la carte PCM, et les tests de couverture historique du main courant `1778bfd326ce584bc3ce59d118ebcba4fc1929f8` ; aucun nouveau blueprint ou enregistrement de Task n'est inséré par cette proposition. Le vieux test planifiant A3.3 comme préalable est remplacé dans le candidat par une assertion fonctionnelle d'isolation client/resource et les tests HTTP de renouvellement ; ce n'est pas une suppression de l'historique.
- Aucun changement de nature de l'authentification historique sans offline_access. Les tests du parcours HTTP avec renouvellement utilisent une injection **serveur** de service de grant et un volume temporaire, pas une nouvelle option contrôlable par le client OAuth ni une écriture de production.
- Les préconditions d'origine (topologie réelle du volume, writers/réplicas, récupération, examen sécurité indépendant exact SHA, preuve cliente et déploiement gouverné) restent intégralement impératives. Admission C26/worker/automation distincte, non présumée. Cette proposition locale ne confère aucun droit de modifier la branche détenue par Wealthtechinnovations.

## 12/12/2026 — CC-06 : intégrité préalable au rejeu (candidat local, non déployé)

La qualification supplémentaire du candidat a révélé un écart vérifiable : une valeur altérée d'une ancienne génération pouvait être classée à tort comme rejeu authentique et révoquer la famille. Exigence de référence : [RFC 9700, §4.14.2](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14.2). Le candidat corrigé vérifie l'intégrité complète du jeton avant toute lecture ou mutation de sa famille ; un véritable rejeu reste révocateur. L'index de grants existant garde exactement son schéma et le SHA-256 du seul jeton courant : aucune nouvelle base, aucun historique de jetons bruts.

**Clé interne serveur, distincte des credentials clients.** Le format candidat signé `mcp_rt2` repose sur une clé d'intégrité serveur de 32 octets aléatoires, conservée une seule fois dans le montage de secrets existant, fichier `/app/secrets/mcp-oauth-refresh-integrity-key` ordinaire, non symlink, 0600 (0400 en lecture seule accepté). Aucun PAT GitHub, aucun token à fournir par conversation. Ne pas utiliser le Bearer partagé MCP_AUTH_TOKEN comme clé de signature des refresh tokens. La clé doit être stable et identique pour tous les writers autorisés ; rotation/recovery/backup doivent être explicitement qualifiés avant mise en production. Aucun secret n'est créé ou lu en production par ce candidat local.

Sans clé admissible, la découverte n'annonce ni refresh_token ni offline_access, et le serveur refuse cette nouvelle portée sans toucher aux parcours historiques authorization_code + PKCE. Les valeurs non authentifiées (dont le format candidat unsigned antérieur) ne peuvent révoquer une famille ; si un pilote ancien existe, prévoir une nouvelle autorisation légitime, jamais une migration aveugle ni une suppression de grants. L'état de production observé sur le main actuel ne contient pas la fonctionnalité refresh. Aucune preuve de provisionnement de la clé ou de client réel n'est présumée.

Le renouvellement exige aussi une clé de signature HS256 des jetons d'accès d'au moins 32 octets UTF-8. En dessous de ce seuil, les parcours historiques `authorization_code` et PKCE restent disponibles. La provenance et l'entropie de cette clé relèvent de l'attestation opérateur. [RFC 7518, §3.2](https://www.rfc-editor.org/rfc/rfc7518.html#section-3.2)

Les tests utilisent des clés fictives isolées, hors chemin de production : RED/GREEN sur jeton altéré, véritable rejeu ancien, stabilité du store en cas de clé incompatible, absence de clé et maintien PKCE, contrôle des fichiers. Toutes les préconditions initiales d'ownership, topologie/stockage/restore, revue indépendante de sécurité exacte et livraison réelle restent impératives.

## 12/12/2026 — reprise propriétaire CC-V2 et recette de restauration CC-32

L'utilisateur a autorisé la reprise de la branche **existante** #207 par le compte auteur Wealthtechinnovations. Référence : [checkpoint canonique #7645897641](https://github.com/Patricked-code/MCP/pull/430#issuecomment-7645897641). Le résolveur #447 est fusionné au nouveau main `c56c1eb7642bc4a7a454375f73d35b49f669a112`. Réconciliation sans perte ni reprise de #395/#518/#432 : les ajouts de métadonnées OAuth Attempt/Grant aux types existants ne changent pas la gestion, l'admission, la propriété ni le cycle de vie des sessions. Les tests d'isolation des sessions sont conservés en non-régression. Le développement et l'activation de sessions gouvernées, le pilote C26/worker et son automatisation restent différés. Le parcours de renouvellement d'un client OAuth ordinaire et déjà autorisé ne doit pas attendre cette refonte. Ne pas provisionner un nouveau credential C26 pour ce seul parcours ; sa recette et ses gates historiques restent distinctes.

**Règle de récupération des deux documents OAuth uniquement.** Une sauvegarde antérieure d'un store de refresh ou de codes peut réintroduire un état consommé. Les tests ordinaires de redémarrage ne prouvent pas qu'une restauration plus ancienne est transparente. Avant toute mise en service, l'opérateur habilité doit :

1. Attester le montage effectif des deux fichiers de stockage et du secret, le filesystem local partagé, l'inventaire de tous les writers/réplicas, le verrou de transaction, le mécanisme de sauvegarde et les permissions. Ne pas lire ni publier le contenu des secrets, des codes ou des grants.
2. Pour une restauration **exactement courante et attestée**, arrêter/quiescer tous les writers, conserver et comparer les révisions/digests des deux documents validés et de la sauvegarde, vérifier l'absence d'écriture postérieure ; restaurer dans un pilote isolé avec la clé d'intégrité autorisée correspondante. Le dernier refresh reste valable, les anciennes générations restent des rejeux et les codes consommés restent consommés. Ne pas qualifier le dernier état à partir de la seule date d'un fichier.
3. Si la dernière révision ne peut pas être prouvée, **ne jamais rouvrir une sauvegarde ancienne sous la même clé d'intégrité**. Après décision de récupération autorisée, avec tous les writers arrêtés, provisionner une clé d'intégrité neuve sous la garde existante, la faire charger par tous les processus lors de leur démarrage et refuser tous les refresh pré-récupération ; les clients affectés devront réautoriser une fois. Ne jamais restaurer une ancienne clé par rollback aveugle. Les enregistrements historiques demeurent audités et leur purge n'est pas autorisée par ce document.
4. Pour les codes d'autorisation d'un snapshot incertain, maintenir l'émission et l'échange arrêtés jusqu'à l'expiration de **tous** les codes pré-récupération, selon le TTL maximal effectivement configuré et une horloge fiable, ou appliquer une procédure distincte d'invalidation explicitement approuvée. Ce délai n'est pas déduit de la valeur par défaut si la configuration réelle diffère.
5. Vérifier ensuite la nouvelle autorisation, la rotation et l'isolation sous le vrai client, le rollback compatible et la santé du parcours historique. Ne pas interpréter un test local sur snapshot comme une preuve de restauration S1.

Des tests de caractérisation supplémentaires dans `tests/oauthDurableAuthorization.test.ts` copient des documents de test dans des répertoires temporaires distincts : reprise d'un snapshot exactement courant ; récupération fermée à tout refresh antérieur lorsque la clé change et refus d'un ancien code après son expiration. Ils ne modifient ni les données ni les secrets de production. Aucun nouveau store, mécanisme d'ownership, session ou secret n'est créé par cette recette.

### Limitation de débit du candidat OAuth

Chaque budget s’applique à l’adresse du pair TCP vue par Express. Un proxy S1 peut donc partager son budget entre plusieurs clients. La découverte et l’autorisation disposent chacune de 240 requêtes par minute, avec un budget de 240 distinct pour l’échange et le renouvellement des jetons. Le formulaire de connexion web et la déconnexion sont chacun limités à 120 requêtes par minute. La vérification des identifiants web a un budget séparé de 30 échecs par minute. La recette opérateur doit vérifier les parcours clients dans la topologie proxy réellement utilisée. Les en-têtes de transfert fournis dans les requêtes ne participent pas au calcul du budget.

Le correctif documentaire natif du déploiement #447, [PR #521](https://github.com/Patricked-code/MCP/pull/521), est ensuite fusionné sur `e2378d9bf4dcaddd4ed38a4f89c8aa55a8be3a35`. Seul `PRODUCTION_STATE.json` a changé ; sa version canonique est intégralement conservée dans le candidat réconcilié. Les tests et contrôles sont rejoués sur cette base exacte avant publication de #207. Le statut du déploiement courant doit être réobservé séparément ; la présence de ce SHA ne constitue pas une attestation runtime.
