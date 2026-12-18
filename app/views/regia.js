import {aggrega,confronto} from '../lib/regia.js';
import {metrics} from '../lib/flotta.js';
import {icon} from '../ui.js';

const euro=x=>x.toLocaleString('it-IT',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const nomi=['Senza fermo','Intervento A','Intervento B'];
const colori=['var(--muted)','var(--accent)','var(--warn)'];
const campi={mezzi:'Mezzi a ricavo',ricavo:'Ricavo mensile per mezzo (€)',capitale:'Cassa iniziale (€)',fissi:'Uscite ordinarie mensili (€)',fermi:'Mezzi coinvolti',giorni:'Fermo A (giorni)',preventivo:'Preventivo A totale (€)',attesa:'Fermo B (giorni)',alternativa:'Preventivo B totale (€)'};
const demo={mezzi:4,ricavo:850,capitale:8000,fissi:3200,fermi:1,giorni:16,preventivo:900,attesa:4,alternativa:1100,trimestre:5};
const tappe=[
 ['Flotta','van','Quali mezzi possono lavorare?','Verifica incarico, diritto d’uso e scadenze. Il numero di auto nell’accordo iniziale può differire dalla disponibilità attuale.','flottalab/flotta'],
 ['Diagnosi','network','Che cosa segnala la lettura?','Il sistema diagnostico gestisce sessioni, codici e report. Un codice non conferma da solo un guasto. Chiedi al tecnico di verificare la causa e stimare il fermo.','flottalab/diagnosi'],
 ['Officina Vito','fix','Quali risorse servono?','Controlla lavori, materiali e disponibilità del mezzo di supporto. Tieni le sue spese separate. Se manca il Vito, valuta il trasporto sostitutivo negli Impatti.','officina/'],
 ['Decisione','people','Chi autorizza la spesa?','Confronta preventivo e ricavo perso. Verifica deleghe, responsabilità e consenso dei soci prima di impegnare capitale.','flottalab/soci'],
 ['Cassa','data','La riserva copre il fermo?','Sposta il trimestre di intervento e confronta i minimi di cassa. Nel piano esteso verifica finanziamenti, canone, crescita e stagionalità.','flottalab/economia']
];
function grafico(rows,t){
 const values=rows.flatMap(r=>r.serie),min=Math.min(0,...values),max=Math.max(1,...values);
 const y=v=>195-165*(v-min)/(max-min),x=i=>95+29*i;
 return `<svg viewBox="0 0 710 235" role="img" aria-label="Liquidità trimestrale in euro. Valori numerici nella tabella.">
 ${[max,0,...(min<0?[min]:[])].map(v=>`<path d="M95 ${y(v)}H675" stroke="currentColor" opacity=".3"/><text x="88" y="${y(v)+4}" text-anchor="end">${Math.round(v).toLocaleString('it')}</text>`).join('')}
 ${[0,4,8,12,16,20].map(i=>`<text x="${x(i)}" y="221" text-anchor="middle">${i?'Anno '+i/4:'Avvio'}</text>`).join('')}
 <path d="M${x(t)} 12V195" stroke="currentColor" stroke-dasharray="3 4"/><text x="${x(t)}" y="11" text-anchor="middle">T${t}</text>
 ${rows.map((r,j)=>`<polyline stroke="${colori[j]}" stroke-width="3" stroke-dasharray="${['4 5','none','10 5'][j]}" fill="none" points="${r.serie.map((v,i)=>x(i)+','+y(v)).join(' ')}"/><circle cx="${x(t)}" cy="${y(r.serie[t])}" r="5" fill="${colori[j]}"/>`).join('')}</svg>`;
}
export function regia(app){
 const state=app.regia??={p:{...demo},esempio:true,fonti:{},step:0};
 return {title:'Direzione simulata',html:`
 <h1 id="ptitle">Direzione simulata</h1><p>Segui una pratica dalla disponibilità del mezzo alla decisione di spesa. Le prove restano in memoria fino al ricaricamento.</p>
 <div class="rg-flow">${tappe.map(([label,ic],i)=>`<button data-step="${i}">${icon(ic)} 0${i+1} · ${label}</button>`).join('')}</div>
 <div id="rg-step" class="card" aria-live="polite"></div>
 <details><summary>Confronta i file dei tre progetti · lettura locale</summary>
 <p>Seleziona una storia FlottaLab v1, una lettura guasti JSON o un backup JSON di Officina Vito, fino a 32 MiB ciascuno. Vengono mostrati solo conteggi e indicatori economici. Nessun caricamento in rete o ripristino degli archivi. Usa file anonimizzati.</p>
 <label>File JSON<input id="rg-files" type="file" multiple accept=".json"></label><p id="rg-msg" role="status"></p><div id="rg-data"></div>
 <button class="btn" id="rg-clear">Elimina riepiloghi</button></details>
 <div class="rg-head"><h2>Fermo mezzi · confronto a cinque anni</h2><button class="btn" id="rg-demo">Esempio</button><button class="btn" id="rg-reset">Svuota valori</button></div>
 <div class="rg-grid"><div class="card"><strong>Parametri di simulazione</strong><p id="rg-src" class="small"></p>
 <button id="rg-fleet" class="btn">Usa disponibilità della flotta</button>
 <div class="rg-fields">${Object.entries(campi).map(([k,l])=>`<label>${l}<input type="number" min="0" step="${['mezzi','fermi','giorni','attesa'].includes(k)?1:'any'}" data-rg="${k}"></label>`).join('')}</div></div>
 <div class="card"><label>Trimestre del fermo <output id="rg-t"></output><input type="range" min="1" max="20" data-rg="trimestre"></label>
 <p class="small">Tocca il grafico o usa il cursore per spostare il fermo.</p><div id="rg-chart"></div></div></div>
 <p class="small">Il trasferimento al simulatore mensile sostituisce le ipotesi precedenti con il fermo scelto e la cassa iniziale. Le uscite sono raggruppate in Altri costi. Evita di conteggiarle due volte.</p><p class="small">Flotta costante e incassi uniformi, un solo fermo nel trimestre scelto. Ricavo perso = ricavo mensile unitario × mezzi coinvolti × giorni ÷ (365/12). Le uscite ordinarie escludono l’intervento. Il minimo considera l’avvio e le chiusure trimestrali. Nessuna previsione fiscale o verifica di solvibilità.</p>
 <p><a href="#flottalab/impatto">Simula rete, energia e logistica</a> · <a href="#flottalab/campo">Verifica gli spazi</a> · <a href="#flottalab/economia">Piano esteso</a></p>`,
 mount(root){
 const $=s=>root.querySelector(s),inputs=[...root.querySelectorAll('[data-rg]')];
 function step(i){
 state.step=i;
 const [,,title,desc,url]=tappe[i];
 root.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.step===i)));
 $('#rg-step').innerHTML=`<strong>${title}</strong><p>${desc}</p><a href="${url.endsWith('/')?'':'#'}${url}">Apri ${tappe[i][0]} →</a>`;
 }
 root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>step(+b.dataset.step));step(state.step);
 function fonti(){
 const {storia:s,vito:v,diagnosi:d}=state.fonti;
 $('#rg-data').innerHTML=[
 s?`<p><b>FlottaLab</b> · ${s.turni}/20 turni · ${s.mezzi} mezzi iniziali ${s.turni?`· Cassa finale ${euro(s.cassa)} · Minimo ${euro(s.minimo)} · Rischio sotto riserva ${(100*s.rischio).toFixed(1)}% <button class="btn" id="rg-use">Usa cassa finale come nuova base</button>`:'· Nessun turno chiuso'}</p>`:'',
 d?`<p><b>Diagnosi</b> · ${d.rilevati!=null?d.rilevati+' segnalazioni':d.memorizzati+' memorizzate · '+d.pendenti+' pendenti · permanenti '+(d.permanenti??'n.d.')}. Verifica tecnica necessaria.</p>`:'',
 v?`<p><b>Officina Vito</b> · ${v.beni} voci inventario · ${v.lavori} lavori · ${v.spese} registrazioni di spesa. Nessuna spesa trasferita.</p>`:''].join('');
 if($('#rg-use'))$('#rg-use').onclick=()=>{if(s.cassa<0){app.toast('Cassa negativa. Definisci prima una copertura del deficit.');return}state.p.capitale=s.cassa;state.esempio=false;sync()};
 }
 fonti();
 $('#rg-files').onchange=async e=>{
 const files=[...e.target.files];e.target.value='';let ok=0;
 for(const f of files){try{if(f.size>33554432)continue;const a=aggrega(JSON.parse(await f.text()));state.fonti[a.tipo]=a;ok++}catch{}}
 $('#rg-msg').textContent=ok+' file riconosciuti su '+files.length+'. Per ogni tipo resta l’ultimo valido. Gli esiti non sono ricalcolati.';fonti();
 };
 $('#rg-clear').onclick=()=>{state.fonti={};$('#rg-msg').textContent='Riepiloghi eliminati. Per cancellare anche le ipotesi usa Svuota valori.';fonti()};
 function draw(){
 const p=state.p,rows=confronto(p);
 $('#rg-src').textContent=state.esempio?'Esempio numerico fittizio':'Ipotesi modificabili · verifica anche i valori di esempio residui';
 $('#rg-t').textContent='T'+p.trimestre;
 const box=$('#rg-chart');
 if(!rows){box.textContent='Completa i valori. Per simulare un fermo indica da 1 al totale dei mezzi coinvolti e durate intere da 0 a 30 giorni.';return}
 const diff=rows[1].totale-rows[2].totale;
 box.innerHTML=`<div class="rg-legend">··· Senza fermo　━ A　┅ B</div>${grafico(rows,p.trimestre)}
 <p role="status"><strong>${diff===0?'Stesso impatto economico':'Intervento '+(diff>0?'B':'A')+' · risparmio '+euro(Math.abs(diff))}</strong></p>
 <div class="rg-pair">${rows.slice(1).map((r,i)=>`<div><b>${nomi[i+1]} · ${euro(r.totale)}</b><div class="rg-bar"><i style="width:${100*r.costo/(r.totale||1)}%"></i></div>Preventivo ${euro(r.costo)}<br>Ricavo perso ${euro(r.perso)}<br>Minimo ${euro(r.minimo)}<br>${r.negativo<0?'Cassa mai negativa':'Deficit da T'+r.negativo}<p><button class="btn" data-send="${i}">Simula ${i?'B':'A'} nel mese →</button></p></div>`).join('')}</div>
 <p class="small">Composizione del costo · blu per il preventivo, ambra per il ricavo perso.</p>
 <details><summary>Cassa per trimestre (€)</summary><div class="tablewrap"><table><thead><tr><th>Periodo</th>${nomi.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody>${rows[0].serie.map((_,i)=>`<tr><th>T${i}</th>${rows.map(r=>'<td>'+euro(r.serie[i])+'</td>').join('')}</tr>`).join('')}</tbody></table></div></details>`;
 const chart=box.querySelector('svg');
 chart.style.cursor='crosshair';
 chart.onclick=e=>{
  const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse()).x;
  state.p.trimestre=Math.max(1,Math.min(20,Math.round((x-95)/29)));
  state.esempio=false;
  sync();
 };
 box.querySelectorAll('[data-send]').forEach(b=>b.onclick=()=>{
 const alt=+b.dataset.send;
 app.impattoDraft={a:{guasti:true},p:{capitale:p.capitale,mezzi:p.mezzi,ricavo:p.ricavo,extra:p.fissi,fermi:p.fermi,giorni:alt?p.attesa:p.giorni,riparazioni:alt?p.alternativa:p.preventivo}};
 delete app.ipotesiCampo;delete app.ipotesiEconomia;
 app.go('flottalab/impatto');
 });
 }
 function sync(){inputs.forEach(el=>el.value=state.p[el.dataset.rg]??'');draw()}
 inputs.forEach(el=>el.oninput=()=>{state.p[el.dataset.rg]=el.valueAsNumber;state.esempio=false;draw()});
 $('#rg-reset').onclick=()=>{state.p=Object.fromEntries(Object.keys(demo).map(k=>[k,k==='trimestre'?1:null]));state.esempio=false;sync()};
 $('#rg-demo').onclick=()=>{state.p={...demo};state.esempio=true;sync()};
 $('#rg-fleet').onclick=()=>{
 const f=app.fleetScenario;if(!f)return app.go('flottalab/flotta');
 const m=metrics(f.fleet,f.day);state.p.mezzi=m.mezzi;state.p.fermi=m.fermi;state.esempio=false;sync();
 };
 sync();
 }};
}
