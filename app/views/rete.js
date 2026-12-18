import {esc} from '../ui.js';
import {ST_LABEL} from '../lib/sim.js';
import {confronto} from '../lib/quadro.js';

const fmt=(n,d=1)=>n.toLocaleString('it-IT',{maximumFractionDigits:d});
const ruoli={M1:'Firewall',M2:'Documenti',M3:'Calcolo IA',M4:'Copie',M5:'Domotica',M6:'Media',S1:'Accessi',S3:'Radio',S4:'Risveglio',C3:'Camera',C4:'Salone',SW:'Switch',WAN1:'FTTC',WAN2:'5G',ZB:'Zigbee',C1:'Vito','NET-VITO':'LTE'};
const punti={
  WAN1:[66,34],M1:[202,34],WAN2:[338,34],C1:[514,34],'NET-VITO':[666,34],
  M2:[66,130],M3:[218,130],M5:[466,130],M4:[666,130],
  C3:[66,224],SW:[354,224],C4:[666,224],
  M6:[66,316],S1:[218,316],S4:[372,316],S3:[514,316],ZB:[666,316]
};
function disegno(core,s,id){
  const cavi=core.relations.filter(r=>r.type==='connected_to'&&punti[r.fromId]&&punti[r.toId]);
  const vicini=new Set();
  const linee=cavi.map(r=>{
    const a=r.fromId,b=r.toId;
    const attivo=[a,b].includes(id);
    if(attivo)vicini.add(a===id?b:a);
    const [x,y]=punti[a],[u,v]=punti[b];
    const curva=a==='M1'&&b==='SW'?'M202 60 V79 H354 V200':a==='M5'&&b==='WAN2'?'M466 105 V76 H338 V54':
      a==='M2'&&r.id!==cavi.find(t=>t.fromId==='M2').id?'M66 130 V182 H354 V224':
      y===v||x===u?`M${x} ${y} L${u} ${v}`:`M${x} ${y} V${(y+v)/2} H${u} V${v}`;
    return `<path class="${attivo?'focus':''} ${s.esclusi.has(a)||s.esclusi.has(b)?'taglio':''}" d="${curva}"/>`;
  });
  return `<div class="q-schema"><svg preserveAspectRatio="none" viewBox="0 0 732 350" aria-hidden="true">${linee.join('')}</svg>
    ${Object.entries(punti).map(([k,[x,y]])=>`<button style="left:${x/7.32}%;top:${y/3.5}%" data-action="nodo" data-id="${k}" aria-pressed="${id===k}" class="${vicini.has(k)?'vicino':''} ${s.esclusi.has(k)?'fuori':''}"><b>${k}</b><span>${s.esclusi.has(k)?'Escluso':ruoli[k]}</span></button>`).join('')}</div>`;
}
const scheda=(idx,id)=>`<a href="#e/${id}">${esc(idx.get(id).name)}</a>`;
function flussi(idx,s,id){
  const {core}=idx;
  const ospiti=core.relations.filter(r=>r.type==='hosted_on'&&r.toId===id).map(r=>idx.get(r.fromId));
  const dischi=ospiti.filter(x=>x.kind==='storage');
  const files=core.relations.filter(r=>r.type==='stores_on'&&dischi.some(d=>d.id===r.toId));
  const conn=[...new Set(core.relations.filter(r=>r.type==='connected_to'&&[r.fromId,r.toId].includes(id)).map(r=>r.fromId===id?r.toId:r.fromId))];
  const righe=[
    ['Collegamenti diretti',conn.map(k=>scheda(idx,k))],
    ['Servizi ospitati',ospiti.filter(x=>x.kind==='service').map(e=>scheda(idx,e.id))],
    ['Supporti',dischi.map(e=>scheda(idx,e.id))],
    ['Dati e copie sui supporti',files.map(r=>scheda(idx,r.fromId))]
  ].filter(([,v])=>v.length);
  return `<div class="q-flussi">${righe.map(([label,links])=>`<div><strong>${label}</strong><p>${links.join(' · ')}</p></div>`).join('')||'<p>Nessun legame diretto di questo tipo documentato.</p>'}</div>`;
}

