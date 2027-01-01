# WT-MCP-URHKD-20261231-01 — EVIDENCE_INDEX

> Sous-chantier méthodologique URHKD, Universal Recursive Historical Knowledge Discovery. Parent : `WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01`. Project UID : `WT-PROJECT-MCP-001`. Autorité : [#529](https://github.com/Patricked-code/MCP/issues/529).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission.

## Recettes de la méthode

Demandées par [8245728961](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8245728961). Registre et maillage lus sur la publication [52bec975](https://github.com/Patricked-code/MCP/commit/52bec975), source `ce00d145`, le 1er janvier 2027. Découverte directe du 31 décembre 2026 : [DOCUMENT_AUTHORITIES parent](../../WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01__DOCUMENT_AUTHORITIES.md).

| Recette | Résultat | État |
| --- | --- | --- |
| De CP-003 à l'état actuel | Ancres atteintes jusqu'à #673 | Réussi |
| De #673 à l'origine | Six ancres retrouvées | Réussi |
| Référence sans identifiant littéral | 97 éléments citent #529 sans l'identifiant | Réussi |
| Alias et homonyme | Un numéro court est signalé `ambiguous` | Réussi |
| Cycle | 3 groupes cycliques conservés, de 2, 7 et 21 fichiers. La requête ciblée se termine | Réussi |
| Document partagé | Un même fichier garde jusqu'à 4 sources distinctes, aucune relation en double sur 84 979 | Réussi |
| Version remplacée | DEC-05 remplace DEC-04, les deux sont conservées | Réussi |
| Source inaccessible | Les 339 cibles non résolues sont qualifiées, aucune n’est une source manquante du dépôt, voir plus bas. Dans le maillage, 23 PR gardent un ancien statut « non résolu » mais sont présentes dans l’index des travaux. Sources privées : voir plus bas | Réussi |
| Contradiction | Le suivi annonçait 41 tables cohérentes, l’audit en trouvait 40. Cause établie et corrigée, voir plus bas | Réussi |
| Reprise après interruption | Parcours du maillage interrompu deux fois puis repris, même résultat qu’en continu, voir plus bas | Réussi |
| Delta sans duplication | Même état : 0 ajout, 0 changement. Entre `06ae85f4` et `ce00d145` : 171 ajouts, 27 changements, 8 absences | Réussi |
| Communications historiques | CP-023 résolu. #313 et #552 ne sont pas des points d'entrée du chantier | Réussi |
| Comparaison avec Rejoin | Documents identiques, checkpoints comparés un à un, écarts expliqués plus bas | Réussi |

Bilan : 13 réussies.

### Source privée ou hors périmètre

Essai sur la publication [a1c36c06](https://github.com/Patricked-code/MCP/commit/a1c36c06f45fcd15d97f28e73a1ada6d38d5edc8), avec des adresses inventées.

| Demande | Réponse du lecteur |
| --- | --- |
| Dépôt privé, adresse complète | `REPOSITORY_NOT_INDEXED`, aucune permission, source autorisée à consulter |
| Issue d'un dépôt privé, lien Google Drive | `INVALID_OR_UNSUPPORTED_GITHUB_URL`, refus |
| Identifiant de chantier inconnu | `CONTINUITY_NOT_INDEXED` |
| Liens Drive ou de conversation privée dans la publication | Aucun trouvé |

Limite : un nom de dépôt écrit sans adresse complète est traité comme une recherche ordinaire. Le lecteur renvoie alors des candidats à vérifier, pas un refus.

### Contradiction trouvée dans le dictionnaire

| Élément | Constat |
| --- | --- |
| État annoncé | 41 tables cohérentes, 1 vide, 73 contre-exemples détectés, mesuré avant [#677](https://github.com/Patricked-code/MCP/pull/677) |
| État mesuré sur 52bec975 | 40 cohérentes, `CHECKPOINT` en écart, 1 contre-exemple manqué |
| Cause 1 | #677 a ajouté les checkpoints du journal. 113 n’ont ni `source_commit` ni `branch_after`, que le modèle déclarait obligatoires |
| Cause 2 | Le contre-exemple de `MESH_RELATION` était compté sur un échantillon contenant déjà des orphelins |
| Correction | Les deux champs deviennent facultatifs, le contrôle compte l’écart ajouté |
| Après correction, sur la même publication | 41 cohérentes, 1 vide, 73 contre-exemples sur 73, 165 236 lignes |
| Confirmé sur la publication [e74f3c1c](https://github.com/Patricked-code/MCP/commit/e74f3c1caf8d08001bcc122747e3f3224cd121d2) | Même résultat, 165 288 lignes |
| Garde | La publication simulée par les tests passe désormais l’audit du dictionnaire |

### Conservation

Trois révisions relues depuis Git : 32b89cf5, 8f77ebec et b8762468. Le registre a la même empreinte que dans l’historique et le lecteur de chaque révision répond. Le contrôle d’intégrité n’existe que sur la plus récente.

Interruption d'une publication : le code prépare les fichiers et le commit, puis déplace la branche en une seule opération, sans forçage et avec relecture. Un arrêt avant cette étape laisse l'ancienne version. Un test provoque maintenant la panne à chacune des quatre étapes finales : la branche ne bouge pas, et une nouvelle tentative aboutit. Il porte sur un dépôt simulé, pas sur la branche publiée.

## Les 339 références non résolues

Relevé du 31 décembre relu le 1er janvier, avec le texte autour de chaque nombre.

| Motif | Nombre |
| --- | --- |
| Numéro d'exécution CI pris pour une issue | 246 |
| Issue, PR ou commentaire d'un autre dépôt | 45 |
| Suite de dix chiffres au milieu d'une empreinte | 27 |
| Les deux premiers motifs à la fois | 8 |
| Numéro de test, de liste ou identifiant natif GitHub | 13 |

Le défaut vient de la reconnaissance des nombres. La prochaine passe devra écarter ces motifs et garder les autres dépôts comme sources externes non lues. Le tri CI repose sur les mots voisins, il reste approché.

## Application à un second chantier

`WT-MCP-REJOIN-CONTINUITY-20261219-01`, en lecture, sur le même relevé du 31 décembre.

| Contrôle | Résultat |
| --- | --- |
| Éléments portant l'identifiant | 71 : 70 commentaires et 1 PR |
| Lieux | #430 pour 58, #529 pour 8, #441 et #235 pour 2 chacun, #559 pour 1 |
| Origine | [7874351288](https://github.com/Patricked-code/MCP/issues/430#issuecomment-7874351288), 19 décembre 20:40 UTC |
| Dernier élément | [8245597040](https://github.com/Patricked-code/MCP/issues/441#issuecomment-8245597040), 31 décembre 05:44 UTC |
| Origine vers dernier, puis retour | Atteint dans les deux sens, 22 étapes |

La méthode ne dépend donc pas d'OSINT. Elle trouve des citations, pas des causes.

## Consommateurs des 42 tables

Recherche textuelle de la clé de stockage dans le lecteur, le publieur, la maintenance et les tests. Elle montre un usage possible, pas son résultat.

- 40 tables ont leur clé citée par le lecteur ou le publieur.
- `DECISION_OBJECTIVE` (`goalIds`, 39 liens) et `RELATION_TYPE` (`relationTypes`, 16 types) ne sont lues que par l'audit. La carte historique ne montre donc pas quel objectif sert une décision. Le lien se lit dans le registre, champ `decisions[].goalIds`, et dans le maillage, relation `sert_objectif`. La carte reste inchangée, car trois tests la comparent à ses anciennes versions.
- Ajout de cette relation essayé puis retiré : il fait échouer trois contrôles qui protègent la reproduction fidèle des vues déjà publiées. Ces contrôles priment sur un gain d'affichage.

## Reprise après interruption

Parcours à trois niveaux depuis le chantier parent, sur le maillage de la publication e74f3c1c. Le script était temporaire, `query.mjs` n'offre pas de reprise native.

| Exécution | Traités | Découverts |
| --- | --- | --- |
| Continue | 41 222 | 41 222 |
| Arrêt 1, état sauvegardé | 5 000 | 24 631 |
| Arrêt 2, état sauvegardé | 8 000 | 41 222 |
| Fin après reprise | 41 222 | 41 222, même empreinte `b21bdefdd57ab934` |
| Reprise sur une autre source | 0 | Refusée, `SOURCE_CHANGED` |

Un état de reprise contient la source, la file et les éléments déjà vus. Il ne sert que sur la même source.

## Comparaison entre Rejoin et le registre

Chantier parent, `main` cd6eba5b pour Rejoin et publication e74f3c1c pour le registre, avant CP-105.

| Élément | Rejoin | Registre | Communs |
| --- | --- | --- | --- |
| Documents du dossier | 15 | 15 | 15 |
| Checkpoints de #529 | 88 | 123 | 69 |

- 54 checkpoints manquent à Rejoin. Il exige l'identifiant complet dans les 900 premiers caractères. Les 54 ont été relus : 48 ne le contiennent pas et 6 le citent plus loin.
- 19 entrées manquent au registre, qui exige un titre `CP-nnn`. Ce sont des checkpoints sans numéro en titre, mais aussi des instructions, des témoins et des accusés de réception que Rejoin retient parce qu'ils citent un checkpoint.
- Aucune des deux listes ne suffit seule. Leur réunion donne 142 commentaires.

Pour être vu des deux côtés, un checkpoint porte un titre `CP-nnn`, l'identifiant complet et une ligne `NEXT_ACTION_CURRENT`. Les anciens commentaires ne sont pas réécrits.

## Inscription d'URHKD

| Contrôle | Résultat |
| --- | --- |
| Unicité | Voir D01 dans [DECISIONS](./WT-MCP-URHKD-20261231-01__DECISIONS.md) |
| Avant inscription, Rejoin | `NOT_FOUND` sur `ce00d145` |
| Avant inscription, lecteur publié | Statut `UNKNOWN` |
| Filiation | Chemin `subchantiers/`, contrat déjà lu par Rejoin et par le lecteur |
| Après inscription, Rejoin sur `main` 78902487 | 13 documents, parent et 3 documents hérités retrouvés. Statut `PARTIAL`, aucun checkpoint rattaché |
| Après inscription, lecteur sur [e74f3c1c](https://github.com/Patricked-code/MCP/commit/e74f3c1caf8d08001bcc122747e3f3224cd121d2) | Identifiant et parent retrouvés, 3 documents de continuité indexés |
| Maillage | Nœud de continuité présent. La filiation reste portée par le chemin, sans relation dédiée |

## Chaîne de la découverte

| Date | État à ce moment | Preuve | Ce qui a été corrigé ensuite |
| --- | --- | --- | --- |
| 17/12 | CP-003 au chantier d'origine | [7793686323](https://github.com/Patricked-code/MCP/issues/441#issuecomment-7793686323) | Autorité passée de #441 à #529 |
| 17/12 | Identité du chantier, 18 champs | [49856af2](https://github.com/Patricked-code/MCP/commit/49856af23d5dcecb0f7aa4fb7c167678dc0b10ce) | 23 champs depuis le 19/12 |
| 17/12 | 42 tables | [8f77ebec](https://github.com/Patricked-code/MCP/commit/8f77ebecaf52fe326076dee4e44513cdc6c40e51) | 190 champs le même jour |
| 31/12 | Registre retrouvé sans Rejoin, arrêté à CP-004-E | [CP-088](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8246418221) | Journal ajouté par #677 |
| 31/12 | Registre qualifié de projection, sans base de données | [CP-088](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8246418221) | Aucune |
| 01/01 | Journal ajouté, table CHECKPOINT en écart | [CP-105](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8290942563) | Corrigé par #704 |
| 01/01 | URHKD inscrit, découverte dans le registre | [CP-106](https://github.com/Patricked-code/MCP/issues/529#issuecomment-8291817682) | Aucune |

Contrôle du delta, entre les publications de `78902487` et `784fd81c` : 189 entités ajoutées, 34 modifiées, 139 non observées, 79 099 inchangées. CP-105 apparaît dans les ajouts. La même publication comparée à elle-même ne donne aucune différence. « Non observée » ne veut pas dire supprimée.

## Ce qui est stocké, ce qui ne l'est pas

Relevé du 1er janvier 2027.

| Connaissance | Où elle est | État | Action |
| --- | --- | --- | --- |
| Fichiers du dépôt | `SOURCE_INDEX`, 1 207 fichiers | Attesté, aucun écart avec `main` | Aucune |
| Checkpoints titrés de #529 | Registre | Attesté pour les titres, contenu non vérifié | Aucune |
| Checkpoints sans numéro en titre | #529 et Rejoin seulement | Partiel, 19 entrées | Lire les deux sources |
| Décisions et instructions après le 17/12 | #529 et DECISIONS | Douze décisions et trois instructions publiées, relues sur [fd9aa136](https://github.com/Patricked-code/MCP/commit/fd9aa1368fb3646d67d3dd36ef5996bb198adb70) : 30 décisions, 41 tables cohérentes | Liste choisie à la main : les autres actes restent dans #529 |
| Issues et PR | `GITHUB_WORK_INDEX`, 161 issues et 550 PR | Attesté. La table ISSUE en garde 142, figées | Lire l'index pour l'état courant |
| Commentaires des autres issues | GitHub | Non publiés dans le registre | Découverte directe au besoin |
| Inscription d'URHKD | Dossier, inventaire, index, Rejoin | Attesté | Aucune |
| Accusés de réception | Commentaires de #529 | Hors registre quand ils n'ont pas de titre CP | Aucune |
| Corpus du 25 décembre | Non fourni | Inconnu | Attendu du propriétaire |
| Sources privées | Hors du dépôt public | Non publiées, par règle | Aucune |

Publié ne veut pas dire inscrit : un fichier peut figurer dans l'index sans être déclaré dans l'inventaire, et Rejoin ne lit que l'inventaire.
