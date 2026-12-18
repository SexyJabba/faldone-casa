import { rami, ramoGrafico } from './identita/rami.js';
// Il Faldone · applicazione. Un solo router, un solo listener per tipo di evento.
import { buildIndex } from './lib/model.js';
import * as store from './lib/store.js';
import { esc, icon, href } from './ui.js';
import { routes, resolveRoute } from './views/index.js';
import { pushRecent } from './lib/commands.js';
import * as vault from './lib/vault.js';
import { navRouteFor } from './lib/nav.js';

const $ = (s, r = document) => r.querySelector(s);
const app = {
  core: null, idx: null, data: null, storeStatus: null, depth: 'capire',
  handlers: new Map(), cache: new Map(), route: '', query: {}, prev: null,
};
window.__faldone = app; // per i test end-to-end

// ---------- dati ----------
async function getJSON(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}
app.load = (key, url) => {
  if (!app.cache.has(key)) app.cache.set(key, getJSON(url).catch((e) => { app.cache.delete(key); throw e; }));
  return app.cache.get(key);
};
app.group = (id) => app.load(`g:${id}`, `data/schede/${id}.json`);
app.search = () => app.load('search', 'data/search.json');
app.inventory = () => app.load('inventory', 'data/inventory.json');
app.tables = () => app.load('tables', 'data/tables.json');

// ---------- persistenza locale ----------
let storage;
try { storage = window.localStorage; storage.getItem('x'); } catch { storage = store.memoryStorage(); }
app.persist = () => {
  const r = store.save(storage, app.data);
  if (!r.ok) app.toast(`Non salvato: ${r.error}. Esporta i dati per conservarli.`);
  else app.data = r.data;
  return r.ok;
};
app.isFav = (id) => app.data.favorites.includes(id);
app.toggleFav = (id) => {
  const f = app.data.favorites;
  app.data.favorites = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
  app.persist();
  return app.isFav(id);
};

// ---------- interfaccia comune ----------
app.toast = (msg) => {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 4200);
};
// Avviso persistente in fondo alla pagina (aggiornamento, offline): resta finché non si agisce o non si chiude.
app.notice = (id, text, actionLabel, onAction) => {
  document.getElementById('notice-' + id)?.remove();
  if (!text) return;
  const n = document.createElement('div');
  n.id = 'notice-' + id; n.className = 'notice'; n.setAttribute('role', 'status');
  const t = document.createElement('span'); t.textContent = text; n.append(t);
  if (actionLabel) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn primary'; b.textContent = actionLabel; b.addEventListener('click', onAction); n.append(b); }
  const x = document.createElement('button'); x.type = 'button'; x.className = 'iconbtn'; x.setAttribute('aria-label', 'Chiudi avviso'); x.textContent = '✕'; x.addEventListener('click', () => n.remove()); n.append(x);
  let box = document.getElementById('notices');
  if (!box) { box = document.createElement('div'); box.id = 'notices'; box.className = 'notices'; document.body.append(box); }
  box.append(n);
};
function netbar() {
  const set = () => app.notice('offline', navigator.onLine ? '' : 'Sei offline. Restano consultabili le pagine già aperte, quelle scaricate e il kit di emergenza.');
  window.addEventListener('online', () => { set(); app.toast('Di nuovo online'); });
  window.addEventListener('offline', set);
  if (!navigator.onLine) set();
}
// Installazione come app: il browser decide se offrirla; qui si conserva solo la possibilità.
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); app.installPrompt = e; document.dispatchEvent(new Event('faldone-installable')); });
window.addEventListener('appinstalled', () => { app.installPrompt = null; app.toast('Il Faldone è installato su questo dispositivo'); });
// ---------- area riservata: dati cifrati, chiave in memoria (e, se richiesto, sul dispositivo) ----------
const VKEY = 'faldone.riservato.k';
const vget = (st) => { try { return st.getItem(VKEY); } catch { return null; } };
const vset = (st, v) => { try { if (v === null) st.removeItem(VKEY); else st.setItem(VKEY, v); } catch { /* memoria non disponibile: resta sbloccata solo in questa pagina */ } };
app.vault = {
  data: null,
  box: () => app.load('riservato', 'data/riservato.json').then((b) => (vault.checkBox(b).length ? null : b)).catch(() => null),
  remembered: () => !!vget(localStorage),
  /** Dati in chiaro se già sbloccati (in questa pagina, in questa scheda o ricordati sul dispositivo), altrimenti null. */
  async ready() {
    if (this.data) return this.data;
    const raw = vget(sessionStorage) || vget(localStorage);
    if (!raw) return null;
    const box = await this.box();
    if (!box) return null;
    const d = await vault.importKey(raw).then((k) => vault.openBox(box, k)).catch(() => null);
    if (d) { this.data = d; tools(); } else { vset(sessionStorage, null); vset(localStorage, null); } // chiave di una password precedente
    return this.data;
  },
  /** true = sbloccata, false = password sbagliata; lancia se il contenuto cifrato non è raggiungibile. */
  async unlock(password, remember) {
    const box = await this.box();
    if (!box) throw new Error('contenuto riservato non raggiungibile');
    const r = await vault.unlock(box, password);
    if (!r) return false;
    this.data = r.data;
    const raw = await vault.exportKey(r.key);
    vset(sessionStorage, raw); vset(localStorage, remember ? raw : null);
    tools();
    return true;
  },
  lock() { this.data = null; vset(sessionStorage, null); vset(localStorage, null); tools(); },
};
app.on = (action, fn) => app.handlers.set(action, fn);
app.go = (route, { replace = false } = {}) => {
  const h = href(route);
  if (!h.startsWith('#')) { location.href = h; return; }
  if (replace) { history.replaceState(history.state, '', h); render(); } else if (location.hash === h) render(); else location.hash = h;
};
app.setQuery = (q) => {
  const base = app.route;
  const qs = Object.entries(q).filter(([, v]) => v !== '' && v !== null && v !== undefined && !(Array.isArray(v) && !v.length)).map(([k, v]) => `${k}=${encodeURIComponent(Array.isArray(v) ? v.join(',') : v)}`).join('&');
  history.replaceState(history.state, '', '#' + encodeURI(base) + (qs ? '?' + qs : ''));
  app.query = Object.fromEntries(new URLSearchParams(qs));
};

