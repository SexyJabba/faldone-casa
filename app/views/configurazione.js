import {esc,href,factValue} from '../ui.js';

export function configurazione(idx,e){
  const c=e.configurazione;
  if(!c)return '';
  const link=id=>`<a href="${href('e/'+id)}">${esc(idx.get(id).name)}</a>`;
  const ospiti=idx.in(e.id,'hosted_on').map(r=>idx.get(r.fromId));
  const connessi=[...new Set([...idx.in(e.id,'connected_to').map(r=>r.fromId),...idx.out(e.id,'connected_to').map(r=>r.toId)])];
  const h=e.hardware;
  const accende=idx.in(e.id,'wakes').map(r=>link(r.fromId));
  const voci=rows=>`<dl class="q-voci">${rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
  return `<section class="q-config">
  <div class="q-bar"><a href="#ambito/sala-server">Sala server</a> / <a href="#esplora/macchine">Macchine</a> / ${esc(e.id)}
  <a href="#quadro/rete?s=${e.id}">Rete e consumi</a></div>
  <div class="q-coppia">
    <section class="q-pannello"><h2>Hardware</h2>
    ${h?`<p><b>${factValue(h.cpu)}</b><br>${factValue(h.ram)} · ${factValue(h.ramType)}</p>
    <p>${factValue(h.platform)}</p>
    ${[...h.disks,...h.devices].map(d=>`<div>${d.quantity>1?d.quantity+' × ':''}${esc(d.model)} ${d.inventory?`<a href="#inventario/${d.inventory}">${d.inventory}</a>`:''}</div>`).join('')}`:'<p>Dotazione da censire.</p>'}
    ${e.id==='M8'?'<p class="small">Scheda madre, dischi e interfaccia di rete da censire.</p>':''}</section>
    <section class="q-pannello q-unito"><h2>Sistema e software</h2><p>${esc(c.sistema)}</p>
    ${c.motore?`<strong>${esc(c.motore)}</strong><p>${esc(c.modelli.map(m=>m[1]).join(' · '))}</p>`:''}
    ${ospiti.filter(x=>x.kind==='service').map(x=>link(x.id)).join(' · ')}
    <p class="small"><a href="#${c.fonte}">Scheda ${c.fonte}</a> · Versioni installate da registrare</p></section>
  </div>
  ${c.modelli?`<section class="q-pannello">
    <p class="eyebrow">Motore linguistico · In sviluppo</p><h2>Modelli e impostazioni</h2>
    ${voci(c.modelli.map(([uso,nome,formato])=>[uso,nome+' · '+formato]))}
    <p class="small">Il formato indica quanto sono compressi i pesi del modello. Il contesto è la quantità di testo che può elaborare insieme.</p>
    ${voci(c.parametri)}
    <h3>Come passa il lavoro</h3><a href="#storie?caso=regia-ia">Un esempio con tre preventivi →</a>
    <div class="q-catena"><a href="#percorsi/regia-ia">Regia · coda</a><span>→</span>
      <b>${e.id==='M8'?'M8 · analisi in secondo piano':'M3 · risposta interattiva'}</b><span>→</span>
      ${e.id==='M8'?'<a href="#direzione/domanda">Studio di Astra</a>':link('OPENWEBUI')}</div>
    <p>${e.id==='M8'?'Lo Studio riceve il parere. Solo un estratto scelto passa a Nora.':'Un dossier lungo passa alla coda di M8 e lascia disponibile la risposta immediata.'} Se il motore è spento il lavoro resta in coda, senza inoltro esterno automatico.</p>
    <div class="q-bar">${link('M3')} · ${link('M8')} · ${link('S4')} <a href="#esplora/macchine?cmp=M3,M8">Confronta le macchine</a> <a href="#realizza/decisioni/DEC-REGIA-IA">Decisione tecnica</a></div>
    <details><summary>Collaudo e fonti delle impostazioni</summary><p>${esc(c.verifica)}</p>
    <a href="#contribuisci/Q-REGIA-IA">Controlli sull’hardware</a> · <a href="#realizza/collaudi">Registro prove</a> · <a href="https://github.com/SexyJabba/faldone-casa/blob/main/docs/regia-ia.md">Profilo tecnico su GitHub</a></details>
  </section>`:''}
  <section class="q-pannello"><h2>Collegamenti e configurazione dei servizi</h2>
  <p>Rete diretta · ${connessi.map(link).join(', ')||'collegamento fisico da censire'}${accende.length?'<br>Risveglio · '+accende.join(', '):''}</p>
  ${ospiti.map(x=>{
    const deps=idx.out(x.id,'depends_on').map(r=>link(r.toId));
    const fatti=Object.entries(x.facts);
    return `<details><summary>${esc(x.name)}</summary><p>${esc(x.oneLine)}</p>
    ${fatti.map(([k,f])=>`<p>${esc(f.note||k)} · ${factValue(f)}</p>`).join('')}
    ${deps.length?'<p>Usa · '+deps.join(' · ')+'</p>':''}
    ${link(x.id)} → scheda e fonti</details>`;
  }).join('')}
  <div class="q-bar"><a href="#mappa?s=${e.id}">Apri sulla mappa</a><a href="#servizi?nodo=${e.id}">Servizi per esigenza</a></div></section>
  </section>`;
}
