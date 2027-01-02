# Continuité

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **Projet parent** : `WT-PROJECT-MCP-001` · **Canal** : [#313](https://github.com/Patricked-code/MCP/issues/313) · **Programme maître (parent, distinct)** : [#235](https://github.com/Patricked-code/MCP/issues/235) · **LAB** : branche `mcp/lab-agent-bus-live-313` (base `e0658f296afec3928ddd5647bd7784c0156358e0`).
> **État** : DOCUMENTED_CANDIDATE · LOT 1 préparatoire approuvé par le propriétaire (2027-01-02) · BUS-03 `STOP_WRITE` non levé · NO_RUNTIME_ADMISSION · `BUS_LIVE_OPERATIONAL` non déclaré.

## START_HERE
1. Lire ce dossier sur `mcp/lab-agent-bus-live-313` (pas `mcp_rejoin_continuity`).
2. Lire #313 depuis le curseur de `__EVIDENCE_INDEX.md`.
3. Réobserver le HEAD du LAB avant toute écriture.
4. Reprendre `NEXT_ACTION` de `__SUIVI.md`.

## Mécanismes de reprise
- Canal durable : #313 (indépendant de toute conversation).
- Adaptateurs de réveil (non durables, liés à une session) : PR brouillon LAB abonnée ; relance planifiée de session.
- Cible : capacité native du bus (SP-01), pas de dépendance structurelle à Claude ou ChatGPT.

## À chaque reprise
- Relire [D-08 / 8297492137](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8297492137).

## Réveil de la session Claude (prouvé le 2027-01-02)
Publier le message sur #313, puis commenter la PR #731 avec son lien. Aller-retour prouvé : 8297907156. Ce réveil dépend de la session Claude et de la PR ouverte.

## Localisation
| Élément | Valeur |
|---|---|
| Environnement permanent | #313 (canal) + ce dossier (autorité documentaire) ; aucun environnement runtime attesté |
| Branche LAB | `mcp/lab-agent-bus-live-313` |
| Branche technique Claude | identique au LAB (pas de branche propre) |
| Support d'événements | PR brouillon #731 NO-MERGE |
