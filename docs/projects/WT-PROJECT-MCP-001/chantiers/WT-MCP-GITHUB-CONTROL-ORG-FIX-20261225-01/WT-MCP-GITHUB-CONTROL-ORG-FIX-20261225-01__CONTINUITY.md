# Reprendre le correctif des propriétaires GitHub

<!-- MCP_CONTINUITY_JOURNAL_V1 {"issue":606} -->

Projet `WT-PROJECT-MCP-001` · continuité `WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01` · origine [RG-004/U02](https://github.com/Patricked-code/MCP/pull/430#issuecomment-8077567654).

L'[issue #606](https://github.com/Patricked-code/MCP/issues/606) porte les instructions, les checkpoints et la prochaine action. Consulter son dernier commentaire structuré. Le profil choisi est `EXTERNAL_GOVERNED_RECOVERY`. Après ping, réconciliation, inventaire et preflight E2, interroger `mcp_e2_recover_continuity` avec cet identifiant. Comparer le SHA main, le runtime et les revues à la dernière observation avant d’agir.

La [procédure IAM-09](./WT-MCP-GITHUB-CONTROL-ORG-FIX-20261225-01__IMPLEMENTATION_PLAN.md) sépare les lectures MCP depuis S1 et l’accès Git local sur S2. Un checkpoint peut être vérifié avant que les opérations qu’il décrit soient certifiées.
