# DECISIONS — Sessions et transports MCP

`WT-MCP-MULTI-CLIENT-TRANSPORT-SESSION-20261229-01` · WT-PROJECT-MCP-001 · [#646](https://github.com/Patricked-code/MCP/issues/646) · [#647](https://github.com/Patricked-code/MCP/pull/647) · [Programme unique](../../../../governance/multi-client-transport-continuity-646.md)

## D01 — Identité autonome (29/12/2026)

Le mandat #646 donne à chaque session un identifiant propre. Un agent peut intervenir successivement sur plusieurs sessions. Sa présence ne définit ni l’identité du travail ni le droit d’accès.

## D02 — Continuité et sécurité (29/12/2026)

Séparer client, transport, connexion, session protocolaire et travail. Réutiliser IAM, OAuth, le bus et les registres existants. Aucun socket ou jeton dans le journal.

## D03 — Cartographie cumulative (30/12/2026)

CP038–039 portent la liste unique. Toute extension conserve son parent, son critère, la preuve et les travaux ouverts. Une case cochée sur branche ne vaut pas livraison.
