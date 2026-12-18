const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch();
  try {
    for(const colorScheme of ['light','dark']){
      const ctx=await browser.newContext({colorScheme,viewport:{width:360,height:800},reducedMotion:'reduce'});
      const p=await ctx.newPage();
      await p.addInitScript(()=>sessionStorage.setItem('faldone.ospite','1'));
      p.setDefaultTimeout(15000);
      await p.goto('http://localhost:8811/',{waitUntil:'networkidle'});
      await p.waitForFunction(()=>navigator.serviceWorker.controller);
      await ctx.setOffline(true);
      await p.locator('.firma').focus();
      await p.keyboard.press('Enter');
      await p.waitForSelector('.rb-mappa');
      const items=await p.locator('.rb-mappa a').evaluateAll(links=>links.map(a=>a.hash));
      assert.equal(items.length,12);
      for(const hash of items){
        await p.evaluate(hash=>location.hash=hash,hash);
        await p.waitForFunction(id=>document.querySelector('.phead .eyebrow')?.textContent.includes(id),hash.split('/').pop());
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=360),hash);
      }
      await p.reload({waitUntil:'networkidle'});
      await p.waitForSelector('h1:text("Produzione e prove")');
      assert.ok(await p.evaluate(()=>document.fonts.check('16px Archivo')));
      await p.goto('http://localhost:8811/identita.html');
      await p.waitForSelector('#ID-12');
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=360));
      console.log(colorScheme,'· 12 schede, tastiera, 360 px e ripristino offline OK');
      await ctx.close();
    }
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
