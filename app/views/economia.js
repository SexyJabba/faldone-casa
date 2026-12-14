import { proiezione, strategie, leggiCampo } from '../lib/economia.js';
import { fmt, esc, table } from '../ui.js';
import { bars } from '../lib/charts.js';

const gruppi = {
  'Punto di partenza': {capitale:'Liquidità propria (€)',mezzi:'Mezzi iniziali',ricavo:'Ricavo mensile per mezzo (€)',affitto:'Canone mensile (€)',prezzo:'Acquisto per mezzo (€)',riserva:'Riserva minima (€)'},
  'Campo e flotta': {investimento:'Adeguamento area (€)', avvio:'Altri investimenti (€)', posti:'Posti disponibili', conferiti:'Mezzi già conferiti', fermi:'Mezzi fermi', crescita:'Acquisti ogni anno dal secondo',vita:'Vita utile (anni)',svalutazione:'Svalutazione annua (%)'},
  'Spese mensili in euro': {amministrazione:'Amministrazione',partner:'Partner',energia:'Energia',it:'Informatica',extra:'Altri costi fissi',assicurazione:'Assicurazione per mezzo', manutenzione:'Manutenzione per mezzo',ricambi:'Ricambi per mezzo'},
  'Prestito e apporti': {prestito:'Finanziamento (€)',durata:'Durata (mesi)',tasso:'Tasso annuo (%)',...Object.fromEntries(Array.from({length:8},(_,i)=>['socio'+i,'Socio '+(i+1)+' (€)'])), ingresso:'Mese di ingresso',nuovoSocio:'Nuovo socio (€)',investitore:'Investitore (€)'},
  'Stagionalità, guasti e rischio': {trim0:'Gen–mar (± %)',trim1:'Apr–giu (± %)',trim2:'Lug–set (± %)',trim3:'Ott–dic (± %)',evento:'Mese del guasto',guasto:'Costo del guasto (€)',variazione:'Scostamento ricavi (± %)',mesiCrisi:'Crisi iniziale (mesi)',calo:'Calo durante la crisi (%)'}
};
const money = v => fmt(v,2)+' €';
const sum = (rows,key)=>rows.reduce((s,r)=>s+r[key],0);
const kpi = (k,v)=>`<div><span>${k}</span><strong>${v}</strong></div>`;
function curva(rows,key,label,unit='€') {
  const values=rows.map(r=>r[key]), min=Math.min(...values,0), max=Math.max(...values,0);
  const y=v=>100-90*(v-min)/(max-min||1);
  return `<figure class="card"><figcaption>${label} · ${unit}</figcaption>
  <svg viewBox="0 0 360 112" aria-hidden="true"><path stroke="var(--line2)" stroke-dasharray="4 3" d="M0 ${y(0)}H360"/>
  <polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${values.map((v,i)=>[i*360/(rows.length-1),y(v)].join(',')).join(' ')}"/></svg>
  <span class="small">Mese 1 → ${rows.length} · min ${fmt(Math.min(...values))} / max ${fmt(Math.max(...values))}</span></figure>`;
}
function sankey(rows,p) {
  const start = (p.capitale||0)+(p.prestito||0)+Object.entries(p).filter(([k])=>k.startsWith('socio')).reduce((t,[,n])=>t+n,0);
  const end=rows.at(-1).cassa;
  const left=[['Fondi iniziali',start],['Apporti',sum(rows,'apporto')],['Ricavi',sum(rows,'ricavi')],['Deficit',Math.max(0,-end)]];
  const right=[['Investimenti',sum(rows,'area')+sum(rows,'acquisto')],['Gestione',sum(rows,'diretti')+sum(rows,'fissi')],['Prestito',sum(rows,'rimborso')+sum(rows,'interesse')],['Cassa',Math.max(0,end)]];
  const total=left.reduce((s,[,v])=>s+v,0)||1;
  function branch(arr,dir) {
    let pos=60;
    return arr.map(([label,value],i)=>{
      const h=140*value/total, y=pos+h/2;
      pos+=h;
      const x=dir?440:160, mid=dir?384:216;
      return `<path d="M${x} ${i*170+84} C${mid} ${i*170+84} ${mid} ${y+210} 300 ${y+210}" stroke="${dir?'var(--sim)':'var(--accent)'}" opacity=".8" fill="none" stroke-width="${h}"/><text x="${dir?595:5}" y="${i*170+75}" text-anchor="${dir?'end':'start'}" fill="currentColor">${label}<tspan x="${dir?595:5}" dy="25">${fmt(value)} €</tspan></text>`;
    }).join('');
  }
  return `<figure class="card"><figcaption>Flussi di cassa · intero periodo</figcaption><svg viewBox="0 0 600 680" role="img" aria-label="Entrate e uscite in euro"><g font-size="21">${branch(left,0)}${branch(right,1)}</g></svg><p class="small">Spessore proporzionale agli euro. Il deficit indica il fabbisogno finale scoperto.</p></figure>`;
}
function report(p,years,mode) {
  const plans=strategie.map((_,i)=>proiezione(p,years,i)), rows=plans[mode], last=rows.at(-1);
  const first=rows.find(r=>r.utileCum>=0 && r.ricavi>0);
  const low=rows.find(r=>r.cassa<(p.riserva||0));
  const split=Array.from({length:8},(_,i)=>({label:'Socio '+(i+1),value:p['socio'+i]})).filter(r=>r.value>0);
  if(p.capitale) split.push({label:'Fondi propri',value:p.capitale});
  if(sum(rows,'apporto')) split.push({label:'Nuovo ingresso',value:sum(rows,'apporto')});
  const total=split.reduce((s,r)=>s+r.value,0);
  const byMonth=rows.map(r=>[r.mese,r.mezzi,money(r.ricavi),money(r.costi),money(r.ammortamento),money(r.utile),money(r.utileCum),money(r.cassa),money(r.debito),money(r.valore)]);
  return `<div class="eco-kpis" aria-live="polite">${kpi('Cassa finale',money(last.cassa))}${kpi('Utile ante imposte',money(last.utileCum))}${kpi('Primo pareggio cumulato',first?'Mese '+first.mese:'Non raggiunto')}${kpi('Sotto la riserva',low?'Mese '+low.mese:'Mai')}${kpi('Mezzi finali',last.mezzi)}${kpi('Posti mancanti',p.posti==null?'n.d.':Math.max(0,last.mezzi-p.posti))}</div>
    <div class="eco-graphs">${curva(rows,'cassa','Liquidità')}${curva(rows,'utileCum','Utile cumulato e pareggio')}${curva(rows,'utile','Utile del mese')}${curva(rows,'mezzi','Flotta','mezzi')}</div>
    <p class="small">Il tratteggio segna lo zero. Il pareggio dell’utile non implica il recupero del capitale.</p>
    <details><summary>Apri il calendario mensile dei flussi</summary>${table(['Mese','Mezzi','Ricavi','Costi','di cui ammortamento','Utile','Cumulato','Liquidità','Debito residuo','Valore mezzi acquistati'],byMonth)}</details>
    <h2>Confronto e sensibilità</h2>
    <p>Le ipotesi sono comuni. Il minimo congela gli acquisti successivi, l’avvio progressivo aggiunge mezzi ad anni alterni dal secondo. L’autofinanziamento limita gli acquisti alla cassa oltre la riserva. L’espansione raddoppia gli acquisti annui. Per distinguere gli altri casi imposta apporti, scostamento dei ricavi e crisi.</p>
    ${table(['Strategia','Mezzi','Ricavi','Utile','Liquidità minima','Liquidità finale'],plans.map((a,i)=>[i===mode?'<b>'+strategie[i]+'</b>':strategie[i],a.at(-1).mezzi,money(sum(a,'ricavi')),money(a.at(-1).utileCum),money(Math.min(...a.map(r=>r.cassa))),money(a.at(-1).cassa)]))}
    <h2>Capitale e redditività</h2>
    <div class="eco-graphs">${sankey(rows,p)}<div>${total?bars('Conferimenti e capitale proprio',split,'€')+table(['Parte','Quota','Utile teorico'],split.map(r=>[r.label,fmt(100*r.value/total,2)+'%',money(last.utileCum*r.value/total)]))+'<p class="small">Riparto indicativo sul denaro conferito a fine periodo, senza ponderazione temporale o diritti contrattuali.</p>':'Inserisci i conferimenti per vedere la distribuzione.'}</div></div>
    <h2>Costi e benefici per mezzo · ultimo mese</h2>
    <p>Il modello usa costi uniformi e divide le spese comuni tra tutti i mezzi. Per valutare un mezzo specifico simula solo quel veicolo con le sue spese.</p>
    ${last.mezzi ? table(['Stato','Unità','Ricavo unitario','Costo unitario','Margine unitario'],[['Operativo',last.attivi],['Fermo',last.mezzi-last.attivi]].filter(([,n])=>n).map(([label,n])=>{const rev=label==='Fermo'?0:last.ricavi/n;return [label,n,money(rev),money(last.costi/last.mezzi),money(rev-last.costi/last.mezzi)]})):'Nessun mezzo.'}`;
}

