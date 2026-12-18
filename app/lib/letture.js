import { esc } from '../ui.js';

export function scelte(core, numeri) {
  const links = core.impresa.proposte.filter(([id]) => numeri.includes(Number(core.impresa.decisioni[id].numero)))
    .map(([id,,nome]) => `<a href="#direzione/${id}">${core.impresa.decisioni[id].numero} · ${esc(nome)}</a>`);
  if (!links.length) return '';
  const row = `<div class="scelte">${links.join('')}</div>`;
  return links.length > 4 ? `<details><summary>Decisioni collegate (${links.length})</summary>${row}</details>` : row;
}

export function daSchede(core, codici) {
  return scelte(core, core.groups.filter(g => g.direzione && g.codes.some(c => codici.includes(c))).flatMap(g => g.direzione));
}

export function riferimenti(core, numero) {
  const gruppi = core.groups.filter(g => g.direzione?.includes(numero));
  const percorsi = core.paths.filter(p => p.direzione.includes(numero));
  return `<h3>Nel progetto</h3>${percorsi.map(p => `<p><a href="#percorsi/${p.id}">${esc(p.title)}</a></p>`).join('')}
    <p><a href="#documenti?dir=${String(numero).padStart(2,'0')}&amp;r=1">Filtra le schede per questa decisione →</a></p>
    <details${gruppi.length <= 4 ? ' open' : ''}><summary>Schede collegate (${gruppi.length})</summary>
    ${gruppi.map(g => `<p><a href="#${g.sheet}"><span class="code">${g.sheet}</span> · ${esc(g.title)}</a></p>`).join('')}</details>`;
}

export function mappaCasi(core, id) {
  const casi = core.paths.filter(p => p.caso);
  const caso = casi.find(p => p.id === id) || casi[0];
  return `<section class="casi" aria-label="Mappa dei progetti">
    <nav aria-label="Casi di progetto">${casi.map(p => `<a href="#percorsi?caso=${p.id}"${p === caso ? ' aria-current="page"' : ''}>${esc(p.caso)}</a>`).join('')}</nav>
    <div><p class="eyebrow">Mappa dei progetti · esempio da verificare</p>
    <h2><a href="#percorsi/${caso.id}">${esc(caso.title)} →</a></h2><p>${esc(caso.question)}</p>
    <ol>${caso.steps.map((s,i) => `<li><a href="#${s.cards[0]}"><span>0${i+1} / ${s.cards[0]}</span>${esc(s.label)}</a></li>`).join('')}</ol>
    <a class="btn" href="#percorsi/${caso.id}">Segui i quattro passaggi →</a></div></section>`;
}
