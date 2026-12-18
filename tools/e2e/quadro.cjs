const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const width of [1366,375]){
   const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   await p.addInitScript(()=>sessionStorage.setItem('faldone.ospite','1'));
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(4500);
   const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
   const url='http://127.0.0.1:8811/';
   await p.goto(url);
   await p.locator('main a[href="#quadro"]').first().click();
   await p.waitForSelector('.q-aree');
   assert.equal(await p.locator('.q-aree section').count(),12);
   await p.click('.q-numeri a[href="#quadro/rete"]');
   await p.click('[data-action="escludi"]');
   assert.match(await p.innerText('#q-rete'),/9 \/ 36/);
   await p.click('.q-schema [data-id="SW"]');
   await p.click('[data-action="escludi"]');
   assert.match(await p.innerText('#q-rete'),/Maggioranza persa/);
   await fit();
   await p.click('[data-action="preset"][data-id=""]');
   await p.press('[data-change="tariffa"]','ArrowRight');
   assert.match(await p.innerText('#q-rete'),/0,31 €/);
   await p.goto(url+'#quadro?locale=1');
   await p.fill('[name="titolo"]','Prova temporanea');
   await p.click('form[data-submit="registra"] button');
   await p.waitForSelector('summary:has-text("Prova temporanea")');
   await p.reload();
   await p.waitForSelector('summary:has-text("Prova temporanea")');
   await p.click('a:has-text("Nascondi i miei appunti")');
   await p.waitForSelector('.q-locale',{state:'detached'});
   assert.doesNotMatch(await p.innerText('main'),/Prova temporanea/);
   for(const caso of ['affiancamento','serie','calore','restauro','assistenza','regia-ia','diario']){
    await p.goto(url+'#storie?caso='+caso);
    await p.waitForSelector('main a[aria-current][href="#storie?caso='+caso+'"]');
    assert.match(await p.innerText('#q-risultato'),/10 h in meno/);
    await p.locator('#q-tempo input').nth(1).fill('20');
    assert.match(await p.innerText('#q-risultato'),/2 h in più/);
    await fit();
   }
   await p.click('main a[href="#percorsi/diario"]');
   await p.waitForFunction(()=>window.__faldone.route==='percorsi/diario');
   await p.goto(url+'#ambito/sala-server');
   await p.click('main a[href="#esplora/macchine"]');
   await p.click('main nav[aria-label="Apri una macchina"] a[href="#e/M8"]');
   await p.waitForSelector('.q-config');
   assert.match(await p.innerText('.q-config'),/gpt-oss-120b/);
   await fit();
   await p.click('.q-config a[href="#esplora/macchine?cmp=M3,M8"]');
   await p.waitForSelector('text=Confronto (2)');
   await fit();
   await p.goto(url+'#cerca?q=gpt-oss-120b');
   await p.waitForSelector('#sq');
   await p.click('main a[href="#e/M8"]');
   await p.waitForSelector('.q-config');
   assert.deepEqual(errors,[]);
   console.log(width,'OK');
   await p.close();
  }
 }finally{await b.close()}
})();
