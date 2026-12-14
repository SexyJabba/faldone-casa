import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { worldsData } from '../../app/lib/worlds.js';
import { worlds } from '../../app/views/worlds.js';
import { resolveRoute } from '../../app/views/index.js';
import { buildIndex } from '../../app/lib/model.js';

const idx = buildIndex(JSON.parse(readFileSync(new URL('../../data/core.json', import.meta.url))));
for (const [world, data] of Object.entries(worldsData)) {
  test('Scene, fonti e destinazioni · ' + world, () => {
    assert.equal(data.scenes.length, new Set(data.scenes.map(s => s.id)).size);
    for (const scene of data.scenes) {
      assert.equal(scene.steps.length, data.labels.length);
      for (const id of [...scene.entities, ...scene.fault.split(',')]) assert.ok(idx.get(id), id);
      for (const code of scene.cards) assert.ok(idx.cards.has(code), code);
      const { html } = worlds({ idx }, [world, scene.id]);
      assert.ok(html.includes(scene.title));
      assert.ok(html.includes('#simula?f=' + scene.fault));
      assert.doesNotMatch(html, /undefined|NaN/);
      for (const [, target] of html.matchAll(/href="#([^"?]+)/g)) {
        assert.ok(resolveRoute({ idx }, target).area, target);
      }
    }
  });
}
