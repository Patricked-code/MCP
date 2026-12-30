# WT-MCP-AILM-20261127-01 — DECISIONS

> Sous-chantier AILM · Parent : `PLESK-FREEBOX-BACKUP-20261120-01` · Project UID : `WT-PROJECT-MCP-001` · Programme : `PB-AILM` · Autorité : [issue #492](https://github.com/Patricked-code/MCP/issues/492).
> Projection documentaire : elle ne crée ni tâche, ni session, ni verrou, ni permission de production.

Les décisions historiques restent dans [DECISIONS parent](../../PLESK-FREEBOX-BACKUP-20261120-01__DECISIONS.md). Celles-ci sont propres à AILM.

## D01 — Identité propre et filiation PLESK — 30/12/2026
Décision du propriétaire, [8233116188](https://github.com/Patricked-code/MCP/issues/492#issuecomment-8233116188). `WT-MCP-AILM-20261127-01` complète `PLESK-FREEBOX-BACKUP-20261120-01` sans le remplacer.

## D02 — Dossier enfant natif, sans changement du résolveur — 30/12/2026
Rejoin sait déjà résoudre `chantiers/<parent>/subchantiers/<enfant>/`. Le dossier utilise ce contrat et référence le patrimoine parent au lieu de le copier. MISSION, IMPLEMENTATION_PLAN et DOCUMENT_AUTHORITIES sont hérités du parent.

## D03 — Une cause par motif de refus — 30/12/2026
Les inventaires en échec portent un motif distinct (`MALFORMED_ROW`, `OUTPUT_TRUNCATED`, `ROW_LIMIT_EXCEEDED`, `REFERENCE_CONFLICT`). Un motif commun rendait la panne de S1 et S2 indiagnosticable à distance.

## D04 — Le stockage inutilisé n'est pas une autorisation de suppression — 30/12/2026
Docker compte les images de retour arrière comme récupérables. La mesure garde donc `deletionAllowed: false`. Un plan de rétention devra protéger l'image en service et les retours arrière avant tout effet.

## D05 — La PR #604 n'est pas reprise telle quelle — 30/12/2026
[#604](https://github.com/Patricked-code/MCP/pull/604) a été fusionnée dans `claude/unblocked-blueprints-603` après l'intégration de [#603](https://github.com/Patricked-code/MCP/pull/603) ; son code n'est pas sur `main`. Sa politique de rétention rend supprimable par défaut une ressource inconnue, ce que #492 interdit. AILM-04 sera réalisé avec un refus par défaut.
