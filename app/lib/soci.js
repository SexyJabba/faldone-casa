// FlottaLab, mandato 23, 24 e 30. Tassonomia e rapporti esemplificativi.
// Nessun nominativo, territorio, preventivo o ruolo aziendale accertato.
export const groups = [
  'Soci e capitale', 'Mercato e collaborazioni', 'Interventi e forniture'
];

// Una relazione per riga. I vincoli descrivono passaggi da concordare.
export const network = [
  ['Soci operativi', 0, 'Coordinamento', 'Tempo e competenze', 'Registrare disponibilità e fermi. Far approvare le spese oltre delega.', 'Compenso e rimborsi da distinguere dal risultato del mezzo.', 'Mandato → assegnazione → rendiconto'],
  ['Soci finanziatori', 0, 'Pianificazione', 'Liquidità', 'Definire impegno massimo, scadenze e diritto di informazione.', 'Distinguere capitale di rischio da prestito e rimborso.', 'Piano di cassa → delibera → versamento'],
  ['Soci conferenti', 0, 'Gestione dei mezzi', 'Disponibilità di un veicolo', 'Documentare proprietà, condizioni, uso ammesso e restituzione.', 'Concordare valutazione, spese e conseguenze dei danni.', 'Perizia → titolo di utilizzo → consegna'],
  ['Investitori', 0, 'Analisi del rischio', 'Risorse finanziarie', 'Chiarire orizzonte, poteri e modalità di uscita prima di impegnare capitale.', 'Definire il rischio assunto. Nessun rendimento garantito.', 'Verifica del piano → accordo → monitoraggio'],
  ['Aziende partner', 1, 'Capacità integrativa', 'Servizi su accordo', 'Concordare requisiti, tempi di risposta e sostituzione in caso di indisponibilità.', 'Confrontare prezzo a intervento e corrispettivo periodico.', 'Richiesta → accettazione → verifica'],
  ['Collaboratori esterni', 1, 'Attività specialistiche', 'Tempo su incarico', 'Limitare la delega alla singola attività e revocare gli accessi alla chiusura.', 'Definire compenso, trasferte e attestazione della consegna.', 'Incarico → prestazione → riscontro'],
  ['Clienti con partita IVA', 1, 'Esigenze professionali', 'Richiesta e documenti', 'Verificare il referente autorizzato e le condizioni del servizio da definire.', 'Concordare preventivo, fatturazione e scadenza del pagamento.', 'Richiesta → accordo → incasso'],
  ['Clienti privati', 1, 'Esigenze personali', 'Richiesta e consensi pertinenti', 'Esplicitare condizioni, assistenza e gestione dei reclami.', 'Comunicare prezzo totale ed eventuali oneri prima dell’accordo.', 'Informazioni → accettazione → riscontro'],
  ['Venditori', 1, 'Ricerca del mezzo', 'Offerta e provenienza', 'Confrontare condizioni dichiarate e verifica indipendente prima di decidere.', 'Confrontare prezzo richiesto e costo di preparazione.', 'Offerta → controllo → acquisto eventuale'],
  ['Fornitori', 2, 'Approvvigionamento', 'Materiali e attrezzature', 'Confermare conformità, tempi e alternative per le forniture critiche.', 'Confrontare ordine minimo, trasporto e tempi di pagamento.', 'Ordine → ricezione → saldo'],
  ['Officine', 2, 'Meccanica', 'Manodopera e attrezzature', 'Definire diagnosi, preventivo e autorizzazione di ogni extra.', 'Separare ore di lavoro, ricambi e prove finali.', 'Diagnosi → autorizzazione → verifica finale'],
  ['Carrozzieri', 2, 'Carrozzeria', 'Postazione e materiali', 'Distinguere ripristino necessario e migliorie estetiche.', 'Confrontare spesa, tempo di fermo e valore recuperabile.', 'Stima → lavorazione → controllo'],
  ['Ricambisti', 2, 'Compatibilità', 'Cataloghi e componenti', 'Verificare il codice esatto, la disponibilità e la politica di reso.', 'Includere spedizione, eventuale cauzione e reso.', 'Riferimento → conferma → consegna'],
  ['Pompisti', 2, 'Sistemi di iniezione', 'Prove specialistiche', 'Concordare con l’officina quesito tecnico e rapporto di prova.', 'Separare il costo della prova dalle lavorazioni successive.', 'Officina → specialista → rapporto'],
  ['Gommisti', 2, 'Pneumatici', 'Scorte e postazione', 'Controllare compatibilità e pianificare le finestre stagionali.', 'Distinguere fornitura, montaggio e gestione del materiale dismesso.', 'Verifica → prenotazione → intervento'],
  ['Soccorso stradale', 2, 'Recupero del mezzo', 'Trasporto e reperibilità', 'Verificare area servita, orari e destinazione concordata.', 'Controllare copertura assicurativa, massimali e supplementi.', 'Chiamata → presa in carico → officina'],
].map(([name,group,skill,resource,duty,terms,flow])=>({name,group,skill,resource,duty,terms,flow}));

