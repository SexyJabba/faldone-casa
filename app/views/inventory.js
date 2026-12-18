import { scelte } from '../lib/letture.js';
// Inventario esplorabile: ricerca immediata, faccette con conteggi, raggruppamenti, griglia con foto e scheda rapida.
import { esc, href, phead, ctxbar, table, icon } from '../ui.js';
import { dtabs } from './docs.js';
import { treemap, enrich, inventoryCSV, prepare, filter, facets, sortItems, group, totals, catLabel, stateLabel, isAlias } from '../lib/inventory.js';

const list = (v) => (v ? String(v).split(',').filter(Boolean) : []);
const photoNote = (p) => (p.kind === 'repertorio' ? 'Foto di repertorio, non dell\'esemplare' : 'Foto originale del lotto');

// Alcuni riferimenti accorpano più codici (INV-031 / 044). I saldi
// rimangono testuali e condivisi, non diventano quantità da sommare.
async function warehouse(app) {
  const result = new Map();
  const id = app.idx.cards.get('REV3-INV')?.group;
  if (!id || !app.group || typeof DOMParser === 'undefined') return result;
  const page = await app.group(id).catch(() => null);
  if (!page) return result;
  const doc = new DOMParser().parseFromString(page.html, 'text/html');
  for (const tr of doc.querySelectorAll('tbody tr')) {
    const [ref, product, amount, use] = Array.from(tr.cells, c => c.textContent.trim());
    if (!ref?.startsWith('INV-') || !use) continue;
    for (const num of ref.match(/\b\d{3}\b/g) || [])
      result.set('INV-' + num, [product, amount, use].join(' · '));
  }
  return result;
}

