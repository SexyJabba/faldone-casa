import {esc,href,phead,ctxbar} from '../ui.js';
import {normalize} from '../lib/search.js';
import {ambiti} from '../lib/quadro.js';

export const flusso=steps=>`<ol class="filo">${steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`;
const apri=x=>`<a href="${href(x.path)}">${esc(x.titolo)}</a>`;
const rete=x=>'legami?da='+encodeURIComponent(x.path);

export function pratica(p){
  if(!p)return '';
  return `<section class="pratica"><p class="eyebrow">In pratica</p><h2>${esc(p.caso)}</h2>
  ${flusso(p.flusso)}<p>${esc(p.ruoli)}</p>
  <h3>Dati da tenere insieme</h3><p>${esc(p.campi)}</p>
  <h3>Cosa cambia se il piano salta</h3><p>${esc(p.limite)}</p>
  <h3>Cosa resta in archivio</h3><p>${esc(p.esito)}</p></section>`;
}
export function barra(app,main){
  const key=app.route==='quadro'&&app.query.area?'quadro?area='+app.query.area:app.route;
  const x=app.legami.get(key);
  if(!x)return;
  const link=[...x.link].map(([r])=>app.legami.get(r));
  const tipi=[...new Set(link.map(y=>y.tipo))];
  const html=`<nav class="barra-legami" aria-label="Collegamenti della scheda">
    <a href="#${rete(x)}">Collegamenti · ${link.length} →</a>
    ${tipi.slice(0,3).map(t=>{const ys=link.filter(y=>y.tipo===t);return ys.length===1?apri(ys[0]):`<a href="#${rete(x)}&amp;tipo=${encodeURIComponent(t)}">${esc(t)} · ${ys.length}</a>`}).join('')}</nav>`;
  const header=main.querySelector('.ehead,.phead');
  if(header)header.insertAdjacentHTML('afterend',html);
  else main.insertAdjacentHTML('afterbegin',html);
}
export function mappaLegami(app){
  const idx=app.legami;
  const origine=idx.get(app.query.da);
  const items=origine?[...origine.link].map(([r,m])=>[idx.get(r),m]):[...idx.values()].map(x=>[x,x.tipo]);
  const tipi=new Map();
  for(const [x] of items)tipi.set(x.tipo,(tipi.get(x.tipo)||0)+1);
  const tipo=tipi.has(app.query.tipo)?app.query.tipo:'';
  const base=origine?rete(origine):'legami';
  const mostra=val=>{
    const tokens=normalize(val).split(/\s+/);
    const rows=items.filter(([x,m])=>(!tipo||tipo===x.tipo)&&tokens.every(t=>normalize(x.titolo+' '+m+' '+x.path+' '+x.tipo).includes(t)));
    return `<p class="small" role="status">${rows.length} risultati</p><div class="q-aree">${rows.map(([x,m])=>`<article class="q-pannello"><span class="code">${esc(m)}${m===x.tipo?'':' · '+esc(x.tipo)}</span><h2>${apri(x)}</h2>
      <a class="small" href="#${rete(x)}">Segui i collegamenti (${x.link.size}) →</a></article>`).join('')}</div>`;
  };
  app.on('filtra-legami',el=>{document.getElementById('legami-risultati').innerHTML=mostra(el.value)});
  const title=origine?.titolo||'Indice dei collegamenti';
  return {title,html:`${ctxbar([['Quadro generale','quadro'],['Indice','legami'],['Collegamenti']])}
    ${phead({eyebrow:origine?'Collegamenti · '+esc(origine.tipo):'Tutti gli ambiti',title,lead:origine?'Apri una voce o segui i suoi collegamenti per continuare il percorso.':'Cerca per nome o codice. Scegli un ambito per partire da una decisione e arrivare alle sue applicazioni.'})}
    ${origine?`<a class="btn primary" href="${href(origine.path)}">Apri la scheda di partenza</a>`:`<div class="q-bar">${ambiti.map(k=>idx.get('quadro?area='+k)).map(x=>`<a href="#${rete(x)}">${esc(x.titolo)}</a>`).join('')}</div>`}
    <div class="q-form"><label>Filtra per nome o codice<input type="search" data-input="filtra-legami"></label></div>
    <div class="q-bar"><a class="chip" href="#${base}">Tutto · ${items.length}</a>${[...tipi].map(([k,n])=>`<a class="chip" ${tipo===k?'aria-current="page"':''} href="#${base}${origine?'&amp;':'?'}tipo=${encodeURIComponent(k)}">${esc(k)} · ${n}</a>`).join('')}</div>
    <div id="legami-risultati">${mostra('')}</div>`};
}
export function collaudo(app,[id]){
  const t=app.core.tests.find(x=>x.id===id);
  if(!t)return {title:'Collaudo',html:'<h1>Collaudo non trovato</h1>'};
  const esiti=app.core.testResults.filter(x=>x.testId===id);
  return {title:t.name,html:`${ctxbar([['Tutti i collaudi','realizza/collaudi'],[id]])}
    ${phead({title:t.name,eyebrow:esc(id),lead:esc(t.criterion)})}
    <div class="q-coppia"><section class="q-pannello"><h2>Oggetto della prova</h2>${t.targets.map(k=>apri(app.legami.get('e/'+k))).join(' · ')}</section>
    <section class="q-pannello"><h2>Se la prova fallisce</h2><p>${esc(t.fallback)}</p></section></div>
    <h2>Riscontri</h2><p>${esiti.map(e=>esc(e.outcome)).join(' · ')||(app.vault.data?'Nessun esito registrato':'Dettaglio non visibile')}</p>
    <p>${t.cards.map(k=>apri(app.legami.get(k))).join(' · ')}</p>`};
}

export async function dettaglio(app,[id]){
  const {dettagli}=await import('../lib/dettagli.js');
  const x=dettagli(app.core).find(d=>d.id===id);
  if(!x)return {title:'Scheda',html:'<h1>Scheda non trovata</h1>'};
  let azione='';
  if(id.startsWith('scenario-')){
    const {queryFromScenario}=await import('./sim.js');
    const q=queryFromScenario(app.core.scenarios.find(sc=>sc.id===id.slice(9)));
    const params=new URLSearchParams(Object.entries(q).filter(([,v])=>v.length));
    azione=`<a class="btn primary" href="#simula?${esc(params.toString())}">Esegui il confronto →</a>`;
  }
  return {title:x.titolo,html:`${ctxbar([['Collegamenti','legami'],[x.tipo]])}
    ${phead({title:x.titolo,eyebrow:esc(x.tipo+' · '+x.id),lead:esc(x.descrizione)})}
    <div class="q-split"><section class="q-pannello"><h2>Dettagli</h2>
    <dl class="q-voci">${x.campi.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${azione}</section>
    <aside class="q-pannello"><h2>Riferimenti</h2>${[...app.legami.get(x.path).link.keys()].map(k=>`<p>${apri(app.legami.get(k))}</p>`).join('')}</aside></div>`};
}
