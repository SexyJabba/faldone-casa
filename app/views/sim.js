import { bars } from '../lib/charts.js';
import { badge, esc, href, phead, ctxbar, st } from '../ui.js';
import { simulate, ST, ST_LABEL, diff } from '../lib/sim.js';

const ORDER = { blocked: 0, unknown: 1, degraded: 2, on_demand: 3, available: 4 };

export function scenarioFromQuery(q) {
  const list = (k) => (q[k] ? q[k].split(',').filter(Boolean) : []);
  const events = [
    ...list('cut').map(id => ({ type:'cut', id })), ...list('f').map((id) => ({ type: 'fail', id })), ...list('o').map((id) => ({ type: 'off', id })), ...list('on').map((id) => ({ type: 'on', id })),
    ...list('a').map((id) => ({ type: 'assumeTest', id })), ...list('af').map((id) => ({ type: 'assumeFact', id })),
    ...list('c').map((x) => { const [id, state] = x.split(':'); return { type: 'copy', id, state }; }),
  ];
  if (q.ha === '1') events.push({ type: 'haActive', id: 'CLUSTER' });
  return { events };
}
export function queryFromScenario(sc) {
  const pick = (t) => sc.events.filter((e) => e.type === t).map((e) => e.id);
  return { cut: pick('cut'), f: pick('fail'), o: pick('off'), on: pick('on'), a: pick('assumeTest'), af: pick('assumeFact'), c: sc.events.filter((e) => e.type === 'copy').map((e) => `${e.id}:${e.state}`), ha: sc.events.some((e) => e.type === 'haActive') ? '1' : '' };
}

