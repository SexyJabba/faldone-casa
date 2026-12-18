import {test} from 'node:test';
import assert from 'node:assert/strict';
import {model,indexWith} from './helpers.mjs';
import {confronto,tempo,segnalibri,prefisso} from '../../app/lib/quadro.js';
import {empty,exportData,parseImport} from '../../app/lib/store.js';

test('Rete e consumi · esclusioni isolate e ripetute',()=>{
  const idx=indexWith(core=>{core.energy=model().src.energy});
  const sw=confronto(idx,['SW','SW'],.3);
  assert.equal(sw.dopo.quorum.hubQuorum,false);
  assert.equal(sw.variazioni.length,25);
  assert.ok(sw.scenario.kwhDay<sw.base.kwhDay);
  const m=confronto(idx,['M2'],.3);
  assert.equal(m.variazioni.length,9);
  assert.equal(m.dopo.quorum.hubQuorum,true);
  const blackout=confronto(idx,['GRID','M2'],.3);
  assert.equal(blackout.param,'f=GRID&amp;o=M2');
  assert.equal(blackout.dopo.status('M1').status,'unknown');
  const wifi=confronto(idx,['WAN1'],.3);
  assert.deepEqual(wifi.senzaProfilo,['WAN1']);
  assert.deepEqual(wifi.scenario,sw.base);
  assert.equal(confronto(idx,[],.3).variazioni.length,0);
});
test('Tempo · investimento iniziale, frequenza nulla e costi maggiori',()=>{
  assert.deepEqual(tempo(20,5,4,120),{prima:960,dopo:360,saldo:600,pareggio:8});
  assert.equal(tempo(20,5,0,120).pareggio,null);
  assert.equal(tempo(5,20,1,100).saldo,-280);
});
test('Gli impegni seguono il backup locale e ignorano note estranee',()=>{
  const d=empty(),key=prefisso+'1';
  const voce={area:'casa',stato:'In corso',titolo:'Esempio',data:'',passo:''};
  d.notes[key]={text:JSON.stringify(voce)};
  d.notes[prefisso+'2']={text:'?'};
  assert.deepEqual(segnalibri(parseImport(exportData(d,'test')).data.notes),[{...voce,key}]);
});
