import test from 'node:test';
import assert from 'node:assert/strict';
import { model } from './helpers.mjs';
import { simulate, ST } from '../../app/lib/sim.js';
import { scenarioFromQuery, queryFromScenario } from '../../app/views/sim.js';

const { idx } = model();
const fail = (...ids) => ids.map(id=>({type:'fail',id}));

test('isolare tutti i collegamenti di M2 cambia voto e accesso, senza spegnere la macchina', () => {
  const events = idx.out('M2','connected_to').filter(r=>r.toId==='SW').map(r=>({type:'cut',id:r.id}));
  const query = Object.fromEntries(new URLSearchParams(queryFromScenario({events})));
  assert.deepEqual(scenarioFromQuery(query), {events});
  const sim = simulate(idx, {events});
  assert.equal(sim.quorumAt('M2').value,false);
  assert.equal(sim.access('NEXTCLOUD').local.status, ST.BLOCKED);
  assert.equal(sim.status('M2').status,ST.AVAILABLE);
});

test('la perdita del disco di riserva impedisce il subentro anche con ipotesi favorevoli', () => {
  const events = [...fail('M2','ST-C4'), {type:'assumeTest',id:'T-HA-APP'}, {type:'assumeFact',id:'C4.diskCapacity'}];
  assert.equal(simulate(idx,{events}).status('NEXTCLOUD').status,ST.BLOCKED);
  assert.equal(simulate(idx,{events:events.filter(e=>e.id!=='ST-C4')}).status('NEXTCLOUD').status,ST.DEGRADED);
});

test('alimentazione alternativa incerta e perdita di un singolo servizio', () => {
  assert.equal(simulate(idx,{events:fail('PS-RACK')}).status('M2').status,ST.UNKNOWN);
  const sim = simulate(idx,{events:fail('MQTT')});
  assert.equal(sim.status('HAOS').status,ST.BLOCKED);
  assert.equal(sim.status('M5').status,ST.AVAILABLE);
});