export function economia(app) {
  const state=app.pianoEconomico ??= {params:{},years:1,mode:0};
  const p=state.params;
  const field=([k,label])=>{
    const integer=['mezzi','posti','conferiti','fermi','crescita','vita','durata','ingresso','evento','mesiCrisi'].includes(k);
    return `<label class="f">${label}<input type="number" step="${integer?'1':'any'}" min="${k.startsWith('trim')?-100:0}" max="${['calo','svalutazione','variazione'].includes(k)?100:1e10}" data-input="ecofield" data-key="${k}" value="${esc(p[k])}" placeholder="Ipotesi"></label>`;
  };
  return {title:'Economia',html:`<section class="eco"><h1 id="ptitle">Il piano economico</h1>
   <p>Quanto può crescere la flotta senza intaccare la riserva? Prova diverse ipotesi per lo stesso campo. Dati anonimi solo in memoria fino al ricaricamento. Evita informazioni riservate.</p>
   <div class="chips">${['Campo','Flotta'].filter(k=>app['ipotesi'+k]).map(k=>`<button data-action="ecoimport" data-src="${k}" class="btn">Importa da ${k}</button>`).join('')}<button class="btn" data-action="ecoimpact">Simula imprevisti →</button></div>
   <p class="callout warn">Ogni valore è ipotetico. Le voci lasciate vuote sono escluse dal calcolo. Senza canone, acquisti e spese complete i risultati sono parziali.</p>
   ${Object.entries(gruppi).map(([name,fields],i)=>`<details ${i?'':'open'}><summary>${name}</summary><div class="eco-fields">${Object.entries(fields).map(field).join('')}</div></details>`).join('')}
   <details><summary>Metodo di calcolo e limiti</summary><p>Il primo mese comprende avvio, acquisti esclusi i conferimenti e adeguamento. Il finanziamento rimborsa capitale costante e interessi mensili sul residuo. L’utile sottrae costi, interessi e ammortamento lineare degli investimenti. La liquidità considera gli esborsi effettivi al posto degli ammortamenti. Svalutazione composta separata sul prezzo di acquisto. IVA, tasse, vendita e tempi di incasso esclusi. La capienza segnala gli eccessi senza impedire l’acquisto.</p></details>
   <div class="eco-fields card"><label class="f">Orizzonte<select data-change="ecoyears">${[1,3,5,10].map(y=>`<option value="${y}" ${state.years===y?'selected':''}>${y} ${y===1?'anno':'anni'}</option>`).join('')}</select></label><label class="f">Strategia<select data-change="ecomode">${strategie.map((s,i)=>`<option value="${i}" ${state.mode===i?'selected':''}>${s}</option>`).join('')}</select></label></div>
   <div id="ecores"></div>
   <h2>Campo e Cantiere · scenario storico</h2>
   <p>Carica l’esportazione CSV del simulatore edile-agricolo per affiancare i risultati storici. L’utile automobilistico ante imposte resta separato dai redditi netti. Nessun canone o permesso agricolo viene trasferito automaticamente.</p>
   <label class="f">Risultati di Campo e Cantiere<input type="file" accept=".csv" data-change="ecocsv"></label><div id="ecoold" aria-live="polite"></div></section>`,
  mount(root) {
    const inputs=[...root.querySelectorAll('[data-input=ecofield]')];
    const out=root.querySelector('#ecores');
    function draw(){
      const error=inputs.some(e=>!e.validity.valid)?'Controlla i valori inseriti. Usa numeri interi per mezzi, posti e durate.':
        p.fermi>p.mezzi || p.conferiti>p.mezzi?'I fermi o i conferimenti superano la flotta.':
        p.prestito&&!p.durata?'Indica la durata del prestito.':
        [p.capitale,p.mezzi,p.ricavo,p.affitto].some(v=>v==null)?'Inserisci liquidità, mezzi, ricavo unitario e canone. Usa zero solo se previsto dalla tua ipotesi.':'';
      out.innerHTML=error?'<p role="status">'+error+'</p>':report(p,state.years,state.mode);
    }
    app.on('ecofield',el=>{p[el.dataset.key]=el.value===''?null:Number(el.value);draw()});
    app.on('ecoyears',el=>{state.years=+el.value;draw()});
    app.on('ecomode',el=>{state.mode=+el.value;draw()});
    app.on('ecoimport',el=>{
      const source=app['ipotesi'+el.dataset.src];
      for(const field of inputs){const key=field.dataset.key;if(Number.isFinite(source[key])){p[key]=source[key];field.value=source[key]}}
      draw();app.toast('Ipotesi importate da '+el.dataset.src);
    });
    app.on('ecoimpact',()=>{app.ipotesiEconomia=Object.fromEntries(['capitale','mezzi','ricavo','affitto','energia','it','partner','extra'].map(k=>[k,p[k]??null]));app.go('flottalab/impatto')});
    app.on('ecocsv',async el=>{
      const dest=root.querySelector('#ecoold'), file=el.files[0];
      if(!file)return;
      try{
        if(file.size>50000)throw new Error();
        const history=leggiCampo(await file.text());
        dest.innerHTML=table(['Anno','Netto edile','Netto agricolo','Netto mensile'],history.map(r=>[r.anno,money(r.edile),money(r.agricolo),money(r.mese)]));
      }catch{dest.textContent='File non valido. Usa il CSV originale di Campo e Cantiere (massimo 50 kB).'}
    });
    draw();
  }};
}
