import { esc, href, icon, phead, table } from '../ui.js';
import { sites, links, conditions, continuity, phases, agents, gates, flowState, readiness } from '../lib/diagnosi.js';

const label = id => sites.find(s=>s[0]===id)[1];
const anchor = (path, title) => `<a href="${href(path)}">${esc(title)} →</a>`;
const states = { locale:'Scambio sul posto', attesa:'In attesa', previsto:'Tratta prevista' };
const position = id => {
  const i = sites.findIndex(s=>s[0]===id);
  return [100+(i%3)*200,60+Math.floor(i/3)*120];
};
function lines(mode,node) {
  return `<svg viewBox="0 0 600 360" preserveAspectRatio="none" aria-hidden="true">
  <defs>${Object.keys(states).map(k=>`<marker id="jd-${k}" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto" class="jd-${k}"><path fill="currentColor" d="M0 0L7 3.5 0 7 2 3.5Z"/></marker>`).join('')}</defs>
  ${links.map(([from,to,,type])=>{
    const [x,y]=position(from), [a,b]=position(to), state=flowState(type,mode);
    return `<polyline points="${x},${y} ${(x+a)/2},${(y+b)/2} ${a},${b}" class="jd-${state}" stroke-width="${[from,to].includes(node)?3:2}" opacity="${[from,to].includes(node)?1:.52}" stroke="currentColor" marker-mid="url(#jd-${state})"/>`;
  }).join('')}</svg>`;
}
function sitePanel(mode,node) {
  const [,,,title,body,url,more]=sites.find(s=>s[0]===node);
  return `<div class="eyebrow">${esc(label(node))} · ipotesi</div><h3>${esc(title)}</h3><p>${esc(body)}</p>
    <ul class="jd-links">${links.filter(([a,b])=>[a,b].includes(node)).map(([a,b,text,type])=>{
      const state=flowState(type,mode);
      return `<li class="jd-${state}"><b>${esc(label(a))} → ${esc(label(b))}</b> · ${states[state]}<br><span>${esc(text)}</span></li>`;
    }).join('')}</ul>${anchor(url,more)}`;
}
function phasePanel(step) {
  const [phase,title,body,result,url]=phases[step];
  return `<div class="eyebrow">Passaggio ${step+1} di ${phases.length} · ${esc(phase)}</div><h3>${esc(title)}</h3><p>${esc(body)}</p><p><strong>Esito atteso</strong> · ${esc(result)}</p>${anchor(url,'Approfondisci')}`;
}
function outcome(checks,mode) {
  const {absent,local,field,recovery}=readiness(checks,mode);
  return `<p><b>${esc(conditions[mode])} · simulazione</b></p>
  <p>${local?'In sala server la consultazione locale sarebbe possibile nelle condizioni ipotizzate.':mode==='server'?'La sala è ferma. Anche con i file disponibili serve una macchina idonea per eseguire il modello.':'La consultazione assistita dei manuali resta da verificare. Prima verifica aperta · '+esc(gates[absent[0]])+'.'}</p>
  <p>${field?'Dal campo servirebbero ancora collegamento privato e profilo autorizzato.':mode==='isolato'?'Dal campo isolato non si raggiunge M3. Consultare solo i manuali già disponibili sul posto.':'Non si può contare sulla risposta di M3 dal campo.'}</p>
  <p class="small">${recovery?'Recupero ipotizzato. La copia non avvia automaticamente un servizio sostitutivo.':'Ripartenza da backup non dimostrata.'}</p>`;
}

export function diagnosi(app) {
  const q = app.query || {};
  let mode=Object.hasOwn(conditions,q.rete)?q.rete:'rete';
  let node=sites.some(s=>s[0]===q.sede)?q.sede:'campo';
  let step=phases.findIndex((_,i)=>String(i+1)===q.fase);
  if(step<0) step=0;
  const checks={};
  const html=`<div class="jd">
  ${phead({eyebrow:'FlottaLab · progetto di integrazione',title:'Diagnostica e officina digitale',lead:'Un veicolo arriva al campo. Chi può consultarne lo storico, quali documenti servono al tecnico e cosa succede se cade la linea?'})}
  <p class="small"><strong>Integrazione proposta.</strong> Le connessioni e gli assistenti qui descritti sono ipotesi. I sorgenti diagnostici documentano letture, sessioni e report. <a href="#flottalab/regia">Riepiloga un file guasti nella regia</a>. Nessuna connessione diretta al mezzo.</p>
  <section aria-labelledby="jd-map-title"><h2 id="jd-map-title">Una pratica tra nove punti della rete</h2>
  <div class="jd-options" role="group" aria-label="Condizioni simulate">${Object.entries(conditions).map(([k,v])=>`<button class="chip" type="button" aria-pressed="${mode===k}" data-jd-mode="${k}">${v}</button>`).join('')}</div>
  <p id="jd-note" aria-live="polite">${continuity[mode]}</p>
  <div class="jd-grid">
    <figure>
      <div class="jd-map"><div id="jd-lines">${lines(mode,node)}</div>
      ${sites.map(([id,name,symbol])=>`<button type="button" data-jd-site="${id}" aria-pressed="${node===id}">${icon(symbol)}${name}</button>`).join('')}</div>
      <figcaption class="small">Seleziona un punto per leggere gli scambi. Le frecce indicano il verso, lo spessore evidenzia i collegamenti selezionati.
      <div class="jd-key">${Object.entries(states).map(([k,v])=>`<span class="jd-${k}">${v}</span>`).join('')}</div>
      Si ipotizza una rete locale funzionante al campo. Gli invii intersede passano dall’area aziendale centrale. Il Vito è considerato al campo.</figcaption>
    </figure>
    <div id="jd-point" class="jd-panel" aria-live="polite">${sitePanel(mode,node)}</div>
  </div></section>

  <section aria-labelledby="jd-phases"><h2 id="jd-phases">Dal primo controllo alla dismissione</h2>
  <p>FlottaLab terrebbe disponibilità e decisioni economiche. Il sistema diagnostico preparerebbe il fascicolo tecnico. Al passaggio fra i due basterebbero un riferimento interno, l’esito autorizzato e la prossima scadenza.</p>
  <div class="jd-steps" role="group" aria-label="Percorso proposto per un veicolo">${phases.map(([name],i)=>`<button type="button" data-jd-step="${i}" aria-pressed="${step===i}"><span>${String(i+1).padStart(2,'0')}</span>${esc(name)}</button>`).join('')}</div>
  <div class="jd-panel" aria-live="polite" id="jd-phase">${phasePanel(step)}</div>
  <details><summary>Il Vito come officina mobile · cosa risulta dalle fonti?</summary>
  <p>Il progetto di bordo prevede ${anchor('e/C1','C1')} e ${anchor('REV4-VSYNC','invio differito dei rapporti')}. Nell’app esistente ${anchor('officina/','Officina e Camper')} i dati restano sul dispositivo e il trasferimento avviene con backup manuale. Un archivio condiviso con FlottaLab richiederebbe un’integrazione separata.</p>
  <p>La ${anchor('REV4-VDIAG','scheda diagnostica W639')} distingue telemetria e diagnosi specifica di marca. WiCAN Pro è un candidato. Per XENTRY Pass Thru EU la scheda riporta requisiti di connessione, licenza e spazio. Verificare versione del mezzo, compatibilità e requisiti aggiornati con il fornitore prima di acquistare. Nessuna diagnosi offline è garantita.</p>
  <p>In una missione di supporto, prenotare il Vito una volta sola fra edilizia, flotta e camper. Tenere il suo conto separato. Attribuire alla commessa soltanto i costi autorizzati e riconciliati, senza sommarli nuovamente al totale. ${anchor('flottalab/impatto','Simula un imprevisto')}</p></details>
  </section>

  <section aria-labelledby="jd-model"><h2 id="jd-model">Un manuale, anche senza cloud?</h2>
  <p>La ${anchor('INF-03.25','configurazione di progetto')} colloca Open WebUI su ${anchor('e/M2','M2')} e l’inferenza su ${anchor('e/M3','M3')}, a richiesta. Una pagina di chat raggiungibile non garantisce una risposta. A bordo non è attestata capacità autonoma di inferenza.</p>
  <p>Per un archivio locale proposto, registrare origine, versione, licenza e impronta dei file. Conservare il pacchetto completo e una copia indipendente cifrata se consentito. Tenere separati manuali aziendali, indici e conversazioni. Dopo il ripristino confrontare le impronte e provare una domanda su un testo di prova senza accesso al cloud.</p>
  <div class="jd-grid">
  <fieldset><legend>Supponi soddisfatti questi requisiti</legend>
  ${Object.entries(gates).map(([k,v])=>`<label><input type="checkbox" data-jd-gate="${k}"><span>${esc(v)}</span></label>`).join('')}
  <button type="button" class="btn" id="jd-reset">Azzera ipotesi</button></fieldset>
  <div class="jd-panel"><h3>Consultazione assistita</h3><label>Scenario della mappa<select id="jd-select">${Object.entries(conditions).map(([k,v])=>`<option value="${k}"${mode===k?' selected':''}>${esc(v)}</option>`).join('')}</select></label>
  <div id="jd-answer" role="status">${outcome(checks,mode)}</div>
  <p class="muted small">Le spunte valgono solo per questa prova e non aggiornano i collaudi. Nessun modello o manuale privato viene caricato sul sito.</p></div></div>
  </section>

  <section aria-labelledby="jd-agents"><h2 id="jd-agents">Sette funzioni di supporto</h2><p>Ogni ruolo vedrebbe solo i documenti assegnati. Le proposte andrebbero restituite insieme alle fonti. I collegamenti aprono tecnologie del Faldone da valutare per ciascun compito.</p>
  ${table(['Ruolo e servizio candidato','Fonti necessarie','Proposta dell’assistente','Verifica umana'],agents.map(([role,input,output,approval,id])=>[`${esc(role)}<br>${anchor('e/'+id,app.idx.get(id)?.name||id)}`,esc(input),esc(output),esc(approval)]),{caption:'Possibili ruoli degli assistenti in FlottaLab'})}
  <p>${anchor('flottalab/economia','Verifica l’effetto sui costi')} · ${anchor('servizi?bisogno=ia','Esplora i servizi IA')}</p></section></div>`;
  return {title:'Diagnostica e officina digitale',html,mount(root) {
    const get=s=>root.querySelector(s), each=(s,f)=>root.querySelectorAll(s).forEach(f);
    const save=()=>app.setQuery({rete:mode,sede:node,fase:String(step+1)});
    const evaluate=()=>{get('#jd-answer').innerHTML=outcome(checks,mode);};
    function selectSite(id) {
      node=id;
      each('[data-jd-site]',b=>b.setAttribute('aria-pressed',String(b.dataset.jdSite===node)));
      get('#jd-lines').innerHTML=lines(mode,node);
      get('#jd-point').innerHTML=sitePanel(mode,node);
      save();
    }
    function selectMode(id) {
      mode=id;
      each('[data-jd-mode]',b=>b.setAttribute('aria-pressed',String(b.dataset.jdMode===mode)));
      get('#jd-select').value=mode;
      get('#jd-note').textContent=continuity[mode];
      selectSite(node);
      evaluate();
    }
    each('[data-jd-site]',b=>b.onclick=()=>selectSite(b.dataset.jdSite));
    each('[data-jd-mode]',b=>b.onclick=()=>selectMode(b.dataset.jdMode));
    get('#jd-select').onchange=e=>selectMode(e.target.value);
    each('[data-jd-step]',b=>b.onclick=()=>{
      step=Number(b.dataset.jdStep);
      each('[data-jd-step]',btn=>btn.setAttribute('aria-pressed',String(btn===b)));
      get('#jd-phase').innerHTML=phasePanel(step);
      save();
    });
    each('[data-jd-gate]',b=>b.onchange=()=>{checks[b.dataset.jdGate]=b.checked; evaluate();});
    get('#jd-reset').onclick=()=>{each('[data-jd-gate]',b=>b.checked=checks[b.dataset.jdGate]=false);evaluate();};
  }};
}
