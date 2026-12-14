import { phead, esc, table } from '../ui.js';
import { zone, controlli, fasi, calcolaCampo } from '../lib/campo.js';

const num = n => n == null ? 'n.d.' : n.toLocaleString('it-IT', {maximumFractionDigits:2});
const config = ['A', 'B'];

function schema() {
  const pos = [[13,61],[41,56],[39,27],[73,55],[72,21],[14,20],[90,24],[56,85]];
  return `<div class="cp-schema">
    <div class="cp-map">
    <svg viewBox="0 0 640 400" aria-hidden="true">
      <defs>
      <pattern id="cp-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#aacdba" fill="none" opacity=".14"/></pattern>
      <pattern id="cp-reserve" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V10" stroke="#bce3ba" stroke-width="4" opacity=".38"/></pattern>
      <marker id="cp-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path fill="#fadb87" d="M0 0L5 2.5 0 5Z"/></marker>
      </defs>
      <path d="M0 0H640V400H0Z" fill="url(#cp-grid)"/>
      <g fill="#405e60" stroke="#87c4b8" stroke-width="2">
        <path d="M40 20H145V139H40Z M389 20H525V139H389Z"/>
        <path fill="#387071" d="M166 20H365V156H166Z M384 166H530V277H384Z"/>
        <path stroke-dasharray="6 4" fill="url(#cp-reserve)" d="M155 302H596V373H155Z"/>
        <path d="M550 20H611V156H550Z"/>
      </g>
      <path stroke="#b9ece2" fill="none" stroke-width="3" d="M166 67H365M166 115H365M266 20V156M384 183H530M384 255H530"/>
      <g stroke="#fadb87" fill="none" stroke-width="4" stroke-dasharray="10 5" marker-end="url(#cp-arrow)">
      <path d="M0 194H185Q212 194 212 174V151"/>
      <path d="M316 151V163Q316 188 343 203L392 219"/>
      <path d="M392 240L333 267H0"/>
      </g>
    </svg>
    ${zone.map(([name], i) => `<button type="button" class="cp-dot" style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-action="cp-zone" data-i="${i}" aria-label="${i+1} · ${name}" aria-pressed="${i === 0}">${i+1}</button>`).join('')}
    </div>
    <div class="cp-info">
      <nav aria-label="Funzioni ipotizzate">${zone.map(([name], i) => `<button type="button" class="btn" data-action="cp-zone" data-i="${i}" aria-pressed="${i===0}">${i+1} · ${name}</button>`).join('')}</nav>
      <div aria-live="polite" id="cp-focus"><h3>${zone[0][0]}</h3><p>${zone[0][1]}</p></div>
    </div>
  </div>
  <p class="small muted">Schema concettuale fuori scala. Le frecce gialle descrivono un percorso possibile fra ingresso, sosta, preparazione e uscita. Il tratteggio verde indica lo spazio per sviluppi futuri. I riquadri rappresentano funzioni, senza indicare quantità, posizioni o impianti esistenti.</p>`;
}

function simulation(app) {
  const draft = app.campoDraft || {};
  function input(k, label, min = 0, step = 0.01) {
    return `<label class="f">${label}<input type="number" step="${step}" min="${min}" max="999999999" name="${k}" value="${esc(draft[k])}" data-input="cp-edit" placeholder="n.d."></label>`;
  }
  return `<h2>Quanti mezzi troverebbero posto?</h2>
  <p>Confronta due destinazioni della stessa area, per esempio sosta con servizi esterni e sosta con deposito. Tutti gli importi e le misure sono ipotesi. Restano nella memoria della pagina fino alla ricarica.</p>
  <form id="cp-form" data-submit="cp-edit" autocomplete="off">
    <div class="cp-fields">${input('area','Area considerata (m²)',.01)}${input('stallo','Superficie per stallo (m²)',.01)}${input('mezzi','Mezzi da ospitare',0,1)}</div>
    <p class="small">Escludi corsie, spazi di manovra, fasce di rispetto, superfici inutilizzabili e aree dedicate ad altri usi. Indica la somma senza sovrapposizioni.</p>
    <div class="cp-pair">${config.map(k => `<fieldset><legend>Configurazione ${k}</legend>
      ${input(k,'Superficie esclusa (m²)')}
      <div id="cp-r${k}" aria-live="polite"></div>
    </fieldset>`).join('')}</div>
    <p class="small muted">Posti teorici = parte intera di (area − esclusioni) / superficie per stallo. Saturazione = mezzi / posti × 100. La barra si ferma al 100%. Con zero posti il rapporto è indefinito. Il risultato è un limite per superficie, da ridurre in base alla geometria reale.</p>
    <h2>Investimenti per fase</h2>
    <p>Inserisci solo le spese una tantum della singola fase, in euro. Escludi canone, acquisto dei mezzi e costi ricorrenti. Un campo vuoto sospende il cumulato. Indica zero per una fase senza spese.</p>
    ${fasi.map(([nome, voce, testo],i) => `<section class="cp-phase"><div><h3>0${i+1} · ${nome}</h3><p><strong>${voce}</strong> · ${testo}</p></div>
      ${config.map(k=>input(k+i,`${nome} ${k} (€)`)).join('')}</section>`).join('')}
    <div id="cp-cap" aria-live="polite"></div>
    <p class="small">Le barre confrontano la spesa cumulata con il massimo calcolato nelle due configurazioni.</p>
    <h3>Continua con una configurazione</h3>
    <div class="chips">
      <label>Scenario <select name="scelta" data-input="cp-edit"><option>A</option><option ${draft.scelta==='B'?'selected':''}>B</option></select></label>
      <button class="btn primary" type="button" data-action="cp-pass" data-target="economia">Passa al piano economico</button>
      <button class="btn" type="button" data-action="cp-pass" data-target="impatto">Simula un imprevisto</button>
      <button class="btn" type="button" data-action="cp-clear">Azzera ipotesi</button>
    </div>
    <p id="cp-transfer" class="small" role="status"></p>
  </form>`;
}

