import { PROGRAM_REPOSITORY } from '../governance/programBlueprintMaterialization.js';
import { consoleDocument } from './consoleUi.js';
import { escapeHtml as esc } from './escapeHtml.js';

export const osintId = 'WT-MCP-UNIVERSAL-KNOWLEDGE-OSINT-20261217-01';
const repo = 'https://github.com/'+PROGRAM_REPOSITORY;
const prefix = osintId+'-WORK-529-20261227-';
const path = 'docs/projects/WT-PROJECT-MCP-001/chantiers/'+osintId+'/'+osintId+'__';
const title = 'Connaissance OSINT';
const intro = '<a href="/cockpit">Cockpit</a> / Projet MCP · <a href="'+repo+'/issues/529">Journal #529</a>'+
  '<h1>'+title+'</h1><p><code>'+osintId+'</code></p>';

// The dated CP-073 cohort is deliberately closed. Never count unrelated rows or infer completion.
export function parseOsintWork(text: string) {
  const seen = new Set<string>();
  const rows = text.split(/\r?\n/).flatMap((line,index) => {
    if (!line.startsWith('| '+prefix)) return [];
    const cells = line.split('|').slice(1,-1).map(s=>s.trim());
    const [id,action,state,criterion,next] = cells;
    const code = id?.slice(prefix.length);
    if (!id || !code || !/^(0[0-9]|1[2-9])$/.test(code) || seen.has(code) ||
        cells.length!==5 || !action || !criterion || !next ||
        (state!=='REALIZED' && state!=='REALIZED_PARTIAL_COVERAGE')) throw Error('OSINT_ROW_INVALID');
    seen.add(code);
    return [{id,code,action,partial:state!=='REALIZED',criterion,next,line:index+1}];
  });
  if (rows.length!==18) throw Error('OSINT_COHORT_INCOMPLETE');
  return rows;
}

// PCCPP is a principle: its maturity is read from its table, never from the lots.
export function parsePccpp(text: string) {
  const [,section] = text.split(/^## Principe PCCPP\s*$/m);
  const rows = (section?.split(/^## /m)[0] ?? '').split(/\r?\n/)
    .filter(line=>line.startsWith('| ')).slice(1).map(line=>{
      const [need,lots,maturity,...extra] = line.split('|').slice(1,-1).map(s=>s.trim());
      if (!need || !lots || !maturity || extra.length || !/^[01][0-9](?:, [01][0-9])*$/.test(lots)) throw Error('PCCPP_ROW_INVALID');
      return {need,lots,maturity};
    });
  if (!rows.length) throw Error('PCCPP_MISSING');
  return rows;
}

function pccppSection(intentions: string|null|undefined, url: string) {
  try {
    const rows = parsePccpp(intentions ?? '');
    return `<details class="wt-card" id="pccpp"><summary>Principe PCCPP · ${rows.length} exigences et leur maturité</summary>
      <p><code>WT-PRINCIPLE-PCCPP-001</code> · principe, ni chantier ni tâche · <a href="${url}">Définition</a></p>
      <dl>${rows.map(r=>`<dt><strong>${esc(r.need)}</strong> · lots ${esc(r.lots)}</dt><dd>${esc(r.maturity)}</dd>`).join('')}</dl></details>`;
  } catch {
    return '<p class="wt-notice" id="pccpp">Principe PCCPP indisponible ou incohérent à cette révision.</p>';
  }
}

export function renderOsint(doc: {sha:string;text:string;intentions?:string|null}|null, query:string, state:string) {
  if (!doc || !/^[0-9a-f]{40}$/.test(doc.sha)) return consoleDocument(title,intro+
    '<p class="wt-notice" role="alert">Source indisponible ou incohérente. Consulter le journal avant toute reprise.</p>');
  const rows = parseOsintWork(doc.text);
  const partial = rows.filter(r=>r.partial).length;
  const link = (name:string) => repo+'/blob/'+doc.sha+'/'+path+name+'.md';
  // Use the term only as a predicate. Never reflect request bytes into the document.
  const q = query.trim().slice(0,120);
  const norm = (v:string) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const results = rows.filter(r=>(state==='partial'?r.partial:state==='done'?!r.partial:true)
    && norm([r.id,r.action,r.criterion,r.next].join(' ')).includes(norm(q)));
  const cards = results.map(r=>`
    <article class="wt-card">
      <strong>Lot ${r.code} · ${r.partial?'Couverture partielle':'Réalisé dans son périmètre'}</strong>
      <h2>${esc(r.action)}</h2>
      <p>${esc(r.criterion)}</p>
      <details><summary>Suite et identifiant</summary><p>${esc(r.next)}</p><code>${esc(r.id)}</code></details>
      <p><a href="${link('TASKS')}#L${r.line}">Ligne du lot ${r.code}</a> · <a href="${link('EVIDENCE_INDEX')}#lot-${r.code}">Preuves</a></p>
    </article>`).join('');
  return consoleDocument(title,intro+`
    <p class="wt-copy">Extension du 27 décembre 2026 · ${rows.length-partial} résultats bornés · ${partial} couvertures partielles.
    Les verdicts documentaires ne valent ni habilitation ni certification globale.</p>
    <p>Source GitHub <code>${doc.sha.slice(0,12)}</code> · <a href="${link('IMPLEMENTATION_PLAN')}">20 lots</a> ·
    <a href="${link('SOURCE_OF_TRUTH')}">Architecture</a> · <a href="${link('TODO')}">Recette</a> ·
    <a href="${link('CONTINUITY')}">Reprise</a> · <a href="${repo}/tree/mcp/state/current/knowledge">Discovery</a></p>
    ${pccppSection(doc.intentions,link('INTENTIONS')+'#principe-pccpp')}
    <form method="get" action="/cockpit/osint" class="wt-notice" role="search">
      <div class="wt-grid"><div><label for="q">Identifiant, action ou critère</label>
      <input id="q" name="q" type="search" maxlength="120"></div>
      <div><label for="state">Couverture</label><select name="state" id="state">
      <option value="">Tous les travaux</option>
      <option value="partial"${state==='partial'?' selected':''}>Partielle</option>
      <option value="done"${state==='done'?' selected':''}>Réalisé dans son périmètre</option></select></div></div>
      <button>Filtrer</button> <a href="/cockpit/osint">Réinitialiser</a>
    </form>
    <h2>${results.length?results.length+' / '+rows.length+' travaux':'Aucun résultat'}</h2>
    <div class="wt-grid">${cards}</div>`);
}
