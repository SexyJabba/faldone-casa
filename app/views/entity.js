import {configurazione} from './configurazione.js';
import { daSchede } from '../lib/letture.js';
import { statoProgetto, badge, esc, href, phead, ctxbar, st, ev, kind, mech, factValue, srcLinks, table, icon } from '../ui.js';
import { lockForm, bindLock } from './vault.js';
import { REL_LABEL, walk } from '../lib/model.js';
import { egoGraph } from '../lib/viz.js';
import { simulate, ST, ST_LABEL, sharesDomain, copyReadiness, diff } from '../lib/sim.js';

import { guide } from '../lib/service-guide.js';
import { deviceSvg, deviceKind, hasCutaway } from '../lib/deviceviz.js';
import { describeSlots, powerOf } from '../lib/rack.js';
import { rackDefs, faceplate } from '../lib/rackviz.js';

function powerNote(core, id) {
  const p = core.energy?.profiles.find(x => x.id === id);
  return p ? `<p class="small">Stima 4.4 per ${esc(id)} · ${p.idleW} W a riposo e ${p.loadW} W sotto carico per l’intera macchina. <a href="#costi">Calcola il costo</a></p>` : '';
}

function hardwareView(core, idx, e) {
  const slot = core.rack?.slots.find(s => s.entities?.includes(e.id));
  const k = deviceKind(e), h = e.hardware;
  let image = '';
  if (k) {
    image = `<a href="#esplora/postazioni?u=${e.id}${hasCutaway(k)?'&amp;open=1':''}">${deviceSvg({id:e.id,sub:e.title,kind:k,power:powerOf(e)},{w:165})}${hasCutaway(k)?'Apri lo spaccato':'Vedi la postazione'}</a>`;
  } else if (slot) {
    const piece = describeSlots(core.rack,idx.get,{relations:core.relations}).find(s=>s.entities?.includes(e.id));
    image = `<a href="#esplora/rack?u=${slot.id}${e.kind==='node'?'&amp;e='+e.id+'&amp;open=1':''}"><svg aria-hidden="true" width="300" viewBox="0 0 300 ${piece.u*22}">${rackDefs('hw')}${faceplate('hw',piece)}</svg>${e.kind==='node'?'Apri i componenti':'Vedi nel rack'}</a>`;
  }
  const specs = [['RAM', 'ram'],['Core','cores']].map(([label,key])=>{
    const f = h?.[key];
    if(!Number.isFinite(f?.value)) return '';
    const max = Math.max(...core.entities.map(n=>Number(n.hardware?.[key]?.value)||0));
    return `${label} · ${factValue(f)} (massimo censito ${max}${f.unit?' '+esc(f.unit):''})<div class="svc-meter" aria-hidden="true"><span style="width:${100*f.value/max}%"></span></div>`;
  }).join('');
  const power = powerNote(core,e.id);
  if (!image && !h && !power) return '';
  return `<section class="svc-machine">${image}<div><h2>${esc(h?.platform?.value || e.name)}</h2>
  ${h?'<p>'+factValue(h.cpu)+'</p>':''}${specs}
  ${e.inventory?.length?`<a href="#inventario?u=${e.id}">Componenti in inventario</a> · `:''}
  ${e.kind==='node'?`<a href="#esplora/macchine?cmp=${e.id}">Confronta le macchine</a>`:''}
  ${power}${image?'<p class="small muted">Disegno indicativo del progetto. Le spie seguono il piano di accensione.</p>':''}</div></section>`;
}

function useCase(idx, e, base, link) {
  const [,example,alternative] = guide[e.id] || [];
  const host = idx.out(e.id,'hosted_on')[0]?.toId;
  const data = idx.out(e.id,'depends_on').filter(r=>idx.get(r.toId)?.kind==='dataset');
  return `<section class="svc-example"><h2>Un esempio d’uso</h2><p>${esc(example || e.title)}</p>
  ${alternative?`<p class="small">Confronto possibile per funzioni simili · ${esc(alternative)}. È un riferimento editoriale, senza valutazione di equivalenza.</p>`:''}
  ${host?`<p>Nodo indicato nel modello · ${link(host)}${e.id==='OPENCLAW'?' (fonti discordanti, da verificare)':''} · <a href="#servizi?nodo=${host}">Altri servizi sul nodo</a></p>${powerNote(idx.core,host)}`:''}
  ${data.length?`<h3>Dal servizio alle copie</h3><p class="small">Le frecce collegano servizio, dati e protezioni previste. Apri una copia per verificarne lo stato.</p>${data.map(({toId})=>{
    const copies=base.protection(toId).copies;
    return `<div class="svc-data">${esc(e.name)} → ${link(toId)} → ${copies.map(c=>link(c.id)).join(' ') || 'nessuna protezione censita'}</div>`;
  }).join('')}`:''}
  <a href="#servizi?vista=continuita&amp;q=${e.id}">Verifica continuità e copie</a> · <a href="#servizi">Catalogo dei servizi</a></section>`;
}

