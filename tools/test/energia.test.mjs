import test from 'node:test';
import assert from 'node:assert/strict';
import { powerPlan, serviceShare, autonomyHours } from '../../app/lib/energy.js';

const row = { id:'A', idleW:20, loadW:40, hoursOn:24, hoursLoad:6 };
test('La pausa sottrae consumi e costi senza modificare il profilo', () => {
  const b = { ...row, id:'B', paused:true };
  const t = powerPlan({rows:[row,b], tariff:0.3});
  assert.equal(t.idle,20);
  assert.equal(t.load,40);
  assert.equal(t.avgW,25);
  assert.equal(t.saved,219);
  assert.equal(t.avoided,219*0.3);
  assert.deepEqual(t.off,['B']);
  assert.equal(b.hoursOn,24);
});
test('Una tariffa negativa o un profilo incompleto non generano risparmi', () => {
  assert.equal(powerPlan({rows:[row],tariff:-1}).eurYear,null);
  assert.equal(powerPlan({rows:[{...row,loadW:null}],tariff:1}).avoided,null);
});
test('Ripartizione energetica e autonomia a carico costante', () => {
  assert.equal(serviceShare(320,25),80);
  assert.equal(serviceShare(320,''),null);
  assert.equal(serviceShare(320,101),null);
  assert.equal(autonomyHours(850,200),4.25);
  assert.equal(autonomyHours(null,200),null);
  assert.equal(autonomyHours(850,0),null);
});
