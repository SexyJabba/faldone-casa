// Credenziali effimere e contenitore sintetico. Nessuna apertura dell'archivio reale.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
(async()=>{
 const {sealBox}=await import('../../app/lib/vault.js');
 const pw=randomBytes(24).toString('hex');
 const marker=randomBytes(12).toString('hex');
 const box=await sealBox({v:1,impianti:{},entita:{M8:[{label:'Esempio',value:marker}]}},pw,
    {salt:randomBytes(16),iv:randomBytes(12)});
 const url='http://127.0.0.1:8811/';
 const b=await chromium.launch();
 try{
  for(const width of [375,1366]){
   const page=await b.newPage({viewport:{width,height:800},serviceWorkers:'block',reducedMotion:'reduce'});
   const errors=[];
   page.setDefaultTimeout(9000);
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/data/riservato.json',r=>r.fulfill({json:box}));
   await page.goto(url+'#e/M8');
   await page.waitForSelector('#ospite');
   const submit=async pass=>{
     await page.fill('input[name=password]',pass);
     await page.click('[data-submit=vault-unlock] button');
   };
   await submit(randomBytes(8).toString('hex'));
   await page.waitForSelector('.lock-s:has-text("non valida")');
   assert.equal(await page.inputValue('input[name=password]'),'');
   await page.click('#ospite');
   await page.waitForSelector('.q-config');
   assert.ok(!(await page.textContent('main')).includes(marker));
   assert.doesNotMatch(await page.innerText('.q-config'),/da censire/);
   await page.goto(url+'#impianti/acqua');
   await page.waitForSelector('main .velato');
   assert.equal(await page.innerText('main .velato'),'Dettaglio non visibile');
   await page.goto(url+'#riservato');
   await submit(pw);
   await page.waitForSelector('[data-action=vault-lock]');
   await page.click('main a[href="#e/M8"]');
   await page.waitForSelector('.privcard');
   assert.ok((await page.innerText('.privcard')).includes(marker));
   assert.match(await page.innerText('.q-config'),/da censire/);
   await page.goto(url+'#quadro?locale=1');
   await page.fill('[name=titolo]','Progetto dimostrativo');
   await page.click('form[data-submit=registra] button');
   await page.waitForSelector('summary:has-text("Progetto dimostrativo")');
   await page.click('[data-action=vault-exit]');
   await page.waitForSelector('.q-locale');
   assert.doesNotMatch(await page.innerText('main'),/Progetto dimostrativo/);
   assert.ok(await page.evaluate(()=>!window.__faldone.vault.data));
   await page.goto(url+'#e/M8');
   await page.waitForSelector('.q-config');
   assert.ok(!(await page.textContent('main')).includes(marker));
   const stored=await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
   assert.ok(!stored.includes(marker)&&!stored.includes(pw)&&!stored.includes('riservato.k'));
   await page.evaluate(()=>sessionStorage.removeItem('faldone.ospite'));
   await page.reload();
   await page.waitForSelector('#ospite');
   await submit(pw);
   await page.waitForSelector('.privcard');
   await page.reload();
   await page.waitForSelector('#ospite');
   assert.deepEqual(errors,[]);
   console.log(width,'ingresso, isolamento, sblocco e blocco OK');
   await page.close();
  }
 }finally{await b.close()}
})();
