import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { library } from '../../app/views/docs.js';
import { mappaCasi, riferimenti } from '../../app/lib/letture.js';

const read = f => readFileSync(f, 'utf8');
const core = JSON.parse(read('data/core.json'));
const search = JSON.parse(read('data/search.json'));
const ids = new Map(Object.entries(core.impresa.decisioni).map(([id,d]) => [Number(d.numero),id]));

test('Ogni codice conserva la lettura e punta alle decisioni della sua scheda anche in formato statico', () => {
  for (const g of core.groups) {
    const { html } = JSON.parse(read('data/schede/'+g.id+'.json'));
    assert.ok(g.direzione.length && html.includes('class="lettura"'),g.id);
    for (const n of g.direzione) {
      assert.ok(ids.has(n));
      const target = '#direzione/'+ids.get(n);
      assert.ok(html.includes(target),g.id);
      for (const c of g.codes) assert.ok(read('schede/'+c+'.html').includes('../index.html'+target),c);
      assert.ok(read('stampa/scheda/'+g.sheet+'.html').includes('index.html'+target),g.sheet);
    }
  }
});

test('Le 26 decisioni sono raggiungibili dai casi e rimandano alle schede filtrate e ai percorsi', () => {
  const casi = core.paths.filter(p => p.caso);
  for (const p of core.paths) {
    assert.ok(search.some(d => d.route === 'percorsi/'+p.id));
    assert.ok(p.direzione.length && p.direzione.every(n => ids.has(n)));
    if (!p.caso) continue;
    assert.deepEqual(p.direzione,[...new Set(p.steps.flatMap(s => s.direzione))]);
    const html = mappaCasi(core,p.id);
    for (const s of p.steps) {
      assert.equal(s.ev,'proposed');
      assert.ok(html.includes('href="#'+s.cards[0]+'"'));
    }
  }
  for (const [n,id] of ids) {
    const dir = core.impresa.decisioni[id].numero;
    const refs = riferimenti(core,n);
    const filtered = library({core,query:{dir,r:'1'},on(){}}).html;
    const selected = core.groups.filter(g => g.direzione.includes(n));
    assert.ok(selected.length,id);
    for (const g of selected) {
      assert.ok(refs.includes('href="#'+g.sheet+'"'),id);
      for (const code of g.codes) assert.ok(filtered.includes('href="#'+code+'"'),code);
    }
    assert.ok(casi.some(p => p.direzione.includes(n) && refs.includes('#percorsi/'+p.id)),id);
  }
});
