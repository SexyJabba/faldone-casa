import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { enrich, prepare, filter, group, inventoryCSV } from '../../app/lib/inventory.js';

const load = name => JSON.parse(readFileSync(new URL('../../data/' + name + '.json', import.meta.url)));
const core = load('core'), inv = load('inventory');
const items = enrich(prepare(inv, core.entities), core, inv.opportunities);
test('Inventario · luoghi e servizi seguono le assegnazioni del modello', () => {
  const [disk] = filter(items, { brand:['Crucial'], places:['P-SALA'], q:'nextcloud' });
  assert.equal(disk.code, 'INV-005');
  assert.ok(disk.services.includes('NEXTCLOUD'));
  assert.ok(disk.services.every(id => core.entities.find(e=>e.id===id).kind === 'service'));
  assert.equal(group(items,'marca').flatMap(g => g.items).length, inv.items.length);
  assert.ok(items.every(i => i.cards.every(id => core.cards.some(c => c.code === id))));
});
test('Inventario · il lotto condiviso rimane unico e le foto originali sono distinte', () => {
  const lot = items.find(i => i.code === 'INV-031').lot;
  assert.equal(items.find(i => i.code === 'INV-044').lot, lot);
  const photos = filter(items,{v:'foto',tags:['Foto originali']});
  assert.ok(photos.length > 0 && photos.every(i => i.photos.some(p => p.kind === 'lotto')));
});
test('Inventario · CSV protegge formule e virgolette, senza moltiplicare righe per macchina', () => {
  const csv = inventoryCSV([{...items[0], notes:'=A2+"3"'}]);
  assert.ok(csv.includes(`"'=A2+""3"""`));
  assert.equal(inventoryCSV(items).split('\r\n').length, items.length+1);
});

test('Le aree della mappa conservano tutte le voci dopo un filtro',async()=>{
 const {treemap}=await import('../../app/lib/inventory.js');
 const rows=[7,4,3,2,1].map(n=>({items:Array(n)}));
 assert.deepEqual(treemap([]),[]);
 for(const {group,x,y,width,height} of treemap(rows)){
   assert.ok(Math.abs(width*height/10000-group.items.length/17)<1e-10);
   assert.ok(x>=0&&y>=0&&x+width<=100.00001&&y+height<=100.00001);
 }
});
