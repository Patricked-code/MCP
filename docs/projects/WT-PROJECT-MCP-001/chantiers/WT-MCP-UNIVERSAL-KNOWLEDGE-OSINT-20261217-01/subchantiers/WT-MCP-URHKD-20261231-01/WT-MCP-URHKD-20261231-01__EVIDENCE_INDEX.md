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
| Reprise après interruption | Aucun cas exécuté | À faire |
| Delta sans duplication | Même état : 0 ajout, 0 changement. Entre `06ae85f4` et `ce00d145` : 171 ajouts, 27 changements, 8 absences | Réussi |
| Communications historiques | CP-023 résolu. #313 et #552 ne sont pas des points d'entrée du chantier | Réussi |
| Comparaison avec Rejoin | Rejoin rend 15 documents et 88 checkpoints du parent. Le détail n'est pas comparé un à un | Partiel |

Bilan : 10 réussies, 2 partielles, 1 à faire.

### Contradiction trouvée dans le dictionnaire

| Élément | Constat |
| --- | --- |
| État annoncé | 41 tables cohérentes, 1 vide, 73 contre-exemples détectés, mesuré avant [#677](https://github.com/Patricked-code/MCP/pull/677) |
| État mesuré sur 52bec975 | 40 cohérentes, `CHECKPOINT` en écart, 1 contre-exemple manqué |
| Cause 1 | #677 a ajouté les checkpoints du journal. 113 n’ont ni `source_commit` ni `branch_after`, que le modèle déclarait obligatoires |
| Cause 2 | Le contre-exemple de `MESH_RELATION` était compté sur un échantillon contenant déjà des orphelins |
| Correction | Les deux champs deviennent facultatifs, le contrôle compte l’écart ajouté |
| Après correction, sur la même publication | 41 cohérentes, 1 vide, 73 contre-exemples sur 73, 165 236 lignes |
| Garde | La publication simulée par les tests passe désormais l’audit du dictionnaire |

### Conservation

Trois révisions relues depuis Git : 32b89cf5, 8f77ebec et b8762468. Le registre a la même empreinte que dans l’historique et le lecteur de chaque révision répond. Le contrôle d’intégrité n’existe que sur la plus récente. Une interruption pendant la publication n’est pas testée ici.

## Inscription d'URHKD

| Contrôle | Résultat |
| --- | --- |
| Unicité | Voir D01 dans [DECISIONS](./WT-MCP-URHKD-20261231-01__DECISIONS.md) |
| Avant inscription, Rejoin | `NOT_FOUND` sur `ce00d145` |
| Avant inscription, lecteur publié | Statut `UNKNOWN` |
| Filiation | Chemin `subchantiers/`, contrat déjà lu par Rejoin et par le lecteur |
| Après inscription | À relire sur `main`, puis sur la publication |
