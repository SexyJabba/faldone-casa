import { esc, href, ic, icon, go, SCOPE_ICON } from '../ui.js';
import { roadmapState, TASK_LABEL } from '../lib/roadmap.js';
import { simulate } from '../lib/sim.js';
import { quorumRing } from '../lib/viz.js';

export function home(app) {
  const { core, idx } = app;
  const m = core.meta;
  const rs = roadmapState(core);
  const open = core.decisions.filter((d) => d.status === 'da_chiarire');
  const questions = core.issues.filter((q) => q.kind === 'domanda' && q.status === 'aperta');
  const passed = core.testResults.filter((r) => r.outcome === 'superato').length;
  const nodes = core.entities.filter((e) => e.kind === 'node');
  const group = (f) => nodes.filter(f).map((n) => `<a href="${href('e/' + n.id)}" class="chip"><span class="code">${esc(n.name)}</span></a>`).join('');
  const base = simulate(idx, {});
  const svc = core.entities.filter((e) => e.kind === 'service' && e.activities?.length);
  const count = (s) => svc.filter((e) => base.status(e.id).status === s).length;

  const intents = [
    ['atlante', 'Esplorare funzioni e possibilità', 'Self hosting, privacy, domotica, laboratorio esterno e servizi agli altri.', 'atlas'],
    ['esplora', 'Trovare una parte del sistema', 'Per luogo, servizio, macchina o bisogno.', 'explore'],
    ['emergenza', 'Risolvere un problema', 'Controlli semplici, poi le procedure tecniche.', 'fix'],
    ['realizza', 'Seguire la realizzazione', 'Tappe, decisioni aperte e collaudi.', 'build'],
    ['documenti', 'Consultare le fonti', `${m.counts.cards} schede con codice, glossario, download.`, 'docs'],
    ['contribuisci', 'Verificare o contribuire', 'Questioni aperte e prove da fare.', 'check'],
  ];
  const resume = app.data.progress?.presenta?.scene;
  const fd = (iso, y = true) => new Date(iso + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' });
  const nSvc = core.entities.filter((e) => e.kind === 'service').length;
  const stats = [
    ['esplora/macchine', nodes.length, 'Macchine', 'server'],
    ['servizi', nSvc, 'Servizi', 'service'],
    ['inventario', m.counts.inventory, 'Voci in inventario', 'box'],
    ['documenti', m.counts.cards, 'Schede tecniche', 'docs'],
  ];
  const places = [
    ['flottalab','FlottaLab','Campo, officina e piano economico'],
    ['mondi/casa', 'Casa', 'Comfort, energia e Vito in camper'],
    ['esplora/rack', 'Sala server', 'Rack, nodi e collegamenti'],
    ['mondi/lavoro', 'Laboratorio esterno', 'Commesse, IA e Vito al lavoro'],
  ];
  const html = `
<section class="cover" aria-labelledby="ptitle">
  <div class="cover-copy">
    <p>Documentazione tecnica · Rev. ${esc(m.revision)}</p>
    <h1 id="ptitle">Il Faldone</h1>
    <div>Impianti, reti e risorse operative. Consulta le schede di progetto, verifica le dipendenze e simula i guasti.</div>
    <div class="cover-links"><a href="#impianti">Impianti</a><a href="#inventario">Inventario</a><a href="#presenta" class="btn primary"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1L15 8 3 15Z"/></svg> Tour di 5 minuti</a><a href="#mappa">${icon('map')} Mappa interattiva</a></div>
    ${resume && resume !== 'visione' ? `<a class="small" href="${href('presenta?s=' + resume)}">Riprendi la visita</a>` : ''}
  </div>
<div class="techlinks"><strong>Strumenti operativi</strong><a href="#simula">Simulatore guasti →</a><a href="#costi">Energia e autonomia →</a><a href="#flottalab/regia">FlottaLab · Regia operativa →</a><a href="#percorsi/regia-ia">Regia 1.0 · Piano IA →</a></div></section>
<nav class="figures" aria-label="Il progetto in numeri">${stats.map(([r,n,l,i])=>`<a href="#${r}">${icon(i)}<b>${n}</b> <span>${l}</span></a>`).join('')}</nav>
<div class="field-title"><h2>Ambiti operativi</h2><a href="#esplora">Tutti gli ambiti ${icon('arrow')}</a></div>
<div class="places">${places.map(([r,l,d],i)=>`<a href="#${r}">${icon(['van','home','server','lab'][i])}<strong>${l}${icon('arrow')}</strong><span>${d}</span></a>`).join('')}</div>
<p class="small muted edition">Progetto di riferimento · Rev. ${esc(m.revision)} del ${esc(fd(m.documentDate))} · Attuazione prevista dal ${esc(fd(m.implementationStart))} · Collaudi superati: ${passed} · Nessun monitoraggio collegato.</p>
<div class="field-title"><h2>Come vuoi esplorare?</h2><a href="#presenta?t=visite">Visite guidate ${icon('arrow')}</a></div>
<nav class="levels" aria-label="Percorsi di esplorazione">${[
 ['Scoprire','Chi può usare i servizi?','mondi/persone'],
 ['Comprendere','Come viaggiano i dati?','percorsi'],
 ['Approfondire','Dove sono le copie?','esplora/dati'],
 ['Intervenire','Come recupero i file?','procedura/PR-RESTORE'],
 ['Simulare','Se si ferma M2?','simula?f=M2'],
].map(([l,d,r],i)=>`<a href="#${r}"><small>0${i+1}</small><strong>${l}</strong>${d}</a>`).join('')}</nav>
<ul class="intents" aria-label="Che cosa vuoi fare">${intents.map(([r, t, d, i]) => `<li><a href="${href(r)}">${ic(i)}<strong>${esc(t)}</strong><small>${esc(d)}</small>${go}</a></li>`).join('')}</ul>

<div class="sechead"><h2>L'insieme in un colpo d'occhio</h2><a class="more" href="${href('mappa')}">Apri la mappa relazionale →</a></div>
<div class="overview">
  <div class="card qcard"><div><h3>Sempre accese · decidono a maggioranza</h3><p class="small muted">Cinque macchine formano il nucleo: servono 3 voti su 5 perché il gruppo continui a decidere.</p><div class="chips">${group((n) => n.vote)}</div></div>${quorumRing(nodes.filter((n) => n.vote))}</div>
  <div class="card"><h3>Accese quando servono</h3><p class="small muted">IA, backup e film. Spente non sono guaste e non tolgono voti.</p><div class="chips">${group((n) => n.power === 'on_demand' && /^M/.test(n.id))}</div></div>
  <div class="card"><h3>Supporto e confini</h3><p class="small muted">Ingresso e password, radio dei sensori, sentinella, osservatore esterno.</p><div class="chips">${group((n) => /^S\d/.test(n.id))}</div></div>
  <div class="card"><h3>Postazioni e mobilità</h3><p class="small muted">Client nelle stanze, laboratorio, Vito e amici: fuori dal quorum.</p><div class="chips">${group((n) => !n.vote && /^(C|MP|HP|MICRO)/.test(n.id))}</div></div>
</div>
<p class="small muted">Nella situazione di riferimento (simulata dal modello, non osservata): ${count('available')} servizi d'uso disponibili, ${count('on_demand')} su richiesta, ${count('unknown')} non determinabili per informazioni mancanti. <a href="${href('simula')}">Prova a spegnere una macchina</a>.</p>

<div class="sechead"><h2>Le aree del Faldone</h2><p>Casa e laboratorio esterno condividono i servizi della sala server. Il Vito estende il laboratorio in cantiere e la casa in camper.</p></div>
<div class="grid cols3">${core.scopes.map((s) => `<a class="tile scope-bar" data-scope="${s.id}" href="${href('ambito/' + s.id)}">${ic(SCOPE_ICON[s.id] || 'explore')}<span class="t">${esc(s.name)}${go}</span><p>${esc(s.tagline)}</p></a>`).join('')}</div>

<div class="sechead"><h2>Da dove riprendere</h2></div>
<div class="overview">
  <section class="card" aria-labelledby="h-now"><h3 id="h-now">Si può fare adesso</h3>
  <p class="small muted">Dai prerequisiti noti. «Pronto» non vuol dire fatto; nessuna spunta personale lo cambia.</p>
  <ul class="list">${rs.now.slice(0, 5).map((t) => `<li><a href="${href('realizza/attivita/' + t.id)}"><span class="code">${esc(t.id)}</span> ${esc(t.title)}</a><br><span class="small muted">${esc(TASK_LABEL[t.state])}${t.unverified.length ? ' — ' + esc(t.unverified[0].text) : ''}</span></li>`).join('')}</ul>
  <a class="cardfoot" href="${href('realizza')}">Tutta la roadmap →</a></section>
  <section class="card" aria-labelledby="h-open"><h3 id="h-open">Decisioni e domande aperte</h3>
  <ul class="list">${open.map((d) => `<li><a href="${href('realizza/decisioni/' + d.id)}">${esc(d.title)}</a> <span class="dim d-da_chiarire">da chiarire</span></li>`).join('')}${questions.slice(0, 4).map((q) => `<li><a href="${href('contribuisci/' + q.id)}">${esc(q.title)}</a><br><span class="small muted">${esc(q.impact)}</span></li>`).join('')}</ul>
  <a class="cardfoot" href="${href('contribuisci')}">Tutte le questioni (${questions.length} domande aperte) →</a></section>
  <section class="card" aria-labelledby="h-tech"><h3 id="h-tech">Consultazione tecnica</h3>
  <ul class="list">
   <li><a href="${href('mappa')}">Mappa relazionale</a> <span class="small muted">rete, dati, copie, quorum, alimentazione</span></li>
   <li><a href="${href('simula')}">Simulatore di dipendenze e guasti</a></li>
   <li><a href="${href('e/M2')}">Scheda di M2</a> <span class="small muted">applicazioni e dati</span></li>
   <li><a href="${href('documenti')}">${m.counts.cards} schede</a> <span class="small muted">in ${m.counts.groups} testi; codici INF, ATL, REV invariati</span></li>
   <li><a href="${href('esplora/rack')}">Rack e porte</a> · <a href="${href('inventario')}">inventario (${m.counts.inventory} voci)</a></li>
  </ul></section>
</div>
<p class="small muted">Numeri con fonte: ${m.counts.cards} codici di scheda (fonte: anagrafica 4.4), ${m.counts.groups} testi leggibili, ${m.counts.entities} elementi del modello con ${m.counts.relations} relazioni, ${m.counts.inventory} voci d'inventario. Build ${esc(m.build)}.</p>`;
  return { title: 'Panoramica', html };
}
