import { esc, fmt, st, table } from '../ui.js';
import { eventi, impattoMensile, impattoTecnico } from '../lib/impatto.js';

const base = {
  mezzi:'Mezzi aziendali, escluso Vito', posti:'Posti disponibili', capitale:'Cassa iniziale (€)',
  ricavo:'Ricavo per mezzo (€/mese)', affitto:'Affitto (€/mese)', energia:'Energia (€/mese)',
  it:'IT e cloud (€/mese)', partner:'Partner (€/mese)', extra:'Altri costi (€/mese)'
};
const aggiunte = [
  [['guasti'],{fermi:'Mezzi fermi',giorni:'Giorni di fermo per mezzo',riparazioni:'Riparazioni totali (€)'}],
  [['vito'],{trasporto:'Trasporto alternativo (€)'}],
  [['partnerOff'],{sostituto:'Sostituzione partner (€)'}],
  [['sala','archivio','rete','vito','partnerOff'],{ritardo:'Ore totali da recuperare',costoOra:'Costo aggiuntivo (€/ora)'}],
  [['crescita'],{nuovi:'Nuovi mezzi oltre al socio',acquisti:'Acquisti totali (€)'}],
  [['canone'],{aumento:'Incremento canone (€/mese)'}],
  [['riserva'],{prelievo:'Cassa sottratta (€)'}],
  [['tariffa'],{rincaro:'Rincaro (%)'}],
  [['campo'],{investimento:'Adeguamenti del campo (€)'}],
  [['locale'],{cloud:'Abbonamenti eliminati (€/mese)'}],
  [['servizio','locale'],{hardware:'Nuovo hardware (€)'}],
  [['servizio','locale','campo'],{watts:'Carico aggiuntivo totale (W)',ore:'Ore di utilizzo al giorno',prezzo:'Tariffa prima del rincaro (€/kWh)'}]
];
const labels = Object.assign({},base,...aggiunte.map(([,fields])=>fields));
const euro = n=>fmt(n,2)+' €';
const metric = (label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;

function risultati(app, a, p) {
  const t = impattoTecnico(app.idx,a);
  const m = impattoMensile(p,a);
  const missing = m.mancanti || [];
  const errore = !!m.errori.length;
  const completo = !errore && !missing.length;
  const attivi = Object.keys(eventi).filter(k=>a[k]);
  const voci = m.voci?.filter(([,v])=>v) || [];
  const max = Math.max(...voci.map(([,v])=>Math.abs(v)),1);
  const economico = voci.length ? `<div class="imp-flussi">${voci.map(([nome,v])=>`<div><span>${nome}</span><strong>${v>0?'+':''}${euro(v)}</strong><i aria-hidden="true" style="width:${100*Math.abs(v)/max}%;background:var(--${v>0?'ok':'bad'})"></i></div>`).join('')}</div>` : '<p>Nessun flusso incrementale calcolabile con le voci inserite.</p>';
  const tecniche = t.processi.map(r=>[`<a href="#e/${r.id}">${esc(app.idx.get(r.id).name)}</a><br>${r.nome}`,st(r.prima),st(r.dopo),r.cause.map(esc).join(' · ') || 'Nessun vincolo aggiuntivo nel modello.']);
  return `<div class="imp-metrics" role="status">
    ${metric('Percorsi fermi', t.fermi+' / '+t.processi.length)}
    ${metric('Mezzi senza posto',fmt(m.eccedenza))}
    ${metric('Ore da recuperare',fmt(missing.includes('ritardo')?null:m.ritardo,1))}
    ${metric('Δ cassa '+(completo?'':'parziale'),errore || !voci.length && !completo?'n.d.':euro(m.delta))}
  </div>
  ${errore?`<p class="callout warn" role="alert">${m.errori.map(esc).join(' ')}</p>`:''}
  <h2>Conseguenze operative</h2>
  ${attivi.length?`<ul class="imp-conseguenze">${attivi.map(k=>`<li><strong>${esc(eventi[k][0])}</strong> ${esc(eventi[k][1])}</li>`).join('')}</ul>`:'<p>Seleziona almeno un evento per modificare lo scenario iniziale.</p>'}
  ${m.eccedenza>0?'<p class="callout warn">Lo spazio ipotizzato è insufficiente. I ricavi includono anche i mezzi in esubero e richiedono una sistemazione alternativa. Inserisci gli eventuali oneri prima di decidere.</p>':''}
  <h2>Dal servizio al lavoro sul campo</h2>
  <p>Possibili usi aziendali dei servizi censiti. Per ogni attività vale la condizione peggiore fra servizio e accesso remoto. La postazione del Vito si valuta a bordo. Un accesso incerto resta da verificare.</p>
  ${table(['Attività','Prima','Dopo','Dipendenze'],tecniche)}
  <p><a href="#simula${t.ids.length?'?f='+t.ids.join(','):''}">Apri i guasti tecnici nella sala di controllo →</a></p>
  <p class="small muted">Il collegamento trasferisce solo i guasti dei componenti censiti. La connessione del campo e le ricadute aziendali sono ipotesi distinte.</p>
  ${errore?'':`<h2>Cassa a fine mese</h2>
  ${missing.length?`<p class="callout warn">Calcolo parziale. Voci escluse o da precisare · ${missing.map(k=>esc(labels[k])).join(', ')}.</p>`:''}
  ${completo?`<div class="imp-metrics">${metric('Prima',euro(m.prima.cassa))}${metric('Dopo',euro(m.cassa))}</div>${m.cassa<0?'<p class="callout warn">La cassa finale simulata è negativa.</p>':''}`:''}
  ${economico}
  <p class="small muted">Ogni barra confronta la variazione della voce con la variazione maggiore in valore assoluto. Il segno indica l’effetto sulla cassa.</p>
  ${(a.campo||a.servizio||a.locale)&&!missing.includes('ore')&&!missing.includes('watts')?`<p>Carico aggiuntivo · <strong>${fmt(m.kWh,2)} kWh/mese</strong></p>`:''}`}
  <details><summary>Metodo, fonti e limiti</summary>
  <p>Il confronto usa il primo mese del modello economico, limitato alle voci mostrate. Cassa finale = cassa iniziale + ricavi − spese − investimenti − prelievi. I ricavi si considerano incassati nel mese. Finanziamenti, imposte e ammortamenti restano fuori.</p>
  <p>Il mancato ricavo è proporzionale ai giorni di fermo sul mese medio (365/12), al massimo l’intero mese. Il socio aggiunge un veicolo disponibile alle stesse condizioni unitarie. I mezzi fermi occupano un posto.</p>
  <p>Energia aggiunta = W × ore/giorno × (365/12) ÷ 1.000. Il rincaro si applica al totale energetico. Il fermo tecnico non implica un risparmio elettrico misurabile. Il costo del ritardo usa le ore di recupero complessive, senza sommare due volte tempi sovrapposti.</p>
  <p>Fonte tecnica · entità e relazioni del Faldone, motore dei guasti. Scenari e collegamenti aziendali · ipotesi FlottaLab da verificare. Nessuna autorizzazione del campo è presunta.</p></details>`;
}

export function impatto(app) {
  const campo=app.ipotesiCampo, econ=app.ipotesiEconomia;
  const draft=app.impattoDraft || {p:{},a:campo||econ?{}:{sala:true}};
  const p={...draft.p},a={...draft.a};
  const fonti=[];
  for(const [src,nome] of [[econ,'Economia'],[campo,'Campo']]) {
    if(!src) continue;
    const keys=Object.keys(src).filter(k=>Object.hasOwn(labels,k)&&Number.isFinite(src[k]));
    keys.forEach(k=>{p[k]=src[k];});
    if(keys.length) fonti.push(nome+' · '+keys.map(k=>labels[k]).join(', '));
  }
  if(Number.isFinite(campo?.investimento)) a.campo=true;
  delete app.ipotesiCampo;
  delete app.ipotesiEconomia;
  const field = k=>`<label class="f">${esc(labels[k])}<input type="number" min="0" step="${['mezzi','fermi','nuovi','posti'].includes(k)?'1':'any'}" placeholder="n.d." data-imp="${k}" value="${esc(p[k])}"></label>`;
  const html=`<section class="imp-lab"><span class="simtag">Simulazione · un mese</span>
  <h1 id="ptitle">Dalla sala server alla cassa</h1>
  <p>Combina più imprevisti e decisioni. Verifica quali attività si fermano, quanti mezzi trovano posto e quanto costa recuperare il tempo perso.</p>
  <div class="imp-layout"><div class="card">
  <h2>Eventi da combinare</h2>
  <div class="imp-events">${Object.entries(eventi).map(([k,[nome]])=>`<label><input type="checkbox" data-evento="${k}" ${a[k]?'checked':''}>${esc(nome)}</label>`).join('')}</div>
  <h2>Ipotesi iniziali</h2>
  <p class="small muted">Valori temporanei nella sola scheda aperta. Lascia vuote le voci ignote e indica 0 per escludere una spesa.</p>
  ${fonti.length?`<p class="small" id="imp-import">Ipotesi importate e modificabili · ${esc(fonti.join(' / '))}</p>`:''}
  <div class="imp-fields">${Object.keys(base).map(field).join('')}</div>
  <div id="imp-var"><h2>Effetti da stimare</h2>
  <p class="small muted">Inserisci una sola volta le ore e i costi condivisi tra più eventi. I guasti non determinano automaticamente perdite economiche.</p>
  ${aggiunte.map(([keys,fields])=>`<div class="imp-fields" data-gruppo="${keys.join(' ')}">${Object.keys(fields).map(field).join('')}</div>`).join('')}</div>
  <p><button class="btn" type="button" id="imp-clear">Azzera ipotesi ed eventi</button></p>
  <div class="chips"><a class="chip" href="#flottalab/campo">Campo</a><a class="chip" href="#flottalab/economia">Economia</a><a class="chip" href="#costi">Energia</a></div>
  </div><div id="imp-esiti"></div></div></section>`;
  return {title:'Simulazioni trasversali',html,mount(root){
    const inputs=root.querySelectorAll('[data-imp]'), checks=root.querySelectorAll('[data-evento]');
    const refresh=()=>{
      checks.forEach(el=>{a[el.dataset.evento]=el.checked;});
      inputs.forEach(el=>{p[el.dataset.imp]=el.value===''?null:el.valueAsNumber;});
      const groups=[...root.querySelectorAll('[data-gruppo]')];
      groups.forEach(g=>{g.hidden=!g.dataset.gruppo.split(' ').some(k=>a[k]);});
      root.querySelector('#imp-var').hidden=groups.every(g=>g.hidden);
      app.impattoDraft={p,a};
      root.querySelector('#imp-esiti').innerHTML=risultati(app,a,p);
    };
    root.querySelector('.imp-lab').addEventListener('input',refresh);
    root.querySelector('#imp-clear').addEventListener('click',()=>{
      checks.forEach(el=>{el.checked=false;}); inputs.forEach(el=>{el.value='';});
      root.querySelector('#imp-import')?.remove(); refresh();
    });
    refresh();
  }};
}
