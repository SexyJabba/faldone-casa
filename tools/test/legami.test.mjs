import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {legami} from '../../app/lib/legami.js';
const c=JSON.parse(readFileSync(new URL('../../data/core.json',import.meta.url)));
const idx=legami(c);
test('Ogni voce del repertorio è raggiungibile in entrambi i versi',()=>{
 const raggiunte=new Set(['direzione/faldone']);
 for(const path of raggiunte){
   const x=idx.get(path);
   assert.ok(x.titolo && x.link.size,path);
   for(const [to,why] of x.link){
     assert.ok(why && idx.get(to).link.has(path),path+' → '+to);
     raggiunte.add(to);
   }
 }
 assert.equal(raggiunte.size,idx.size);
 for(const x of c.cards)assert.ok(idx.has(x.code),x.code);
 for(const [k] of c.repertorio.beni)assert.ok(idx.has('inventario/'+k));
});
test('Ogni decisione ha un flusso, dati, limiti, ruoli ed esito',()=>{
 for(const [k] of c.impresa.proposte){
   const p=c.pratiche[k];
   assert.ok(p.caso&&p.campi&&p.ruoli&&p.limite&&p.esito&&p.flusso.length===3&&p.link.length>=2,k);
   for(const r of p.link)assert.ok(idx.get(r).link.has('direzione/'+k),k);
 }
});
