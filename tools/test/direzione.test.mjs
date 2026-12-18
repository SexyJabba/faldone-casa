import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const raw = readFileSync('data/core.json');
const digest = createHash('sha256').update(raw).digest('hex');
const verifica = hash => spawnSync('python3',['tools/verifica-direzione.py','data/core.json',hash],{encoding:'utf8'});
test('Direzione · fonte, modello e contratto di lettura coerenti',()=>{
  const a=verifica(digest);
  assert.equal(a.status,0,a.stderr);
  const items=JSON.parse(a.stdout);
  assert.deepEqual(JSON.parse(raw).impresa,JSON.parse(readFileSync('content/model/impresa.json')));
  assert.equal(Object.keys(items).length,26);
  assert.equal(items.faldone.fonte,'#direzione/faldone');
  assert.match(items.energia.indirizzo,/calore/);
  assert.match(items.apertura.indirizzo,/replicabili/);
  assert.equal(verifica(digest).stdout,a.stdout);
});
test('Direzione · rifiuta impronta diversa senza restituire dati',()=>{
  const result=verifica('0'.repeat(64));
  assert.notEqual(result.status,0);
  assert.equal(result.stdout,'');
});