// Questi valori sono punti di gioco, senza un equivalente monetario.
// Ruoli e regole inventati per l’esercitazione locale, non una replica del simulatore.
export const classes = [
  ['Operativo', 'Coordinamento', 'Impiego'],
  ['Tecnico', 'Preparazione', 'Revisione'],
  ['Finanziatore', 'Capitale', 'Apporto'],
  ['Conferente', 'Disponibilità', 'Consegna']
];
export const actions = [
  'Gestisci', 'Prepara', 'Versa 3 punti', 'Affida un mezzo', 'Attendi'
];
export const titles = ['Uso per un turno', 'Uso continuativo', 'Cessione'];
export const events = [
  ['Avvio', 'La squadra organizza il primo turno.'],
  ['Partner assente', 'L’impresa simulata sospende il servizio. Per preparare un mezzo serve un tecnico.'],
  ['Imprevisto', 'Il primo mezzo disponibile perde il turno e richiede 2 punti di spesa aggiuntiva.'],
  ['Picco di attività', 'Ogni gestione completata produce 2 punti in più.']
];
export const projects = [
  ['Conserva la riserva',0],
  ['Investi in attrezzature',6],
  ['Attiva un partner',4]
];
export function startGame() {
  return {
    round:0, balance:0, equipment:false, project:2, target:3, fee:1, history:[],
    seats:Array.from({length:8},(_,id)=>({
      id, role:id%4, auto:id>0, act:id%4, yes:true, title:1,
      vehicle:false, owned:false, points:0, paid:0, profit:0
    }))
  };
}

export function plan(game) {
  const members=game.seats.map(s=>{
    if (!s.auto) return {...s};
    const act=s.vehicle?0:s.role===0?3:s.role;
    const yes=game.project===0 || (game.project===1?!game.equipment:game.round%4!==1);
    return {...s, act, yes};
  });
  const voters=members.filter(s=>s.yes).length;
  const funds=members.filter(s=>s.act===2).length*3;
  const cost=projects[game.project][1];
  const reason=voters<5?'Maggioranza insufficiente':
    game.project===1 && game.equipment?'Attrezzature già acquistate':
    game.project===2 && game.round%4===1?'Partner indisponibile':
    cost>0 && game.balance+funds<cost?'Fondi insufficienti':'';
  return {members, voters, funds, reason, cost:reason?0:cost};
}

export function advance(game) {
  const {members, voters, funds, cost, reason}=plan(game);
  const event=game.round%4;
  const partner=game.project===2 && !reason;
  const equipment=game.equipment || (game.project===1 && !reason);
  let capacity=members.filter(s=>s.act===1).reduce((n,s)=>n+(s.role===1?2:1),0)+(partner?2:0);
  if(event===1) capacity=members.filter(s=>s.act===1 && s.role===1).length*2;
  const available=capacity;
  let revenue=0, expenses=0, downtime=0, active=0, fault=event===2;
  // Il primo posto cambia a ogni turno, così il limite di capacità ruota tra i giocatori.
  for(let i=0;i<members.length;i++){
    const s=members[(game.round+i)%members.length];
    s.points=0;
    s.note=actions[s.act];
    if(s.act===2) s.paid+=3;
    if(s.act===3){
      if(s.vehicle){s.note='Un mezzo è già assegnato';continue;}
      s.vehicle=true;
      s.owned=s.title===2;
    }
    if(s.act!==0 && s.act!==3){
      if(s.vehicle && !s.owned){
        expenses+=game.fee;
        s.points=-game.fee;
        s.profit+=s.points;
        s.note+=' · canone dovuto';
      }
      continue;
    }
    if(!s.vehicle){s.note='Manca il mezzo';continue;}
    const broken=fault; fault=false;
    const ready=!broken && capacity>0;
    const income=ready?6+(event===3?2:0)+(s.role===0?1:0):0;
    const expense=(s.owned?0:game.fee)+(broken?2:0)+(ready && !equipment?1:0);
    if(ready){capacity--;active++;} else downtime++;
    revenue+=income; expenses+=expense;
    s.points=income-expense; s.profit+=s.points;
    s.note=broken?'Fermo imprevisto':!ready?'Preparazione mancante':s.points>=game.target?'Obiettivo centrato':'Sotto obiettivo';
    if(s.title===0) s.vehicle=false;
  }
  const profit=revenue-expenses-cost;
  const balance=game.balance+funds+profit;
  const report={round:game.round+1, event, voters, project:game.project, reason, available, active, downtime, revenue, expenses, cost, funds, profit, balance};
  return {...game,round:game.round+1,balance,equipment,seats:members,history:[report,...game.history]};
}
