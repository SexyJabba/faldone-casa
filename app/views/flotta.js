import { esc, phead, table } from '../ui.js';
import { enrich, prepare } from '../lib/inventory.js';
import { normalize } from '../lib/search.js';
import { stages, titles, deadlines, vehicle, active, sample, status, metrics, calendar, register } from '../lib/flotta.js';

const car = `<svg viewBox="0 0 124 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5">
<path fill="currentColor" opacity=".14" d="M4 35V19l12-3L30 5h43l22 14 22 5 4 11z"/>
<path d="M12 36H4V19l12-3L30 5h43l22 14 22 5 4 11h-11M33 36h55M22 18l11-9h37l15 10zM51 8v10M56 19v14M60 23h7M6 24h7M110 27h8"/>
<circle cx="23" cy="36" r="8"/><circle cx="99" cy="36" r="8"/></svg>`;
const dateLabel = day => day.split('-').reverse().join('/');
const field = (label,key,values,current,index=false) => `<label>${label}<select data-fl="${key}">${values.map((v,n) => `<option value="${esc(index ? n : v)}"${current === (index ? n : v) ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
const dayInput = (label,key,value) => `<label>${label}<input type="date" min="1900-01-01" max="9900-12-31" data-fl="${key}" value="${esc(value)}"></label>`;
const keyButton = (key,label) => `<button class="btn" data-fdo="${key}">${label}</button>`;

function detail(v) {
  return `<section class="fl-detail"><h3>Mezzo ${v.id} · ${stages[v.stage][0]}</h3>
  <div class="fl-fields">${field('Titolo ipotizzato','title',titles,v.title,true)}
  ${field('Responsabile','manager',['Da definire','Gestione comune', ...'ABCDEFGH'.split('').map(l => 'Socio ' + l)],v.manager)}
  ${field('Ubicazione','place',['Da definire','Campo ipotetico','Officina','Presso il socio','In viaggio'],v.place)}
  ${v.stage === 9 ? field('Manutenzione','work',['Ordinaria','Straordinaria'],v.work) : ''}</div>
  <h3>Ciclo di vita</h3><p class="small muted">Seleziona una fase per spostare il mezzo. Dopo manutenzione o rientro puoi tornare a Disponibile.</p>
  <div class="fl-path">${stages.map(([label],n) => `<button data-fdo="stage-${n}" aria-pressed="${v.stage === n}"><b>${String(n+1).padStart(2,'0')}</b>${label}</button>`).join('')}</div>
  <p class="fl-note">${stages[v.stage][1]}</p>
  <h3>Scadenze ipotetiche</h3>
  <div class="fl-fields">${Object.entries(deadlines).map(([k,label]) => dayInput(label,k,v[k])).join('')}</div>
  ${!active(v) ? '<p class="small muted">Le scadenze compaiono nel calendario solo dalla preparazione alla manutenzione.</p>' : ''}
  </section>`;
}

function dashboard(s) {
  const { fleet, day } = s;
  const m = metrics(fleet,day);
  const selected = fleet.find(v => v.id === s.id);
  const events = calendar(fleet);
  return `<div class="fl-controls"><div class="actions">${keyButton('add','+ Mezzo anonimo')}
  ${fleet.length ? keyButton('reset','Azzera simulazione') : keyButton('sample','Prova tre mezzi fittizi')}</div>
  ${dayInput('Giorno simulato','day',day)}</div>
  <div class="fl-stats" role="status">${[['In flotta',m.mezzi],['Disponibili',m.disponibili],['In uso',m.inUso],['Fermi',m.fermi],['Conferiti',m.conferiti]].map(([label,n]) => `<span><b>${n}</b>${label}</span>`).join('')}</div>
  <p class="small muted">I conferimenti trasferiscono la proprietà nello scenario. Un accordo d’uso lascia la proprietà al socio. Il Vito resta separato. Preparazione e manutenzione contano come fermo.</p>
  ${fleet.length ? `<div class="fl-parking">${fleet.map(v => `<button data-fdo="car-${v.id}" aria-pressed="${s.id===v.id}">${car}<strong>Mezzo ${v.id}</strong>${status(v,day)}</button>`).join('')}</div>` : `<div class="fl-empty">${car}<p>La simulazione parte vuota. Aggiungi un candidato o prova l’esempio per esplorare il calendario e il ciclo di vita.</p></div>`}
  ${selected ? detail(selected) : `<details><summary>Esplora le undici fasi del ciclo di vita</summary><ol>${stages.map(([label,text]) => `<li><strong>${label}</strong> · ${text}</li>`).join('')}</ol></details>`}
  <h2>Calendario della flotta</h2>
  <p>Il giorno successivo alla scadenza di copertura, revisione o accordo, il modello sospende la disponibilità. Il tagliando genera solo un avviso. Una data vuota resta ignota. Queste regole illustrative non verificano l’idoneità alla circolazione.</p>
  ${events.length ? `<ol class="fl-events">${events.map((e,n) => `<li><button data-fdo="event-${n}"><time datetime="${e.date}">${dateLabel(e.date)}</time><span>Mezzo ${e.id} · ${e.label}</span><b>${e.date < day ? 'Scaduta' : e.date === day ? 'Oggi' : 'In arrivo'}</b></button></li>`).join('')}</ol>` : '<p class="muted">Nessuna data inserita per i mezzi in flotta.</p>'}
  ${m.mezzi ? `<button class="btn primary" data-fdo="economy">Simula i costi della flotta →</button><p class="small muted">Trasferisci solo il numero dei mezzi, dei fermi e dei conferimenti di proprietà. Gli accordi d’uso richiedono un adeguamento separato dei costi.</p>` : ''}
  `;
}

export async function flotta(app) {
  const now = new Date();
  const day = [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  const s = app.fleetScenario ??= { day, fleet:[], id:null };
  const inv = await app.inventory();
  const items = enrich(prepare(inv,app.core.entities),app.core,inv.opportunities);
  const workshop = await import('../../officina/js/seed.js').then(m => m.seed().inventario).catch(() => null);
  const registerFirst = app.query?.vista === 'beni';
  const assets = `<section id="fl-assets"><h2>Inventario unificato</h2>
  <p>Consulta insieme il <a href="#inventario">catalogo tecnico</a>, il progetto iniziale di <a href="officina/#/budget">Officina</a> e i mezzi simulati. I dati privati salvati in Officina rimangono esclusi.</p>
  <p class="small muted">Le quantità a carrello e i candidati sono ipotesi. Il possesso dichiarato non prova titolo giuridico o disponibilità aziendale. I luoghi dei nodi indicano la destinazione prevista. Per campo, attrezzature edili, ricambi e beni condivisi servono conferme di proprietà, uso e disponibilità prima di qualsiasi conferimento.</p>
  ${workshop ? '' : '<p role="status">Inventario iniziale Officina non raggiungibile. Riprova online.</p>'}
  <div class="fl-fields"><label>Cerca nei registri<input type="search" id="fl-search" placeholder="Modello, luogo, utilizzo…"></label><label>Categoria<select id="fl-kind"></select></label><label>Proprietà<select id="fl-owner"></select></label></div>
  <div id="fl-results"></div></section>`;
  const simulator = '<section><h2>Disponibilità simulata</h2><a href="#flottalab/regia">Confronta i costi del fermo in regia →</a><div id="fl-board"></div></section>';
  return { title:'Flotta e beni', html:`<div class="fl-view">${phead({eyebrow:'FlottaLab · Ipotesi di lavoro', title:'Flotta e beni',lead:'Segui un mezzo dalla prima valutazione alla dismissione. Le prove anonime restano in memoria fino al ricaricamento della pagina.',actions:`<a class="btn" href="#flottalab/flotta${registerFirst ? '' : '?vista=beni'}">${registerFirst ? 'Vai alla flotta' : 'Vai all’inventario unificato'}</a>`})}
    ${registerFirst ? assets + simulator : simulator + assets}</div>`,
    mount(root) {
      const $ = sel => root.querySelector(sel);
      const board = $('#fl-board');
      const search = $('#fl-search'), category = $('#fl-kind'), owner = $('#fl-owner');
      function drawAssets() {
        const rows = register(items, workshop || [], s.fleet, s.day, id => app.idx.get(id)?.name || id);
        for (const [select,key] of [[category,'kind'],[owner,'owner']]) {
          const prior = select.value;
          const values = [...new Set(rows.map(r => r[key]))].sort();
          select.innerHTML = '<option value="">Tutte</option>' + values.map(v => `<option>${esc(v)}</option>`).join('');
          if (values.includes(prior)) select.value = prior;
        }
        const terms = normalize(search.value).split(/\s+/);
        const shown = rows.filter(r => (!category.value || r.kind === category.value) && (!owner.value || r.owner === owner.value) && terms.every(t => normalize(Object.values(r).join(' ')).includes(t)));
        $('#fl-results').innerHTML = `<p role="status">${shown.length} voci su ${rows.length}</p>` + (shown.length ? table(['Bene','Categoria','Proprietà','Disponibilità','Ubicazione','Assegnazione','Titolo d’uso','Fonte o stato'],shown.map(r => [
          r.vehicle ? keyButton('car-'+r.vehicle,r.label) : `<a href="${esc(r.link)}">${esc(r.label)}</a>`, ...[r.kind,r.owner,r.available,r.place,r.use,r.title,r.source].map(esc)
        ]),{caption:'Inventario unificato'}) : 'Nessun bene corrisponde. Modifica i filtri.');
      }
      function draw() { board.innerHTML = dashboard(s); drawAssets(); }
      draw();
      for (const el of [search,category,owner]) el.addEventListener('input',drawAssets);
      board.addEventListener('change',e => {
        const k = e.target.dataset.fl;
        if (!k || !e.target.validity.valid || (k === 'day' && !e.target.value)) { draw(); return; }
        const target = k === 'day' ? s : s.fleet.find(v => v.id === s.id);
        target[k] = k === 'title' ? Number(e.target.value) : e.target.value;
        draw(); board.querySelector(`[data-fl="${k}"]`)?.focus({preventScroll:true});
      });
      $('.fl-view').addEventListener('click',e => {
        const btn = e.target.closest('[data-fdo]');
        if (!btn) return;
        const [action,n] = btn.dataset.fdo.split('-');
        if (action === 'economy') {
          const { mezzi,fermi,conferiti } = metrics(s.fleet,s.day);
          app.ipotesiFlotta = { mezzi,fermi,conferiti };
          return app.go('flottalab/economia');
        }
        let focus = btn.dataset.fdo;
        if (action === 'add') { s.id = s.fleet.length + 1; s.fleet.push(vehicle(s.id)); }
        if (action === 'sample') { s.fleet = sample(s.day); s.id = 1; }
        if (action === 'reset') { s.fleet = []; s.id = null; s.day = day; focus = 'add'; }
        if (action === 'stage') s.fleet.find(v => v.id === s.id).stage = Number(n);
        if (action === 'car') s.id = Number(n);
        if (action === 'event') s.id = calendar(s.fleet)[Number(n)].id;
        if (['add','sample','event','car'].includes(action)) focus = 'car-' + s.id;
        draw(); board.querySelector(`[data-fdo="${focus}"]`)?.focus();
      });
    }
  };
}
