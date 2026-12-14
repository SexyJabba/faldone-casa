import test from 'node:test';
import assert from 'node:assert/strict';
import {calcolaCampo} from '../../app/lib/campo.js';
import {proiezione} from '../../app/lib/economia.js';
import {startGame,advance} from '../../app/lib/soci.js';
test('Senza misure nessuna capienza. Le corsie sono escluse',()=>{
 assert.equal(calcolaCampo().posti,null);
 assert.equal(calcolaCampo({area:120,esclusa:21,stallo:10,mezzi:11}).saldo,-2);
});
test('Un conferimento evita un acquisto. Il canone pesa una sola volta',()=>{
 const p={mezzi:2,conferiti:1,prezzo:1000,affitto:100,ricavo:200,crescita:1};
 assert.equal(proiezione(p)[0].cassa,-700);
 assert.equal(proiezione(p,3,2).at(-1).mezzi,3);
 assert.equal(proiezione(p,10).length,120);
});
test('Otto partecipanti e un voto per turno',()=>{
 const next=advance(startGame());
 assert.equal(next.seats.length,8);
 assert.equal(next.history.length,1);
});
