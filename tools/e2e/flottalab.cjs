const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const errors=[];
 for(const width of [1440,390,768]){
 const p=await b.newPage({viewport:{width,height:960},colorScheme:width===768?'dark':'light',reducedMotion:'reduce'});
 p.on('pageerror',err=>errors.push(err.message));
 await p.goto(process.argv[2]||'http://localhost:8811/',{waitUntil:'networkidle'});
 p.setDefaultTimeout(5000);
 for(const id of ['','flottalab','campo','diagnosi','soci','flotta','economia','impatto']){
 const path=id && id!=='flottalab'?'flottalab/'+id:id;
 await p.evaluate(path=>location.hash=path,path);
 await p.waitForFunction(path=>window.__faldone.route===path&&document.querySelector('main:not([aria-busy]) h1'),path);
 if(id==='soci'){await p.click('[data-sc=tab][data-n="1"]');await p.click('[data-sc=turn]');assert.match(await p.innerText('.sc-banner'),/Turno 2/)}
 if(id==='campo')await p.click('.cp-dot[data-i="3"]');
 if(id==='flotta')await p.click('[data-fdo=sample]');
 if(id==='economia'){await p.fill('[data-key=capitale]','10000');await p.fill('[data-key=affitto]','200');await p.fill('[data-key=mezzi]','2');await p.fill('[data-key=ricavo]','1000');await p.selectOption('[data-change=ecoyears]','3')}
 if(id==='diagnosi')await p.locator('[data-jd-site]').last().click();
 await p.evaluate(()=>scrollTo(0,0));
 const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 if(over>1)errors.push([width,path,over]);
 if(process.argv[3])await p.screenshot({path:process.argv[3]+'/'+width+'-'+(id||'home')+'.jpg'});
 console.log(width,id,over);
 }
 await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
