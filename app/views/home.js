import { esc, href, icon } from '../ui.js';
import { indexSection } from '../lib/nav.js';
import { roadmapState, TASK_LABEL } from '../lib/roadmap.js';
import { simulate } from '../lib/sim.js';
import { quorumRing } from '../lib/viz.js';

// Illustrazione simbolica, senza dati di rete né indicazioni di stato.
function blueprint() {
  const rows = Array.from({length: 8}, (_, i) => `<g transform="translate(0 ${i*13})">
    <path d="M0 0h62v10H0zM5 3v4m4-4v4m4-4v4m4-4v4m4-4v4"/>
    <path stroke="#70ebc8" stroke-width="3" d="M47 5h4m3 0h4"/></g>`).join('');
  return `<svg class="blueprint" viewBox="0 0 450 226" aria-hidden="true" fill="none" stroke="#90d5ed" stroke-width="1.25" stroke-linejoin="round">
    <defs><pattern id="iso" patternUnits="userSpaceOnUse" width="48" height="24"><path d="M0 12 24 0l24 12-24 12Z" opacity=".14"/></pattern></defs>
    <path d="M0 0h450v226H0z" fill="url(#iso)" stroke="none"/>
    <g stroke="#70ebc8" stroke-width="2"><path d="M90 147l94 47 46-23 45 23 92-46"/><circle cx="184" cy="194" r="4" fill="#14374e"/><circle cx="275" cy="194" r="4" fill="#14374e"/></g>
    <g fill="#163f58"><path d="M18 127l62 31 64-32-62-31Z M308 126l61 31 65-32-61-31Z"/>
    <path d="M30 122V81l27-23 27 50v41Z" fill="#24546b"/><path d="M84 149v-41l48-24v41Z"/>
    <path d="M25 83l32-29 51-25 31 56-53 26-29-53Z" fill="#21506b"/>
    <path d="M57 54l30 56m-19-61 29 56m-18-62 29 56m-18-61 29 56m-18-61 29 55M37 99l12 6v14l-12-6zm22 38v-29l14 7v29M95 114l25-13v15l-25 13Z"/>
    <path d="M161 145V34l67-32 73 36v111l-67 34Z" fill="#183f57"/>
    <path d="M161 34l73 37 67-33-73-36Z" fill="#285a72"/><path d="M234 71v112m9-111v98l49-25V47Z M251 81v56m6-59v56m6-59v56m6-59v56m6-59v56"/>
    <g transform="matrix(1 .5 0 1 167 41)">${rows}</g>
    <path d="M318 123V68l59 29v55Z" fill="#214f68"/><path d="M377 152V97l48-24v54Z"/>
    <path d="M314 68l51-26 64 31-52 26Z" fill="#2b5b71"/>
    <path d="M327 128V89l41 20v39m-41-51 41 20m-41-12 41 20m-41-12 41 20m-41-12 41 20M386 106l31-16v14l-31 16Z"/>
    </g></svg>`;
}

