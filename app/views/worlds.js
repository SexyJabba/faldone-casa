import { daSchede, scelte } from '../lib/letture.js';
import { ctxbar, esc, href, icon, dims, st } from '../ui.js';
import { simulate } from '../lib/sim.js';
import { worldsData } from '../lib/worlds.js';

const scelteScena = {
  famiglia:[16,18], amici:[16], clienti:[12,4], collaboratori:[13,14,19], sedi:[14,15,18],
  rapporti:[12,22], idee:[1,2,4,9], commessa:[6,22], ocr:[10,17], ricerca:[17,26],
  filiali:[18,19], strumenti:[3,19], lavoro:[22,24], camper:[24], agenti:[17]
};

function vitoMap() {
  const branches = [
    ['lab', 'Laboratorio esterno', 'Commessa →', '← Rapportino', 'percorsi/commessa'],
    ['home', 'Casa', 'Manuali e film →', 'Uso in camper', 'percorsi/camper'],
    ['wifi', 'Telefono', 'Foto e voce →', 'In sosta', 'REV4-VLAV'],
    ['network', 'Regia · da verificare', 'Incarico →', '← Bozza offline', 'percorsi/diario'],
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

export function worlds({ idx, core = idx.core }, [key, sceneId]) {
  const id = Object.hasOwn(worldsData, key) ? key : 'casa';
  const world = worldsData[id];
  const scene = world.scenes.find(s => s.id === sceneId) || world.scenes[0];
  const current = active => active ? 'aria-current="page"' : '';
  const html = `${ctxbar([['Esplora', 'esplora'], [world.name, 'mondi/' + id], [scene.label]])}
    <div class="mw mw-${id}">
    <nav class="chips" aria-label="Mondi">${Object.entries(worldsData).filter(([k]) => k !== 'vito' || id === k).map(([k, w]) =>
    `<a class="chip" href="#mondi/${k}" ${current(k === id)}>${icon(w.icon)} ${w.name}</a>`).join('')}</nav>
    <header class="mw-hero"><div><h1 id="ptitle">${world.title}</h1><p>${world.intro}</p></div></header>
    <nav class="mw-menu" aria-label="Scenari di ${world.name}">${world.scenes.map(s =>
    `<a class="btn" href="#mondi/${id}/${s.id}" ${current(scene === s)}>${s.label}</a>`).join('')}</nav>
    <article>
      <p class="muted small">${scene.status} · Esecuzione da verificare</p>
      <h2>${scene.title}</h2>
      <ol class="mw-flow">${scene.steps.map((text, i) => `<li><strong>0${i + 1} · ${world.labels[i]}</strong>${text}</li>`).join('')}</ol>
      <p>${scene.note}</p>
      ${scelteScena[scene.id] ? scelte(core,scelteScena[scene.id]) : daSchede(core,scene.cards)}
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