const THEME_LABEL = { auto: 'come il sistema', light: 'chiaro', dark: 'scuro' };
function tools() {
  const depthBtns = [['capire', 'Capire'], ['approfondire', 'Approfondire'], ['intervenire', 'Intervenire']];
  if (!document.querySelector('[data-action=sidebar]')) $('#top-l').insertAdjacentHTML('afterbegin', `<button class="iconbtn" type="button" data-action="sidebar" aria-controls="sidebar" aria-expanded="true" aria-label="Nascondi la barra laterale">${icon('sidebar')}</button>`), $('#top-l').insertAdjacentHTML('beforeend', '<span class="top-title" id="top-title" aria-hidden="true"></span>');
  $('#tools').innerHTML = `<button class="iconbtn searchbtn" type="button" data-action="palette" aria-label="Cerca (scorciatoia / o Ctrl+K)">${icon('search')}<span class="lbl">Cerca</span><kbd class="lbl">/</kbd></button>
<a class="iconbtn${app.vault.data ? ' on' : ''}" href="#riservato" aria-label="Area riservata: ${app.vault.data ? 'sbloccata' : 'bloccata'}" title="Area riservata: ${app.vault.data ? 'sbloccata' : 'bloccata'}">${icon(app.vault.data ? 'unlock' : 'lock')}</a>
<a class="iconbtn" href="#preferiti" aria-label="Preferiti e dati locali">${icon('star')}</a>
<button class="iconbtn" type="button" data-action="theme" aria-label="Tema: ${THEME_LABEL[app.data.prefs.theme]}. Cambia tema" title="Tema: ${THEME_LABEL[app.data.prefs.theme]}">${icon(({ auto: 'auto', light: 'sun', dark: 'theme' })[app.data.prefs.theme] || 'auto')}</button>`;
}
function depthbar() {
  let bar = document.getElementById('depthbar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'depthbar'; bar.className = 'depthbar'; document.querySelector('.top').after(bar); }
  bar.innerHTML = `<span id="depthlbl2">Livello di dettaglio</span><div class="seg" role="group" aria-labelledby="depthlbl2">${[['capire', 'Capire'], ['approfondire', 'Approfondire'], ['intervenire', 'Intervenire']].map(([k, l]) => `<button type="button" data-action="depth" data-v="${k}" aria-pressed="${app.depth === k}">${l}</button>`).join('')}</div>`;
}
function applyTheme() {
  const t = app.data.prefs.theme;
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t;
}
function bottomnav() {
  const items = [['', 'Panoramica', 'home'], ['esplora', 'Indice', 'explore'], ['emergenza', 'Usa e risolvi', 'fix'], ['realizza', 'Realizza', 'build'], ['documenti', 'Documenti', 'docs']];
  const nav = document.createElement('nav');
  nav.className = 'bottomnav'; nav.setAttribute('aria-label', 'Navigazione principale (mobile)');
  nav.innerHTML = items.map(([r, l, i]) => `<a href="#${r}" data-nav="${r}">${icon(i)}<span>${l}</span></a>`).join('');
  $('#app').append(nav);
}
function totop() {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'totop'; b.hidden = true; b.dataset.action = 'totop'; b.setAttribute('aria-label', 'Torna all\'inizio della pagina'); b.innerHTML = icon('up');
  $('#app').append(b);
  let ticking = false;
  window.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { b.hidden = window.scrollY < 700; ticking = false; }); }, { passive: true });
}
function markNav(area, path = '') {
  document.querySelectorAll('[data-nav]').forEach((a) => { if (a.dataset.nav === area) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const side = navRouteFor(path, { kindOf: (id) => app.idx.get(id)?.kind, isCard: (c) => app.idx.cards.has(c) });
  document.querySelectorAll('[data-side]').forEach((a) => { if (a.dataset.side === side) { a.setAttribute('aria-current', 'page'); const box = a.closest('.side-nav'); if (box && (a.offsetTop < box.scrollTop || a.offsetTop + a.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = a.offsetTop - box.clientHeight / 2; } else a.removeAttribute('aria-current'); });
}
// ---------- barra laterale: fissa sugli schermi larghi (richiudibile), a scomparsa su quelli stretti ----------
const wide = () => window.matchMedia('(min-width: 1000px)').matches;
const sideOpen = () => (wide() ? !document.body.classList.contains('sb-collapsed') : document.body.classList.contains('sb-open'));
function sidebar() {
  const sb = $('#sidebar');
  const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.dataset.action = 'sidebar-close'; $('#app').append(scrim);
  const sync = () => {
    const open = sideOpen();
    sb.inert = !open;
    const b = document.querySelector('[data-action=sidebar]');
    if (b) { b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? 'Nascondi la barra laterale' : 'Mostra la barra laterale'); }
  };
  app.sidebarSync = sync;
  app.toggleSidebar = (force) => {
    if (wide()) { const c = force === undefined ? !document.body.classList.contains('sb-collapsed') : !force; document.body.classList.toggle('sb-collapsed', c); app.data.prefs.sidebar = c ? 'chiusa' : 'aperta'; app.persist(); }
    else document.body.classList.toggle('sb-open', force === undefined ? !document.body.classList.contains('sb-open') : force);
    sync();
    if (!wide() && sideOpen()) (sb.querySelector('[aria-current=page]') || sb.querySelector('a'))?.focus();
  };
  if (app.data.prefs.sidebar === 'chiusa') document.body.classList.add('sb-collapsed');
  sb.addEventListener('click', (e) => { if (e.target.closest('a') && !wide()) app.toggleSidebar(false); });
  window.matchMedia('(min-width: 1000px)').addEventListener('change', () => { document.body.classList.remove('sb-open'); sync(); });
  sync();
}

// ---------- router ----------
const scrollKey = (h) => `scroll:${h}`;
let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  const raw = decodeURI(location.hash.slice(1)).replace(/^(e\/[A-Za-z0-9._-]+)#etichetta$/, '$1');
  if (raw === 'main') { $('#main').focus(); return; }
  const [path, qs = ''] = raw.split('?');
  // alias storici (#node/M2, #sim, #world-vito, …)
  const alias = app.idx.aliases[path];
  if (alias !== undefined && path !== alias) { history.replaceState(null, '', '#' + encodeURI(alias) + (qs ? '?' + qs : '')); return render(); }
  const ramo = ramoGrafico(path);
  const radice = document.documentElement;
  radice.dataset.ramo = ramo;
  const campione = rami.find(r=>r[1]===ramo);
  ['--rb','--gemello','--velo'].forEach((key,i)=>{
    if (campione) radice.style.setProperty(key,campione[i+4]);
    else radice.style.removeProperty(key);
  });
  app.route = path; app.query = Object.fromEntries(new URLSearchParams(qs));
  const { view, params, area } = resolveRoute(app, path);
  const db = document.getElementById('depthbar'); if (db) db.hidden = !/^(e\/|procedura\/|percorsi\/)/.test(path);
  app.cleanup?.(); app.cleanup = null;
  app.handlers.clear();
  app.onKey = null;
  document.body.classList.remove('presenting');
  markNav(area, path);
  if (!wide() && document.body.classList.contains('sb-open')) app.toggleSidebar?.(false);
  app.renderCount = (app.renderCount || 0) + 1;
  const main = $('#main');
  main.setAttribute('aria-busy', 'true');
  let out;
  try { out = await view(app, params); } catch (e) {
    console.error(e);
    out = { title: 'Errore', html: `<div class="errbox" role="alert"><strong>Non è stato possibile caricare questa pagina.</strong><p>${esc(e.message)}</p><p>Se sei offline, il <a href="kit/emergenza.html">kit di emergenza</a> e le pagine già visitate restano disponibili. Un errore di rete non significa che il dato manchi o che l'impianto sia guasto.</p></div>` };
  }
  if (seq !== renderSeq) return; // una navigazione più recente ha già preso il posto
  main.innerHTML = out.html;
  if (app.prev !== location.hash) { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); }
  main.removeAttribute('aria-busy');
  document.title = `${out.title} · Il Faldone ${app.core.meta.revision}`;
  const tt = document.getElementById('top-title'); if (tt) {
    tt.textContent = out.title;
    if (campione) tt.insertAdjacentHTML('afterbegin',`<span class="rb-ramo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor">${campione[7]}</svg>${campione[0]} ${esc(ramo)}</span>`);
  }
  out.mount?.(main);
  // recenti per la ricerca: solo pagine di contenuto, su questo dispositivo
  if (/^(e\/|procedura\/|percorsi\/.|impianti\/|inventario\/|realizza\/(attivita|decisioni)\/)/.test(path) || app.idx.cards.has(path)) { app.data.progress = { ...app.data.progress, recent: pushRecent(app.data.progress?.recent, { route: path, title: out.title }) }; app.persist(); }
  // posizione: ripristino tornando indietro, altrimenti inizio pagina e focus sul titolo
  const saved = sessionStorage.getItem(scrollKey(location.hash));
  if (app.navType === 'pop' && saved !== null) window.scrollTo(0, Number(saved));
  const h1 = main.querySelector('h1');
  if (h1 && !h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
  if (app.navType === 'pop' && saved !== null) { /* posizione già ripristinata */ } else if (!out.keepScroll) { window.scrollTo(0, 0); if (app.prev !== null) (h1 || main).focus({ preventScroll: true }); }
  app.prev = location.hash; app.navType = 'push';
}
window.addEventListener('scroll', () => { sessionStorage.setItem(scrollKey(location.hash), String(window.scrollY)); }, { passive: true });
window.addEventListener('popstate', () => { app.navType = 'pop'; });

// ---------- eventi delegati (un solo listener per tipo) ----------
document.addEventListener('click', (e) => {
  glossaryClick(e);
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'palette') { e.preventDefault(); return openPalette(); }
  if (a === 'theme') {
    const order = ['auto', 'light', 'dark'];
    app.data.prefs.theme = order[(order.indexOf(app.data.prefs.theme) + 1) % 3];
    app.persist(); applyTheme(); tools(); document.querySelector('[data-action=theme]')?.focus(); app.toast(`Tema: ${THEME_LABEL[app.data.prefs.theme]}`); return;
  }
  if (a === 'sidebar') { app.toggleSidebar(); return; }
  if (a === 'sidebar-close') { app.toggleSidebar(false); document.querySelector('[data-action=sidebar]')?.focus(); return; }
  if (a === 'depth') { setDepth(el.dataset.v); return; }
  if (a === 'totop') { window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); ($('#main h1') || $('#main')).focus({ preventScroll: true }); return; }
  if (a === 'print') { window.print(); return; }
  if (a === 'fav') { const on = app.toggleFav(el.dataset.id); el.setAttribute('aria-pressed', on); el.querySelector('.lbl') && (el.querySelector('.lbl').textContent = on ? 'Nei preferiti' : 'Aggiungi ai preferiti'); app.toast(on ? 'Aggiunto ai preferiti (su questo dispositivo)' : 'Rimosso dai preferiti'); return; }
  if (a === 'copy') { navigator.clipboard?.writeText(el.dataset.text).then(() => app.toast('Copiato'), () => app.toast('Copia non consentita dal browser')); return; }
  const fn = app.handlers.get(a);
  if (fn) { e.preventDefault(); fn(el, e); }
});
for (const type of ['input', 'change', 'submit', 'keydown']) {
  document.addEventListener(type, (e) => {
    const el = e.target.closest?.(`[data-${type}]`);
    if (!el) return;
    if (type === 'submit') e.preventDefault();
    const fn = app.handlers.get(el.dataset[type]);
    if (fn) fn(el, e);
  });
}
function setDepth(v) {
  app.depth = v; app.data.prefs.depth = v; app.persist();
  document.querySelectorAll('[data-action=depth]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
  const y = window.scrollY;
  render().then(() => window.scrollTo(0, y));
  app.toast(`Profondità: ${({ capire: 'capire', approfondire: 'approfondire', intervenire: 'intervenire' })[v]}. Stessi fatti, presentazione diversa.`);
}
app.setDepth = setDepth;

// scorciatoie: «/» e Ctrl/Cmd+K, mai mentre si scrive in un campo
document.addEventListener('keydown', (e) => {
  const t = e.target;
  const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); openPalette(); return; }
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !document.body.classList.contains('presenting')) { e.preventDefault(); openPalette(); return; }
  app.onKey?.(e);
});

