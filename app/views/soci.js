import { icon, table } from '../ui.js';
import { network, groups, startGame, advance, plan, classes, actions, titles, events, projects } from '../lib/soci.js';

// Dati effimeri in questa scheda del browser. Nessuna identità o cifra reale.
let game=startGame();
let selected=0, person=0, section=0;
const zones=['Base','Area vicina','Fuori zona'];
const coverage=network.map(()=>[false,false,false]);
const mark=(a,b)=>a===b?'selected':'';
const options=(items,index)=>items.map((item,i)=>`<option value="${i}" ${mark(i,index)}>${item}</option>`).join('');
const button=(key,value,label,pressed)=>`<button type="button" class="btn" data-sc="${key}" data-n="${value}" ${pressed===undefined?'':`aria-pressed="${pressed}"`}>${label}</button>`;
const tabs=['Rete professionale','Tavolo degli otto','Più dispositivi'];

function relation(){
  const item=network[selected];
  const visible=network.map((x,i)=>x.group===item.group?button('role',i,x.name,i===selected):'').join('');
  return `<div class="sc-map">
    <div class="sc-hub">${icon('network')} FlottaLab</div>
    <div class="sc-branches">${groups.map((label,i)=>button('group',i,`${icon(['people','service','fix'][i])} ${label}`,item.group===i)).join('')}</div>
    <div class="sc-picks" role="group" aria-label="Figure della rete">${visible}</div>
    <article aria-live="polite">
      <p class="sc-caption">Profilo ipotetico · ${item.skill}</p>
      <h3>${item.name}</h3>
      <div class="sc-flow">${item.flow.split(' → ').map(x=>`<strong>${x}</strong>`).join('<span aria-hidden="true">→</span>')}</div>
      <dl>${[['Risorsa',item.resource],['Responsabilità',item.duty],['Rapporto economico',item.terms]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </article>
    </div>
    <details class="sc-details"><summary>Prova la copertura territoriale</summary>
    <p>Seleziona le competenze che immagini disponibili per ciascuna zona. Le colonne sono fasce concettuali, senza distanze, tempi o fornitori accertati. Una casella vuota indica una copertura ancora da ipotizzare.</p>
    <div id="sc-coverage">${matrix()}</div></details>
    <h2>Un’auto personale entra nella flotta</h2>
    <p>Prima di dare le chiavi al gestore, chiarire chi può disporre del mezzo e con quali limiti. Questa è una traccia di confronto da sottoporre a professionisti.</p>
    ${table(['Passaggio','Responsabile ipotizzato','Verifiche prima di procedere'],[
      ['Ingresso','Conferente e amministrazione','Proprietà, vincoli e valore. Distinguere il trasferimento della proprietà dal solo diritto di utilizzo.'],
      ['Accordo','Soci e consulenti','Durata, corrispettivo, copertura assicurativa, danni, recesso e modalità di restituzione.'],
      ['Assegnazione','Gestore del mezzo','Disponibilità, tetto di spesa, autorizzazioni per interventi straordinari e condizioni di sospensione.'],
      ['Verifica','Gestore e soci','Confrontare il margine del mezzo con la soglia concordata, includendo i tempi di fermo. Nessuna soglia documentata.'],
      ['Uscita','Proprietario e amministrazione','Restituire o valutare la vendita se autorizzata. Chiudere i conti e revocare gli accessi.']
    ])}
    <p><a href="#flottalab/flotta">Segui il ciclo del mezzo →</a></p>`;
}

function matrix(){
  return table(['Competenze simulate',...zones],[
    ...network.map((x,i)=>[x.skill,...coverage[i].map((on,j)=>`<button type="button" data-sc="area" data-n="${i*3+j}" aria-pressed="${on}" aria-label="${x.skill}, ${zones[j]}">${on?'Sì':'—'}</button>`)]),
    ['Totale ipotizzato',...zones.map((_,j)=>coverage.filter(row=>row[j]).length+' / '+network.length)]
  ]);
}

