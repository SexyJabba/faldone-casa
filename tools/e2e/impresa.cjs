// Profilo temporaneo. Nessun accesso all'archivio privato di Lavoro.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport:{width:375,height:812}, reducedMotion:'reduce'});
    const errori = [];
    p.on('pageerror', e => errori.push(e.message));
    await p.goto('http://localhost:8811/#impresa');
    const scelta = p.locator('[data-idea="domanda"]');
    await scelta.selectOption('tenere');
    await p.reload();
    await scelta.waitFor();
    assert.equal(await scelta.inputValue(), 'tenere');
    for (const [section, count] of [['idee',5],['filiali',6],['persone',6],['sedi',4],['app',5]]) {
      await p.locator('nav[aria-label="Impresa"] a[href="#impresa/'+section+'"]').click();
      await p.waitForSelector('nav[aria-label="Impresa"] a[aria-current="page"][href="#impresa/'+section+'"]');
      assert.equal(await p.locator('[data-idea]').count(),count);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),section);
    }
    await p.locator('[data-idea="scout"]').selectOption('prova');
    await p.locator('[data-idea="officina"]').selectOption('scartare');
    const [download] = await Promise.all([p.waitForEvent('download'),p.click('#scarica-piano')]);
    const file = fs.readFileSync(await download.path(),'utf8');
    assert.match(file,/## Tenere[\s\S]*domanda[\s\S]*## Provare[\s\S]*scout[\s\S]*## Scartare[\s\S]*officina/);
    assert.doesNotMatch(file,/### Sostituire/);
    await p.goto('http://localhost:8811/lavoro/');
    await p.getByText('Lavoro è deprecata.',{exact:false}).first().waitFor();
    assert.deepEqual(errori,[]);
    console.log('Impresa · 26 proposte, mobile, persistenza, esportazione e avviso Lavoro OK');
  } finally { await b.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