async function openPalette() {
  const { palette } = await import('./views/search.js');
  palette(app);
}

// ---------- glossario nel testo: apribile con tastiera e touch ----------
function glossaryClick(e) {
  const g = e.target.closest('.gl');
  document.querySelectorAll('.pop').forEach((p) => { if (!g || p.dataset.for !== g.dataset.term) p.remove(); });
  if (!g) return;
  e.preventDefault();
  if (document.querySelector(`.pop[data-for="${CSS.escape(g.dataset.term)}"]`)) return;
  const entry = app.core.glossary.find((x) => x.term === g.dataset.term);
  if (!entry) return;
  const p = document.createElement('div');
  p.className = 'pop'; p.dataset.for = entry.term; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', entry.term);
  p.innerHTML = `<strong>${esc(entry.term)}</strong><p>${esc(entry.text)}</p><a href="#glossario/${encodeURIComponent(entry.term)}">Nel glossario</a>`;
  document.body.append(p);
  const r = g.getBoundingClientRect();
  p.style.left = `${Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - p.offsetWidth - 8))}px`;
  p.style.top = `${window.scrollY + r.bottom + 6}px`;
  g.setAttribute('aria-expanded', 'true');
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const pops = document.querySelectorAll('.pop');
  if (pops.length) { pops.forEach((p) => p.remove()); return; }
  if (!wide() && document.body.classList.contains('sb-open')) { app.toggleSidebar(false); document.querySelector('[data-action=sidebar]')?.focus(); return; }
  const m = document.querySelector('details.menu[open]');
  if (m) { m.open = false; m.querySelector('summary').focus(); }
});
document.addEventListener('click', (e) => { for (const m of document.querySelectorAll('details.menu[open]')) if (!m.contains(e.target)) m.open = false; });

