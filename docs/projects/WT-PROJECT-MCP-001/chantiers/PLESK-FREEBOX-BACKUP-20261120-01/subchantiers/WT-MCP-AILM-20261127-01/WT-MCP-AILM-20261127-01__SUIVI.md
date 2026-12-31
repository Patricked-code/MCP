# WT-MCP-AILM-20261127-01 — SUIVI

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

## Prise en charge et premier incrément — 30/12/2026

Reçu de prise en charge : [8234945705](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8234945705). `TASK-20261127-001` (AILM-01) réclamée et en cours. `TASK-20261127-002` (AILM-05) reste READY.

**Observé en direct à 21:15 UTC**, `main`, S1 et runtime sur `c878a4cb68a4` :

| Hôte | Octets utilisés | Inodes utilisés | Inventaire Docker |
| --- | --- | --- | --- |
| S1 | 93 %, 5,96 Go libres | 65 % | `INVENTORY_UNVERIFIED` |
| S2 | 83 % | 17 % | `INVENTORY_UNVERIFIED` |

**Cause reproduite** sur un démon Docker local : une seule image téléchargée par empreinte invalidait tout l'inventaire. Seconde cause possible sur S1 : l'historique des étiquettes de déploiement dépasse l'ancienne limite de 100 ko. La cause exacte sur chaque hôte n'est **pas confirmée** ; les nouveaux motifs la donneront après déploiement.

**Réalisé dans le code** (non déployé) : images par empreinte acceptées, motifs distincts, limite portée à 200 ko, comptage des étiquettes de déploiement et de retour arrière, mesure `dockerStorage` par hôte. Lecture seule, aucune suppression.

**Hypothèse à mesurer** : les images de déploiement jamais retirées contribuent à la saturation de S1.

## AILM-05, catalogue de scripts — 30/12/2026

L'empreinte du catalogue ignorait les arguments, le chemin, la taille et les drapeaux de vérification : on pouvait les modifier sans être détecté. Elle couvre désormais toute l'entrée. `catalogVerifiedScript` n'inscrit un script qu'après l'admission de révision et le contrôle Bash existants ; taille et drapeaux viennent de ce contrôle. Module non raccordé au runtime, aucune exécution autorisée.

`TASK-20261127-002` n'a pas été réclamée : le transport MCP n'admet qu'une session gouvernée à la fois (`TRANSPORT_BINDING_CONFLICT`). Ce travail est donc resté sur GitHub.

[PR #657](https://github.com/Patricked-code/MCP/pull/657) porte les deux incréments.

## Reprise MCP, compatibilité et budget disque — 30/12/2026, 22:43 UTC

- Connecteur réactivé par le propriétaire ; la même session gouvernée est reprise. `main`, S1 et le runtime sont alignés sur `b840d29`.
- **S1** : 5,85 Go libres (93 %), 1 758 193 inodes libres (66 % utilisés).
- **Budget du déploiement** : environ 0,11 Go d'image, auxquels s'ajoutent les paquets Alpine et l'espace temporaire de construction, non mesurés ; prévoir 0,5 Go. **Retour arrière** : aucune nouvelle image. La marge est suffisante, mais le Governed Deploy ne vérifie pas l'espace libre : le relever juste avant la fusion.
- **Compatibilité** : le motif `INVENTORY_UNVERIFIED` est conservé, la cause passe dans `detail` (D06).
- **Croissance de S1** : une cause est trouvée et corrigée dans le `Dockerfile` (D07). Le premier déploiement coûtera encore une couche complète, les suivants environ 7 Mo.
- **Confidentialité** : aucune donnée sensible trouvée dans les fichiers de la PR.

## Relecture de ChatGPT traitée — 30/12/2026

- [8237301320](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8237301320) : avis favorable sous conditions sur D06 et D07, D03 à D05 jugées cohérentes. Remarques traitées : limite de compatibilité documentée, test avec un client MCP réel et le cockpit, cohérence du verrou npm vérifiée, mise à jour gouvernée des paquets inscrite au TODO.
- `main` (`05d2b71`) réconcilié sans conflit.
- Session MCP perdue après un redémarrage : réponse `404` au lieu de `400`, ajoutée avec l'accord du propriétaire (D08).
- Communication : journal #492 déclaré à Rejoin ; réveil par la PR à prouver ; aucune livraison native Agent Bus.

## Nettoyage opérateur de S1 — 30 et 31/12/2026

Opération du propriétaire, pas de cette PR. Chiffres transmis par ChatGPT, non mesurés par Claude Code.

- Cache Docker vidé : 93 % → 91 % ([8237756144](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8237756144)).
- Images : 287 → 127, environ 16,5 Gio gagnés ([8238925727](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8238925727)). Contrôle en direct à 00:06 UTC : 70 %, 23 Go disponibles, production saine sur `50d5a5d` ([8238849159](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8238849159)).
- **Écart de gouvernance** : ni l'externalisation ni la restauration identique n'étaient attestées avant la suppression, et le verrou partagé n'a pas été vérifié. L'archive conservée contient des métadonnées, pas des images restaurables. Cette opération ne certifie ni PRC17B ni AILM-09.

## PR #657 fusionnée, déployée et vérifiée — 31/12/2026

Fusion autorisée par le propriétaire dans la session Claude Code. `main` `8d95004`, déploiement gouverné réussi, conteneur sain sur cette révision à 00:26 UTC.

| Vérification en direct | Résultat |
| --- | --- |
| Inventaire Docker S1 et S2 | `OBSERVED` sur les deux hôtes |
| Images téléchargées par empreinte | 1 sur S1, 2 sur S2 : c'est le cas que l'ancien lecteur refusait |
| Images S1 (00:36 UTC) | 129, 10,22 Go, dont 87 issues du Governed Deploy ; 84 étiquettes de déploiement, 104 de retour arrière |
| Premier déploiement après D07 | 125 Mo et 8 492 inodes, comme prévu |
| Déploiement suivant (`fedb396`, documentaire) | 90 Ko et 14 inodes |
| Reconnexion MCP | session Claude Code rétablie seule après deux redémarrages |
| Rejoin par l'identifiant AILM | trouvé, 13 documents ; statut `PARTIAL` : journal de l'enfant et tâches non lus |

**Limites** : le second déploiement ne changeait pas le code ; le LAB prévoit environ 7 Mo dans ce cas. La reconnexion de ChatGPT n'est pas observée. Le contrôle `documentary-closure` échoue sur les 12 derniers déploiements, donc avant cette PR ; le déploiement technique n'en dépend pas.

## Identité des images et contrôle de l'espace — 31/12/2026

Candidat, non déployé : D09.

NEXT_ACTION: AILM-01 — revue et décision du propriétaire sur la PR D09 ; ensuite inventorier volumes et sauvegardes sans lire leur contenu, et brancher la capacité Freebox dès que sa configuration privée est fournie.
