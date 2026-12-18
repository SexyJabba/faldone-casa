import {pratica} from './legami.js';
import { riferimenti } from '../lib/letture.js';
import {ctxbar, phead, esc, href} from '../ui.js';

const link = ([id,,titolo], m) =>
  `<a href="#direzione/${id}">${m.decisioni[id].numero} · ${esc(titolo)}</a>`;

export function esportaPiano(core) {
  const m = core.impresa;
  const righe = ['# Archivio di direzione · '+m.edizione, 'Faldone · build '+core.meta.build,
    'Indirizzi approvati. Nessuna autorizzazione operativa. Prove da eseguire.'];
  for (const [id,, titolo, testo, prova] of m.proposte) {
    const d = m.decisioni[id];
    righe.push(`## ${d.numero}/26 · ${titolo} · ${d.scelta}`, testo, d.motivo,
      '**Verifica prevista**  \n'+prova, '[Scheda](https://faldone.rinaldi.build/#direzione/'+id+')');
  }
  return righe.join('\n\n');
}

function scarica(core) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([esportaPiano(core)], {type:'text/markdown;charset=utf-8'}));
  a.download = 'decisioni-regia.md';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 5000);
}

const avviso = 'Le decisioni definiscono il progetto. Ogni attivazione richiede una verifica separata.';
const exportBtn = '<button type="button" class="btn" id="scarica-piano">Scarica le 26 decisioni</button>';
function pagina(app,title,html) {
  return {title,html,mount(root) {
    const btn = root.querySelector('#scarica-piano');
    if (btn) btn.onclick = () => scarica(app.core);
  }};
}

import { identita } from '../identita/pagina.js';
export function direzione(app,[id]) {
  if(id==='identita') return {title:'Identità digitale',html:identita(app.core)};
  const m = app.core.impresa;
  const {proposte,indici,decisioni} = m;
  const i = proposte.findIndex(r=>r[0]===id);
  if (i<0) {
    const title = 'Archivio di direzione';
    const voti = app.data.progress?.impresa || {};
    const note = proposte.filter(([k])=>['tenere','prova','scartare'].includes(voti[k]));
    return pagina(app,title,`${ctxbar([['Indice','esplora'],[title]])}
      ${phead({eyebrow:m.edizione+' · 26 decisioni approvate',title,lead:'Dodici aree per ritrovare le scelte, le ragioni e le prove previste. '+avviso})}
      <div class="chips">${exportBtn}<a class="btn" href="#quadro">Quadro generale</a><a class="btn" href="#percorsi?caso=calore">Mappa dei progetti</a><a class="btn" href="#cerca">Cerca per parola o codice</a><a class="btn" href="#direzione/faldone">Faldone e Regia</a></div>
      <p><a class="btn" href="#direzione/identita">Identità digitale di Rinaldi Build →</a></p><div class="grid dir-index">${indici.map(([nome,desc,route,nums],n)=>`<section class="card">
        <span class="code">${String(n+1).padStart(2,'0')}</span>
        <h2><a href="${href(route)}">${esc(nome)}</a></h2><p>${esc(desc)}</p>
        <ul>${nums.map(j=>`<li>${link(proposte[j-1],m)}</li>`).join('')}</ul></section>`).join('')}</div>
      <h2>Registro in ordine di approvazione</h2>
      <div class="grid">${m.sezioni.map(([key,nome])=>`<section class="card"><h3><a href="#impresa/${key}">${esc(nome)}</a></h3>
        ${proposte.filter(r=>r[1]===key).map(r=>`<p>${link(r,m)}</p>`).join('')}</section>`).join('')}</div>
      ${note.length?`<details><summary>Valutazioni precedenti su questo dispositivo</summary>${note.map(r=>`<p>${link(r,m)} · ${esc(voti[r[0]])}</p>`).join('')}</details>`:''}`);
  }
  const [,area,title,testo,prova,route] = proposte[i];
  const d = decisioni[id];
  const gruppi = indici.filter(g=>g[3].includes(i+1));
  return pagina(app,title,`${ctxbar([['Direzione','direzione'],[m.sezioni.find(r=>r[0]===area)[1],'impresa/'+area],[title]])}
    ${phead({eyebrow:'DIR-'+d.numero+' · Approvata '+d.scelta,title,lead:esc(d.motivo)})}
    <div class="pagecols"><section class="card"><h2>Decisione</h2><p>${esc(testo)}</p>
      ${pratica(app.core.pratiche?.[id])}
      <h2>Verifica prevista</h2><p>${esc(prova)}</p>
      <p class="small">${avviso}</p>
      <details class="storico-scelta"><summary>Confronta con l’ipotesi iniziale · ${m.origine}</summary><p>${esc(d.ipotesiIniziale)}</p></details>
      <p class="small">Registro ${m.edizione} · build ${esc(app.core.meta.build)}</p></section>
      <aside class="card"><h2>Riferimenti</h2>
      ${app.core.identita.schede.filter(s=>s.relazioni.includes(id)).map(s=>`<p><a href="#${s.link}">Identità · ${esc(s.titolo)}</a></p>`).join('')}<a href="${href(route)}">${route==='lavoro/'?'Lavoro · app deprecata':'Apri il percorso tecnico'} →</a>
      ${riferimenti(app.core, Number(d.numero))}
      ${gruppi.map(([nome,,r,nums])=>`<h3><a href="${href(r)}">${esc(nome)}</a></h3>${nums.filter(n=>n!==i+1).map(n=>`<p>${link(proposte[n-1],m)}</p>`).join('')}`).join('')}</aside></div>
    <nav class="chips" aria-label="Sfoglia le decisioni">${[proposte[i-1],proposte[i+1]].filter(Boolean).map(r=>link(r,m)).join(' · ')}</nav>`);
}

export function impresa(app,[area]) {
  const m = app.core.impresa;
  const [key,,title,lead] = m.sezioni.find(([id])=>id===area) || m.sezioni[0];
  return pagina(app,title,`${ctxbar([['Archivio di direzione','direzione'],[title]])}
    ${phead({eyebrow:'Decisioni di progetto · '+m.edizione,title,lead:esc(lead)})}
    <nav class="chips" aria-label="Impresa">${m.sezioni.map(([id,n])=>`<a class="btn ${id===key?'primary':''}" ${id===key?'aria-current="page"':''} href="#impresa/${id}">${esc(n)}</a>`).join('')}</nav>
    <p>${avviso}</p><div class="chips">${exportBtn}<a class="btn" href="#direzione">Le 12 aree</a></div>
    <div class="grid dir-index">${m.proposte.filter(r=>r[1]===key).map(r=>`<article class="card">
      <span class="code">Approvata ${m.decisioni[r[0]].scelta}</span><h2>${link(r,m)}</h2>
      <p>${esc(r[3])}</p><a href="#direzione/${r[0]}">Motivazione, verifica e storico →</a></article>`).join('')}</div>
    <h2>Segui un caso</h2><div class="chips"><a class="chip" href="#percorsi/opportunita">Dall’idea alla decisione</a><a class="chip" href="#percorsi/relazioni">Clienti e collaboratori</a><a class="chip" href="#percorsi/sedi">Locali e manutenzione</a></div>`);
}