// ---------- avvio ----------
(async function boot() {
  try {
    app.core = await getJSON('data/core.json');
  } catch (e) {
    $('#main').insertAdjacentHTML('afterbegin', `<div class="errbox" role="alert">Non è stato possibile caricare i dati del Faldone (${esc(e.message)}). Usa la <a href="schede/index.html">versione senza JavaScript</a> o il <a href="kit/emergenza.html">kit di emergenza</a>.</div>`);
    return;
  }
  app.idx = buildIndex(app.core);
  const loaded = store.load(storage);
  app.data = loaded.data; app.storeStatus = loaded.status;
  if (loaded.status === 'migrato') { app.persist(); setTimeout(() => app.toast('Preferiti e impostazioni della 4.4 recuperati su questo dispositivo.'), 600); }
  if (loaded.status === 'corrotto') setTimeout(() => app.toast('I dati locali non erano leggibili: ripartiti da zero. Il contenuto originale non è stato cancellato.'), 600);
  app.depth = app.data.prefs.depth || 'capire';
  applyTheme(); tools(); sidebar(); depthbar(); bottomnav(); totop();
  await app.vault.ready().catch(() => null);
  void routes;
  window.addEventListener('hashchange', render);
  await render();
  netbar();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    // Una nuova versione prende il controllo da sola, ma le pagine già aperte usano ancora i file vecchi:
    // lo si dice e si offre di ricaricare, senza farlo al posto della persona.
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) app.notice('update', 'È disponibile una nuova versione del Faldone.', 'Aggiorna ora', () => location.reload()); });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      let last = Date.now();
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - last > 10 * 60 * 1000) { last = Date.now(); reg.update().catch(() => {}); } });
    }).catch(() => {});
  }
})();