export function rete(app){
  const {core,idx}=app;
  const apparati=core.entities.filter(e=>['node','device','network'].includes(e.kind));
  let id=apparati.some(e=>e.id===app.query.s)?app.query.s:'M2';
  let spenti=(app.query.o||'').split(',').filter(k=>apparati.some(e=>e.id===k));
  let tariffa=core.energy.defaultTariff.value;
  const html=`<nav class="chips"><a href="#quadro">← Quadro generale</a><a href="#esplora/macchine">Macchine</a><a href="#esplora/rack">Rack e porte</a><a href="#mappa">Mappa completa</a><a href="#inventario">Inventario</a></nav>
    <div class="q-tit"><div><p class="eyebrow">Sala server · Simulazione locale</p><h1 id="ptitle">Rete, servizi e consumi</h1></div><a href="#storie?caso=calore">Come funziona?</a></div>
    <p>Seleziona un apparato e prova a escluderlo. Puoi sommare più esclusioni. Nessun comando raggiunge le macchine.</p>
    <div id="q-rete"></div>`;
  function mostra(focus){
    const s=confronto(idx,spenti,tariffa),q=s.dopo.quorum,e=idx.get(id),off=s.esclusi.has(id);
    const prof=s.base.contributions.find(p=>p.id===id);
    const param=s.param;
    const classe=q.hubQuorum===true?'ok':q.hubQuorum===false?'bad':'warn';
    const delta=s.base.eurYear-s.scenario.eurYear;
    const qtxt=q.hubQuorum===true?'Maggioranza raggiunta':q.hubQuorum===false?'Maggioranza persa':'Maggioranza incerta';
    const conteggio=`${q.min}${q.max!==q.min?'–'+q.max:''} / ${q.total}`;
    const stato=k=>s.esclusi.has(k)?'Escluso':ST_LABEL[s.dopo.status(k).status];
    const max=s.base.contributions[0].kwhYear;
    const div=document.getElementById('q-rete');

    const esiti=Object.keys(ST_LABEL).map(k=>[k,s.variazioni.filter(v=>v.to===k).length]).filter(([,n])=>n);
    div.innerHTML=`<section class="q-numeri" aria-live="polite">
      <div><small>Voti in rete · servono ${q.need}</small><b>${conteggio}</b><span style="color:var(--${classe})">${qtxt}</span></div>
      <div><small>Servizi con stato diverso</small><b>${s.variazioni.length} / ${s.servizi.length}</b><a href="#simula?${param}">Esamina gli effetti →</a></div>
      <div><small>Consumo stimato al giorno</small><b>${fmt(s.scenario.kwhDay,2)} kWh</b><span>Base ${fmt(s.base.kwhDay,2)} kWh</span></div>
      <div><small>Costo annuo stimato</small><b>${fmt(s.scenario.eurYear,0)} €</b><span>${delta?'−'+fmt(delta,2)+' €/anno':'Come il riferimento'}</span></div>
    </section>
    <div class="q-bar"><strong>${spenti.length?'Esclusi · '+spenti.join(', '):'Configurazione di riferimento'}</strong>
    <button class="btn" data-action="preset" data-id="SW">Se manca lo switch</button>
    <button class="btn" data-action="preset" data-id="M3,M4,M6,M8">Senza i nodi a richiesta</button>
    <button class="btn" data-action="preset" data-id="GRID">Se manca la corrente</button>
    <button class="btn" data-action="preset" data-id="">Ripristina</button></div>
    ${spenti.length?`<div class="q-catena" aria-live="polite">
    <strong>${delta?fmt(delta,2)+' € in meno su 365 giorni':'Nessun risparmio diretto calcolato'}</strong><span>→</span>
    <div>${esiti.map(([k,n])=>n+' · '+ST_LABEL[k]).join(' / ')||'Nessuna variazione prevista nei servizi'}
    <div class="q-strip">${esiti.map(([k,n])=>`<i class="${k}" style="width:${100*n/s.servizi.length}%"></i>`).join('')}</div></div><span>→</span>
    ${q.hubQuorum!==true?'<a href="#simula?'+param+'">Verifica come mantenere la maggioranza</a>':s.variazioni.length?'<a href="#realizza/collaudi">Verifica quali servizi possono ripartire altrove</a>':'<a href="#costi">Verifica le ore di utilizzo effettive</a>'}</div>`:''}
    <div class="q-split"><section class="q-pannello"><h2>Collegamenti fisici e radio</h2>
      ${disegno(core,s,id)}
      <div class="q-catena"><a href="#e/S4">S4 · risveglio</a><span>→</span><a href="#e/M8">M8 · CPU</a><span>→</span><a href="#e/LLM-M8">Analisi dossier</a></div>
      <small>Flusso logico · cablaggio di M8 da censire</small>
      <p class="small">Le linee mostrano collegamenti documentati. Selezione e vicini sono evidenziati. Un tratteggio indica un’esclusione. <a href="#mappa?s=${id}&amp;l=rete,hosting,dati&amp;${param}">Apri la mappa a livelli →</a></p>
      <h3>Altri apparati e reti</h3><p class="small">In tutto ${s.apparati.length} elementi. Per questi il modello non disegna un collegamento diretto.</p>
      <div class="q-lista">${s.apparati.filter(x=>!punti[x.id]).map(x=>`<button data-action="nodo" data-id="${x.id}" aria-pressed="${x.id===id}">${esc(x.name)} · ${stato(x.id)}</button>`).join('')}</div>
    </section>
    <aside class="q-pannello"><p class="eyebrow">${id} · ${stato(id)}</p><h2>${esc(e.title||e.name)}</h2>
    <div class="q-bar"><button class="btn primary" data-action="escludi">${off?'Reinserisci':'Escludi'} ${id}</button><a href="#e/${id}">Scheda →</a></div>
    ${['GRID','PS-RACK'].includes(id)?'<p>La simulazione considera un guasto di alimentazione. La durata delle riserve va misurata sul posto.</p>':''}
    <p class="small">${prof?fmt(prof.kwhYear)+' kWh/anno di riferimento':'Consumo individuale non disponibile'}</p>
    ${flussi(idx,s,id)}</aside></div>
    <div class="q-split"><section class="q-pannello"><h2>Cosa cambia nel quotidiano</h2>
    ${s.variazioni.map(v=>`<article class="q-effetto"><strong>${scheda(idx,v.id)}</strong> · ${ST_LABEL[v.from]} → <b>${ST_LABEL[v.to]}</b><p>${esc(s.dopo.impact(v.id)[0]?.text||s.dopo.status(v.id).reasons[0]?.text)}</p></article>`).join('')||`<p>${spenti.length?'Nessun cambio di stato rilevato nei servizi modellati. Le dipendenze sconosciute restano da verificare.':'Prova a escludere M2. Potrai vedere cosa accade a fotografie e documenti e quali recuperi richiedono ancora una prova.'}</p>`}
    <h3>Decisioni da verificare</h3>
    <p><a href="#direzione/energia">Energia</a> · Quanto calore è utile nelle ore di riscaldamento?</p>
    <p><a href="#realizza/collaudi">Continuità</a> · Il subentro è già stato collaudato?</p>
    <p><a href="#direzione/manutenzione">Manutenzione</a> · Quali prove conservare dopo l’intervento?</p></section>
    <section class="q-pannello"><h2>Chi consuma di più?</h2>
    <label>Tariffa di prova <b>${fmt(tariffa,2)} €/kWh</b><input type="range" min="0" max="1" step=".01" value="${tariffa}" data-change="tariffa"></label>
    <p class="small">kWh/anno · La barra vuota mostra il consumo escluso.</p>
    ${s.base.contributions.map(p=>`<div class="q-watt"><span title="${esc(p.label)}">${p.id==='CL'?'Client':p.id}</span><span class="q-track"><i style="width:${100*p.kwhYear/max}%" class="${s.esclusi.has(p.id)?'tolto':''}"></i></span><span>${s.esclusi.has(p.id)?'0':fmt(p.kwhYear,0)}</span></div>`).join('')}
    <p class="small">Profili di progetto per 365 giorni, inclusi i client aggregati. Si sottrae solo il consumo diretto dei profili esclusi. Carichi trasferiti e consumi residui da valutare. ${s.senzaProfilo.length?'Senza profilo individuale · '+s.senzaProfilo.join(', '):''}</p>
    <a href="#costi">Modifica potenze, ore e autonomia →</a></section></div>`;
    if(focus)div.querySelector(focus)?.focus({preventScroll:true});
  }
  function aggiorna(focus){app.setQuery({s:id,o:spenti});mostra(focus)}
  app.on('nodo',el=>{
    id=el.dataset.id;
    aggiorna(`${el.closest('.q-lista')?'.q-lista':'.q-schema'} [data-id="${id}"]`);
    if(matchMedia('(max-width:1000px)').matches)document.querySelector('#q-rete aside').scrollIntoView({block:'center'});
  });
  app.on('escludi',()=>{spenti=spenti.includes(id)?spenti.filter(k=>k!==id):[...spenti,id];aggiorna('[data-action="escludi"]')});
  app.on('preset',el=>{spenti=el.dataset.id?el.dataset.id.split(','):[];id=spenti[0]||'M2';aggiorna(`[data-action="preset"][data-id="${el.dataset.id}"]`)});
  app.on('tariffa',el=>{tariffa=Number(el.value);mostra('[data-change="tariffa"]')});
  return {title:'Rete, servizi e consumi',html,mount:()=>mostra()};
}
