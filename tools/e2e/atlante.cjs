// Avviare il server sulla porta 8811. AXE indica il file axe.min.js.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const url=process.argv[2] || 'http://localhost:8811/';
const out=process.argv[3];
const routes=['','esplora','ambito/sala-server','percorsi/regia-ia','percorsi/commessa','percorsi/camper','mappa','REV4-ECO','REV4-LAB','REV4-VITO','mondi/vito','mondi/vito/camper','mondi/casa','mondi/persone','mondi/lavoro','servizi','servizi?vista=continuita','inventario','costi','simula?f=M2','presenta?t=visite','presenta?t=completo'];
(async()=>{
 const b=await chromium.launch();
 const issues=[];
 try{
 for(const [width,colorScheme] of [[1440,'light'],[768,'dark'],[390,'light']]){
  const p=await b.newPage({viewport:{width,height:width===390?844:960},colorScheme,reducedMotion:'reduce',bypassCSP:true});
  await p.addInitScript(()=>sessionStorage.setItem('faldone.ospite','1'));
  p.on('pageerror',e=>issues.push(e.message));
  p.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])});
  await p.goto(url,{waitUntil:'networkidle'});
  if(process.env.AXE)await p.addScriptTag({path:process.env.AXE});
  async function visit(route){
    await p.evaluate(r=>{location.hash=r},route);
    await p.waitForFunction(r=>window.__faldone?.route===r.split('?')[0] && document.querySelector('main:not([aria-busy]) h1'),route,{timeout:10000});
    await p.waitForTimeout(120);
    const result=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('main h1').innerText]);
    if(result[0]>width+1||/non trovata|errore/i.test(result[1]))issues.push([width,route,result]);
  }
  for(const route of routes){
    await visit(route);
    if(out){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:out+'/'+width+'-'+(route.replace(/[^a-z0-9]/gi,'-')||'home')+'.jpg',quality:88})}
    if(process.env.AXE){
      const violations=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]));
      if(violations.length)issues.push([width,route,violations]);
      console.log(width,route,JSON.stringify(violations));
    }
  }
  await visit('esplora');
  const filter = p.locator('[data-input="filter-index"]');
  const links = p.locator('#chapter-list a:visible');
  const total = await links.count();
  assert.ok(total > 30);
  await filter.fill('regia');
  assert.equal(await links.count(), 1);
  assert.equal(await links.first().getAttribute('href'), '#percorsi/regia-ia');
  await filter.fill('inesistente');
  assert.equal(await links.count(), 0);
  assert.match(await p.locator('#chapter-count').innerText(), /Nessuna voce/);
  await filter.clear();
  assert.equal(await links.count(), total);
  await visit('servizi');
  await p.fill('.svc-controls input','Immich');
  assert.equal(await p.locator('.svc-card').count(),1);
  await visit('inventario');
  await p.fill('#inv-q','P310');
  await p.waitForSelector('.inv-card[data-code="INV-005"]',{timeout:5000});
  await p.click('.inv-card[data-code="INV-005"]');
  await p.waitForSelector('dialog[open]');
  await p.keyboard.press('Escape');
  if(width===1440){
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:15000});
    await p.context().setOffline(true);
    await p.reload();
    for(const route of ['esplora','percorsi/commessa','percorsi/camper','mondi/casa','servizi','costi','simula','presenta?t=visite',''])await visit(route);
    assert.ok(await p.locator('.places a').count()===4);
    console.log('Offline OK');
  }
  await p.close();
 }
 assert.deepEqual(issues,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
