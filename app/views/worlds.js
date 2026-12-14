import { ctxbar, esc, href, icon, dims, st } from '../ui.js';
import { simulate } from '../lib/sim.js';
import { worldsData } from '../lib/worlds.js';

function panorama(id, symbol) {
  const subject = id === 'vito' ? `
    <g stroke="#132830" stroke-width="3" stroke-linejoin="round">
      <path fill="#f3c376" d="M66 141v-44q0-9 10-9h108q9 0 15 7l21 24 24 8q5 1 5 10v12H66Z"/>
      <path d="M78 97h42v22H78ZM128 97h38v22h-38ZM175 97h16l19 22h-35Z" fill="#254652"/>
      <path d="M69 138h176M171 94v51m9-18h8" fill="none" stroke-width="2"/>
      <circle cx="100" cy="148" r="15" fill="#142932"/><circle cx="217" cy="148" r="15" fill="#142932"/>
      <circle cx="100" cy="148" r="8" fill="#fff"/><circle cx="217" cy="148" r="8" fill="#fff"/>
    </g>` : `<g transform="translate(121 52) scale(4)" stroke="#fff" stroke-width="1" fill="#163947" stroke-linejoin="round">${icon(symbol).replace('width="20" height="20"', 'width="24" height="24" style="color:white;stroke-width:1.1;fill:#163947"')}</g>`;
  return `<svg class="mw-art" viewBox="0 0 340 184" aria-hidden="true">
    <circle cx="235" cy="70" r="47" fill="#ffd396"/>
    <path d="M0 133 78 54 130 102 174 72 211 115 289 39 340 107V184H0Z" fill="#fff" opacity=".18"/>
    <path d="M0 147 84 108 148 132 184 112 209 121 291 79 340 120V184H0Z" fill="#132f38"/>
    <path d="M0 163H340" stroke="#85aba8"/>
    <path d="M24 64Q74 -2 174 40T321 24" fill="none" stroke="#fff" stroke-dasharray="3 5"/>
    <g fill="#fff"><circle cx="24" cy="64" r="4"/><circle cx="174" cy="40" r="4"/><circle cx="321" cy="24" r="4"/></g>
    ${subject}</svg>`;
}

function vitoMap() {
  const branches = [
    ['lab', 'Laboratorio', 'Commessa →', '← Rapportino', 'mondi/lavoro'],
    ['home', 'Casa', 'Manuali →', '← Rilievi', 'REV4-VSYNC'],
    ['wifi', 'Telefono', 'Foto e voce →', 'In sosta', 'REV4-VLAV'],
    ['network', 'Servizi esterni', 'Agenda →', '← Voci confermate', 'e/GEMINI'],
  ];
  return `<h2>Gli scambi con il Vito</h2>
  <p>Le frecce indicano chi invia e chi riceve nel progetto. Apri un ramo per seguirlo. Senza rete mobile, le consegne a distanza attendono.</p>
  <div class="mw-map">${branches.map(([ic, label, send, receive, route]) =>
    `<a href="${href(route)}">${icon(ic)} ${label}</a><span>${send}<br>${receive}</span>`).join('')}
  <a class="mw-hub" href="#e/C1">${icon('van')}Vito · C1</a></div>`;
}

function rehearsal(idx, scene) {
  const ids = scene.fault.split(',');
  const base = simulate(idx, {});
  const test = simulate(idx, { events: ids.map(id => ({ type: 'fail', id })) });
  const title = ids.length > 1 ? 'Senza Internet a casa' : 'Senza ' + idx.get(ids[0]).name;
  return `<details class="mw-test"><summary>Simula · ${esc(title)}</summary>
    <p class="small">Da sinistra a destra, stato di riferimento e stato simulato. Il confronto riguarda i componenti del modello. Le attività proposte restano da provare.</p>
    ${scene.entities.filter(id => idx.get(id).kind === 'service').map(id => {
      const after = test.status(id);
      return `<div><a href="#e/${id}">${esc(idx.get(id).name)}</a>
        <span>${st(base.status(id).status)} → ${st(after.status)}</span></div>
        <p class="small muted">${esc(after.reasons.map(r => r.text).join(' · ') || 'Il modello non segnala ostacoli per il servizio.')}</p>`;
    }).join('')}
    <p><a class="btn" href="#simula?f=${scene.fault}">Modifica lo scenario →</a></p></details>`;
}

export function worlds({ idx }, [key, sceneId]) {
  const id = Object.hasOwn(worldsData, key) ? key : 'casa';
  const world = worldsData[id];
  const scene = world.scenes.find(s => s.id === sceneId) || world.scenes[0];
  const current = active => active ? 'aria-current="page"' : '';
  const html = `${ctxbar([['Esplora', 'esplora'], [world.name, 'mondi/' + id], [scene.label]])}
    <div class="mw mw-${id}">
    <nav class="chips" aria-label="Mondi">${Object.entries(worldsData).map(([k, w]) =>
    `<a class="chip" href="#mondi/${k}" ${current(k === id)}>${icon(w.icon)} ${w.name}</a>`).join('')}</nav>
    <header class="mw-hero"><div><h1 id="ptitle">${world.title}</h1><p>${world.intro}</p></div>${panorama(id, world.icon)}</header>
    <nav class="mw-menu" aria-label="Scenari di ${world.name}">${world.scenes.map(s =>
    `<a class="btn" href="#mondi/${id}/${s.id}" ${current(scene === s)}>${s.label}</a>`).join('')}</nav>
    <article>
      <p class="muted small">${scene.status} · Esecuzione da verificare</p>
      <h2>${scene.title}</h2>
      <ol class="mw-flow">${scene.steps.map((text, i) => `<li><strong>0${i + 1} · ${world.labels[i]}</strong>${text}</li>`).join('')}</ol>
      <p>${scene.note}</p>
      <div class="chips">${scene.entities.map(k => `<a class="chip" href="#e/${k}">${esc(idx.get(k).name)}</a>`).join('')}</div>
    </article>
    ${rehearsal(idx, scene)}
    <details><summary>Componenti, stato e fonti</summary>
      ${scene.entities.map(k => idx.get(k)).map(e =>
        `<h3><a href="#e/${e.id}">${esc(e.name)}</a></h3><p>${esc(e.oneLine)}</p>${dims(e.status)}`).join('')}
      <h3>Schede di riferimento</h3><ul>${scene.cards.map(k => `<li><a href="#${k}">${k} · ${esc(idx.cards.get(k).title)}</a></li>`).join('')}</ul>
    </details>
    ${id === 'vito' ? vitoMap() : ''}
    <h2>Continua a esplorare</h2><div class="mw-menu">${world.links.map(([label, route]) =>
    `<a class="btn" href="${href(route)}">${label} →</a>`).join('')}</div>
    </div>`;
  return { title: scene.label + ' · ' + world.name, html };
}