export function home(app) {
  const {core, idx} = app;
  const m = core.meta;
  const rs = roadmapState(core);
  const open = core.decisions.filter(d => d.status === 'da_chiarire');
  const questions = core.issues.filter(q => q.kind === 'domanda' && q.status === 'aperta');
  const passed = core.testResults.filter(r => r.outcome === 'superato').length;
  const nodes = core.entities.filter(e => e.kind === 'node');
  const group = f => nodes.filter(f).map(n => `<a href="${href('e/' + n.id)}" class="chip"><span class="code">${esc(n.name)}</span></a>`).join('');
  const base = simulate(idx, {});
  const svc = core.entities.filter(e => e.kind === 'service' && e.activities?.length);
  const count = s => svc.filter(e => base.status(e.id).status === s).length;
  const resume = app.data.progress?.presenta?.scene;
  const areas = [
    ['mondi/casa','Casa','Domotica, locali e comfort','home'],
    ['ambito/sala-server','Sala server','Rack, macchine e rete','server'],
    ['mondi/lavoro','Laboratorio esterno','Prove, progetti e attività','lab'],
    ['esplora/dati','Dati e copie','Archivi, repliche e recupero','data'],
  ];
  const stats = [
    ['esplora/macchine', nodes.length, 'Macchine', 'server'],
    ['servizi', core.entities.filter(e => e.kind === 'service').length, 'Servizi', 'service'],
    ['inventario', m.counts.inventory, 'Voci in inventario', 'box'],
    ['documenti', m.counts.cards, 'Schede tecniche', 'docs'],
  ];
  const html = `
<section class="cover book-cover" aria-labelledby="ptitle">
  <div class="cover-copy">
    <p>Archivio generale di direzione · Rev. ${esc(m.revision)}</p>
    <h1 id="ptitle">Il Faldone</h1>
    <div>Casa, laboratorio esterno, sala server e filiali. Ritrova le scelte, le prove e le questioni ancora aperte.</div>
    <div class="cover-links"><a href="#esplora" class="btn primary">${icon('explore')} Indice completo</a>
      <a href="#direzione">12 aree · 26 decisioni</a><a href="#presenta">Tour di 5 minuti ${icon('arrow')}</a></div>
    ${resume ? `<a class="small" href="${href('presenta?s=' + resume)}">Riprendi la visita</a>` : ''}
  </div>${blueprint()}
</section>
<div class="field-title"><h2>Il sistema</h2><a href="#mappa">${icon('map')} Mappa interattiva</a></div>
<nav class="places book-areas" aria-label="Aree principali">${areas.map(([r,l,d,i])=>`<a href="#${r}">${icon(i)}<strong>${l}${icon('arrow')}</strong><span>${d}</span></a>`).join('')}</nav>
<div class="field-title"><h2>Impresa e filiali</h2><a href="#direzione">Registro delle decisioni ${icon('arrow')}</a></div>
<nav class="chips" aria-label="Impresa e filiali"><a class="btn" href="#impresa/idee">Cercare la strada</a><a class="btn" href="#impresa/filiali">Sei filiali</a><a class="btn" href="#impresa/persone">Clienti e collaboratori</a><a class="btn" href="#impresa/sedi">Locali e domotica</a></nav>
<nav class="accessi-casi" aria-label="Mappa dei progetti">
<a href="#percorsi?caso=calore"><span>01 / Sala server</span>Quanto calore si può recuperare? →</a>
<a href="#percorsi?caso=serie"><span>02 / Laboratorio</span>Dal primo pezzo al decimo →</a>
<a href="#percorsi?caso=affiancamento"><span>03 / Filiali</span>Le chiavi della seconda sede →</a></nav>
<nav class="figures" aria-label="Il progetto in numeri">${stats.map(([r,n,l,i])=>`<a href="#${r}">${icon(i)}<b>${n}</b> <span>${l}</span></a>`).join('')}</nav>
<div class="book-index">
${indexSection('Consultazione tecnica',[
  ['impianti','Impianti di casa','plug'],['esplora/rack','Rack e porte','rack'],['esplora/rete','Rete e collegamenti','network'],['mondi/persone','Persone e accessi','people'],['percorsi','Progetti e percorsi dei dati','path']
])}
${indexSection('Progetti e applicazioni',[
  ['percorsi/regia-ia','Regia 1.0 e IA locale','lab'],['flottalab','FlottaLab','van'],['impresa/app','App e migrazione','build'],['ambito/vito','Vito · lavoro e camper','fix'],['scout/','Lo Scout','explore']
])}
${indexSection('Piano e verifiche',[
  ['realizza','Fasi di realizzazione','build'],['realizza/decisioni','Decisioni','check'],['realizza/collaudi','Collaudi (' + passed + ' superati)','kit'],['costi','Costi ed energia','bolt'],['simula','Simulatore guasti','sim']
])}
</div>
<div class="chips book-help"><a href="#emergenza">${icon('fix')} Guasti e recupero</a><a href="#presenta?t=visite">Visite guidate</a><a href="#documenti/stampa">Faldone stampabile</a><a href="#documenti/download">Download</a><a href="#glossario">Glossario</a></div>
<details class="book-detail"><summary>Architettura e disponibilità simulata</summary>
<div class="overview">
  <div class="card qcard"><div><h3>Sempre accese · decidono a maggioranza</h3><p class="small muted">Cinque macchine formano il nucleo: servono 3 voti su 5 perché il gruppo continui a decidere.</p><div class="chips">${group((n) => n.vote)}</div></div>${quorumRing(nodes.filter((n) => n.vote))}</div>
  <div class="card"><h3>Accese quando servono</h3><p class="small muted">IA, backup e film. Spente non sono guaste e non tolgono voti.</p><div class="chips">${group((n) => n.power === 'on_demand' && /^M/.test(n.id))}</div></div>
  <div class="card"><h3>Supporto e confini</h3><p class="small muted">Ingresso e password, radio dei sensori, sentinella, osservatore esterno.</p><div class="chips">${group((n) => /^S\d/.test(n.id))}</div></div>
  <div class="card"><h3>Postazioni e mobilità</h3><p class="small muted">Client nelle stanze, laboratorio, Vito e amici: fuori dal quorum.</p><div class="chips">${group((n) => !n.vote && /^(C|MP|HP|MICRO)/.test(n.id))}</div></div>
</div>
<p class="small muted">Nella situazione di riferimento (simulata dal modello, non osservata): ${count('available')} servizi d'uso disponibili, ${count('on_demand')} su richiesta, ${count('unknown')} non determinabili per informazioni mancanti. <a href="${href('simula')}">Prova a spegnere una macchina</a>.</p>

</details>
<details class="book-detail"><summary>Attività pronte e questioni aperte</summary>
<div class="overview">
  <section class="card" aria-labelledby="h-now"><h3 id="h-now">Si può fare adesso</h3>
  <p class="small muted">Dai prerequisiti noti. Le attività pronte attendono ancora il collaudo.</p>
  <ul class="list">${rs.now.slice(0, 5).map((t) => `<li><a href="${href('realizza/attivita/' + t.id)}"><span class="code">${esc(t.id)}</span> ${esc(t.title)}</a><br><span class="small muted">${esc(TASK_LABEL[t.state])}${t.unverified.length ? ' — ' + esc(t.unverified[0].text) : ''}</span></li>`).join('')}</ul>
  <a class="cardfoot" href="${href('realizza')}">Tutta la roadmap →</a></section>
  <section class="card" aria-labelledby="h-open"><h3 id="h-open">Decisioni e domande aperte</h3>
  <ul class="list">${open.map((d) => `<li><a href="${href('realizza/decisioni/' + d.id)}">${esc(d.title)}</a> <span class="dim d-da_chiarire">da chiarire</span></li>`).join('')}${questions.slice(0, 4).map((q) => `<li><a href="${href('contribuisci/' + q.id)}">${esc(q.title)}</a><br><span class="small muted">${esc(q.impact)}</span></li>`).join('')}</ul>
  <a class="cardfoot" href="${href('contribuisci')}">Tutte le questioni (${questions.length} domande aperte) →</a></section>
</div></details>
<p class="small muted">Progetto di riferimento · Revisione ${esc(m.revision)} · Nessuna telemetria collegata. <a href="#documenti/revisioni">Fonti e revisioni</a></p>`;
  return { title: 'Panoramica', html };
}
