const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport:{width:375,height:812}, reducedMotion:'reduce'});
    await p.addInitScript(()=>sessionStorage.setItem('faldone.ospite','1'));
    const errori = [];
    p.on('pageerror', e => errori.push(e.message));
    const base = 'http://localhost:8811/';
    await p.goto(base+'#direzione');
    await p.waitForSelector('.dir-index');
    assert.equal(await p.locator('.dir-index section').count(),12);
    const [download] = await Promise.all([p.waitForEvent('download'),p.click('#scarica-piano')]);
    const file = fs.readFileSync(await download.path(),'utf8');
    assert.equal(file.match(/^## /gm).length,26);
    const m = await p.evaluate(()=>window.__faldone.core.impresa);
    assert.deepEqual([...new Set(m.indici.flatMap(r=>r[3]))].sort((a,b)=>a-b),Array.from({length:26},(_,i)=>i+1));
    for (const [i,[id,,title]] of m.proposte.entries()) {
      const d = m.decisioni[id];
      assert.equal(d.numero,String(i+1).padStart(2,'0'));
      assert.equal(d.scelta,({2:'C',5:'D rivista',16:'B'})[i+1]||'D');
      assert.ok(file.includes(title));
      await p.goto(base+'#direzione/'+id);
      await p.waitForFunction(t=>document.querySelector('main h1')?.textContent===t,title);
      await p.locator('main details summary').first().click();
      assert.ok((await p.locator('main').innerText()).includes(d.ipotesiIniziale));
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),id);
    }
    await p.goto(base+'#cerca?q=DIR-26');
    await p.waitForSelector('#sres a[href="#direzione/faldone"]',{timeout:4000});
    for (const [section,count] of [['idee',5],['filiali',6],['persone',6],['sedi',4],['app',5]]) {
      await p.goto(base+'#impresa/'+section);
      await p.waitForSelector('nav[aria-label="Impresa"] a[aria-current="page"][href="#impresa/'+section+'"]');
      assert.equal(await p.locator('.dir-index article').count(),count);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),section);
    }
    await p.goto(base+'lavoro/');
    await p.getByText('Lavoro è deprecata.',{exact:false}).first().waitFor();
    assert.deepEqual(errori,[]);
    console.log('12 aree · 26 decisioni, ricerca, confronto, mobile, esportazione e avviso Lavoro OK');
  } finally { await b.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