const digits=Array.from({length:11},(_,n)=>n+' pt');
function desk(){
  const {members,voters,funds,reason,cost}=plan(game);
  const seat=members[person];
  const last=game.history[0];
  const event=events[game.round%4];
  return `<div class="sc-banner">
    <div><p class="sc-caption">Turno ${game.round+1} · ${event[0]}</p><h2>${event[1]}</h2></div>
    <div class="sc-score">Cassa <b>${game.balance} pt</b>${game.balance<0?'Deficit da coprire':''}</div>
    </div>
    <p>Passatevi il dispositivo. Scegliete un posto, il ruolo, l’azione e il voto di ciascun partecipante. Affidate i posti liberi al computer. L’obiettivo è sostenere la cassa comune e raggiungere il margine minimo per mezzo.</p>
    <div class="sc-seats" role="group" aria-label="Otto posti">${members.map(s=>button('seat',s.id,`
     <span>${s.auto?icon('lab'):icon('people')} ${s.auto?'Auto':'Persona'}</span>
     <strong>S${s.id+1} · ${classes[s.role][0]}</strong>
     <span>${actions[s.act]} · ${s.yes?'Sì':'No'}</span>`,person===s.id)).join('')}</div>
    <fieldset><legend>S${person+1} · ${classes[seat.role][1]}</legend>
     <label>Controllo<select id="sc-auto">${options(['Persona','Automatico'],+seat.auto)}</select></label>
     <label>Classe<select id="sc-role">${options(classes.map(x=>x[0]),seat.role)}</select></label>
     <label>Scelta<select id="sc-act" ${seat.auto?'disabled':''}>${options(actions,seat.act)}</select></label>
     <label>Voto<select id="sc-yes" ${seat.auto?'disabled':''}>${options(['No','Sì'],+seat.yes)}</select></label>
     <label>Accordo sul mezzo<select id="sc-title" ${seat.vehicle?'disabled':''}>${options(titles,seat.title)}</select></label>
     <p>${seat.vehicle?'Mezzo assegnato · '+titles[seat.title]:seat.act===3?'Il mezzo entra in gestione in questo turno.':'Nessun mezzo assegnato. Scegli “Affida un mezzo” per iniziare a gestirlo.'}
     ${seat.vehicle?button('release',person,'Chiudi assegnazione'):''}</p>
    </fieldset>
    <fieldset><legend>Decisione comune</legend>
     <label>Proposta<select id="sc-project">${options(projects.map(([x,v])=>x+' · '+v+' pt'),game.project)}</select></label>
     <label>Canone per turno<select id="sc-fee">${options(digits,game.fee)}</select></label>
     <label>Obiettivo per mezzo<select id="sc-target">${options(digits,game.target)}</select></label>
     <p role="status">${voters} sì su 8 · Versamenti +${funds} pt · ${reason||'Proposta accolta, spesa di '+cost+' pt'}.</p>
    </fieldset>
    <div class="sc-actions">${button('turn',0,'Chiudi il turno '+(game.round+1)+' →')}${button('reset',0,'Nuova partita')}</div>
    <details class="sc-details"><summary>Come si calcolano i punti?</summary>
    <p>Regole illustrative senza equivalenza in euro. Si parte da zero. Ogni socio può versare 3 punti. L’apporto aumenta la cassa e resta separato dal risultato.</p>
    <p>Ogni socio può affidare un solo mezzo e gestirlo già all’ingresso. In uso paga un canone per turno anche se il mezzo resta fermo. La cessione elimina il canone. La chiusura dell’assegnazione toglie il mezzo dal gioco senza accrediti.</p>
    <p>La preparazione serve prima di ogni impiego. Un tecnico prepara due mezzi, gli altri uno. Ogni mezzo attivo genera 6 punti e costa 1 punto di preparazione, con un bonus di 1 punto per gli operativi. Il primo posto servito ruota a ogni turno.</p>
    <p>Una maggioranza di cinque voti e fondi sufficienti consentono di pagare il partner per due preparazioni extra nel turno o di acquistare attrezzature che eliminano il costo unitario di preparazione per tutta la partita.</p>
    <p>I posti automatici finanziano, preparano o affidano mezzi in base alla classe e gestiscono quelli già assegnati. Appoggiano le proposte salvo partner assente o attrezzature già acquistate. Gli eventi si ripetono ogni quattro turni.</p>
    </details>
    ${last?report(last):'<p>Chiudi il primo turno per confrontare contributi, risultato e mezzi fermi.</p>'}`;
}

