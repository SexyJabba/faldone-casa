// Verifica le destinazioni pubbliche del modello in un profilo temporaneo.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await b.newPage({reducedMotion:'reduce'});
  await p.addInitScript(()=>sessionStorage.setItem('faldone.ospite','1'));
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.goto('http://127.0.0.1:8811/',{waitUntil:'networkidle'});
  const report=await p.evaluate(async()=>{
    const app=window.__faldone, c=app.core;
    const {routes}=await import('/app/views/index.js');
    const paths=new Set([...document.querySelectorAll('[data-side]')].map(a=>a.dataset.side));
    for(const [prefix,list] of Object.entries({
      'e/':c.entities, 'inventario/':(await app.inventory()).items, '':c.cards,
      'ambito/':c.scopes,'percorsi/':c.paths,'procedura/':c.procedures,
      'realizza/decisioni/':c.decisions,'realizza/attivita/':c.roadmap.tasks,'contribuisci/':c.issues
    }))for(const item of list)paths.add(prefix+(item.code||item.id));
    const {worldsData}=await import('/app/lib/worlds.js');
    paths.add(c.identita.link);
    for (const s of c.identita.schede) paths.add(s.link);
    for(const [id,w] of Object.entries(worldsData))for(const s of w.scenes)paths.add('mondi/'+id+'/'+s.id);
    for(const path of [...Object.keys(app.idx.aliases),'impianti/vmc','impianti/acqua','cerca?q=rete','servizi?vista=continuita']) paths.add(path);
    for(const [id,,,,,target] of c.impresa.proposte){paths.add("direzione/"+id);if(!target.endsWith("/"))paths.add(target)}
    for(const k of ['affiancamento','serie','calore','restauro','assistenza','regia-ia','diario'])paths.add('storie?caso='+k);
    for(const k of (await import('/app/lib/quadro.js')).ambiti)paths.add('quadro?area='+k);
    for(const x of c.entities.filter(e=>['node','device','network'].includes(e.kind)))paths.add('quadro/rete?s='+x.id+'&o='+x.id);
    for(const k of app.legami.keys())paths.add(k);
    const broken=[], links=new Set();
    for(const path of paths){
      if(location.hash.slice(1)!==path){
        const prev=app.renderCount;
        location.hash=path;
        for(let i=0;i<200 && (app.renderCount===prev||document.querySelector('main[aria-busy]'));i++) await new Promise(r=>setTimeout(r,5));
      }
      const title=document.querySelector('main h1')?.textContent;
      if(!title||title.includes('Pagina non trovata')||document.querySelector('main[aria-busy]'))broken.push([path,title]);
      for(const a of document.querySelectorAll('main a[href^="#"]')){
        const key=decodeURI(a.getAttribute('href').slice(1).split('?')[0]);
        if(links.has(key))continue;
        links.add(key);
        if(!app.idx.cards.has(key)&&!Object.hasOwn(app.idx.aliases,key)&&!routes.some(([r])=>r.test(key))&&!document.getElementById(key))broken.push([path,key]);
        if(key.startsWith('e/')&&!app.idx.get(key.slice(2)))broken.push([path,key]);
      }
    }
    return {visited:paths.size,links:links.size,broken};
  });
  console.log(report);
  assert.deepEqual(errors,[]);
  assert.deepEqual(report.broken,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
