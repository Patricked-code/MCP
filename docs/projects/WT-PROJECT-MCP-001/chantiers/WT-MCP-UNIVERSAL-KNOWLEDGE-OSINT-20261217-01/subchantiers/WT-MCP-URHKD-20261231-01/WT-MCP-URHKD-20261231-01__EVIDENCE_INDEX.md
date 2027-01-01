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
| Source inaccessible | 23 références marquées non résolues dans le maillage, motifs non relevés | Partiel |
| Contradiction | Aucun cas exécuté | À faire |
| Reprise après interruption | Aucun cas exécuté | À faire |
| Delta sans duplication | Même état : 0 ajout, 0 changement. Entre `06ae85f4` et `ce00d145` : 171 ajouts, 27 changements, 8 absences | Réussi |
| Communications historiques | CP-023 résolu. #313 et #552 ne sont pas des points d'entrée du chantier | Réussi |
| Comparaison avec Rejoin | Rejoin rend 15 documents et 88 checkpoints du parent. Le détail n'est pas comparé un à un | Partiel |

Bilan : 9 réussies, 2 partielles, 2 à faire.

## Inscription d'URHKD

| Contrôle | Résultat |
| --- | --- |
| Unicité | Voir D01 dans [DECISIONS](./WT-MCP-URHKD-20261231-01__DECISIONS.md) |
| Avant inscription, Rejoin | `NOT_FOUND` sur `ce00d145` |
| Avant inscription, lecteur publié | Statut `UNKNOWN` |
| Filiation | Chemin `subchantiers/`, contrat déjà lu par Rejoin et par le lecteur |
| Après inscription | À relire sur `main`, puis sur la publication |
