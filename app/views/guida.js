import {esc} from '../ui.js';

import {tempo} from '../lib/quadro.js';

function stima(){
  const dati=[...document.querySelectorAll('#q-tempo input')];
  const out=document.getElementById('q-risultato');
  if(dati.some(el=>!el.validity.valid)){
    out.textContent='Inserisci in ogni campo un numero intero da 0 a 10.000.';
    return;
  }
  const t=tempo(...dati.map(el=>el.valueAsNumber));
  const durata=m=>[Math.floor(m/60)?Math.floor(m/60).toLocaleString('it-IT')+' h':'',m%60||!m?(m%60)+' min':''].join(' ').trim();
  const barra=(nome,m)=>`<div class="q-tempi">${nome} · <strong>${durata(m)}</strong><div class="q-track"><i style="width:${100*m/Math.max(1,t.prima,t.dopo)}%"></i></div></div>`;
  out.innerHTML=barra('Come oggi',t.prima)+barra('Con il metodo, preparazione inclusa',t.dopo)+
    `<p><b>${t.saldo===0?'Stesso tempo':durata(Math.abs(t.saldo))+(t.saldo>0?' in meno':' in più')} nel primo anno.</b>
    ${!dati[3].valueAsNumber?'':t.pareggio===null?'A queste condizioni il tempo iniziale non si recupera.':'Il tempo iniziale si recupera dopo '+t.pareggio+(t.pareggio===1?' volta.':' volte.')}</p>`;
}

const casi=[
  ['affiancamento','Persone','La riunione cambia sede','Hai prenotato una stanza e un proiettore. Un’ora prima, la riunione si sposta.',
   ['Correggere il calendario','Avvertire chi apre la sala','Liberare il proiettore','Annullare il riscaldamento'],
   ['Cambia la sede una volta','La vecchia sala si libera insieme al kit','La nuova sede verifica orari e disponibilità'],
   'Chi apre la sala controlla che sia pronta. Se manca la rete, deve poter usare i comandi sul posto.',
   'Per una terza sede si riparte dall’elenco delle verifiche. Si provano i comandi e si assegnano gli accessi a chi ne ha bisogno.','mondi/casa/filiali','Segui il cambio di sede'],
  ['serie','Laboratorio','Quel pezzo serve di nuovo','Un mobile richiede un supporto già costruito due anni fa. Ora ne servono dieci.',
   ['Rifare le misure','Cercare il materiale','Ricordare quale vite teneva','Chiedere di nuovo i prezzi'],
   ['Ritrova il disegno del primo pezzo','Risali a misure, materiali e prove fallite','Confronta scorte, tempi e preventivi'],
   'Una persona in laboratorio prova il primo esemplare e decide se produrre gli altri nove.',
   'Chi arriva dopo può ripetere il lavoro e documentare una misura migliore senza perdere quella precedente.','inventario','Esplora i materiali'],
  ['calore','Casa','Una stanza fredda, una stanza calda','I computer scaldano la sala server. Nello stesso momento, in casa potrebbe servire calore.',
   ['Cercare le bollette','Capire quali macchine lavorano','Ricostruire gli orari del riscaldamento'],
   ['Confronta i consumi delle macchine','Cerca le ore in cui serve calore','Stima quanto resterebbe dopo le perdite'],
   'Serve misurare sul posto. Quando la stanza è già calda il recupero può valere zero.',
   'Lo stesso confronto aiuta a decidere se recuperare calore in laboratorio. Le misure vanno ripetute nella nuova sede.','quadro/rete','Prova a spegnere una macchina'],
  ['restauro','Motori','Un furgone visto per caso','Vedi un annuncio interessante. Prima di acquistare vuoi capire quanto costerebbe rimettere il mezzo in strada.',
   ['Ritrovare l’annuncio','Cercare i vecchi guasti','Rifare l’elenco dei ricambi','Ricalcolare il fermo'],
   ['Salva solo l’opportunità che ti interessa','Riprendi una diagnosi simile','Confronta acquisto e riparazioni nel simulatore'],
   'Il tecnico verifica i difetti reali. Una stima non impegna denaro e il mezzo resta in valutazione.',
   'Anche se rinunci, la prossima volta hai un metodo per riconoscere una buona occasione.','flottalab/economia','Prova il piano economico'],
  ['assistenza','Servizi','Si rompe ancora la stessa cosa','Una segnalazione assomiglia a un guasto di mesi fa. Chi lo aveva risolto oggi è altrove.',
   ['Cercare tra i messaggi','Capire quale modello era','Ripetere i tentativi già falliti'],
   ['Apri la storia del bene','Confronta sintomi e configurazione','Riparti dalla prova che aveva funzionato'],
   'Il responsabile verifica il risultato e annota perché questa volta ha funzionato o meno.',
   'Un collaboratore può imparare dal caso precedente e proporre un controllo periodico, prima sui nostri locali.','direzione/manutenzione','Leggi cosa conservare'],
  ['regia-ia','Sala server','Due lavori, due macchine','Devi confrontare tre preventivi e intanto cercare una misura. Il confronto richiede tempo, la misura ti serve subito.',
   ['Tenere i documenti aperti','Aspettare che il confronto finisca','Ricostruire poi da dove eri partito'],
   ['Selezioni i documenti per lo Studio di Astra','M8 li confronta anche se chiudi il portatile','M3 resta libero per rispondere alla domanda breve'],
   'Rileggi gli importi sulle fonti e decidi tu cosa condividere. Una risposta non autorizza una spesa.',
   'La stessa coda può ricevere un dossier da un’altra sede. Ogni incarico conserva le proprie fonti e i propri permessi.','e/M8','Guarda dentro M8'],
  ['diario','Regia','Una sola volta, anche senza rete','Hai finito un lavoro fuori sede. Il telefono perde la connessione proprio mentre invii ore e materiali.',
   ['Richiamare la segreteria','Controllare il foglio','Trascrivere i dati','Cercare eventuali doppioni'],
   ['Conserva una bozza numerata','Al rientro cerca la ricevuta dello stesso numero','Invia solo se manca la registrazione'],
   'Chi ha svolto il lavoro verifica quantità e ore. La migrazione dei vecchi registri richiede ancora una prova.',
   'La stessa regola può servire per una consegna o un intervento in una filiale diversa.','direzione/lavoro','Esplora il diario di lavoro']
];

