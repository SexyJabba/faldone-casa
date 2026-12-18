import { scelte } from '../lib/letture.js';
import { bars } from '../lib/charts.js';
import { esc, href, phead, ctxbar, ev, fmt, table } from '../ui.js';
import { simulate, ST_LABEL } from '../lib/sim.js';
import { powerPlan, serviceShare, autonomyHours, transferTime, toBytes, poolNominal, savings } from '../lib/energy.js';

export function costs(app) {
  const { core } = app;
  const E = core.energy;
  const docRows = () => E.profiles.map((p) => ({ ...p }));
  const tabsKey = app.query.s === 'B' ? 'B' : 'A';
  // due scenari ipotetici confrontabili, separati dai valori del Faldone
  const saved = app.data.energy?.scenarios || {};
  let sc = { A: saved.A || { tariff: E.defaultTariff.value, rows: docRows() }, B: saved.B || { tariff: E.defaultTariff.value, rows: docRows() } };
  if (app.data.energy?.rows && !saved.A) { // migrazione dai valori del calcolatore 4.4
    sc.A = { tariff: app.data.energy.tariff ?? E.defaultTariff.value, rows: docRows().map((r) => ({ ...r, ...(app.data.energy.rows.find((x) => x.id === r.id) || {}) })) };
  }
  const html = `${ctxbar([['Realizza', 'realizza'], ['Costi ed energia']])}<a href="#flottalab/economia">FlottaLab · Piano economico →</a>${phead({ eyebrow: 'Realizza', title: 'Energia e autonomia', lead: 'Confronta due configurazioni, stima i costi e scopri quali servizi risentono di uno spegnimento.' })}
<p><a href="#quadro/rete">Simula uno spegnimento e verifica le conseguenze sui servizi →</a> Prima verifica in sala server. Confronta consumi e richiesta di riscaldamento ora per ora. <a href="#percorsi/calore">Segui il bilancio del calore →</a></p>
${scelte(app.core,[20,11])}
<div class="callout warn"><strong>Stime, non misure</strong>${esc(E.note)}</div>
<div class="seg" role="group" aria-label="Scenario">${['A', 'B'].map((k) => `<button type="button" data-action="esc" data-v="${k}" aria-pressed="${tabsKey === k}">Scenario ${k}</button>`).join('')}</div>
<div id="energy"></div>
<h2>Confronto fra scenari</h2><div id="ecmp"></div>
<h2>Tempo di trasferimento</h2><div class="card"><div class="formgrid">
<label class="f">Quantità<input type="number" min="0" step="0.1" value="2" id="tq" data-input="tcalc"></label>
<label class="f">Unità<select id="tu" data-change="tcalc"><option>TB</option><option>TiB</option><option>GB</option><option>GiB</option></select></label>
<label class="f">Banda (Mbit/s)<input type="number" min="0" step="0.5" value="${E.transfer.defaultUploadMbit}" id="tb" data-input="tcalc"></label>
<label class="f">Efficienza (0–1)<input type="number" min="0.05" max="1" step="0.05" value="${E.transfer.defaultEfficiency}" id="te" data-input="tcalc"></label></div>
<div id="tout" aria-live="polite"></div><p class="small muted">${esc(E.transfer.note)} La banda di 4 Mbit/s è il valore censito della FTTC (${ev('declared')}). Il tempo reale dipende anche da pause, dati che cambiano durante la copia e banda disponibile; la velocità della scheda di rete non dice nulla sulla velocità dei dischi.</p></div>
<h2>Capacità dei pool</h2>${table(['Archivio', 'Dischi', 'Disposizione', 'Nominale calcolata', 'Utile', 'Occupata'], [
    ['Backup WD (M4)', '6 × 1 TB', 'RAIDZ2', `${fmt(poolNominal('raidz2', 6, 1))} TB`, '<span class="muted">n.d.: dipende da filesystem e versioni</span>', '<span class="muted">n.d.</span>'],
    ['Media (M4)', '4 × 2 TB', 'RAIDZ1 (da chiarire)', `${fmt(poolNominal('raidz1', 4, 2))} TB · mirror a coppie: ${fmt(poolNominal('mirror-pairs', 4, 2))} TB`, '<span class="muted">n.d.</span>', '<span class="muted">n.d.</span>'],
    ['P310 (M2)', '1 × 4 TB', 'singolo', `${fmt(poolNominal('single', 1, 4))} TB`, '<span class="muted">n.d.</span>', '<span class="muted">n.d.</span>'],
    ['Drive', '—', 'remoto', '—', '5 TB liberi dichiarati ' + ev('declared'), '<span class="muted">n.d.</span>'],
  ])}<p class="small muted">Nominale = dischi × taglia meno parità. Una copia non è spazio libero; le versioni del backup consumano spazio.</p>
<h2>Self-hosting e abbonamenti</h2><div id="sav"></div>`;
  return {
    title: 'Costi ed energia', html, keepScroll: true,
    mount: (root) => {
      let cur = tabsKey;
      const persist = () => { app.data.energy = { ...(app.data.energy || {}), scenarios: sc }; app.persist(); };
      const sv = structuredClone(app.data.energy?.savings || E.savings);
      const { idx } = app;
      const find = id => root.querySelector('#' + id);
      const tariffCost = (kwh, t) => t.eurYear === null || kwh === null ? 'n.d.' : fmt(kwh * sc[cur].tariff, 2) + ' €';
      const fields = { idleW: 'W a riposo', loadW: 'W sotto carico', hoursOn: 'Ore accese', hoursLoad: 'Ore sotto carico' };
      const hosts = core.relations.filter(r => r.type === 'hosted_on' && idx.get(r.fromId)?.kind === 'service' && E.profiles.some(p => p.id === r.toId));
      const reference = simulate(idx);
      function row(r, i) {
        const name = idx.get(r.id) ? '<a href="' + href('e/' + r.id) + '">' + esc(r.label) + '</a>' : esc(r.label);
        return `<tr>
          <th scope="row">${name}<br><span class="small muted" id="esource${i}"></span>
          ${r.documentedMaxW ? `<br><span class="small">Massimo documentato · scheda tecnica ${fmt(r.documentedMaxW,2)} W</span>` : ''}</th>
          ${Object.entries(fields).map(([k,label]) => `<td><input class="num" type="number" min="0" ${k.startsWith('hours') ? 'max="24"' : ''} step="any" value="${esc(r[k] ?? '')}" data-input="erow" data-i="${i}" data-k="${k}" aria-label="${esc(r.label)} · ${label}"></td>`).join('')}
          <td id="evalue${i}"></td></tr>`;
      }

      function draw() {
        const s = sc[cur];
        find('energy').innerHTML = `<section class="card">
          <div class="formgrid"><label class="f">Tariffa (€/kWh)<input type="number" min="0" step="any" value="${esc(s.tariff ?? '')}" data-input="etariff"></label>
          <div><button class="btn ghost" type="button" data-action="ereset">Ripristina i valori del Faldone</button></div></div>
          <p class="small muted" id="etariffnote"></p>
          <div id="epulse" aria-live="polite"></div>
          <h2>Cosa succede se spengo un nodo?</h2>
          <p>Seleziona uno o più elementi da escludere per l’intero anno. Un secondo tocco ripristina le ore impostate.</p>
          <div class="e-switches">${s.rows.map((r,i) => `<button class="btn" type="button" data-action="epause" data-i="${i}" aria-pressed="${!!r.paused}"><span>${esc(r.label)}</span><strong></strong></button>`).join('')}</div>
          <div id="eimpact" aria-live="polite"></div>
        </section>
        <h2>Profili giornalieri · scenario ${cur}</h2>
        <p>Le ore sotto carico sono comprese nelle ore accese. I valori modificati sono ipotesi locali. La pausa mantiene le impostazioni e azzera le ore nel calcolo.</p>
        <div class="tablewrap" tabindex="0" role="region" aria-label="Profili di consumo"><table><caption class="vh">Profili di consumo</caption><thead><tr><th>Elemento</th>${Object.values(fields).map(k => '<th>'+k+'</th>').join('')}<th>Energia e costo annui</th></tr></thead><tbody>${s.rows.map(row).join('')}</tbody></table></div>
        <p class="small muted">kWh al giorno = (W a riposo × ore a riposo + W sotto carico × ore sotto carico) / 1000. Anno di 365 giorni, mese medio di 365/12 giorni. Costo = kWh × tariffa, senza quote fisse.</p>
        <div class="e-cols" id="egraphs"></div>
        <section class="card"><h2>Quanto pesa un servizio?</h2>
        <p>Il progetto collega i servizi ai nodi, ma manca una misura per processo. Scegli quale percentuale dell’energia del nodo attribuire a un solo servizio. La quota è ipotetica e già compresa nel totale.</p>
        <div class="formgrid"><label class="f">Servizio e nodo<select id="esvc" data-change="edetail">${hosts.map((h,i) => `<option value="${i}">${esc(idx.get(h.fromId).name)} · ${esc(h.toId)}</option>`).join('')}</select></label>
        <label class="f">Quota ipotetica (%)<input type="number" min="0" max="100" step="any" id="eshare" data-input="edetail"></label></div>
        <p id="eallocation" aria-live="polite"></p></section>
        <h2>Quanto dura la batteria?</h2>
        <p>Ipotesi temporanee a carico costante. Ore = energia netta disponibile in uscita (Wh, già al netto di perdite e riserva) / potenza (W). Servono prove reali per verificare durata e limiti di potenza.</p>
        <div class="e-cols">${['UPS','Vito'].map((name,i) => `<section class="card"><h3>${name}</h3>
          <label class="f">Energia utile ${name} (Wh)<input type="number" min="0" step="any" id="ewh${i}" data-input="edetail"></label>
          <label class="f">Carico ${name} (W)<input type="number" min="0" step="any" id="ewatts${i}" data-input="edetail"></label>
          ${i ? '<a href="#ambito/vito">Esplora il Vito →</a>' : '<button type="button" class="chip" data-action="eavg">Copia la media dello scenario</button><p class="small muted">Ipotesi di alimentazione di tutti i profili. Verifica quali apparati sono protetti.</p>'}
          <p id="etime${i}" aria-live="polite"></p></section>`).join('')}</div>`;
        update();
      }

      function details(t) {
        const h = hosts[find('esvc').value];
        if (h) {
          const energy = t.contributions.find(c => c.id === h.toId)?.kwhYear;
          const share = serviceShare(energy,find('eshare').value);
          find('eallocation').innerHTML = `<a href="${href('e/'+h.fromId)}">${esc(idx.get(h.fromId).name)}</a> · ${share === null ? 'Indica una quota tra 0 e 100 e verifica il profilo.' : `<strong>${fmt(share,2)} kWh · ${tariffCost(share,t)}</strong> all’anno su ${fmt(energy,2)} kWh del nodo.`}`;
        }
        for (const i of [0,1]) {
          const hours = autonomyHours(find('ewh'+i).value,find('ewatts'+i).value);
          find('etime'+i).textContent = hours === null ? 'Inserisci due valori positivi.' : 'Autonomia ipotetica · ' + fmt(hours,2) + ' h (' + fmt(hours*60) + ' minuti)';
        }
      }

      function impact(t) {
        const off = t.off.filter(id => idx.get(id));
        if (!t.off.length) return '<p class="small muted">Nessun profilo escluso per spegnimento.</p>';
        const sim = simulate(idx, {events: off.map(id => ({type:'off',id}))});
        const changed = core.entities.filter(e => e.kind === 'service' && sim.status(e.id).status !== reference.status(e.id).status);
        return `<div class="callout sim"><strong>${t.saved === null ? 'Risparmio non calcolabile' : `Pause selezionate · ${fmt(t.saved,1)} kWh e ${tariffCost(t.saved,t)} evitati all’anno`}</strong>
          <p>Confronto con le stesse ore senza pause. Impatto rispetto al progetto per tutti i nodi in pausa o a zero ore. Il profilo aggregato dei client non entra nella simulazione dei guasti.</p>
          ${changed.length ? `<details><summary>Servizi con esito diverso (${changed.length})</summary><ul>${changed.map(e => `<li><a href="${href('e/'+e.id)}">${esc(e.name)}</a> · ${ST_LABEL[reference.status(e.id).status]} → ${ST_LABEL[sim.status(e.id).status]}</li>`).join('')}</ul></details>` : 'Nessun cambiamento di stato rilevato dal modello.'}
          ${off.length ? `<a href="#simula?o=${off.join(',')}">Esamina cause e recupero nel simulatore →</a>` : ''}</div>`;
      }

      function update() {
        const s = sc[cur], t = powerPlan(s);
        const places = new Map();
        const active = t.rows.filter(r => r.hoursOn > 0 && r.day.value !== null);
        const peak = active.reduce((n,r) => n + Math.max(r.loadW,r.idleW),0);
        const metrics = [['Giorno',t.kwhDay,'kWh'],['Mese',t.kwhMonth,'kWh'],['Anno',t.kwhYear,'kWh'],['Mese',t.eurMonth,'€'],['Anno',t.eurYear,'€']];
        find('etariffnote').textContent = t.eurYear === null ? 'Inserisci una tariffa non negativa.' : s.tariff === E.defaultTariff.value ? E.defaultTariff.note : 'Tariffa ipotetica personale.';
        find('epulse').innerHTML = `<div class="e-pulse"><div class="e-gauge" style="--pct:${peak ? 100*t.avgW/peak : 0}%"><span>Media 24 h<b>${fmt(t.avgW,1)} W</b></span></div>
          <div><b>Scenario ${cur} · simulazione</b><div class="e-metrics">${metrics.map(([label,value,unit])=>`<div>${label}<strong>${value === null ? 'n.d.' : fmt(value,2)+' '+unit}</strong></div>`).join('')}</div></div></div>
          ${t.complete ? '' : `<p class="errbox">Totali parziali · profili esclusi per dati mancanti o non validi — ${t.missing.map(esc).join(', ')}</p>`}
          <p>L’anello confronta la media con la somma delle potenze più alte tra riposo e carico. Potenza istantanea ipotizzando tutti i profili attivi accesi insieme · <b>${fmt(t.idle,1)} W</b> a riposo e <b>${fmt(t.load,1)} W</b> sotto carico. Il carico stimato non indica il massimo di targa.</p>`;
        t.rows.forEach((r,i) => {
          const b = root.querySelector('[data-action="epause"][data-i="'+i+'"]');
          b.setAttribute('aria-pressed',!!r.paused);
          b.querySelector('strong').textContent = r.paused ? 'In pausa' : r.day.value === null ? 'n.d.' : fmt(r.day.value*365,1)+' kWh/anno';
          const p = E.profiles.find(p => p.id === r.id);
          find('esource'+i).textContent = r.paused ? 'In pausa' : p && Object.keys(fields).every(k=>p[k]===r[k]) ? 'Stima 4.4' : 'Ipotesi';
          find('evalue'+i).textContent = r.day.value === null ? r.day.errors.join(', ') : fmt(r.day.value*365,1)+' kWh · '+tariffCost(r.day.value*365,t);
          const place = idx.get(idx.get(r.id)?.place)?.name || 'Ambiente non attribuito';
          if (r.day.value !== null) places.set(place, (places.get(place)||0)+r.day.value*365);
        });
        find('eimpact').innerHTML = impact(t);
        find('egraphs').innerHTML = bars('Per dispositivo · profili validi',t.contributions.map(c=>({label:c.label,value:c.kwhYear})),'kWh/anno') +
          bars('Per ambiente · profili validi',Array.from(places,([label,value])=>({label,value})),'kWh/anno');
        details(t);
        const ta = powerPlan(sc.A), tb = powerPlan(sc.B);
        root.querySelector('#ecmp').innerHTML = !ta.complete || !tb.complete ? '<p>Correggi i profili incompleti prima del confronto.</p>' : bars('Energia annua · confronto delle ipotesi', [{label:'Scenario A',value:ta.kwhYear},{label:'Scenario B',value:tb.kwhYear}], 'kWh/anno') + bars('Costo annuo · confronto delle ipotesi', [{label:'Scenario A',value:ta.eurYear},{label:'Scenario B',value:tb.eurYear}], '€/anno') + table(['Valore', 'Scenario A', 'Scenario B', 'Differenza'], [['kWh/anno', fmt(ta.kwhYear), fmt(tb.kwhYear), fmt(tb.kwhYear - ta.kwhYear)], ['€/anno', fmt(ta.eurYear), fmt(tb.eurYear), ta.eurYear === null || tb.eurYear === null ? 'n.d.' : fmt(tb.eurYear - ta.eurYear)], ['W medi', fmt(ta.avgW), fmt(tb.avgW), fmt(tb.avgW - ta.avgW)]]) + '<p class="small muted">Scenari ipotetici salvati su questo dispositivo: non cambiano l\'hardware né il progetto.</p>';
        const s2 = savings({ ...sv, energyEurYear: ta.complete ? ta.eurYear : null, hardware: core.acquisitions, includeProposed: !!sv.includeProposed });
        root.querySelector('#sav').innerHTML = `<div class="card"><p class="small muted">${esc(E.savings.note)} Energia dallo scenario A.</p>
<div class="tablewrap" tabindex="0" role="region" aria-label="Tabella"><table><thead><tr><th>Conta</th><th>Servizio</th><th>Alternativa</th><th>€/mese</th></tr></thead><tbody>${sv.rows.map((r, i) => `<tr><td><input type="checkbox" data-change="svon" data-i="${i}" ${r.on ? 'checked' : ''} aria-label="Conta ${esc(r.label)}"></td><th scope="row">${esc(r.label)}</th><td>${esc(r.alt)}</td><td><input class="num" type="number" min="0" step="0.5" value="${r.eurMonth}" data-change="sveur" data-i="${i}" aria-label="Prezzo ${esc(r.label)}"></td></tr>`).join('')}</tbody></table></div>
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-change="svprop" ${sv.includeProposed ? 'checked' : ''}> includi anche gli acquisti proposti (non ancora fatti)</label>
<p class="statusline"><span class="dim"><b>Abbonamenti/anno</b>${fmt(s2.cloudYear)} €</span><span class="dim"><b>Esercizio/anno</b>${s2.energyKnown ? fmt(s2.ownYear)+' €' : 'n.d. (energia incompleta)'}</span><span class="dim"><b>Hardware contato</b>${fmt(s2.hardware)} €</span><span class="dim"><b>In ${sv.years} anni</b>${s2.energyKnown ? (s2.difference >= 0 ? 'abbonamenti più cari di ' : 'self-hosting più caro di ') + fmt(Math.abs(s2.difference))+' €' : 'confronto sospeso'}</span></p>
<p class="small muted">Hardware: solo voci acquistate, dichiarate o ordinate con importo noto${s2.hardwareUnknown.length ? `; ${s2.hardwareUnknown.join(', ')} senza prezzo comunicato (non stimato)` : ''}. Manutenzione ${fmt(sv.maintEurYear)} €/anno e dominio ${fmt(sv.domainEurYear)} €/anno sono valori di esempio. Nessun risparmio è garantito: il tempo di gestione non è quantificato.</p></div>`;
      }

      function tcalc() {
        const b = toBytes(root.querySelector('#tq').value, root.querySelector('#tu').value);
        const r = transferTime(b, root.querySelector('#tb').value, root.querySelector('#te').value);
        root.querySelector('#tout').innerHTML = r.seconds === null ? `<p class="errbox">${esc(r.error)}</p>` : `<p class="statusline"><span class="dim"><b>Limite teorico</b>${fmt(r.theoretical, 1)} giorni continui</span><span class="dim"><b>Con l'efficienza indicata</b>${fmt(r.days, 1)} giorni</span></p>`;
      }
      app.on('esc', (el) => { cur = el.dataset.v; root.querySelectorAll('[data-action=esc]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === cur)); app.setQuery({ s: cur === 'B' ? 'B' : '' }); draw(); });
      app.on('epause', el => {
        const r = sc[cur].rows[+el.dataset.i];
        r.paused = !r.paused;
        persist(); update();
      });
      app.on('edetail', () => details(powerPlan(sc[cur])));
      app.on('eavg', () => {
        const t = powerPlan(sc[cur]);
        find('ewatts0').value = t.complete ? t.avgW.toFixed(2) : '';
        details(t);
      });
      app.on('erow', (el) => { const v = el.value === '' ? null : Number(el.value); sc[cur].rows[+el.dataset.i][el.dataset.k] = v; persist(); update(); });
      app.on('etariff', (el) => { sc[cur].tariff = el.value === '' ? null : Number(el.value); persist(); update(); });
      app.on('ereset', () => { sc[cur] = { tariff: E.defaultTariff.value, rows: docRows() }; persist(); draw(); app.toast(`Scenario ${cur}: valori del Faldone ripristinati`); });
      const svSave = () => { app.data.energy = { ...(app.data.energy || {}), savings: sv }; app.persist(); update(); };
      app.on('svon', (el) => { sv.rows[+el.dataset.i].on = el.checked; svSave(); });
      app.on('sveur', (el) => { sv.rows[+el.dataset.i].eurMonth = Math.max(0, Number(el.value) || 0); svSave(); });
      app.on('svprop', (el) => { sv.includeProposed = el.checked; svSave(); });
      app.on('tcalc', tcalc);
      draw(); tcalc();
    },
  };
}
