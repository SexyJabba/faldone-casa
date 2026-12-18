import test from 'node:test';
import assert from 'node:assert/strict';
import {model} from './helpers.mjs';
import {simulate, ST} from '../../app/lib/sim.js';
import {worldsData} from '../../app/lib/worlds.js';

const {src, idx} = model();
test('Regia · progetto approvato, M8 a richiesta fuori dal quorum', () => {
  const path = src.paths.find(p => p.id === 'regia-ia');
  assert.equal(src.decisions.find(d => d.id === path.decision).status, 'approvata');
  for (const step of path.steps.filter(s => s.ev === 'unknown')) assert.ok(idx.issues.has(step.gap));
  assert.equal(src.tests.filter(t => t.id.startsWith('T-REGIA-')).length, 3);
  assert.equal(idx.get('M8').vote,false);
  assert.equal(idx.get('M8').status.realization,'non_attestato');
  assert.equal(simulate(idx,{}).status('LLM-M8').status,ST.ON_DEMAND);
  assert.equal(simulate(idx,{events:[{type:'off',id:'M8'}]}).status('LLM-M8').status,ST.BLOCKED);
  for(const e of idx.core.entities.filter(x=>x.kind==='node'))assert.ok(idx.cards.has(e.configurazione.fonte),e.id);
});

test('Il laboratorio esterno non è alimentato dalla rete di casa', () => {
  const events = [{type:'on', id:'MP3'}];
  const base = simulate(idx, {events});
  const outage = simulate(idx, {events:[...events, {type:'fail', id:'GRID'}, {type:'fail', id:'SW'}]});
  assert.equal(base.status('MP3').status, ST.AVAILABLE);
  assert.equal(outage.status('MP3').status, base.status('MP3').status);
  assert.equal(outage.access('SUNSHINE').local.status, ST.UNKNOWN);
});

test('Casa e laboratorio portano alle rispettive modalità del Vito', () => {
  for (const [area, mode] of [['casa','camper'], ['lavoro','lavoro']]) {
    assert.ok(worldsData[area].links.some(([,route]) => route === 'mondi/vito/' + mode));
    assert.ok(worldsData.vito.scenes.some(s => s.id === mode));
  }
});
