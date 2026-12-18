// Service worker del Faldone: solo contenuti pubblici, nessuna risposta autenticata.
// Generato da tools/build.mjs: non modificare sw.js nella radice.
const VERSION = '373fba2ae227';
const CORE = `faldone-core-${VERSION}`;
const DOCS = `faldone-docs-${VERSION}`;
const PRECACHE = ["./","index.html","identita.html","data/identita.json","app/atlante.css","app/economia.css","app/energia.css","app/guasti.css","app/identita/Archivo-OFL.txt","app/identita/Archivo.ttf","app/identita/IBMPlexMono-OFL.txt","app/identita/IBMPlexMono-Regular.ttf","app/identita/R-nuova-con-scritta-piccola.svg","app/identita/R-nuova-piccola-negativo.svg","app/identita/R-nuova-piccola.svg","app/identita/pagina.js","app/identita/rami.js","app/identita/spatola.png","app/impatto.css","app/inventory.css","app/lib/campo.js","app/lib/charts.js","app/lib/commands.js","app/lib/dettagli.js","app/lib/deviceviz.js","app/lib/diagnosi.js","app/lib/economia.js","app/lib/energy.js","app/lib/flotta.js","app/lib/impatto.js","app/lib/inventory.js","app/lib/legami.js","app/lib/letture.js","app/lib/model.js","app/lib/nav.js","app/lib/ospite.js","app/lib/pdfmerge.js","app/lib/qr.js","app/lib/quadro.js","app/lib/rack.js","app/lib/rackviz.js","app/lib/regia.js","app/lib/roadmap.js","app/lib/scenes.js","app/lib/search.js","app/lib/service-guide.js","app/lib/sim.js","app/lib/soci.js","app/lib/stampa.js","app/lib/store.js","app/lib/tours.js","app/lib/vault.js","app/lib/viz.js","app/lib/worlds.js","app/main.js","app/mondi.css","app/quadro.css","app/rinaldi.css","app/scenes.css","app/servizi.css","app/stampa-page.js","app/stampa.css","app/static.css","app/style.css","app/tecnica.css","app/tour.css","app/ui.js","app/views/atlas.js","app/views/campo.js","app/views/clients.js","app/views/configurazione.js","app/views/contribute.js","app/views/costs.js","app/views/diagnosi.js","app/views/docs.js","app/views/economia.js","app/views/emergency.js","app/views/entity.js","app/views/explore.js","app/views/flotta.js","app/views/flottalab.js","app/views/guida.js","app/views/home.js","app/views/impatto.js","app/views/impianti.js","app/views/impresa.js","app/views/index.js","app/views/inventory.js","app/views/legami.js","app/views/map.js","app/views/paths.js","app/views/presentation.js","app/views/quadro.js","app/views/rack.js","app/views/regia.js","app/views/rete.js","app/views/roadmap.js","app/views/sala.js","app/views/search.js","app/views/services.js","app/views/settings.js","app/views/sim.js","app/views/soci.js","app/views/stampa.js","app/views/vault.js","app/views/worlds.js","officina/js/seed.js","data/schede/g149.json","data/inventory.json","data/tables.json","data/core.json","data/search.json","data/presentazione.json","data/impianti.json","presentazione.html","assets/fonts/Carlito-400-italic-Latin.woff2","assets/fonts/Carlito-400-normal-Latin.woff2","assets/fonts/Carlito-700-italic-Latin.woff2","assets/fonts/Carlito-700-normal-Latin.woff2","assets/fonts/IBMPlexMono-Medium-Latin1.woff2","assets/fonts/IBMPlexMono-Regular-Latin1.woff2","assets/fonts/IBMPlexSans-Italic-Latin1.woff2","assets/fonts/IBMPlexSans-Medium-Latin1.woff2","assets/fonts/IBMPlexSans-Regular-Latin1.woff2","assets/fonts/IBMPlexSans-SemiBold-Latin1.woff2","kit/emergenza.html","schede/index.html","assets/favicon.svg","manifest.webmanifest","assets/icons/icon-192.png","assets/icons/icon-512.png","assets/icons/icon-maskable-512.png","assets/icons/apple-touch-icon.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('faldone-') && !k.endsWith(VERSION)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', async (e) => {
  if (e.data?.type === 'cache-all') {
    const m = await (await fetch('data/offline-manifest.json', { cache: 'no-store' })).json();
    const c = await caches.open(DOCS);
    let done = 0;
    for (const u of [...m.groups, ...m.pages]) { try { await c.add(u); } catch { /* continua */ } done++; if (done % 50 === 0) e.source?.postMessage({ type: 'cache-progress', done, total: m.groups.length + m.pages.length }); }
    e.source?.postMessage({ type: 'cache-done', done, build: m.build, revision: m.revision });
  }
  if (e.data?.type === 'status') {
    const c = await caches.open(DOCS); const n = (await c.keys()).length;
    e.source?.postMessage({ type: 'status', version: VERSION, docs: n });
  }
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.headers.get('authorization')) return; // mai in cache risposte autenticate
  // dati: rete prima, cache se offline; il resto: cache prima
  // anche l'area riservata e gli impianti: cambiano senza che cambi la versione (nuova password, nuovi dati)
  const networkFirst = /\/data\/(core|riservato|impianti)\.json$/.test(url.pathname) || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/');
  e.respondWith((async () => {
    const cached = await caches.match(e.request, { ignoreSearch: true });
    if (cached && !networkFirst) return cached;
    try {
      const res = await fetch(e.request);
      if (res.ok && res.type === 'basic' && /\/(data|schede|e|kit|app|assets|04_Sorgenti\/Evidenze-hardware\/Foto-inventario)\//.test(url.pathname)) (await caches.open(DOCS)).put(e.request, res.clone());
      return res;
    } catch (err) {
      if (cached) return cached;
      throw err;
    }
  })());
});
