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
| Source inaccessible | 339 cibles de la découverte directe restent inconnues, sans motif individuel. Le maillage n’en compte aucune : 23 PR gardent un ancien statut « non résolu » mais sont présentes dans l’index des travaux | Partiel |
| Contradiction | Le suivi annonçait 41 tables cohérentes, l’audit en trouvait 40. Cause établie et corrigée, voir plus bas | Réussi |
| Reprise après interruption | Parcours du maillage interrompu deux fois puis repris, même résultat qu’en continu, voir plus bas | Réussi |
| Delta sans duplication | Même état : 0 ajout, 0 changement. Entre `06ae85f4` et `ce00d145` : 171 ajouts, 27 changements, 8 absences | Réussi |
| Communications historiques | CP-023 résolu. #313 et #552 ne sont pas des points d'entrée du chantier | Réussi |
| Comparaison avec Rejoin | Rejoin rend 15 documents et 88 checkpoints du parent. Le détail n'est pas comparé un à un | Partiel |

Bilan : 11 réussies, 2 partielles.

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

Interruption d'une publication : le code prépare les fichiers et le commit, puis déplace la branche en une seule opération, sans forçage et avec relecture. Un arrêt avant cette étape laisse l'ancienne version. Ce constat vient de la lecture de `scripts/knowledge-projection.mjs`, aucun arrêt réel n'a été provoqué.

## Consommateurs des 42 tables

Recherche textuelle de la clé de stockage dans le lecteur, le publieur, la maintenance et les tests. Elle montre un usage possible, pas son résultat.

- 40 tables ont leur clé citée par le lecteur ou le publieur.
- `DECISION_OBJECTIVE` (`goalIds`, 39 liens) et `RELATION_TYPE` (`relationTypes`, 16 types) ne sont lues que par l'audit. Le graphe ne montre donc pas quel objectif sert une décision. Le lien se lit dans le registre, champ `decisions[].goalIds`.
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
