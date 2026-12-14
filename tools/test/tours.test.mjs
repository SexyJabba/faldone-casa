import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, model } from './helpers.mjs';
import { tours } from '../../app/lib/tours.js';
import { renderScene } from '../../app/lib/scenes.js';

const source = JSON.parse(readFileSync(join(ROOT, 'content/presentazione/scene.json'), 'utf8'));
const list = tours(source);
const { idx } = model();

test('otto visite stabili e tour completo con tutte le scene', () => {
  assert.deepEqual(list.map(t=>t.id), ['', 'completo','flottalab','famiglia','it','privacy','vito','resilienza','servizi']);
  assert.deepEqual(list[0].scenes.map(s=>s.id), source.scenes.map(s=>s.id));
  const ids = t => t.scenes.map(s=>s.id);
  assert.deepEqual(new Set(list.flatMap(ids)),new Set(ids(list[1])));
});

for (const tour of list) test(tour.title + ' · indice, schemi e fonti', () => {
  assert.equal(new Set(tour.scenes.map(s=>s.id)).size,tour.scenes.length);
  tour.scenes.forEach((s,i) => {
    assert.match(renderScene(s,i,tour.scenes.length), /<figure[^>]*><(?:div|ol)/);
    if(!["impresa","fermo"].includes(s.id)) assert.ok(s.page > 0 && s.page <= 28);
    if (!s.deep) return;
    for (const id of s.deep.entities) assert.ok(idx.get(id),id);
    for (const code of s.deep.cards) assert.ok(idx.cards.has(code),code);
  });
});
