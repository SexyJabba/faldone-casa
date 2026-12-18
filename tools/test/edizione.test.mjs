import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { model, ROOT } from './helpers.mjs';
import { aggiornaEdizione } from '../lib/edizione.mjs';
import { layout } from '../../app/views/map.js';

const {src, core} = model();
test('Edizione corrente · schede, indice e ricerca rispettano i ruoli delle sedi', () => {
  const copia = structuredClone(src);
  aggiornaEdizione(copia);
  const obsoleto = /laboratorio PT|sei mondi autonomi|laboratorio mobile|via VirtIO o collegamento a 10 Gb/i;
  for (const g of copia.groups) {
    const data = JSON.parse(readFileSync(join(ROOT, 'data/schede', g.id + '.json')));
    assert.doesNotMatch(JSON.stringify(data), obsoleto, g.id);
    assert.equal(data.title, g.title || copia.cards.find(c => c.group === g.id).title);
  }
  assert.doesNotMatch(readFileSync(join(ROOT, 'data/search.json'), 'utf8'), obsoleto);
  assert.match(src.groups.find(g => g.n === 175).title, /Sei mondi/);
});

test('La mappa separa postazioni di casa, laboratorio e bordo anche con i livelli attivi', () => {
  for (const layers of [[], ['rete','dati','hosting']]) {
    const {placed, rows} = layout(core, layers);
    const fascia = id => rows.find(r => r.y === placed.get(id).y).id;
    assert.equal(fascia('MP3'), 'lab');
    assert.equal(fascia('C1'), 'bordo');
    assert.equal(fascia('NET-VITO'), 'bordo');
    assert.equal(fascia('MP1'), 'client');
  }
});

test('I due percorsi separano consegna di lavoro e raccolta personale', () => {
  const passi = id => src.paths.find(p => p.id === id).steps;
  const lavoro = passi('commessa'), camper = passi('camper');
  assert.equal(lavoro[0].entity, 'P-LAB');
  assert.ok(lavoro.some(s => s.ev === 'unknown' && s.gap === 'Q-LAB-RETE'));
  assert.equal(lavoro.at(-1).entity, 'D-VITO');
  assert.ok(lavoro.every(s => s.entity !== 'D-FOTO'));
  assert.equal(camper[0].entity, 'P-CASA');
  assert.ok(camper.every(s => !['VITO-KIT','D-VITO'].includes(s.entity)));
});
