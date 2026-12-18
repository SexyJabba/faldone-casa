import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {verifica,importa} from '../indice-identita.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const raw=readFileSync('data/identita.json','utf8');
test('Identità · indice verificato, risorse originali, percorsi e fonti',()=>{
  const m=verifica(raw),core=JSON.parse(readFileSync('data/core.json'));
  assert.deepEqual(core.identita,m);
  assert.equal(core.impresa.proposte.length,26);
  assert.equal(m.schede.length,12);
  for(const r of m.risorse) assert.equal(hash(readFileSync(r.link)),r.sha256);
  const perc=core.paths.find(p=>p.id==='identita-digitale');
  assert.deepEqual(perc.steps.flatMap(s=>s.identita),m.schede.map(s=>s.id));
  const search=JSON.parse(readFileSync('data/search.json'));
  for(const s of m.schede) {
    assert.ok(s.relazioni.every(id=>Object.hasOwn(core.impresa.decisioni,id)));
    assert.ok(search.some(r=>r.route===s.link));
  }
});
test('Identità · seconda lettura, corruzione, conflitto e ultima copia valida',()=>{
  const target=mkdtempSync(tmpdir()+'/indice-')+'/cache.json';
  assert.equal(importa(raw,target),'aggiornato');
  assert.equal(importa(raw,target),'invariato');
  assert.throws(()=>importa(raw.replace('Archivo','X'),target),/non valido/);
  const {sha256,...m}=JSON.parse(raw);
  m.stato='altra versione';
  assert.throws(()=>importa(JSON.stringify({...m,sha256:hash(JSON.stringify(m))}),target),/Conflitto/);
  assert.equal(readFileSync(target,'utf8'),raw);
});
