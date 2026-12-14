import test from 'node:test';
import assert from 'node:assert/strict';
import {model} from './helpers.mjs';
import {impattoMensile,impattoTecnico} from '../../app/lib/impatto.js';
const {idx}=model();
test('campo senza rete e fermo del Vito restano distinti',()=>{
  const rete=impattoTecnico(idx,{rete:true});
  assert.equal(rete.fermi,4);
  assert.deepEqual(rete.ids,[]);
  assert.equal(impattoTecnico(idx,{rete:true,vito:true}).fermi,5);
  assert.ok(impattoTecnico(idx,{sala:true}).ids.includes('M2'));
});
test('fermi multipli proporzionali e posti occupati anche per veicoli in manutenzione',()=>{
  const m=impattoMensile({mezzi:3,posti:3,ricavo:365,fermi:2,giorni:5},{guasti:true,socio:true,vito:true});
  assert.equal(m.mezzi,4);
  assert.equal(m.eccedenza,1);
  assert.equal(m.delta,365-2*5*12);
});
test('sovrapposizioni di ore, carichi e rincaro conteggiate una volta',()=>{
  const m=impattoMensile({ritardo:3,costoOra:10,energia:100,ore:12,watts:1000,prezzo:1,rincaro:20},{servizio:true,campo:true,tariffa:true,sala:true,rete:true});
  assert.equal(m.kWh,365);
  assert.equal(m.delta,-30+100-465*1.2);
});
test('dati mancanti, liquidità, limiti fisici e contabili',()=>{
  assert.equal(impattoMensile({},{}).eccedenza,null);
  assert.ok(impattoMensile({mezzi:1,fermi:2},{guasti:true}).errori.length);
  assert.ok(impattoMensile({it:10,cloud:20},{locale:true}).errori.length);
  assert.equal(impattoMensile({capitale:1000,prelievo:60,investimento:50},{riserva:true,campo:true}).cassa,890);
});
