import { esc, href, icon } from '../ui.js';
import { indexSection } from '../lib/nav.js';
import { roadmapState, TASK_LABEL } from '../lib/roadmap.js';
import { simulate } from '../lib/sim.js';
import { quorumRing } from '../lib/viz.js';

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
    <div>Casa, laboratorio esterno, sala server e filiali. Le scelte, le prove e le questioni aperte, progetto per progetto.</div>
    <div class="cover-links"><a href="#quadro" class="btn primary">${icon('atlas')} Quadro generale</a>
      <a href="#storie">Da dove cominciare →</a><a href="#esplora">Indice completo</a>
      <a href="#direzione">12 aree · 26 decisioni</a><a href="#presenta">Tour di 5 minuti ${icon('arrow')}</a></div>
    ${resume ? `<a class="small" href="${href('presenta?s=' + resume)}">Riprendi la visita</a>` : ''}
  </div><a class="firma" href="#direzione/identita" aria-label="Identità digitale di Rinaldi Build">
    <img src="app/identita/R-nuova-con-scritta-piccola.svg" alt="Rinaldi Build">
    <span>Identità digitale ${icon('arrow')}</span></a>
</section>
<nav class="q-breve" aria-label="In evidenza"><a href="#quadro/rete"><b>Rete e consumi</b><span>Cosa succede se spengo un server? →</span></a>
<a href="#realizza/decisioni"><b>${open.length} scelte tecniche</b><span>Confronta le alternative →</span></a>
<a href="#contribuisci"><b>${app.vault?.data?questions.length+' domande aperte':'Verifiche'}</b><span>Prove e fonti →</span></a></nav>
<div class="field-title"><h2>Il sistema</h2><a href="#mappa">${icon('map')} Mappa interattiva</a></div>
<nav class="places book-areas" aria-label="Aree principali">${areas.map(([r,l,d,i])=>`<a href="#${r}">${icon(i)}<strong>${l}${icon('arrow')}</strong><span>${d}</span></a>`).join('')}</nav>
<div class="field-title"><h2>Impresa e filiali</h2><a href="#direzione">Registro delle decisioni ${icon('arrow')}</a></div>
<nav class="chips" aria-label="Impresa e filiali"><a class="btn" href="#impresa/idee">Cercare la strada</a><a class="btn" href="#impresa/filiali">Sei filiali</a><a class="btn" href="#impresa/persone">Clienti e collaboratori</a><a class="btn" href="#impresa/sedi">Locali e domotica</a></nav>
<div class="field-title"><h2>Un progetto tira l’altro</h2><a href="#percorsi">Mappa dei progetti →</a></div>
<nav class="accessi-casi" aria-label="Mappa dei progetti">
<a href="#storie?caso=calore"><span>01 / Sala server</span>Quanto calore si può recuperare? →</a>
<a href="#storie?caso=serie"><span>02 / Laboratorio</span>Dal primo pezzo al decimo →</a>
<a href="#storie?caso=affiancamento"><span>03 / Filiali</span>Le chiavi della seconda sede →</a></nav>
<nav class="figures" aria-label="Il progetto in numeri">${stats.map(([r,n,l,i])=>`<a href="#${r}">${icon(i)}<b>${n}</b> <span>${l}</span></a>`).join('')}</nav>
<div class="book-index">
${indexSection('Consultazione tecnica',[
  ['impianti','Impianti di casa','plug'],['esplora/rack','Rack e porte','rack'],['esplora/rete','Rete e collegamenti','network'],['mondi/persone','Persone e accessi','people'],['percorsi','Progetti e percorsi dei dati','path']
])}
${indexSection('Progetti e applicazioni',[
  ['percorsi/regia-ia','Regia 1.0 e IA locale','lab'],['flottalab','FlottaLab','van'],['impresa/app','App e migrazione','build'],['ambito/vito','Vito · lavoro e camper','fix'],['direzione/scout','Lo Scout','explore'],['direzione/officina','Officina','fix']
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
