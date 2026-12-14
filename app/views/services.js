import { esc, href, st, table, phead, icon, dims, ctxbar } from '../ui.js';
import { simulate } from '../lib/sim.js';
import { catalogue, needs, selectServices } from '../lib/service-guide.js';
import { protectionMatrix } from '../lib/viz.js';

const unique = xs => [...new Set(xs)].sort((a,b) => a.localeCompare(b, 'it'));
const entity = (idx,id) => `<a href="${href('e/'+id)}">${esc(idx.get(id)?.name || id)}</a>`;
const remote = { private:'Accesso privato', caddy:'Via Caddy', none:'Nessun percorso remoto indicato' };

// Un nastro per ogni associazione servizio-macchina. Ogni voce senza macchina
// esplicita resta nel totale sotto «Altri», senza attribuirle un fornitore.
function sankey(rows) {
  const edges = rows.flatMap(r => (r.hosts.length ? r.hosts : ['Altri']).map(h => [r.e.audience, h]));
  const labels = [0,1].map(i => unique(edges.map(e => e[i])));
  const step = 6, height = edges.length * step + Math.max(...labels.map(x => x.length)) * 27;
  const pos = [new Map(),new Map()];
  const nodes = labels.map((names,i) => {
    const gap = (height - edges.length * step) / names.length;
    let y = gap/2;
    return names.map(name => {
      const n = edges.filter(e => e[i] === name).length;
      const center = y + n * step/2;
      pos[i].set(name,y); y += n * step;
      const bar = `<rect x="${i?558:206}" y="${y-n*step}" width="8" height="${n*step}" rx="2"/>`;
      y += gap;
      const label = `<rect fill="transparent" x="${i?558:0}" y="${center-15}" width="${i?135:214}" height="30"/>${bar}<text x="${i?578:195}" y="${center+5}" text-anchor="${i?'start':'end'}">${esc(name)} · ${n}</text>`;
      if (name==='Altri') return `<g>${label}</g>`;
      return `<a href="#servizi?${i?'nodo':'utenti'}=${encodeURIComponent(name)}" aria-label="Filtra per ${esc(name)}, ${n} associazioni">${label}</a>`;
    }).join('');
  }).join('');
  const bands = labels[0].map((a,i) => labels[1].map(b => {
    const w = step * edges.filter(e => e[0]===a && e[1]===b).length;
    if (!w) return '';
    const y = pos[0].get(a), z = pos[1].get(b);
    pos[0].set(a,y+w); pos[1].set(b,z+w);
    return `<path d="M214 ${y+w/2} C380 ${y+w/2} 390 ${z+w/2} 558 ${z+w/2}" stroke-width="${w}" stroke="var(--${['accent','wait','warn','ok','sim'][i%5]})"><title>${esc(a)} → ${esc(b)} · ${w/step}</title></path>`;
  }).join('')).join('');
  return `<details><summary>Chi usa quale macchina?</summary><p>Seleziona un pubblico a sinistra o un nodo a destra per sostituire i filtri. Lo spessore indica quante associazioni fra servizio e macchina sono previste nel progetto completo. I colori distinguono i percorsi. «Altri» raccoglie i servizi senza nodo esplicito.</p>
<div class="svc-flow" tabindex="0" role="region" aria-label="Diagramma di Sankey dei servizi per pubblico e macchina"><svg viewBox="0 0 700 ${height}">${bands}${nodes}</svg></div></details>`;
}

