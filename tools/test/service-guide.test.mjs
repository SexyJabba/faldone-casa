import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogue, guide, needs, selectServices } from '../../app/lib/service-guide.js';
import { buildIndex } from '../../app/lib/model.js';
import { services } from '../../app/views/services.js';
import { entity } from '../../app/views/entity.js';

globalThis.location = new URL('https://example.test/');
const core = JSON.parse(readFileSync(new URL('../../data/core.json',import.meta.url)));
const idx = buildIndex(core), rows = catalogue(idx);
const app = {core,idx,query:{},isFav:()=>false,vault:{box:async()=>null}};

test('guida ai servizi completa e filtri combinabili',()=>{
  assert.deepEqual(rows.map(r=>r.e.id).sort(), Object.keys(guide).sort());
  for(const r of rows) {
    assert.ok(r.example && r.groups.every(g=>needs[g]));
    assert.ok(selectServices(rows,{q:r.e.id}).includes(r));
  }
  assert.deepEqual(selectServices(rows,{q:'ocr',nodo:'M2',utenti:'personale',bisogno:'documenti'}).map(r=>r.e.id),['PAPERLESS']);
  assert.ok(selectServices(rows,{q:'google drive'}).some(r=>r.e.id==='NEXTCLOUD'));
  assert.ok(!selectServices(rows,{nodo:'M2'}).some(r=>r.e.id==='GEMINI'));
  assert.ok(services(app).html.includes('Diagramma di Sankey'));
});

test('schede pubbliche di servizi e apparati leggibili senza area privata',async()=>{
  for(const e of core.entities.filter(e=>['node','device','service'].includes(e.kind))) {
    const {html}=await entity(app,[e.id]);
    assert.doesNotMatch(html,/undefined|NaN/);
    if(e.kind==='service') assert.match(html,/Un esempio d’uso/);
    if(e.kind==='node' && e.inventory) assert.ok(html.includes('inventario?u='+e.id));
  }
});
