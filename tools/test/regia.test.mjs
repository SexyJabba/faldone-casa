import test from 'node:test';
import assert from 'node:assert/strict';
import {aggrega,confronto} from '../../app/lib/regia.js';
import {impattoMensile} from '../../app/lib/impatto.js';
test('Il lettore scarta testi e allegati e rifiuta formati incompatibili',()=>{
 assert.deepEqual(aggrega({stored:['x'],pending:[],vehicle:'privato'}),{tipo:'diagnosi',memorizzati:1,pendenti:0,permanenti:null});
 assert.deepEqual(aggrega({app:'vito-officina',state:{lavori:[{}],inventario:[],spese:[]},files:['privato']}),{tipo:'vito',lavori:1,beni:0,spese:0});
 assert.throws(()=>aggrega({formato:'flottalab-storia',versione:2}));
});
test('Storia esportata, mesi e rischio coerenti',()=>{
 const o={formato:'flottalab-storia',versione:1,decisioni:[{}],accordo:{p:{cars:[{}]}},esito:{turns:1,months:3,cash:12,low:-3,belowReserve:0.2}};
 assert.equal(aggrega(o).minimo,-3);
 o.esito.months=4;assert.throws(()=>aggrega(o));
});
test('Fermo una volta sola e stesso delta del simulatore mensile',()=>{
 const p={mezzi:3,ricavo:900,capitale:500,fissi:2700,fermi:1,giorni:3,preventivo:600,attesa:2,alternativa:900,trimestre:8};
 const [base,a]=confronto(p);
 assert.equal(a.negativo,8);
 assert.equal(a.serie[7],base.serie[7]);
 assert.equal(a.serie[20],a.serie[8]);
 assert.equal(impattoMensile({...p,riparazioni:p.preventivo},{guasti:true}).delta,-a.totale);
 assert.equal(confronto({...p,fermi:4}),null);
});