export function guida(app){
  const corrente=casi.find(c=>c[0]===app.query.caso)||casi[0];
  const [id,area,titolo,apertura,manuale,collegato,verifica,sviluppo,route,invito]=corrente;
  const next=casi[(casi.indexOf(corrente)+1)%casi.length];
  const lista=azioni=>azioni.map(a=>`<li>${esc(a)}</li>`).join('');
  app.on('ricalcola-tempo',stima);
  return {title:titolo,mount:stima,html:`<nav class="q-bar" aria-label="Storie del Faldone">${casi.map(([k,t])=>`<a class="chip" href="#storie?caso=${k}" ${k===id?'aria-current="page"':''}>${t}</a>`).join('')}</nav>
  <p>Nel Faldone conservo quello che ho deciso, come ho fatto e cosa ha funzionato. Se cambia una persona, una stanza o un progetto, so da dove ripartire.</p>
  <section class="q-storia"><p class="eyebrow">${area} · In sviluppo</p><h1 id="ptitle">${titolo}</h1><p>${apertura}</p></section>
  <div class="q-coppia"><section class="q-pannello"><h2>Se ogni cosa sta per conto suo</h2><ul>${lista(manuale)}</ul></section>
  <section class="q-pannello q-unito"><h2>Con le informazioni collegate</h2><ol>${lista(collegato)}</ol></section></div>
  <section class="q-pannello"><h2>Che cosa resta da fare</h2><p>${verifica}</p>
  <h2>La prossima volta</h2><p>${sviluppo}</p>
  <div class="q-bar"><a class="btn primary" href="#${route}">${invito} →</a><a href="#percorsi/${id}">Segui il percorso e le fonti</a></div></section>
  <p>Regia organizza il lavoro quotidiano. Il Faldone conserva il metodo e le ragioni delle scelte. Il tempo recuperato dipende da quanto spesso ripeti il lavoro.</p>
  <section class="q-pannello" id="q-tempo"><h2>Quanto tempo mi torna?</h2>
  <p>Prova con un’attività che ripeti, come cercare le misure di un pezzo. I numeri sono un esempio modificabile. Includi anche i controlli che dovrai continuare a fare.</p>
  <div class="q-form">${['Minuti oggi, ogni volta','Minuti col metodo, ogni volta','Volte al mese','Minuti per preparare tutto'].map((l,i)=>`<label>${l}<input type="number" required min="0" max="10000" value="${[20,5,4,120][i]}" data-input="ricalcola-tempo"></label>`).join('')}</div>
  <div id="q-risultato" aria-live="polite"></div></section>
  <div class="q-bar"><a class="btn" href="#storie?caso=${next[0]}">Continua · ${next[2]} →</a><a href="#quadro">Tutti gli ambiti</a></div>`};
}