function report(last){
  const max=Math.max(1,...game.seats.map(s=>s.paid));
  return `<section class="sc-result" aria-live="polite">
    <h2 tabindex="-1" id="sc-report">Turno ${last.round} · ${events[last.event][0]}</h2>
    <p>${projects[last.project][0]} · ${last.voters} voti favorevoli. ${last.reason||'Proposta accolta'}. Capacità di preparazione per ${last.available} mezzi, ${last.active} attivi e ${last.downtime} fermi tra quelli richiesti.</p>
    <div class="sc-flow"><strong>Ricavi ${last.revenue}</strong> − <strong>Spese ${last.expenses}</strong> − <strong>Proposta ${last.cost}</strong> = <strong>Risultato ${last.profit} pt</strong></div>
    <p>La cassa varia del risultato più ${last.funds} punti di versamenti. Il risultato include per intero le spese comuni del turno.</p>
    <h3>Apporti in punti e margine dei mezzi</h3>
    <p>Barre proporzionali al versamento massimo. La percentuale indica la quota dei versamenti cumulati, senza effetti sulla proprietà o sui voti.</p>
    ${table(['Posto','Apporti','Quota','Esito','Margine del turno','Cumulato'],game.seats.map(s=>{
      const total=game.seats.reduce((n,x)=>n+x.paid,0);
      return ['S'+(s.id+1),`<meter max="${max}" value="${s.paid}" aria-label="Apporti S${s.id+1}"></meter> ${s.paid}`,total?Math.round(s.paid/total*100)+'%':'—',s.note,s.points,s.profit];
    }))}
    <details class="sc-details"><summary>Registro dei turni</summary>
    ${table(['Turno','Evento','Apporti','Ricavi','Costi comuni e dei mezzi','Risultato','Cassa'],game.history.map(h=>[h.round,events[h.event][0],h.funds,h.revenue,h.expenses+h.cost,h.profit,h.balance]))}</details>
    <a href="#flottalab/economia">Apri il simulatore economico separato →</a></section>`;
}

export function soci(){
 return {title:'Soci e partner',html:'<h1 id="ptitle">Soci e partner</h1><p>Simulazione locale con profili ipotetici. Nessun accordo societario o fornitore confermato.</p><div id="socitable"></div>',mount(root){
 const box=root.querySelector('#socitable');
 function draw(){
 box.innerHTML=tabs.map((x,i)=>button('tab',i,x,section===i)).join(' ')+(section===0?relation():section===1?desk():`<h2>Partita condivisa · software separato</h2><p>Il tavolo locale supporta otto posti sullo stesso dispositivo. Il simulatore originale gestisce da 8 a 16 soci e da 3 a 8 aziende su 20 trimestri. La prova locale con 11 client simulati ha completato votazioni, contratti e ripresa. Il servizio non è esposto da questo sito. <a href="#flottalab/regia">Leggi una storia esportata</a>.</p><ol><li>Per un eventuale rilascio pubblico, un servizio separato da Pages dovrebbe autenticare i partecipanti e assegnerebbe un posto per identità.</li><li>Il server convaliderebbe le azioni per ruolo, registrando un solo voto per turno. I soci automatici coprirebbero i posti liberi.</li><li>Alla chiusura il server calcolerebbe il risultato, aggiornando i dispositivi su connessione cifrata. Al rientro si recupererebbe l’ultimo turno confermato.</li></ol><p>Prevedere inviti a scadenza, revoca, cancellazione e archivi separati dai dati aziendali.</p>`);
 }
 box.onclick=e=>{
 const b=e.target.closest('[data-sc]');if(!b)return;
 const k=b.dataset.sc,n=+b.dataset.n;
 if(k==='tab')section=n;
 if(k==='role')selected=n;
 if(k==='group')selected=network.findIndex(x=>x.group===n);
 if(k==='seat')person=n;
 if(k==='turn')game=advance(game);
 if(k==='release')game.seats[n].vehicle=false;
 if(k==='reset')game=startGame();
 if(k==='area'){const row=coverage[Math.floor(n/3)];row[n%3]=!row[n%3];box.querySelector('#sc-coverage').innerHTML=matrix()}else draw();
 box.querySelector('[data-sc="'+k+'"][data-n="'+n+'"]')?.focus({preventScroll:true});
 };
 box.onchange=e=>{const key=e.target.id.slice(3),v=+e.target.value;
 if(['fee','project','target'].includes(key))game[key]=v;else game.seats[person][key]=['auto','yes'].includes(key)?!!v:v;
 draw();box.querySelector('#sc-'+key)?.focus({preventScroll:true})};
 draw();
 }};
}