// Un solo guasto alla volta. Un esito ignoto non viene contato come fermo.
function heatmap(idx, rows, base) {
  const values=idx.core.entities.filter(n=>n.kind==='node').map(n=>{
    const alt=simulate(idx,{events:[{type:'fail',id:n.id}]});
    const changed=rows.filter(({e})=>alt.status(e.id).status!==base.status(e.id).status);
    const stops=changed.filter(({e})=>alt.status(e.id).status==='blocked').length;
    return {n,stops,changed:changed.length};
  }).sort((a,b)=>b.stops-a.stops || b.changed-a.changed);
  const max=Math.max(1,...values.map(v=>v.stops));
  return `<h2>Quali macchine incidono di più?</h2>
  <p>Un guasto simulato per volta sui ${rows.length} servizi selezionati. L’intensità indica quanti servizi passano a «Fermo». Il secondo numero include ogni variazione di stato, anche incerta. Zero può dipendere da relazioni mancanti. Apri una macchina per esaminare l’intero scenario.</p>
  <div class="svc-heat">${values.map(({n,stops,changed})=>`<a href="#simula?f=${n.id}" style="--pct:${20*stops/max}%"><strong>${esc(n.id)}</strong><span>${stops} fermi · ${changed} variazioni</span></a>`).join('')}</div>`;
}

function matrix(idx, rows, base, outage) {
  const data = unique(rows.flatMap(r => r.data));
  return `${heatmap(idx,rows,base)}<h2>Se entrambe le linee Internet cadono</h2>
<p><span class="simtag">Simulazione</span> Confronta il servizio di riferimento con la raggiungibilità del percorso remoto senza Internet. «—» indica un percorso non modellato. La disponibilità del servizio da sola non garantisce l’accesso. <a href="#simula?f=WAN1,WAN2">Esamina il guasto</a></p>
${table(['Servizio','Nodo','Servizio di riferimento','Da fuori senza Internet','Subentro condizionato'],rows.map(r => {
  const acc = outage.access(r.e.id).remote;
  const links = ids => ids.map(id => entity(idx,id)).join(', ') || '—';
  return [entity(idx,r.e.id), links(r.hosts), st(base.status(r.e.id).status),
    acc ? st(acc.status) : '—', links(r.reserve)];
}),{caption:'Percorsi remoti e riserve di progetto'})}
<h2>Puoi recuperare i dati?</h2>
<p>La ridondanza può assorbire un guasto fisico. Una replica aggiorna un secondo esemplare e può propagare un errore. Un backup versionato permette di tornare indietro. Il ripristino dopo un disastro richiede anche macchine, chiavi, ordine di riavvio e prove di recupero.</p>
<details><summary>Privacy · confini della rete e dei dati</summary>
<p>Per consegnare un file a un collaboratore, distingui tre passaggi. <a href="#e/OPNSENSE">OPNsense</a> governa il passaggio fra reti. <a href="#e/CADDY">Caddy</a> pubblica i servizi concessi con un canale cifrato. In <a href="#e/SEAFILE">Seafile</a> occorre verificare che l’utente possa leggere solo la propria area. La quota e il mirror non garantiscono la possibilità di recuperare una versione precedente.</p>
<p>Per un documento professionale valuta anche dove viene elaborato. Il <a href="#e/LLM">motore locale</a> richiede M3. Con <a href="#e/GEMINI">Gemini</a> interviene un fornitore esterno. Prima di inviare contenuti verifica autorizzazioni e dati identificativi. <a href="#esplora/rete">Esamina le reti</a>.</p></details>
<p>L’alta disponibilità richiede un subentro funzionante. Una macchina di riserva da sola non basta. <a href="#realizza/collaudi">Consulta i collaudi</a>.</p>
${data.length ? protectionMatrix(data.map(id => base.protection(id))) : '<p>Nessun dato collegato direttamente ai servizi selezionati.</p>'}
<p class="small">La matrice copre le dipendenze dirette dai dati. Seleziona un dato per esaminare quali copie possono perdersi insieme. <a href="#esplora/dati">Tutti i dati</a></p>`;
}