function result(r) {
  if (r.errore) return '<p>La superficie esclusa supera quella considerata.</p>';
  const saldo = r.saldo === null ? '' : r.saldo < 0 ? `Eccedenza di ${num(-r.saldo)} mezzi` : `Posti liberi · ${num(r.saldo)}`;
  return `<p><strong>${num(r.posti)} posti teorici</strong> · Saturazione ${r.saturazione === null ? 'n.d.' : num(r.saturazione)+'%'}</p>
  ${bar(r.saturazione)}<span>${saldo}</span>`;
}

const bar = width => width == null ? '' : `<div class="cp-bar" aria-hidden="true"><i style="width:${Math.min(100,width)}%"></i></div>`;

function grafico(rows) {
  const max = Math.max(0, ...config.flatMap(k => rows[k].progressione.filter(n=>n!==null)));
  return table(['Cumulato', 'A (€)', 'B (€)'], fasi.map(([nome],i)=>[
    nome,...config.map(k => {
      const n = rows[k].progressione[i];
      return num(n) + (n===null ? '' : bar(max ? 100*n/max : 0));
    }),
  ]), { caption:'Investimenti cumulati per fase in euro' });
}

function mountCampo(app, main) {
  const form = main.querySelector('#cp-form');
  const get = k => form.elements.namedItem(k);
  const number = k => get(k).validity.valid ? get(k).valueAsNumber : null;
  let rows;
  function refresh() {
    app.campoDraft = Object.fromEntries(new FormData(form));
    rows = {};
    for (const k of config) {
      rows[k] = calcolaCampo({area:number('area'), stallo:number('stallo'), mezzi:number('mezzi'), esclusa:number(k), costi:fasi.map((_,i)=>number(k+i))});
      main.querySelector('#cp-r'+k).innerHTML = result(rows[k]);
    }
    main.querySelector('#cp-cap').innerHTML = grafico(rows);
    const k = get('scelta').value;
    const { posti, mezzi, investimento, errore } = rows[k];
    const blocked = errore || !form.checkValidity() || (posti===null && mezzi===null && investimento===null);
    form.querySelectorAll('[data-action="cp-pass"]').forEach(b=>b.disabled=blocked);
    main.querySelector('#cp-transfer').textContent = blocked ? 'Per proseguire inserisci dati validi. I campi vuoti restano ignoti.' :
      `Ipotesi ${k} · ${num(mezzi)} mezzi · ${num(posti)} posti · investimento ${num(investimento)} €. Il pulsante rende i dati disponibili al simulatore scelto senza inserirli nell’indirizzo.`;
  }
  app.on('cp-zone', b => {
    const [name, text] = zone[b.dataset.i];
    main.querySelectorAll('[data-action="cp-zone"]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.i === b.dataset.i)));
    main.querySelector('#cp-focus').innerHTML = `<h3>${esc(name)}</h3><p>${esc(text)}</p>`;
  });
  app.on('cp-edit', refresh);
  app.on('cp-clear', () => {
    form.querySelectorAll('input').forEach(el=>el.value='');
    get('scelta').value='A';
    delete app.ipotesiCampo;
    refresh();
  });
  app.on('cp-pass', b => {
    const {posti, mezzi, investimento} = rows[get('scelta').value];
    app.ipotesiCampo = {posti, mezzi, investimento};
    app.go('flottalab/' + b.dataset.target);
  });
  refresh();
}

export function campo(app) {
  return { title:'Il campo · FlottaLab', html: `<div class="cp-page">
  ${phead({eyebrow:'FlottaLab · Fattibilità',title:'Il campo come base operativa',lead:'Per lo stesso terreno si valuta una proposta di affitto. Nessun contratto stipulato. La destinazione da valutare ora è il supporto alla flotta automobilistica. Ogni uso richiede una verifica specifica.'})}
  ${schema()}
  <h2>Prima di impegnare capitale</h2>
  <p>Canone effettivo, rilievo del terreno e dotazioni presenti restano da documentare. Nessuna autorizzazione agricola si estende automaticamente alla nuova attività. Le verifiche seguenti sono aperte.</p>
  ${controlli.map(([titolo,chi,come])=>`<details><summary>${titolo}</summary><p><strong>${chi}</strong> · ${come}</p></details>`).join('')}
  ${simulation(app)}
  <h2>Che cosa resta del progetto precedente?</h2>
  <p>La <a href="#REV4-CAMPO">scheda storica 4.4</a> descriveva una futura attività agricola. Restano utili la raccolta di dati sul posto, il lavoro offline del <a href="#mondi/vito">Vito</a> e la revisione in laboratorio. Con l’edilizia si possono valutare attrezzi e trasporti condivisi, registrando proprietario, disponibilità e costo una volta sola.</p>
  <p>Il <a href="https://simulatore-roadmap-aziendale.rinaldi.build/">simulatore edile e agricolo 2026–2032</a> modellava l’affitto mensile suddiviso fra attività. I valori iniziali erano esempi. Per FlottaLab occorre definire la cifra da proporre e ripartire il costo ipotizzato una sola volta.</p>
  <p>Rivalutare i servizi igienici e gli allacci con nuovi preventivi. Serra, vivaio, fungaia, frantoio, ospitalità e incentivi agricoli restano fuori dal piano auto. Eventuali colture secondarie richiedono compatibilità d’uso e separazione da traffico e residui.</p>
  </div>`, mount: main => mountCampo(app,main) };
}