export function simView(app) {
  const { core, idx } = app;
  const sc = scenarioFromQuery(app.query);
  const html = `${ctxbar([['Usa e risolvi', 'emergenza'], ['Simulatore']])}
<a href="#flottalab/impatto">FlottaLab · Impatto operativo →</a>${phead({ eyebrow: '<span class="simtag">Simulazione</span>', title: 'Sala di controllo', lead: 'Combina guasti e ripristini. Il modello 4.4 calcola gli effetti senza eseguire comandi o leggere l’impianto reale.' })}
<div id="simdash" tabindex="-1" class="card"></div><div class="simgrid"><div id="simctl"></div><div id="simres"></div></div>`;
  return {
    title: 'Simulatore', html, keepScroll: true,
    mount: (root) => {
      let scen = sc;
      const ctl = root.querySelector('#simctl'), res = root.querySelector('#simres');

      const has = (type, id) => scen.events.some((e) => e.type === type && e.id === id);
      const set = (type, id, on) => { scen = { events: scen.events.filter((e) => !(e.type === type && e.id === id)).concat(on ? [{ type, id }] : []) }; };
      const nodeState = (e) => (has('fail', e.id) ? 'fail' : has('off', e.id) ? 'off' : has('on', e.id) ? 'on' : 'base');
      let reference = scenarioFromQuery(Object.fromEntries(Object.entries(app.query).filter(([k]) => k.startsWith('ref_')).map(([k,v]) => [k.slice(4),v])));
      let filter = 'all';
      const dash = root.querySelector('#simdash');
      const update = () => {
        const active = document.activeElement;
        const attrs = ['data-action','data-id','data-change','data-i'].filter(k => active?.hasAttribute(k));
        const lookup = attrs.map(k => '[' + k + '="' + CSS.escape(active.getAttribute(k)) + '"]').join('');
        const expanded = [...ctl.querySelectorAll('details')].map(d => d.open);
        const name = ctl.querySelector('#scname')?.value || '';
        app.setQuery({ ...queryFromScenario(scen), ...Object.fromEntries(Object.entries(queryFromScenario(reference)).map(([k,v]) => ['ref_' + k, v])) });
        renderCtl(); renderRes();
        ctl.querySelectorAll('details').forEach((el,i) => { if (i < expanded.length) el.open = expanded[i]; });
        ctl.querySelector('#scname').value = name;
        if (lookup) (root.querySelector(lookup) || dash).focus({preventScroll:true});
      };
      const label = id => idx.any(id)?.name || id;
      const eventLabel = e => {
        if (e.type === 'cut') {
          const link = core.relations.find(r => r.id === e.id);
          const links = link && idx.out(link.fromId, 'connected_to').filter(r=>r.toId==='SW');
          return link ? 'Rete interrotta · ' + link.fromId + (links.length > 1 ? ' (' + (links.indexOf(link)+1) + '/' + links.length + ')' : '') : 'Collegamento da verificare';
        }
        const state = { fail:'guasto', off:'spento', on:'acceso', assumeTest:'prova ipotizzata', assumeFact:'dato ipotizzato', haActive:'HA ipotizzata',
          copy: ({missing:'assente', stale:'obsoleta', untested:'mai provata'})[e.state] || 'copia' };
        return label(e.id) + ' · ' + state[e.type];
      };
      function renderDash(sim, counts, changedServices) {
        const control = e => {
          const s = sim.status(e.id);
          const isNode = e.kind === 'node';
          const active = nodeState(e);
          const onDemand = ['on_demand','manual'].includes(e.power);
          const next = isNode ? (onDemand ? {base:'Accendi', on:'Guasto', fail:'Ripristina'} : {base:'Guasto', fail:'Spegni', off:'Ripristina'})[active] : active === 'base' ? 'Guasto' : 'Ripristina';
          const name = e.id === 'SW' ? 'Switch' : e.name;
          return `<button type="button" class="fault-point fault-${s.status}" data-action="${isNode?'cycle':'fault'}" data-id="${e.id}" aria-pressed="${active!=='base'}" title="${esc(e.title || e.oneLine)}">
          <strong>${esc(name)}</strong> <small>${esc(active==='off'?'Spento':active==='fail'?'Guasto':ST_LABEL[s.status])} → ${next || 'Ripristina'}</small></button>`;
        };
        const group = list => list.map(control).join('');
        const nodes = core.entities.filter(e=>e.kind==='node');
        const branch = node => {
          const children = idx.in(node.id,'hosted_on').map(r=>idx.get(r.fromId));
          const links = idx.out(node.id,'connected_to').filter(r=>r.toId==='SW');
          const cut = links.length && links.every(r=>has('cut',r.id));
          return `<div class="fault-branch"><div>${control(node)}
          ${links.length ? `<button type="button" class="chip" data-action="isolate" aria-pressed="${!!cut}" data-id="${node.id}">${cut?'Ricollega':'Isola'} ${esc(node.name)}</button>` : ''}</div>
          <div class="fault-leaves">${group(children)||esc(node.title || node.oneLine)}</div></div>`;
        };
        dash.innerHTML = `<div class="fault-toolbar">
          <label class="f">Scenari tipici<select data-change="faultpreset"><option value="">Scegli per sostituire gli eventi</option>${core.scenarios.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('')}</select></label>
          <button type="button" class="btn" data-action="pin">Usa come confronto</button>
          <button type="button" class="btn" data-action="reset">Azzera</button>
          <button type="button" class="btn" data-action="sharesim">Copia link</button>
          <button type="button" class="btn" data-action="jumpSave">Salva</button>
          <button type="button" class="btn" data-action="jumpres">Esiti ↓</button></div>
          <div class="fault-pair"><div><strong>Prima</strong> ${reference.events.map(e=>esc(eventLabel(e))).join(' • ') || 'Riferimento del progetto'}
          ${reference.events.length?'<button type="button" class="chip" data-action="unpin">Usa il riferimento</button>':''}</div>
          <div><strong>Dopo</strong> ${scen.events.map((e,i)=>`<button type="button" class="chip" data-action="undoEvent" data-i="${i}" aria-label="Rimuovi ${esc(eventLabel(e))}">${esc(eventLabel(e))} ×</button>`).join(' ') || 'Riferimento del progetto'}</div></div>
          <div role="status" class="small">${changedServices.size} servizi con variazioni di stato o accesso. ${scen.events.length?'Rimuovi un evento con × per simulare il recupero.':''}</div>
          <div class="fault-counters">${counts.map(([k,n,prev])=>`<button class="fault-${k}" type="button" data-action="faultfilter" data-id="${k}" aria-pressed="${filter===k}">${ST_LABEL[k]}<span>${prev} → <b>${n}</b></span></button>`).join('')}</div>
          <h2>Mappa dei guasti</h2>
          <p class="small muted">Seleziona un componente per applicare l’azione indicata dopo la freccia. Ogni ramo raggruppa una macchina con i servizi e i dischi ospitati. «Isola» interrompe tutti i suoi collegamenti allo switch nel modello di accesso e voto.</p>
          <div class="fault-infra">${group(core.entities.filter(e=>['SW','GRID','WAN1','WAN2','R5G','PS-RACK'].includes(e.id)))}</div>
          <div class="fault-tree">${nodes.filter(e=>e.vote).map(branch).join('')}</div>
          <details id="fault-extra"><summary>Altre macchine, Vito, radio, servizi esterni e archivi</summary>
          <div class="fault-tree">${nodes.filter(e=>!e.vote).map(branch).join('')}</div>
          <div class="fault-infra">${group(core.entities.filter(e=>['device','network','service','storage'].includes(e.kind)&&!idx.out(e.id,'hosted_on').length&&!['SW','GRID','WAN1','WAN2','R5G','PS-RACK'].includes(e.id)))}</div></details>`;
      }
      function renderCtl() {
        const tests = core.tests.filter((t) => core.relations.some((r) => r.condition && JSON.stringify(r.condition).includes(`"${t.id}"`)));
        const facts = [...new Set(core.relations.flatMap((r) => (r.condition ? (JSON.stringify(r.condition).match(/"factKnown":"([^"]+)"/g) || []).map((m) => m.split('"')[3]) : [])))];
        const copies = core.entities.filter((e) => e.kind === 'copy' && ['backup', 'offsite', 'offline'].includes(e.mechanism));
        ctl.innerHTML = `<h2>Controlli avanzati</h2>
<a href="#costi">Consumi e costi →</a>
<details><summary>Stato delle copie</summary><div class="toggles">${copies.map((c) => { const cur = scen.events.find((e) => e.type === 'copy' && e.id === c.id)?.state || ''; return `<label class="f">${esc(c.name)}<select data-change="copystate" data-id="${c.id}"><option value="">come da progetto</option><option value="stale"${cur === 'stale' ? ' selected' : ''}>obsoleta</option><option value="missing"${cur === 'missing' ? ' selected' : ''}>assente</option><option value="untested"${cur === 'untested' ? ' selected' : ''}>mai provata</option></select></label>`; }).join('')}</div></details>
<details${scen.events.some((e) => e.type.startsWith('assume') || e.type === 'haActive') ? ' open' : ''}><summary>Ipotesi (non sono fatti)</summary>
<p class="small muted">Servono per vedere che cosa cambierebbe se una prova fosse superata o un dato fosse noto. Sono marcate come ipotesi nei risultati e non modificano il progetto.</p>
<div class="toggles">${tests.map((t) => `<button type="button" class="toggle off" data-action="assume" data-id="${t.id}" aria-pressed="${has('assumeTest', t.id)}"><span><strong>Supponi superato: ${esc(t.name)}</strong><small>${esc(t.criterion)}</small></span></button>`).join('')}
${facts.map((f) => `<button type="button" class="toggle off" data-action="assumefact" data-id="${f}" aria-pressed="${has('assumeFact', f)}"><span><strong>Supponi sufficiente: ${esc(f.replace('.', ' · '))}</strong><small>${esc(idx.get(f.split('.')[0])?.facts?.[f.split('.')[1]]?.note || '')}</small></span></button>`).join('')}
<button type="button" class="toggle off" data-action="ha" aria-pressed="${has('haActive', 'CLUSTER')}"><span><strong>Supponi HA attiva</strong><small>Nel riferimento l'HA non è attiva finché manca evidenza.</small></span></button></div></details>
<details><summary>Scenari salvati su questo dispositivo</summary><p class="small muted">Restano nel browser. «Confronta» usa gli eventi salvati come punto di partenza.</p>
<label class="f">Nome<input type="text" id="scname" maxlength="80" placeholder="es. Natale senza M2"></label><p><button class="btn" type="button" data-action="savesc">Salva questo scenario</button></p>
<ul class="list">${app.data.scenarios.map((s, i) => `<li><button class="chip" type="button" data-action="loadsc" data-i="${i}">${esc(s.name)}</button> <button class="chip" type="button" data-action="compare" data-i="${i}">Confronta</button> <button class="chip" type="button" data-action="delsc" data-i="${i}" aria-label="Elimina ${esc(s.name)}">×</button></li>`).join('') || '<li class="muted small">Nessuno.</li>'}</ul></details>`;
      }
      function chain(sim, r, depth = 0, seen = new Set()) {
        if (!r.cause || depth > 4 || seen.has(r.cause)) return '';
        seen.add(r.cause);
        const c = sim.status(r.cause);
        const first = c.reasons.find((x) => x.status === c.status);
        if (!first) return '';
        return `<li>${esc(idx.get(r.cause)?.name || r.cause)}: ${esc(first.text)}${first.why?.length ? ` <span class="small muted">(${esc(first.why.join('; '))})</span>` : ''}<ul>${chain(sim, first, depth + 1, seen)}</ul></li>`;
      }
      function renderRes() {
        const sim = simulate(idx, scen);
        const q = sim.quorum;
        const base = simulate(idx, reference);
        const svcs = core.entities.filter(e=>e.kind==='service');
        const changed = new Set(diff(base, sim, core.entities.map(e=>e.id)).map(d=>d.id));
        const affected = new Set(svcs.filter(e=>changed.has(e.id)||['remote','local'].some(k=>sim.access(e.id)[k]?.status!==base.access(e.id)[k]?.status)).map(e=>e.id));
        const sorted = svcs.map(e=>({e,s:sim.status(e.id)})).sort((a,b)=>Number(affected.has(b.e.id))-Number(affected.has(a.e.id))||ORDER[a.s.status]-ORDER[b.s.status]);
        const counts = Object.keys(ORDER).map(k=>[k,sorted.filter(x=>x.s.status===k).length,svcs.filter(e=>base.status(e.id).status===k).length]);
        const visible = sorted.filter(({e,s})=>filter==='all'||(filter==='changed'?affected.has(e.id):filter===s.status));
        const audiences = [...new Set(svcs.filter(e=>affected.has(e.id)).map(e=>e.audience).filter(Boolean))];
        const extra = dash.querySelector('#fault-extra')?.open;
        renderDash(sim, counts, affected);
        dash.querySelector('#fault-extra').open = !!extra;
        const missing = [...new Set(sorted.flatMap((x) => x.s.reasons.filter((r) => r.status === ST.UNKNOWN).flatMap((r) => [r.text, ...(r.why || [])])))].filter((t) => /non ancora eseguito|dato mancante|non documentat|non determinabil|n\.d\./.test(t));
        const procs = core.procedures.filter((p) => p.entities.some((id) => scen.events.some((e) => e.id === id) || changed.has(id)));
        const datasets = core.entities.filter((e) => e.kind === 'dataset' && (sim.status(e.id).status !== ST.AVAILABLE || changed.has(e.id) || sim.protection(e.id).copies.some(c=>changed.has(c.id)||scen.events.some(ev=>ev.id===c.id))));
        const vote = (m) => `<span class="vote ${({ hub: '', maybe: 'maybe', isolated: 'iso', down: 'down' })[q.members[m]]}" title="${esc(m)}: ${({ hub: 'collegato', maybe: 'incerto', isolated: 'isolato', down: 'fermo' })[q.members[m]]}"></span>`;
        res.innerHTML = `<h2 tabindex="-1">Conseguenze sui servizi</h2>
<p>${audiences.length?'Ambiti e utenti con variazioni di stato o accesso · '+audiences.map(esc).join(', '):'Nessuna variazione di stato o accesso ai servizi.'}</p>
<p class="small muted">Lo stato riguarda il funzionamento del servizio nel modello. I percorsi di accesso si valutano a parte. Una variazione può anche essere un miglioramento.</p>
<div class="chips">${[['all','Tutti'],['changed','Solo variazioni'],...Object.entries(ST_LABEL)].map(([k,t])=>`<button type="button" class="chip" data-action="listfilter" data-id="${k}" aria-pressed="${filter===k}">${esc(t)}</button>`).join('')}</div>
<p role="status">${visible.length} servizi su ${svcs.length} · prima → dopo</p>
${visible.map(({e,s})=>{
  const main = s.reasons.filter(r=>r.status!==ST.AVAILABLE);
  const routes = sim.access(e.id), before = base.access(e.id);
  const reserve = idx.out(e.id,'recovers_on');
  return `<div class="result ${affected.has(e.id)?'changed':''}"><div class="rh"><a href="${href('e/'+e.id)}"><strong>${esc(e.name)}</strong></a> <span>${st(base.status(e.id).status)} → ${st(s.status)}</span></div>
  <div class="small muted">${esc(e.audience||'Destinatari da verificare')}${reserve.length?' · Riserva prevista '+reserve.map(r=>esc(label(r.toId))).join(', ')+' (subentro condizionato)':''}</div>
  ${main.length?`<details${affected.has(e.id)?' open':''}><summary>Perché</summary><ul>${main.map(r=>`<li>${esc(r.text)}${r.why?.length?`<ul>${r.why.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}${r.cause?`<ul>${chain(sim,r)}</ul>`:''}</li>`).join('')}</ul></details>`:''}
  ${['local','remote'].map(k=>{
    const route = routes[k];
    if(!route || (k==='local' && route.status===ST.AVAILABLE && before[k].status===route.status)) return '';
    return `<p class="small">${k==='local'?'Percorso locale':'Da fuori casa'} · ${st(before[k].status)} → ${st(route.status)} ${esc(route.reasons.map(r=>r.text).join(' · '))}</p>`;
  }).join('')}
  <details><summary>Attività e dipendenze</summary><ul>${sim.impact(e.id).map(i=>`<li>${esc(i.text)}</li>`).join('') || `<li>${esc(e.oneLine)}</li>`}</ul>
  ${idx.out(e.id).filter(r=>['depends_on','hosted_on'].includes(r.type)).map(r=>`<a class="chip" href="${href('e/'+r.toId)}">${esc(label(r.toId))} · ${esc(ST_LABEL[sim.status(r.toId).status])}</a>`).join(' ')}</details></div>`;
}).join('')}
`;
        ctl.insertAdjacentHTML("beforeend", `<div class="card"><h2 style="margin-top:0;font-size:1.05rem">Quorum del nucleo</h2>
<div class="quorum" aria-hidden="true">${Object.keys(q.members).map(vote).join('')}</div>
<p>${q.hubQuorum === true ? badge('available', 'Quorum presente') : q.hubQuorum === null ? badge('unknown', 'Quorum incerto') : badge('blocked', 'Quorum assente')} Partizione principale: <strong>${q.min}${q.max > q.min ? `–${q.max}` : ''} voti</strong> su ${q.total}; ne servono ${q.need}.${q.isolated.length ? ` Isolati: ${q.isolated.map(esc).join(', ')} (1 voto ciascuno, senza quorum).` : ''}${q.hubMaybe.length ? ` Incerti: ${q.hubMaybe.map(esc).join(', ')}.` : ''}</p>
<p class="small muted">I voti si contano per partizione connessa, non sommando le macchine accese. Il quorum dice se il gruppo può decidere; non prova che i servizi possano ripartire. Senza quorum, i guest già avviati non HA continuano secondo la documentazione Proxmox, ma non si possono avviare né spostare; il comportamento con HA attiva dipende dal fencing, non documentato.</p></div>
<details><summary>Distribuzione dei servizi</summary>${bars('Servizi · prima e dopo', counts.flatMap(([k,n,prev]) => [{label: ST_LABEL[k] + ' · prima',value:prev},{label: ST_LABEL[k] + ' · dopo',value:n}]), 'servizi')}</details>
${datasets.length ? `<h2 style="font-size:1.1rem">Dati coinvolti</h2>${datasets.map((d) => { const p = sim.protection(d.id); return `<div class="result"><div class="rh"><a href="${href('e/' + d.id)}"><strong>${esc(d.name)}</strong></a> ${st(p.verdict.status)}</div><p class="small">${esc(p.verdict.text)}</p><details><summary>Originale e copie</summary>${st(base.status(d.id).status)} → ${st(p.original.status)}<ul>${p.copies.map(c=>`<li><a href="${href('e/'+c.id)}">${esc(c.name)}</a> ${st(c.status)} · ${esc(c.readiness.text)} · ${esc(c.sameDomain.text)}</li>`).join('')}</ul></details></div>`; }).join('')}` : ''}
${missing.length ? `<h2 style="font-size:1.1rem">Informazioni mancanti per decidere</h2><ul>${missing.slice(0, 12).map((m) => `<li>${esc(m)}</li>`).join('')}</ul><p class="small"><a href="${href('contribuisci')}">Domande aperte e prove da eseguire</a></p>` : ''}
${procs.length ? `<h2 style="font-size:1.1rem">Procedure pertinenti</h2><ul>${procs.map((p) => `<li><a href="${href('procedura/' + p.id)}">${esc(p.symptom)}</a></li>`).join('')}</ul>` : ''}
<p><a class="btn" href="${href('mappa?' + new URLSearchParams(Object.entries({ sim: '1', f: queryFromScenario(scen).f.join(','), o: queryFromScenario(scen).o.join(','), on: queryFromScenario(scen).on.join(',') }).filter(([, v]) => v)))}">Mappa di guasti e accensioni (senza ipotesi o isolamenti)</a> <button class="btn ghost" type="button" data-action="sharesim">Copia collegamento allo scenario</button></p>`);
      }
      app.on('cycle', (el) => {
        const e = idx.get(el.dataset.id);
        const onDemand = e.power === 'on_demand' || e.power === 'manual';
        const s = nodeState(e);
        scen = { events: scen.events.filter((x) => !(['fail', 'off', 'on'].includes(x.type) && x.id === e.id)) };
        const next = onDemand ? { base: 'on', on: 'fail', fail: 'base' }[s] : { base: 'fail', fail: 'off', off: 'base' }[s];
        if (next && next !== 'base') scen.events.push({ type: next, id: e.id });
        update();
      });
      app.on('fault', el=>{
        const id = el.dataset.id;
        const active = nodeState({id});
        scen = {events:scen.events.filter(e=>e.id!==id)};
        if (active==='base') scen.events.push({type:'fail',id});
        update();
      });
      app.on('isolate', el=>{
        const ids = idx.out(el.dataset.id,'connected_to').filter(r=>r.toId==='SW').map(r=>r.id);
        const restore = ids.every(id=>has('cut',id));
        ids.forEach(id=>set('cut',id,!restore));
        update();
      });
      app.on('undoEvent', el=>{scen={events:scen.events.filter((_,i)=>i!==Number(el.dataset.i))};update();});
      app.on('pin', ()=>{reference=structuredClone(scen);update();});
      app.on('unpin', ()=>{reference={events:[]};update();});
      app.on('compare', el=>{reference={events:structuredClone(app.data.scenarios[+el.dataset.i].events)};update();dash.focus();});
      const jump = ()=>res.querySelector('h2').focus();
      app.on('faultfilter', el=>{filter=el.dataset.id;update();jump();});
      app.on('listfilter', el=>{filter=el.dataset.id;update();});
      app.on('jumpres', jump);
      app.on('jumpSave', ()=>{
        const field=ctl.querySelector('#scname');
        field.closest('details').open=true;
        field.focus();
      });
      app.on('faultpreset', el=>{if(el.value){scen={events:structuredClone(core.scenarios.find(s=>s.id===el.value).events)};filter='all';update();}});
      app.on('reset', ()=>{scen={events:[]};reference={events:[]};filter='all';update();app.toast('Situazione di riferimento');});
      app.on('assume', (el) => { set('assumeTest', el.dataset.id, !has('assumeTest', el.dataset.id)); update(); });
      app.on('assumefact', (el) => { set('assumeFact', el.dataset.id, !has('assumeFact', el.dataset.id)); update(); });
      app.on('ha', () => { set('haActive', 'CLUSTER', !has('haActive', 'CLUSTER')); update(); });
      app.on('copystate', (el) => { scen = { events: scen.events.filter((x) => !(x.type === 'copy' && x.id === el.dataset.id)).concat(el.value ? [{ type: 'copy', id: el.dataset.id, state: el.value }] : []) }; update(); });
      app.on('savesc', () => { const n = root.querySelector('#scname').value.trim() || `Scenario ${app.data.scenarios.length + 1}`; app.data.scenarios.push({ name: n, events: scen.events }); app.persist(); update(); app.toast('Scenario salvato su questo dispositivo'); });
      app.on('loadsc', (el) => { scen = { events: structuredClone(app.data.scenarios[+el.dataset.i].events) }; update(); });
      app.on('delsc', (el) => { app.data.scenarios.splice(+el.dataset.i, 1); app.persist(); update(); });
      app.on('sharesim', () => navigator.clipboard ? navigator.clipboard.writeText(location.href).then(() => app.toast('Collegamento copiato'), () => app.toast('Copia il collegamento dalla barra degli indirizzi')) : app.toast('Copia il collegamento dalla barra degli indirizzi'));
      renderCtl(); renderRes();
    },
  };
}