export function services(app) {
  const {idx, query} = app, rows = catalogue(idx);
  const base = simulate(idx, {}), outage = simulate(idx,{events:['WAN1','WAN2'].map(id => ({type:'fail',id}))});
  const hosts = unique(rows.flatMap(r=>r.hosts)), users = unique(rows.map(r=>r.e.audience));
  const filters = {q: query.q || '', bisogno:'', nodo:'', utenti:'', vista:query.vista==='continuita'?'continuita':''};
  for (const [key, values] of Object.entries({ bisogno:Object.keys(needs), nodo:hosts, utenti:users }))
    if (values.includes(query[key])) filters[key] = query[key];
  const options = (key, values) => values.map(v => `<option value="${esc(v)}"${filters[key]===v?' selected':''}>${esc(v)}</option>`).join('');
  const controls = `<form class="svc-controls" role="search" aria-label="Filtra i servizi">
<div class="chips">${Object.entries(needs).map(([id,[label,symbol]]) => `<button type="button" class="chip" data-need="${id}" aria-pressed="${filters.bisogno===id}">${icon(symbol)} ${label}</button>`).join('')}</div>
<label>Nome, attività o alternativa<input type="search" name="q" value="${esc(filters.q)}" placeholder="Es. OCR, foto, cantiere"></label>
<label>Macchina<select name="nodo"><option value="">Tutte</option>${options('nodo',hosts)}</select></label>
<label>Pubblico<select name="utenti"><option value="">Tutti</option>${options('utenti',users)}</select></label>
<button type="button" class="btn" data-clear>Azzera filtri</button></form>`;
  const card = r => `<article class="card svc-card">
<div class="eyebrow">${esc(r.e.audience)} · ${esc(r.hosts.join(', ') || (r.e.external?'Fornitore esterno':'Nodo non indicato'))}</div>
<h2>${entity(idx,r.e.id)}</h2><p>${esc(r.e.oneLine)}</p>
<p class="small muted">${esc(r.e.external?'Richiede il fornitore esterno':remote[r.e.remote])}</p>${r.e.status.decision || r.e.status.realization ? dims(r.e.status,{compact:true}) : ''}${r.e.status.realization?'':'<span class="small muted">Realizzazione da verificare</span>'}
<a class="small" href="${href('e/'+r.e.id)}">Esempio e dipendenze di ${esc(r.e.name)} →</a></article>`;
  const html = `${ctxbar([['Esplora','esplora'],['Servizi']])}
${phead({eyebrow:'Servizi locali ed esterni',title:'Che cosa vuoi fare?',lead:'Parti da un’esigenza o cerca una tecnologia. Apri la scheda per seguire i dati e verificare quali funzioni dipendono dalla stessa macchina.'})}
${sankey(rows)}${controls}
<div class="svc-mode"><div class="seg"><button type="button" data-view="">Catalogo</button><button type="button" data-view="continuita">Continuità e copie</button></div><span role="status" class="small"></span><a href="#esplora/servizi">Tabella completa</a></div>
<div id="svc-list"></div>`;
  return { title:'Catalogo dei servizi', html, mount(root) {
    const form = root.querySelector('.svc-controls');
    function update(save=true) {
      if(save) app.setQuery(filters);
      form.querySelectorAll('[data-need]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.need===filters.bisogno)));
      root.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===filters.vista)));
      const selected = selectServices(rows,filters);
      root.querySelector('.svc-mode [role=status]').textContent = selected.length+' servizi su '+rows.length;
      root.querySelector('#svc-list').innerHTML = !selected.length ? '<p>Nessun risultato. Prova a rimuovere un filtro.</p>' :
        filters.vista ? matrix(idx,selected,base,outage) : `<div class="svc-cards">${selected.map(card).join('')}</div>`;
    }
    form.onsubmit = ev => ev.preventDefault();
    form.oninput = ev => { filters[ev.target.name]=ev.target.value; update(); };
    form.querySelector('[data-clear]').onclick = () => {
      filters.bisogno='';
      for(const k of ['q','nodo','utenti']) form.elements[k].value=filters[k]='';
      update();
    };
    form.querySelectorAll('[data-need]').forEach(b=>b.onclick=()=>{filters.bisogno=filters.bisogno===b.dataset.need?'':b.dataset.need; update();});
    root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{ filters.vista=b.dataset.view; update(); });
    update(false);
  }};
}