const FACT_LABEL = {
  expectedVotes: 'Voti attesi', quorum: 'Quorum', qdevice: 'QDevice', haActive: 'Alta disponibilità attiva', corosyncPath: 'Percorso Corosync',
  autoOff: 'Spegnimento automatico dopo', backupWindow: 'Finestra di backup', diskCapacity: 'Capacità disco', place: 'Collocazione', rj45: 'Porte RJ45',
  sfp: 'Porte SFP+', poe: 'PoE', maxPower: 'Potenza massima (datasheet)', rj45Assignment: 'Assegnazione porte RJ45', capacity: 'Capacità', autonomy: 'Autonomia',
  upload: 'Upload', quota: 'Traffico SIM', vlanIds: 'VLAN e subnet', rpoTarget: 'RPO obiettivo', rtoTarget: 'RTO obiettivo', devices: 'Dispositivi', mechanism: 'Meccanismo',
  size: 'Volume', nominal: 'Capacità nominale', model: 'Modello', free: 'Spazio libero', interval: 'Intervallo di replica', frequency: 'Frequenza', retention: 'Conservazione',
  lastRestore: 'Ultimo recupero provato', tool: 'Strumento', encryption: 'Cifratura', target: 'Supporto',
};
const label = (k) => FACT_LABEL[k] || k;

export function condText(c, idx) {
  const n = (id) => idx.get(id)?.name || idx.tests.get(id)?.name || id;
  if (!c) return '';
  if (c.all) return c.all.map((x) => condText(x, idx)).join('; ');
  if (c.any) return 'una fra: ' + c.any.map((x) => condText(x, idx)).join(' oppure ');
  if (c.not) return 'non ' + condText(c.not, idx);
  if (c.test) return `collaudo «${n(c.test)}» superato`;
  if (c.quorumAt) return `${n(c.quorumAt)} in una partizione con quorum`;
  if (c.factKnown) { const [e, f] = c.factKnown.split('.'); return `${label(f).toLowerCase()} di ${n(e)} nota e sufficiente`; }
  if (c.decision) return `decisione ${c.decision} ${c.is || 'approvata'}`;
  if (c.entityUp) return `${n(c.entityUp)} in funzione`;
  return '';
}

