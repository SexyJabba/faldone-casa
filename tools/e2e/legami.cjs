const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();
 try{
  for(const width of [375,1366]){
   const p=await b.newPage({viewport:{width,height:840},reducedMotion:'reduce'});
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   p.setDefaultTimeout(7500);
   const base='http://localhost:8811/#';
   await p.goto(base+'direzione/squadra');
   await p.click('#ospite');
   await p.click('.barra-legami a:first-child');
   await p.fill('[data-input=filtra-legami]','affiancamento');
   await p.click('#legami-risultati a[href="#percorsi/affiancamento"]');
   await p.click('.barra-legami a:first-child');
   await p.click('#legami-risultati a[href="#direzione/squadra"]');
   await p.waitForSelector('.pratica');
   await p.goto(base+'legami');
   await p.click('main a[href*="quadro%3Farea%3Dcasa"]');
   await p.waitForSelector('main a[href="#quadro?area=casa"]');
   await p.goto(base+'dettaglio/scenario-blackout');
   await p.click('main a[href="#simula?f=GRID"]');
   await p.waitForSelector('#simres');
   assert.ok(p.url().includes('f=GRID'));
   for(const path of ['legami','impianti/corrente','dettaglio/CN-HA','dettaglio/A44-01','dettaglio/uso-camper','dettaglio/consumo-M2','collaudo/T-VITO','glossario/Quorum']){
    await p.goto(base+path);
    await p.waitForFunction(path=>window.__faldone.route===path&&document.querySelector('main:not([aria-busy]) h1'),path);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path);
   }
   assert.deepEqual(errors,[]);
   console.log(width,'percorsi in entrambi i versi e simulazione OK');
   await p.close();
  }
 }finally{await b.close()}
})();
