# Expérimentations LAB — articulation MD / JSON / schéma / validation / projection

> **Chantier** : `WT-MCP-AGENT-BUS-LIVE-20261016-01` · **LAB** : `mcp/lab-agent-bus-live-313` · Demande : [8298103359](https://github.com/Patricked-code/MCP/issues/313#issuecomment-8298103359) · **État** : expérimentation documentaire, LOT 1. Aucun moteur ni code n'est ajouté au dépôt.

## Modèle des rôles
| Artefact | Rôle | Autorité | Écrivain | Lecteur |
|---|---|---|---|---|
| `__ARCHITECTURE.md` (section PR-signal) | Source **normative** lisible | Ce chantier | Claude | humains, agents |
| `__EXPERIMENT_RECORD.schema.json` | **Contrat** de validation (JSON Schema 2020-12) | Ce chantier | Claude | validateur |
| `__EXPERIMENT_PR_SIGNAL.json` | **Objet structuré** (fiche BL-EXP-001) qui référence la source normative | Ce chantier | Claude | validateur, projection |
| Validateur | **Moteur** : `ajv` + `ajv-formats` (déjà présents dans `node_modules`, via le SDK MCP) et le banc ci-dessous | — | — | — |
| Projection | **Vue régénérable** (section « Projection » ci-dessous), jamais éditée à la main | dérivée | banc | humains |
| `__SUIVI.md`, #313 | **Journal** append-only et preuves | Ce chantier | Claude | tous |

Règle anti-double-vérité : le JSON ne redit pas le contenu normatif, il le référence (`normativeSource.path` + `heading`). La projection est recalculée, et son empreinte SHA-256 sert de contrôle.

## Graphe de production et de consommation
`ARCHITECTURE.md (section) ──référencée par──▶ EXPERIMENT_PR_SIGNAL.json ──validé par──▶ EXPERIMENT_RECORD.schema.json (ajv strict) ──contrôles de cohérence──▶ résultat PASS/FAIL ──▶ projection Markdown (digest) ──▶ SUIVI / #313`
Déclencheur : toute modification de l'un des trois fichiers. Invariants : `certification = NOT_CERTIFIED`, `grantsPermission = false`, `recordId` unique, `supersedes < recordVersion`, source normative existante, preuves GitHub résolubles.

## Protocole
1. Valider la fiche contre le schéma (`ajv`, mode strict, tous les erreurs).
2. Contrôler : fichier normatif présent, titre de section présent à l'identique, ID unique, version cohérente, preuves GitHub résolubles (`gh api …/issues/comments/<id>`).
3. Rejouer 7 cas négatifs construits à partir de la fiche réelle.
4. Produire la projection et son empreinte.
5. Reconstruction à froid : clone neuf du LAB au SHA publié, relancer, comparer l'empreinte.

## Résultats (2027-01-02, exécution locale dans la session Claude)
| Cas | Attendu | Obtenu |
|---|---|---|
| P1 fiche réelle | valide | PASS, aucune erreur |
| N1 référence MD absente | `REF_MISSING_FILE` | PASS |
| N2 titre de section absent | `REF_MISSING_HEADING` | PASS |
| N3 doublon d'ID | `DUPLICATE_ID` | PASS |
| N4 version obsolète (`supersedes ≥ recordVersion`) | `STALE_VERSION` | PASS |
| N5 statut certifié | refus du schéma | PASS |
| N6 permission déduite | refus du schéma | PASS |
| N7 preuve GitHub inexistante | `EVIDENCE_UNRESOLVED` | PASS |
Schéma `__MESSAGE_ENVELOPE_V1.schema.json` : compile en mode strict ; une enveloppe conforme est acceptée ; une clé `content` (contenu libre) est refusée.

## Projection (générée)

#### BL-EXP-001 v1 — Adaptateur PR-signal : réveil événementiel d'une session Claude Code cloud

Statut : PROVEN_EXPERIMENTAL · Certification : NOT_CERTIFIED · Permission accordée : non
Source normative : `WT-MCP-AGENT-BUS-LIVE-20261016-01__ARCHITECTURE.md` › Adaptateur expérimental « PR-signal » — réveil événementiel d'une session Claude Code cloud

| Preuve | Réf. | Observé |
|---|---|---|
| github_issue_comment | 8297906695 | 2027-01-02T03:33:10Z |
| github_pr_comment | 8297907156 | 2027-01-02T03:33:12Z |
| session_event | issue_comment.created PR#731 8297907156 | 2027-01-02T03:33:15Z |
| github_pr_comment | 8297985188 | 2027-01-02T03:37:59Z |

Limites :
- Lié à une session Claude Code et à une PR ouverte
- Aucun réveil de ChatGPT attesté
- Pas de replay des événements perdus
- Comportement après fermeture de session non testé

Prochaine action : Tester la session fermée puis rouverte et un signal émis pendant un tour en cours (TEST_PLAN)
Empreinte SHA-256 de la projection : `c567ecdbda3501c17ba6d215041e50e4e8c54ab0842c6e7724bd2c5c887fab8d`

## Reconstruction à froid
Clone neuf `git clone --depth 1 --branch mcp/lab-agent-bus-live-313` au SHA `64baca21c9c13717bc2400dd58c221e8a7f74ce2`, banc relancé : **8/8 PASS**, empreinte de projection identique (`c567ecdb…fab8d`). Reproductible.

## Écarts et limites
- Le banc n'est **pas** commité comme code : ajouter un validateur au dépôt (`scripts/` ou `npm run`) est une proposition distincte, soumise aux gates (hors LOT 1).
- Aucun validateur existant du dépôt ne couvre les JSON de dossiers de chantier : `docs:check` ne contrôle que l'inventaire Markdown.
- GRT (`gscc-entry-router.json`, `agent-reconstruction-skeleton.json`) : relevé par ChatGPT, inaccessible à cette session ; non comparé directement.

## Banc de vérification (texte reproductible)
Placer ce fichier hors du dépôt, puis l'exécuter depuis la racine du dépôt (pour `node_modules`) : `node check.mjs <dossier-du-chantier> [--offline] [--print]`.

```js
// Banc de vérification documentaire BL-EXP (local, non commité comme code).
// Usage: node check.mjs <dossierChantier> [--offline]
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const Ajv = require('ajv/dist/2020').default; const addFormats = require('ajv-formats');
const dir = process.argv[2]; const offline = process.argv.includes('--offline');
const ID = 'WT-MCP-AGENT-BUS-LIVE-20261016-01';
const schema = JSON.parse(readFileSync(`${dir}/${ID}__EXPERIMENT_RECORD.schema.json`, 'utf8'));
const ajv = new Ajv({allErrors: true, strict: true}); addFormats(ajv); const validate = ajv.compile(schema);

function check(records, {resolveRemote = !offline} = {}) {
  const errors = []; const seen = new Set();
  for (const r of records) {
    if (!validate(r)) { errors.push(`SCHEMA:${r.recordId ?? '?'}:` + ajv.errorsText(validate.errors)); continue; }
    if (seen.has(r.recordId)) errors.push(`DUPLICATE_ID:${r.recordId}`); seen.add(r.recordId);
    const md = `${dir}/${r.normativeSource.path}`;
    if (!existsSync(md)) errors.push(`REF_MISSING_FILE:${r.normativeSource.path}`);
    else if (!readFileSync(md, 'utf8').split('\n').includes(r.normativeSource.heading)) errors.push(`REF_MISSING_HEADING:${r.recordId}`);
    if (r.supersedes !== null && r.supersedes !== undefined && r.supersedes >= r.recordVersion) errors.push(`STALE_VERSION:${r.recordId}`);
    if (resolveRemote) for (const e of r.evidence) if (e.kind.startsWith('github_') && /^\d+$/.test(e.ref)) {
      try { execFileSync('gh', ['api', `repos/Patricked-code/MCP/issues/comments/${e.ref}`, '--jq', '.id'], {stdio: 'pipe'}); }
      catch { errors.push(`EVIDENCE_UNRESOLVED:${e.ref}`); }
    }
  }
  return errors;
}
function project(r) { // projection lisible régénérable
  return [`### ${r.recordId} v${r.recordVersion} — ${r.title}`, '',
    `Statut : ${r.status} · Certification : ${r.certification} · Permission accordée : non`,
    `Source normative : \`${r.normativeSource.path}\` › ${r.normativeSource.heading.replace(/^#+ /, '')}`, '',
    '| Preuve | Réf. | Observé |', '|---|---|---|', ...r.evidence.map(e => `| ${e.kind} | ${e.ref} | ${e.observedAt} |`), '',
    'Limites :', ...r.limits.map(l => `- ${l}`), '', `Prochaine action : ${r.nextAction}`, ''].join('\n');
}
const rec = JSON.parse(readFileSync(`${dir}/${ID}__EXPERIMENT_PR_SIGNAL.json`, 'utf8'));
const clone = o => JSON.parse(JSON.stringify(o));
const cases = [
  ['P1 fiche réelle valide', [rec], 0],
  ['N1 référence MD absente', [{...clone(rec), normativeSource: {...rec.normativeSource, path: `${ID}__ABSENT.md`}}], 'REF_MISSING_FILE'],
  ['N2 titre de section absent', [{...clone(rec), normativeSource: {...rec.normativeSource, heading: '## Inexistant'}}], 'REF_MISSING_HEADING'],
  ['N3 doublon d\'ID', [rec, clone(rec)], 'DUPLICATE_ID'],
  ['N4 version obsolète', [{...clone(rec), recordVersion: 1, supersedes: 2}], 'STALE_VERSION'],
  ['N5 statut certifié', [{...clone(rec), certification: 'CERTIFIED'}], 'SCHEMA'],
  ['N6 permission déduite', [{...clone(rec), grantsPermission: true}], 'SCHEMA'],
  ['N7 preuve inexistante', [{...clone(rec), evidence: [{kind: 'github_issue_comment', ref: '1', observedAt: '2027-01-02T00:00:00Z'}]}], offline ? 0 : 'EVIDENCE_UNRESOLVED'],
];
let fail = 0;
for (const [name, recs, expect] of cases) {
  const errs = check(recs); const ok = expect === 0 ? errs.length === 0 : errs.some(e => e.startsWith(expect));
  if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${errs.join(' ; ') || '(aucune erreur)'}`);
}
const proj = project(rec); const digest = createHash('sha256').update(proj).digest('hex');
console.log(`PROJECTION_SHA256 ${digest}`); console.log(fail ? `RESULT FAIL ${fail}` : 'RESULT PASS');
if (process.argv.includes('--print')) console.log('\n' + proj);
process.exit(fail ? 1 : 0);
```


Voir aussi `__DISCOVERIES` (fiches BL-DISC-001 à 013).