export async function entity(app, p) {
  const out = entityView(app, p);
  // dati riservati dell'elemento: l'indice pubblico dice solo se esistono
  const box = await app.vault.box();
  if (!out.entityId || !box?.index.entita.includes(out.entityId)) return out;
  const data = await app.vault.ready();
  const rows = data?.entita?.[out.entityId];
  const sec = rows ? `<section class="card privcard" aria-labelledby="h-priv"><h2 id="h-priv">${icon('unlock')} Dati riservati</h2><dl class="kv">${rows.map((r) => `<dt>${esc(r.label)}</dt><dd>${r.value === null ? '<span class="muted">non noto</span>' : esc(r.value)}${r.note ? `<br><span class="small muted">${esc(r.note)}</span>` : ''}</dd>`).join('')}</dl></section>` : lockForm(app, { title: 'Dati riservati di questo elemento', text: 'Indirizzi, porte e altri dettagli sensibili si leggono solo con la password dell\'area riservata.' });
  const mount0 = out.mount;
  return { ...out, html: out.html + sec, mount: (root) => { mount0?.(root); if (!rows) bindLock(app, () => app.go(app.route, { replace: true })); } };
}
function entityView(app, [id]) {
  const { idx, core } = app;
  const e = idx.get(id);
  if (!e) return { title: 'Non trovato', html: `${phead({ title: `Elemento ${id} non trovato` })}<p>Nessun elemento con questo identificativo. <a href="#cerca?q=${encodeURIComponent(id)}">Cerca «${esc(id)}»</a>.</p>` };
  const depth = app.depth;
  const open = (lvl) => (depth === 'intervenire' || (depth === 'approfondire' && lvl === 'approfondire') ? ' open' : '');
  const base = simulate(idx, {});
  const fail = simulate(idx, { events: [{ type: e.power === 'on_demand' || e.power === 'manual' ? 'fail' : 'fail', id }] });
  const name = (x) => idx.get(x)?.name || idx.tests.get(x)?.name || x;
  const link = (x) => `<a href="${href(idx.get(x) ? 'e/' + x : idx.tests.get(x) ? 'realizza/collaudi' : x)}">${esc(name(x))}</a>`;

  // --- che cosa smette di funzionare se manca (simulazione, non osservazione) ---
  const affected = diff(base, fail, core.entities.filter((x) => x.kind === 'service' && x.activities?.length).map((x) => x.id)).filter((d) => d.id !== id);
  const selfImpact = e.kind === 'service' ? fail.impact(id) : [];
  const impacts = [...selfImpact, ...affected.flatMap((d) => fail.impact(d.id).map((i) => ({ ...i, svc: d.id })))];

  const procs = core.procedures.filter((p) => p.entities?.includes(id));
  const issues = core.issues.filter((q) => q.entities?.includes(id) || e.issues?.includes(q.id));
  const tests = core.tests.filter((t) => t.targets?.includes(id));
  const decisions = core.decisions.filter((d) => d.entities?.includes(id));
  const tasks = core.roadmap.tasks.filter((t) => t.entities?.includes(id));

  // --- relazioni ---
  const relOut = idx.out(id).filter((r) => r.type !== 'documented_by');
  const relIn = idx.in(id).filter((r) => r.type !== 'documented_by');
  const relRow = (r, dir) => {
    const other = dir === 'out' ? r.toId : r.fromId;
    const lab = REL_LABEL[r.type]?.[dir === 'out' ? 0 : 1] || r.type;
    return `<div class="rel"><span class="muted small">${esc(lab)}</span> ${link(other)}${r.label ? ` <span class="small muted">${esc(r.label)}</span>` : ''}${r.requirement === 'optional' ? ' <span class="ev">facoltativo</span>' : ''}${r.evidenceKind === 'unknown' ? ` ${ev('unknown')}` : ''}${r.mechanism ? ` <span class="ev">${mech(r.mechanism)}</span>` : ''}${r.condition ? `<br><span class="small">Condizioni: ${esc(condText(r.condition, idx))}</span>` : ''}${r.note ? `<br><span class="small muted">${esc(r.note)}</span>` : ''}</div>`;
  };
  const indirect = [...walk(idx, id, { dir: 'out' })].filter(([, v]) => v.depth > 1);
  const dependents = [...walk(idx, id, { dir: 'in', types: ['hosted_on', 'depends_on', 'stores_on'] })];

  // --- blocchi per tipo ---
  let specific = '';
  if (e.kind === 'service') {
    const acc = base.access(id);
    const rec = idx.out(id, 'recovers_on');
    specific += `<section aria-labelledby="h-use"><h2 id="h-use">Che cosa permette</h2>
<ul>${(e.activities?.length ? e.activities : [{text:e.title}]).map((a) => `<li>${esc(a.text[0].toUpperCase() + a.text.slice(1))}${a.write ? ' <span class="small muted">(scrittura)</span>' : ''}</li>`).join('')}</ul>
<dl class="kv"><dt>Per chi</dt><dd>${esc(e.audience || 'n.d.')}</dd><dt>Percorso locale</dt><dd>${e.external ? 'servizio esterno' : acc.local ? st(acc.local.status) + ' ' + esc(acc.local.reasons.map((r) => r.text).join('; ')) : '—'}</dd>
<dt>Percorso da fuori</dt><dd>${e.external ? 'fornitore esterno' : acc.remote ? st(acc.remote.status) + ' ' + esc(acc.remote.reasons.map((r) => r.text).join('; ') || (e.remote === 'caddy' ? 'attraverso Caddy su S1 e il filtro di M1' : '')) : 'non modellato'}</dd></dl>
<p class="small muted">Stati calcolati dal modello nella situazione di riferimento: non sono osservazioni dell'impianto.</p></section>`;
    if (rec.length || e.facts.rpoTarget) specific += `<section><h2>Subentro e obiettivi di recupero</h2>
${rec.map((r) => `<p>Può ripartire su ${link(r.toId)}${r.manual ? ' (manualmente)' : ''} solo se: <strong>${esc(condText(r.condition, idx))}</strong>.</p>`).join('') || '<p>Nessun subentro previsto: in caso di guasto si attende la macchina o si ripristina dalle copie.</p>'}
${e.facts.rpoTarget ? `<p><strong>RPO ${factValue(e.facts.rpoTarget)}</strong>: al massimo gli ultimi ${esc(e.facts.rpoTarget.value)} minuti di modifiche potrebbero andare persi. <strong>RTO ${factValue(e.facts.rtoTarget)}</strong>: tempo entro cui il servizio dovrebbe tornare. Sono <em>obiettivi di progetto</em>; nessun risultato misurato è registrato.</p>` : ''}</section>`;
  }
  if (e.kind === 'dataset') {
    const pr = base.protection(id);
    const where = idx.out(id, 'stores_on')[0];
    const users = idx.in(id, 'depends_on').map((r) => r.fromId);
    specific += `<section aria-labelledby="h-data"><h2 id="h-data">Dove sta e chi lo usa</h2>
<dl class="kv"><dt>Criticità</dt><dd>${esc(e.criticality || 'n.d.')}</dd><dt>Originale</dt><dd>${where ? link(where.toId) : 'non documentato'}${where?.evidenceKind === 'unknown' ? ' ' + ev('unknown') : ''}</dd><dt>Usato da</dt><dd>${users.map(link).join(', ') || '—'}</dd>
${e.excludedFromBackup ? '<dt>Backup</dt><dd><strong>Escluso dai backup</strong> per scelta di progetto.</dd>' : ''}<dt>Ultimo recupero provato</dt><dd>non documentato</dd></dl></section>
<section aria-labelledby="h-copies"><h2 id="h-copies">Copie e protezioni</h2>
<p class="small muted">Ridondanza, snapshot, sincronizzazione, replica, backup e copia offline sono cose diverse: ognuna protegge da guasti diversi.</p>
${table(['Protezione', 'Tipo', 'Stato della copia', 'Dominio di guasto'], pr.copies.map((c) => [link(c.id), mech(c.mechanism), esc(c.readiness.text), esc(c.sameDomain.text)]), { caption: 'Copie del dato' })}
${pr.copies.filter((c) => ['stesso_archivio', 'stessa_macchina', 'stesso_luogo'].includes(c.sameDomain.level)).length ? `<div class="limit">Un guasto ${esc([...new Set(pr.copies.filter((c) => ['stesso_archivio', 'stessa_macchina', 'stesso_luogo'].includes(c.sameDomain.level)).map((c) => c.sameDomain.level === 'stesso_luogo' ? 'del luogo (incendio, furto)' : c.sameDomain.level === 'stessa_macchina' ? 'della macchina' : 'del disco'))].join(' o '))} può colpire insieme l'originale e: ${pr.copies.filter((c) => ['stesso_archivio', 'stessa_macchina', 'stesso_luogo'].includes(c.sameDomain.level)).map((c) => esc(c.name)).join(', ')}.</div>` : ''}
${pr.copies.every((c) => c.readiness.level !== 'collaudata') ? `<div class="limit">Nessuna copia di questo dato ha un recupero collaudato: finché non c'è una prova, nessuna è un recupero garantito. <a href="${href('realizza/collaudi')}">Prove previste</a>.</div>` : ''}</section>`;
  }
  if (e.kind === 'copy') {
    const ready = copyReadiness(idx, { test: (t) => ({ value: core.testResults.some((r) => r.testId === t && r.outcome === 'superato') ? true : null, reasons: [] }) }, null, e);
    specific += `<section><h2>Che cosa protegge</h2><dl class="kv"><dt>Tipo</dt><dd>${mech(e.mechanism)}</dd><dt>Protegge</dt><dd>${(e.protects || []).map(link).join(', ')}</dd>${e.partial ? `<dt>Perimetro</dt><dd>${esc(e.partial)}</dd>` : ''}<dt>Stato</dt><dd>${esc(ready.text)}</dd></dl></section>`;
  }
  if (e.kind === 'storage') {
    specific += `<section><h2>Archivio</h2><dl class="kv"><dt>Ridondanza</dt><dd>${esc(e.redundancy || 'n.d.')}</dd><dt>Contiene</dt><dd>${idx.in(id, 'stores_on').map((r) => link(r.fromId)).join(', ') || '—'}</dd></dl>
${e.assignments ? `<h3>Assegnazione nel tempo</h3>${table(['Fase', 'Dove', 'Condizione', 'Natura'], e.assignments.map((a) => [esc(a.phase), esc(a.label), a.after ? `dopo il gate della fase <a href="${href('realizza')}">${esc(a.after)}</a>` : '—', ev(a.evidenceKind)]))}<p class="small muted">La stessa unità fisica ha un solo posto per fase: oggi e nel progetto non coincidono.</p>` : ''}</section>`;
  }
  if (e.kind === 'node' || e.kind === 'device') {
    const hosted = idx.in(id, 'hosted_on').map((r) => r.fromId);
    const links = idx.out(id, 'connected_to');
    specific += `<section aria-labelledby="h-role"><h2 id="h-role">Ruolo</h2>
<dl class="kv"><dt>Ruolo di progetto</dt><dd>${esc(e.title || '')}</dd><dt>Ruolo attuale attestato</dt><dd>${e.status.realization === 'installato' ? esc(e.title) : '<span class="muted">non attestato: l\'impianto 4.4 è in attuazione</span>'}</dd>
<dt>Accensione</dt><dd>${({ always: 'sempre acceso', on_demand: 'acceso a richiesta (spento non è guasto)', manual: 'avvio manuale', external: 'servizio esterno' })[e.power] || '—'}</dd>
${e.kind === 'node' ? `<dt>Voto nel cluster</dt><dd>${e.vote ? 'sì, 1 voto su 5' : 'no'}</dd>` : ''}<dt>Luogo</dt><dd>${e.place ? link(e.place) : '<span class="muted">non documentato</span>'}${e.facts.place?.evidenceKind === 'unknown' ? ' ' + ev('unknown') + ' <span class="small muted">' + esc(e.facts.place.note) + '</span>' : ''}</dd>
${hosted.length ? `<dt>Ospita</dt><dd>${hosted.map(link).join(', ')}</dd>` : ''}${links.length ? `<dt>Collegamenti</dt><dd>${links.map((r) => `${link(r.toId)}${r.label ? ` <span class="small muted">(${esc(r.label)})</span>` : ''}${r.evidenceKind === 'unknown' ? ' ' + ev('unknown') : ''}`).join('<br>')}</dd>` : ''}</dl></section>`;
    if (e.hardware) {
      const h = e.hardware;
      specific += `<details${open('intervenire')}><summary>Hardware documentato</summary>
${table(['Voce', 'Valore', 'Natura'], [['Piattaforma', factValue(h.platform), ev(h.platform.evidenceKind)], ['Processore', factValue(h.cpu), ev(h.cpu.evidenceKind)], ['Core / thread', `${factValue(h.cores)} / ${factValue(h.threads)}`, ev(h.cores.evidenceKind)], ['RAM', `${factValue(h.ram)} ${esc(h.ramType.value || '')}`, ev(h.ram.evidenceKind)], ['TDP del processore', `${factValue(h.tdp)} <span class="small muted">— non è il consumo alla presa</span>`, ev(h.tdp.evidenceKind)]])}
${h.disks.length ? table(['Disco', 'Q.tà', 'Funzione', 'Disposizione'], h.disks.map((d) => [esc(d.model) + (d.inventory ? ` <a class="code" href="${href('inventario/' + d.inventory)}">${esc(d.inventory)}</a>` : ''), esc(d.quantity), esc(d.role), esc(d.layout || '—')])) : ''}
${h.devices.length ? table(['Dispositivo', 'Porte', 'Funzione'], h.devices.map((d) => [esc(d.model), esc(d.ports || '—'), esc(d.role || '—')])) : ''}
<p class="small">Fonte: ${srcLinks(h.platform.sourceIds)} · Inventario: ${(e.inventory || []).map((c) => `<a class="code" href="${href('inventario/' + c)}">${esc(c)}</a>`).join(' ') || 'n.d.'}</p></details>`;
    }
  }

  const facts = Object.entries(e.facts || {});
  const ego = egoGraph(idx, id);
  const html = `${ctxbar([['Esplora', 'esplora'], [kind(e.kind), e.kind === 'node' ? 'esplora/macchine' : e.kind === 'service' ? 'esplora/servizi' : ['dataset', 'storage', 'copy'].includes(e.kind) ? 'esplora/dati' : 'esplora'], [e.name]], app.prev && !app.prev.endsWith(`e/${id}`) ? { route: decodeURI(app.prev.slice(1)), label: 'Indietro' } : null)}
<div class="pagecols"><div>
<div class="ehead"><div class="ebadge k-${e.kind}" aria-hidden="true">${esc(e.id.length <= 4 ? e.id : ({ dataset: 'DATI', storage: 'DISCO', copy: 'COPIA', service: 'APP', network: 'RETE', device: 'HW', place: 'LUOGO', cluster: 'PVE', node: e.id.slice(0, 4) })[e.kind])}</div><div>
${phead({ eyebrow: `${kind(e.kind)} · <span class="code">${esc(e.id)}</span>`, title: `${e.name}${e.title && e.title !== e.name ? ' · ' + e.title : ''}`, lead: esc(e.oneLine) })}
${statoProgetto(e.status)}</div></div>
${configurazione(idx,e)}
${['LLM','LLM-M8','S4','OPENWEBUI'].includes(id)?'<div class="q-bar"><a href="#e/M3">M3 · risposta immediata</a><a href="#e/M8">M8 · analisi dei dossier</a><a href="#percorsi/regia-ia">Flusso di Regia</a></div>':''}

${['device','network'].includes(e.kind)?`<a href="#quadro/rete?s=${e.id}">Simula gli effetti di uno spegnimento →</a>`:''}
${daSchede(core, e.cards)}
${(e.limits || []).map((l) => `<div class="limit">${esc(l)}</div>`).join('')}
<div class="actionbar">
${['node', 'service', 'device', 'network', 'storage', 'copy'].includes(e.kind) ? `<a class="btn primary" href="${href('simula?f=' + id)}">Simula indisponibilità</a>` : `<a class="btn primary" href="${href('mappa?s=' + id)}">Vedi in mappa</a>`}
${['node', 'service', 'device', 'network', 'storage', 'copy'].includes(e.kind) ? `<a class="btn" href="${href('mappa?s=' + id)}">Vedi in mappa</a>` : ''}
${procs[0] ? `<a class="btn" href="${href('procedura/' + procs[0].id)}">Procedura: ${esc(procs[0].symptom)}</a>` : ''}
<details class="menu"><summary class="btn ghost">Altre azioni</summary><div class="menu-list" role="group" aria-label="Altre azioni">
${e.kind === 'node' ? `<a href="${href('esplora/macchine?cmp=' + id)}">Confronta con altre macchine</a>` : ''}
<button type="button" data-action="fav" data-id="${esc(id)}" aria-pressed="${app.isFav(id)}"><span class="lbl">${app.isFav(id) ? 'Nei preferiti' : 'Aggiungi ai preferiti'}</span></button>
<button type="button" data-action="copy" data-text="${esc(`${e.id} · ${e.name} — ${location.origin}${location.pathname}#e/${e.id}`)}">Copia riferimento</button>
<a href="${href('contribuisci?e=' + id)}">Prepara una segnalazione</a></div></details></div>

${e.kind === 'service' ? useCase(idx,e,base,link) : ['node','device'].includes(e.kind) ? hardwareView(core,idx,e) : ''}

${impacts.length || e.kind !== 'place' ? `<section aria-labelledby="h-miss"><h2 id="h-miss">Se manca</h2><p class="small"><span class="simtag">Simulazione</span> Calcolato dal modello con ${esc(e.name)} indisponibile; non è un'osservazione.</p>
${impacts.length ? `<ul>${impacts.slice(0, depth === 'capire' ? 6 : 30).map((i) => `<li>${st(i.status)} ${esc(i.text)}${i.svc ? ` <span class="small muted">(${esc(name(i.svc))})</span>` : ''}</li>`).join('')}</ul>${impacts.length > 6 && depth === 'capire' ? `<p class="small"><a href="${href('simula?f=' + id)}">Tutti gli effetti (${impacts.length}) nel simulatore</a></p>` : ''}` : '<p>Nessun servizio d\'uso cambia stato nel modello.</p>'}</section>` : ''}

${ego ? `<section aria-labelledby="h-ego"><h2 id="h-ego">Relazioni a colpo d'occhio</h2>${ego}</section>` : ''}
${specific}
${decisions.length ? `<details><summary>Scelte e compromessi (${decisions.length})</summary>${decisions.map(d=>`<h3><a href="${href('realizza/decisioni/'+d.id)}">${esc(d.title)}</a> · ${esc(d.status.replaceAll('_',' '))}</h3><p>${esc(d.rationale || d.problem)}</p>${d.tradeoffs?`<p class="small">${esc(d.tradeoffs)}</p>`:''}`).join('')}</details>` : ''}

<details${open('approfondire')}><summary>Relazioni (${relOut.length + relIn.length})</summary>
<div class="relgroup">${relOut.length ? `<h3>Da questo elemento</h3>${relOut.map((r) => relRow(r, 'out')).join('')}` : ''}${relIn.length ? `<h3>Verso questo elemento</h3>${relIn.map((r) => relRow(r, 'in')).join('')}` : ''}</div>
${indirect.length ? `<h3>Dipendenze indirette</h3><p>${indirect.map(([x, v]) => `${link(x)} <span class="small muted">(via ${esc(name(v.via.fromId))})</span>`).join(', ')}</p>` : ''}
${dependents.length ? `<h3>Che cosa dipende da qui</h3><p>${dependents.map(([x]) => link(x)).join(', ')}</p>` : ''}</details>

<details${open('intervenire')}><summary>Dati, natura e fonti (${facts.length})</summary>
${facts.length ? table(['Voce', 'Valore', 'Natura', 'Fonte'], facts.map(([k, f]) => [esc(label(k)), `${factValue(f)}${f.note ? `<br><span class="small muted">${esc(f.note)}</span>` : ''}`, ev(f.evidenceKind), srcLinks(f.sourceIds)])) : '<p class="muted">Nessun dato strutturato oltre alle relazioni.</p>'}
<p class="small muted">Date: documento ${esc(core.meta.documentDate)} · modello ${esc(core.meta.modelDate)} · ultima verifica sul campo: nessuna registrata · misura: nessuna.</p></details>
</div>
<aside class="aside" aria-label="Contesto">
<details class="card"><summary>Stato in dettaglio</summary>
<dl class="kv"><dt>Decisione</dt><dd>${esc(e.status.decision || 'non indicata')}</dd><dt>Realizzazione</dt><dd>${esc(e.status.realization?.replaceAll('_',' ') || 'non indicata')}</dd><dt>Osservazione</dt><dd>non rilevato</dd><dt>Visibilità della scheda</dt><dd>pubblica</dd></dl>
${e.status.note ? `<p class="small">${esc(e.status.note)}</p>` : ''}${e.status.sourceIds.length ? `<p class="small">Fonte: ${srcLinks(e.status.sourceIds)}</p>` : ''}</details>
${e.cards.length ? `<div class="card"><h3>Schede</h3><ul class="list">${e.cards.map((c) => `<li><a href="${href(c)}"><span class="code">${esc(c)}</span> ${esc(idx.cards.get(c)?.title || '')}</a></li>`).join('')}</ul></div>` : ''}
${procs.length ? `<div class="card"><h3>Procedure</h3><ul class="list">${procs.map((p) => `<li><a href="${href('procedura/' + p.id)}">${esc(p.symptom)}</a></li>`).join('')}</ul></div>` : ''}
${tests.length ? `<div class="card"><h3>Collaudi</h3><ul class="list">${tests.map((t) => `<li>${esc(t.name)} ${badge(core.testResults.some((r) => r.testId === t.id && r.outcome === 'superato') ? 'available' : 'unknown', core.testResults.some((r) => r.testId === t.id) ? 'registrato' : 'non eseguito')}</li>`).join('')}</ul></div>` : ''}
${decisions.length || tasks.length ? `<div class="card"><h3>Progetto</h3><ul class="list">${decisions.map((d) => `<li><a href="${href('realizza/decisioni/' + d.id)}">${esc(d.title)}</a></li>`).join('')}${tasks.map((t) => `<li><a href="${href('realizza/attivita/' + t.id)}"><span class="code">${esc(t.id)}</span> ${esc(t.title)}</a></li>`).join('')}</ul></div>` : ''}
${issues.length ? `<div class="card"><h3>Questioni aperte</h3><ul class="list">${issues.map((q) => `<li><a href="${href('contribuisci/' + q.id)}">${esc(q.title)}</a></li>`).join('')}</ul></div>` : ''}
</aside></div>`;
  return { title: e.name, html, entityId: e.id };
}
void ST; void ST_LABEL; void sharesDomain;