export async function inventory(app, [code] = [], scopeInfo = null) {
  const inv = await app.inventory();
  const { idx, core } = app;
  const items = enrich(prepare(inv, core.entities), core, inv.opportunities, await warehouse(app));
  const links = (ids, route, label = x => x) => ids.map(x => `<a href="${href(route + x)}">${esc(label(x))}</a>`).join(', ');
  const info = i => [
    ['Marca nel registro', esc(i.brand)],
    ['Luoghi dei nodi', links(i.places, 'e/', name) || 'Da verificare'],
    ['Servizi sui nodi collegati', links(i.services, 'e/', name) || '—'],
    ['Schede tecniche', links([...i.cards, 'INF-01.19'], '')],
    ['Saldo storico · <a href="#REV3-INV">REV3-INV</a>', esc(i.balance || '—')],
    ['Riuso · <a href="#REV4-RIUSO">REV4-RIUSO</a>', i.lot ? `<strong>${esc(i.lot.item)}</strong> · ${i.lot.estimated_total_eur_low}–${i.lot.estimated_total_eur_high} € lordi per il lotto dopo test positivo (stima ${esc(inv.opportunities.valuation_date)}, vendita non verificata). ${esc(i.lot.assumptions)}<br>${links(i.lot.inventory_ids, 'inventario/')}` : esc(i.exclusion?.reason || '—')],
  ];
  const compared = [...new Set(list(app.query.cmp))].filter(c => items.some(i => i.code === c)).slice(0,4);
  const states = [...new Set(items.map((i) => i.inventory_state))].sort();
  const name = (id) => idx.get(id)?.name || id;
  const kv = (i) => `<dl class="kv"><dt>Quantità</dt><dd>${esc(i.quantity)}${isAlias(i) ? ' <span class="small muted">(alias: non si somma)</span>' : ''}</dd><dt>Assegnazione</dt><dd>${esc(i.assignment) || '—'}</dd><dt>Categoria</dt><dd>${esc(catLabel(i.cat))}</dd><dt>Stato d'inventario</dt><dd>${esc(stateLabel(i.inventory_state))}</dd><dt>Usato da</dt><dd>${i.used.map((e) => `<a href="${href('e/' + e)}">${esc(name(e))}</a>`).join(', ') || '<span class="muted">nessun elemento del modello collegato</span>'}</dd>${i.notes ? `<dt>Note</dt><dd>${esc(i.notes)}</dd>` : ''}${info(i).map(([k,v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}<dt>Fonte</dt><dd class="small">${esc(i.source)}</dd></dl><p class="small muted">Luoghi e servizi seguono le assegnazioni di progetto. Installazione, compatibilità e stato operativo richiedono riscontro.</p>`;

  if (code) {
    const pos = items.findIndex((x) => x.code === code);
    const i = items[pos];
    if (!i) return { title: 'Inventario', html: '<p>Codice non trovato.</p>' };
    const prev = items[pos - 1], next = items[pos + 1];
    const same = items.filter((x) => x.cat === i.cat && x.code !== code);
    const html = `${ctxbar([['Documentazione', 'documenti'], ['Inventario', 'inventario'], [catLabel(i.cat), `inventario?cat=${i.cat}`], [code]])}<a href="#flottalab/flotta">FlottaLab · Inventario unificato →</a>${phead({ eyebrow: `Inventario · <span class="code">${esc(code)}</span>`, title: i.model })}
${kv(i)}
${i.photos.length ? `<h2>Fotografie</h2><div class="grid tight">${i.photos.map((p) => `<figure class="card" style="margin:0"><img src="${esc(p.path)}" alt="${esc(i.model)} (${esc(p.kind)})" loading="lazy" style="max-width:100%;height:auto"><figcaption class="small muted">${esc(photoNote(p))}${p.caption ? ' · ' + esc(p.caption) : ''}${p.source ? ` · <a href="${esc(p.source)}" rel="noopener noreferrer">fonte</a>` : ''}</figcaption></figure>`).join('')}</div>` : ''}
${same.length ? `<h2>Stessa categoria: ${esc(catLabel(i.cat))}</h2><div class="chips">${same.slice(0, 14).map((x) => `<a class="chip" href="${href('inventario/' + x.code)}"><span class="code">${esc(x.code)}</span> ${esc(x.model.slice(0, 34))}</a>`).join('')}${same.length > 14 ? `<a class="chip" href="${href('inventario?cat=' + i.cat)}">Tutte (${same.length + 1}) →</a>` : ''}</div>` : ''}
<nav class="phead" aria-label="Voci vicine"><div class="actions">${prev ? `<a class="btn ghost" href="${href('inventario/' + prev.code)}">← ${esc(prev.code)}</a>` : ''}${next ? `<a class="btn ghost" href="${href('inventario/' + next.code)}">${esc(next.code)} →</a>` : ''}</div></nav>`;
    return { title: code, html };
  }

  const st = {
    brand: list(app.query.brand), tags: list(app.query.tags), places: list(app.query.places),
    q: app.query.q || '', cat: list(app.query.cat), state: list(app.query.st).map((n) => states[+n]).filter(Boolean), used: list(app.query.u).filter((u) => idx.get(u)),
    photo: app.query.photo === '1', linked: ['si', 'no'].includes(app.query.linked) ? app.query.linked : app.query.linked === '1' ? 'si' : '',
    g: ['marca', 'categoria', 'macchina', 'stato'].includes(app.query.g) ? app.query.g : '', sort: ['marca', 'modello', 'quantita'].includes(app.query.sort) ? app.query.sort : 'codice', v: ['tabella','foto'].includes(app.query.v) ? app.query.v : 'griglia',
  };
  const html = `${scopeInfo ? ctxbar([['Esplora', 'esplora'], [scopeInfo.name]]) : dtabs('inventario')}${phead({ eyebrow: 'Patrimonio e riuso', title: 'Inventario', lead: `${items.length} voci: dal componente alla funzione nel sistema. Filtra, raggruppa e apri ogni voce senza lasciare la pagina. Le quantità restano quelle della fonte; alias e assegnazioni non provano la disponibilità fisica.` })}
<p>Per riusare un bene verifica proprietario, sede, disponibilità e assegnazione. <a href="#percorsi/serie">Dal cassetto alla piccola serie →</a></p>
${scelte(app.core,[3,8,15,19])}
<div class="inv-tools"><label class="inv-search"><span class="vh">Cerca nell'inventario</span>${icon('search')}<input id="inv-q" type="search" value="${esc(st.q)}" placeholder="Cerca modello, codice, assegnazione, note…" autocomplete="off" data-input="inv-q"></label>
<div class="seg" role="group" aria-label="Vista"><button type="button" data-action="inv-set" data-k="v" data-v="foto" aria-pressed="${st.v === 'foto'}">Foto</button><button type="button" data-action="inv-set" data-k="v" data-v="griglia" aria-pressed="${st.v === 'griglia'}">Schede</button><button type="button" data-action="inv-set" data-k="v" data-v="tabella" aria-pressed="${st.v === 'tabella'}">Tabella</button></div>
<label class="inv-sel">Raggruppa<select data-change="inv-sel" data-k="g"><option value="">nessun gruppo</option>${[['marca', 'per marca'], ['categoria', 'per categoria'], ['macchina', 'per macchina o servizio'], ['stato', 'per stato']].map(([k, l]) => `<option value="${k}"${st.g === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
<label class="inv-sel">Ordina<select data-change="inv-sel" data-k="sort">${[['codice', 'per codice'], ['marca', 'per marca'], ['modello', 'per modello'], ['quantita', 'per quantità']].map(([k, l]) => `<option value="${k}"${st.sort === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
<div class="actions inv-actions"><button class="btn" data-action="inv-csv">Esporta CSV</button><button class="btn" data-action="inv-print">Stampa risultati</button><a href="#REV3-INV">Magazzino</a><a href="#REV4-RIUSO">Riuso e cessione</a></div>
<div id="inv-compare" tabindex="-1"></div><button id="inv-jump" class="btn primary" data-action="inv-jump" hidden></button>
<div class="inv-layout"><aside class="inv-facets" aria-label="Filtri" id="inv-facets"></aside><div><div id="inv-sum" role="status"></div><details id="inv-chart"><summary>Distribuzione per categoria</summary><div></div></details><div id="inv-res"></div></div></div>
${inv.opportunities ? `<h2>Riuso e cessione</h2><p>${esc(inv.opportunities.scope || '')}</p><p class="small muted">${esc(inv.opportunities.methodology?.statement || '')}</p>` : ''}
<dialog id="inv-dlg" class="inv-dlg" aria-labelledby="inv-dlg-t"></dialog>`;

  return {
    title: 'Inventario', html, keepScroll: !!(st.q || st.cat.length || st.used.length || st.state.length),
    mount: (root) => {
      const $f = root.querySelector('#inv-facets'), $s = root.querySelector('#inv-sum'), $r = root.querySelector('#inv-res'), dlg = root.querySelector('#inv-dlg');
      let shown = [];
      const sync = () => app.setQuery({ brand: st.brand, tags: st.tags, places: st.places, cmp: compared, q: st.q, cat: st.cat, st: st.state.map((s) => states.indexOf(s)), u: st.used, photo: st.photo ? '1' : '', linked: st.linked, g: st.g, sort: st.sort === 'codice' ? '' : st.sort, v: st.v === 'griglia' ? '' : st.v });
      const chip = (k, v, label, n, on) => `<button type="button" class="chip" data-action="inv-facet" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}"${!n && !on ? ' hidden' : ''}>${esc(label)} <span class="n">${n}</span></button>`;
      const thumb = (i) => (i.photos[0] ? `<span class="inv-ph"><img src="${esc(i.photos[0].path)}" alt="" loading="lazy">${i.photos[0].kind === 'repertorio' ? '<span class="inv-tag">repertorio</span>' : '<span class="inv-tag">lotto originale</span>'}</span>` : `<span class="inv-ph none" aria-hidden="true">${icon('box')}</span>`);
      const compareButton = i => `<button class="chip inv-pick" data-action="inv-pick" data-code="${esc(i.code)}" aria-label="Confronta ${esc(i.code)}" aria-pressed="${compared.includes(i.code)}">${compared.includes(i.code) ? '✓ In confronto' : '+ Confronta'}</button>`;
      const card = (i) => `<div class="inv-unit"><a class="inv-card" href="${href('inventario/' + i.code)}" data-action="inv-open" data-code="${esc(i.code)}">${thumb(i)}<span class="inv-b"><span class="inv-top"><span class="code">${esc(i.code)}</span><span class="inv-q" title="Quantità come da fonte">× ${esc(i.quantity)}</span></span><strong>${esc(i.model)}</strong><span class="small muted">${esc(i.assignment || catLabel(i.cat))}</span>${i.used.length ? `<span class="inv-used">${i.used.slice(0, 4).map((u) => `<span class="code">${esc(u)}</span>`).join('')}${i.used.length > 4 ? `<span class="small muted">+${i.used.length - 4}</span>` : ''}</span>` : ''}</span></a>${compareButton(i)}</div>`;
      const rows = (l) => table(['Codice', 'Marca', 'Modello', 'Q.tà', 'Categoria', 'Assegnazione', 'Usato da', 'Stato'], l.map((i) => [`<a href="${href('inventario/' + i.code)}" class="code" data-action="inv-open" data-code="${esc(i.code)}">${esc(i.code)}</a><br>${compareButton(i)}`, esc(i.brand), esc(i.model), esc(i.quantity), esc(catLabel(i.cat)), esc(i.assignment), i.used.map((u) => `<a href="${href('e/' + u)}">${esc(u)}</a>`).join(', ') + (i.photos.length ? `${i.used.length ? ' · ' : ''}${i.photos.length} foto` : ''), esc(stateLabel(i.inventory_state))]), { caption: 'Inventario filtrato' });

      function draw({ keepFacets = false } = {}) {
        const res = sortItems(filter(items, st), st.sort);
        shown = res;
        const fc = facets(items, st), t = totals(res);
        if (!keepFacets) {
          const cats = [...new Set(items.map((i) => i.cat))].sort((a, b) => catLabel(a).localeCompare(catLabel(b), 'it'));
          const users = [...new Set(items.flatMap((i) => i.used))].sort((a, b) => (fc.used.get(b) || 0) - (fc.used.get(a) || 0) || a.localeCompare(b));
          const extra = (key, title, label = x => x) => `<details${st[key].length ? ' open' : ''}><summary>${title}</summary><div class="chips">${[...fc[key]].sort(([a],[b]) => a.localeCompare(b,'it')).map(([v,n]) => chip(key, v, label(v), n, st[key].includes(v))).join('')}</div></details>`;
          const opened = new Set([...$f.querySelectorAll('details[open] summary')].map(e => e.textContent));
          const initial = !$f.children.length;
          $f.innerHTML = `${extra('tags', 'Riuso e originali')}${extra('brand', 'Marca')}${extra('places', 'Luoghi dei nodi', name)}<details open><summary>Categoria</summary><div class="chips">${cats.map((c) => chip('cat', c, catLabel(c), fc.cat.get(c) || 0, st.cat.includes(c))).join('')}</div></details>
<details open><summary>Usato da</summary><div class="chips">${users.map((u) => chip('used', u, name(u), fc.used.get(u) || 0, st.used.includes(u))).join('')}</div>
<p class="inv-tog"><button type="button" class="chip" data-action="inv-facet" data-k="linked" data-v="si" aria-pressed="${st.linked === 'si'}">Collegati al modello</button><button type="button" class="chip" data-action="inv-facet" data-k="linked" data-v="no" aria-pressed="${st.linked === 'no'}">Non collegati</button></p></details>
<details${st.state.length ? ' open' : ''}><summary>Stato d'inventario</summary><div class="chips">${states.map((s) => chip('state', s, stateLabel(s), fc.state.get(s) || 0, st.state.includes(s))).join('')}</div></details>
<p class="inv-tog"><button type="button" class="chip" data-action="inv-facet" data-k="photo" data-v="1" aria-pressed="${st.photo}">Con fotografie</button></p>`;
          if (!initial) $f.querySelectorAll('details').forEach(d => d.open = opened.has(d.querySelector('summary').textContent));
        }
        const active = [...['brand','places','tags'].flatMap(k => st[k].map(v => [k, v, k === 'places' ? name(v) : v])), ...st.cat.map((c) => ['cat', c, catLabel(c)]), ...st.used.map((u) => ['used', u, name(u)]), ...st.state.map((s) => ['state', s, stateLabel(s)]), ...(st.photo ? [['photo', '1', 'con fotografie']] : []), ...(st.linked ? [['linked', st.linked, st.linked === 'si' ? 'collegati al modello' : 'non collegati']] : [])];
        $s.innerHTML = `<div class="inv-stats"><span><b>${t.items}</b> ${t.items === 1 ? 'voce' : 'voci'}${t.items !== items.length ? ` su ${items.length}` : ''}</span><span><b>${t.pieces}</b> pezzi contati</span><span><b>${res.filter((i) => i.photos.length).length}</b> con foto</span><span><b>${res.filter((i) => i.used.length).length}</b> collegate al modello</span></div>
<p class="small muted">I pezzi sommano solo le quantità scritte come numero intero${t.textual ? `; ${t.textual} ${t.textual === 1 ? 'voce ha' : 'voci hanno'} una quantità descrittiva` : ''}${t.alias ? `; ${t.alias} alias non ${t.alias === 1 ? 'è sommato' : 'sono sommati'}` : ''}.</p>
${active.length || st.q ? `<div class="chips inv-active">${st.q ? `<button type="button" class="chip" data-action="inv-clearq" aria-label="Togli la ricerca «${esc(st.q)}»">«${esc(st.q)}» ✕</button>` : ''}${active.map(([k, v, l]) => `<button type="button" class="chip" data-action="inv-facet" data-k="${k}" data-v="${esc(v)}" aria-label="Togli il filtro ${esc(l)}">${esc(l)} ✕</button>`).join('')}<button type="button" class="btn ghost" data-action="inv-reset">Azzera tutto</button></div>` : ''}`;
        const chart = root.querySelector('#inv-chart');
        chart.hidden = !res.length;
        const groups = group(res, 'categoria');
        chart.querySelector('div').innerHTML = `<p class="small muted">Ogni rettangolo rappresenta una categoria. L’area indica il numero di voci, alias inclusi. Il numero rimanda alla legenda. Seleziona un rettangolo o il suo nome per isolare la categoria.</p>
<div class="inv-tree-wrap"><div class="inv-tree">${treemap(groups).map(({group:g,x,y,width,height},i)=>`<button data-action="inv-only" data-code="${esc(g.key)}" style="left:${x}%;top:${y}%;width:${width}%;height:${height}%;--tone:var(--${['accent','wait','sim','warn','ok'][i%5]})" aria-label="${i+1} · ${esc(g.label)}, ${g.items.length} voci" title="${esc(g.label)} · ${g.items.length}">${i+1}${width>24 && height>15?`<span>${esc(g.label)}</span>`:''}</button>`).join('')}</div></div><div class="inv-bars">${groups.map((g,i) => `<button data-action="inv-only" data-code="${esc(g.key)}" style="--pct:${100 * g.items.length / groups[0].items.length}%">${i+1} · ${esc(g.label)} <b>${g.items.length}</b></button>`).join('')}</div>`;
        root.querySelector('[data-action="inv-csv"]').disabled = !res.length;
        if (!res.length) { $r.innerHTML = '<div class="empty">Nessuna voce corrisponde. Togli un filtro o cerca un codice (es. INV-005).</div>'; return; }
        $r.innerHTML = group(res, st.g, name).map((g) => `${g.label ? `<h2 class="blockhead">${g.key !== '~' && st.g === 'macchina' ? `<a href="${href('e/' + g.key)}">${esc(g.label)}</a>` : esc(g.label)}<small>${g.items.length} ${g.items.length === 1 ? 'voce' : 'voci'}</small></h2>` : ''}${st.v === 'tabella' ? rows(g.items) : `<div class="inv-grid${st.v === 'foto' ? ' inv-gallery' : ''}">${g.items.map(card).join('')}</div>`}`).join('');
      }
      function open(code, { focus = true } = {}) {
        const pos = shown.findIndex((x) => x.code === code), i = shown[pos] || items.find((x) => x.code === code);
        if (!i) return;
        dlg.dataset.code = code;
        dlg.innerHTML = `<header><div><p class="eyebrow">${esc(catLabel(i.cat))} · <span class="code">${esc(i.code)}</span>${pos >= 0 ? ` · ${pos + 1} di ${shown.length}` : ''}</p><h2 id="inv-dlg-t" tabindex="-1">${esc(i.model)}</h2></div><button class="iconbtn" type="button" data-action="inv-close" aria-label="Chiudi">✕</button></header>
<div class="inv-dlg-b">${i.photos.length ? `<div class="inv-dlg-ph">${i.photos.map((p) => `<figure><img src="${esc(p.path)}" alt="${esc(i.model)} (${esc(p.kind)})"><figcaption class="small muted">${esc(photoNote(p))}${p.source ? ` · <a href="${esc(p.source)}" rel="noopener noreferrer">fonte</a>` : ''}</figcaption></figure>`).join('')}</div>` : ''}${kv(i)}</div>
<footer><button class="btn" type="button" data-action="inv-step" data-d="-1"${pos > 0 ? '' : ' disabled'}>← Precedente</button><button class="btn" type="button" data-action="inv-step" data-d="1"${pos >= 0 && pos < shown.length - 1 ? '' : ' disabled'}>Successiva →</button><a class="btn primary" href="${href('inventario/' + i.code)}">Apri la pagina</a></footer>`;
        if (!dlg.open) dlg.showModal();
        if (focus) dlg.querySelector('h2').focus();
      }
      const step = (d) => { const pos = shown.findIndex((x) => x.code === dlg.dataset.code); const n = shown[pos + d]; if (n) open(n.code); };
      let ret = null, timer;
      function comparison() {
        const panel = root.querySelector('#inv-compare');
        const jump = root.querySelector('#inv-jump');
        jump.hidden = !compared.length;
        jump.textContent = '↑ Confronto (' + compared.length + ')';
        const selected = compared.map(code => items.find(i => i.code === code));
        const columns = selected.map(i => [
          ['Modello', `<a href="${href('inventario/' + i.code)}">${esc(i.model)}</a>`],
          ['Quantità da fonte', esc(i.quantity) + (isAlias(i) ? ' · alias' : '')],
          ['Assegnazione', esc(i.assignment)], ['Stato', esc(stateLabel(i.inventory_state))],
          ['Note', esc(i.notes || '—')], ['Elementi', links(i.used,'e/',name) || '—'], ...info(i), ['Fonte', esc(i.source)]
        ]);
        panel.innerHTML = selected.length ? `<div class="actions"><strong role="status">Confronto · ${selected.length} di 4</strong>${selected.map(i => `<button class="chip" data-action="inv-pick" data-code="${esc(i.code)}" aria-label="Rimuovi ${esc(i.code)}">${esc(i.code)} ✕</button>`).join('')}<button class="btn" data-action="inv-empty">Svuota confronto</button></div>${selected.length > 1 ? table(['Caratteristica', ...compared], columns[0].map(([label],n) => [label, ...columns.map(c => c[n][1])]), {caption:'Confronto dei componenti'}) : '<p>Scegli un altro componente, anche cambiando filtri.</p>'}` : '';
        $r.querySelectorAll('.inv-pick').forEach(b => {
          const on = compared.includes(b.dataset.code);
          b.setAttribute('aria-pressed', on);
          b.textContent = on ? '✓ In confronto' : '+ Confronta';
        });
      }
      app.on('inv-only', el => {
        st.cat = [el.dataset.code]; sync(); draw();
        root.querySelector('#inv-chart summary').focus();
      });
      app.on('inv-jump', () => root.querySelector('#inv-compare').focus());
      app.on('inv-pick', el => {
        const code = el.dataset.code;
        if (compared.includes(code)) compared.splice(compared.indexOf(code), 1);
        else if (compared.length === 4) return app.toast('Rimuovi prima una delle quattro voci in confronto.');
        else compared.push(code);
        sync(); comparison();
        if (!el.isConnected) (root.querySelector('#inv-compare button') || root.querySelector('#inv-q')).focus();
        else app.toast(compared.length ? `Confronto in cima alla pagina · ${compared.length} di 4` : 'Confronto svuotato');
      });
      app.on('inv-empty', () => { compared.length = 0; sync(); comparison(); root.querySelector('#inv-q').focus(); });
      app.on('inv-print', () => window.print());
      app.on('inv-csv', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([inventoryCSV(shown, name)], {type:'text/csv;charset=utf-8'}));
        a.download = 'inventario.csv'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      });
      comparison();
      app.on('inv-open', (el) => { ret = el; open(el.dataset.code); });
      app.on('inv-close', () => dlg.close());
      app.on('inv-step', (el) => step(+el.dataset.d));
      dlg.addEventListener('close', () => { const c = dlg.dataset.code; (root.querySelector(`[data-action=inv-open][data-code="${CSS.escape(c)}"]`) || ret)?.focus(); });
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); else if (e.target.closest('a[href^="#"]')) dlg.close(); });
      dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });
      app.on('inv-q', (el) => { clearTimeout(timer); timer = setTimeout(() => { if (!el.isConnected) return; st.q = el.value.trim(); sync(); draw(); }, 100); });
      app.on('inv-clearq', () => { clearTimeout(timer); st.q = ''; root.querySelector('#inv-q').value = ''; sync(); draw(); root.querySelector('#inv-q').focus(); });
      app.on('inv-facet', (el) => {
        const { k, v } = el.dataset;
        if (k === 'photo') st.photo = !st.photo; else if (k === 'linked') st.linked = st.linked === v ? '' : v; else st[k] = st[k].includes(v) ? st[k].filter((x) => x !== v) : [...st[k], v];
        sync(); draw();
        (root.querySelector(`#inv-facets [data-k="${k}"][data-v="${CSS.escape(v)}"]`) || root.querySelector('#inv-q')).focus();
      });
      app.on('inv-set', (el) => { st[el.dataset.k] = el.dataset.v; root.querySelectorAll(`[data-action=inv-set][data-k=${el.dataset.k}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === el.dataset.v)); sync(); draw(); });
      app.on('inv-sel', (el) => { st[el.dataset.k] = el.value; sync(); draw({ keepFacets: true }); });
      app.on('inv-reset', () => { clearTimeout(timer); Object.assign(st, { tags: [], places: [], brand: [], q: '', cat: [], state: [], used: [], photo: false, linked: '' }); root.querySelector('#inv-q').value = ''; sync(); draw(); root.querySelector('#inv-q').focus(); });
      draw();
      if (window.matchMedia('(max-width: 900px)').matches) root.querySelectorAll('#inv-facets details').forEach((d, n) => { d.open = n === 0 && !st.cat.length ? false : d.querySelector('[aria-pressed=true]') !== null; });
    },
  };
}
