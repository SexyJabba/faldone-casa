// Proposta editoriale FlottaLab, §§ 26–28 e 31. Nessuna connessione a impianti,
// archivi di officina o mezzi. Le dipendenze descrivono soltanto questo scenario.
export const sites = [
  ['casa','Casa','home','Separare vita privata e azienda','Prevedere identità distinte e archivi separati. Alla famiglia restano i contenuti domestici. Un dispositivo condiviso non deve mostrare i fascicoli aziendali.','esplora/rete','Reti di casa'],
  ['sala','Sala server','server','Custodire le fonti','Un’area aziendale dedicata potrebbe ospitare documenti e registri, con copie versionate indipendenti e prova di recupero. Da verificare spazio disponibile, responsabilità e tempi di ripartenza.','esplora/dati','Dati e protezioni'],
  ['servizi','Servizi','service','Dalla scansione alla scadenza','Paperless potrebbe riconoscere una fattura con OCR. Dopo il controllo di importi e destinatario, n8n proporrebbe una scadenza in Vikunja. Tenere traccia del documento e impedire inserimenti duplicati.','servizi?bisogno=lavoro','Applicazioni di lavoro'],
  ['laboratorio','Laboratorio esterno','lab','Preparare un intervento','Riservare gli utensili necessari, verificare disponibilità e compatibilità dei ricambi, registrare consegna e rientro. Separare proprietà privata, beni aziendali e prestiti.','inventario','Inventario'],
  ['campo','Campo','build','Lavorare anche con una linea debole','Prevedere accesso privato tra sedi, copie locali cifrate dei lavori assegnati e invii differiti. Dare priorità ai registri rispetto alle immagini. Un eventuale misuratore potrebbe fornire letture aggregate dei consumi, da convalidare prima dell’uso contabile.','flottalab/campo','Ipotesi per la base'],
  ['vito','Vito · lavoro','van','Dal laboratorio esterno al mezzo','Preparare su C1 i manuali autorizzati e i moduli della giornata. Trasportare attrezzi e ricambi dal laboratorio, supportare la preparazione e compilare il rapporto dall’ufficio mobile. Al rientro verificare la ricezione prima di eliminare le copie locali.','percorsi/commessa','Verifica della commessa'],
  ['partner','Partner','people','Chiedere un preventivo mirato','Inviare al fornitore solo descrizione tecnica, quantità e condizioni richieste. Limitare l’accesso alla singola pratica, con scadenza e registro delle consultazioni. Escludere il resto dello storico e i dati del cliente.','flottalab/soci','Ruoli e partner'],
  ['flotta','Flotta','box','Dare continuità al fascicolo','Distinguere registri manutentivi e telemetria. Per ogni rilevazione verificare necessità, base giuridica, autorizzazioni e tempi di conservazione. Il modello non legge alcun mezzo.','flottalab/flotta','Gestione dei mezzi'],
  ['soci','Soci','people','Assegnare e revocare','Ogni socio riceverebbe un’identità nominativa e i soli incarichi assegnati. All’uscita revocare sessioni e collegamenti, ritirare i dispositivi e verificare la cancellazione delle copie offline.','flottalab/soci','Responsabilità'],
];

// Origine, destinazione, contenuto, dipendenza. Il collegamento locale al
// campo è un presupposto esplicito dello scenario, mai una dotazione dichiarata.
export const links = [
  ['casa','sala','Richiesta da un profilo di lavoro separato','server'],
  ['sala','servizi','Documenti autorizzati per l’indicizzazione','server'],
  ['campo','sala','Registri e consumi aggregati da sincronizzare','remoto'],
  ['sala','laboratorio','Ordini di lavoro approvati','server'],
  ['servizi','vito','Manuali selezionati dal laboratorio prima della partenza','remoto'],
  ['laboratorio','campo','Disponibilità di utensili e ricambi','remoto'],
  ['vito','campo','Rapporto preparato a bordo','locale'],
  ['campo','partner','Richiesta di preventivo ridotta al necessario','remoto'],
  ['flotta','campo','Scheda di intervento e letture autorizzate','locale'],
  ['campo','soci','Disponibilità aggiornata dei mezzi','remoto'],
];
export const conditions = {
  rete:'Rete disponibile',
  isolato:'Campo senza Internet',
  server:'Sala server ferma',
  cloud:'Cloud esterno assente',
};
export function flowState(type, condition) {
  if(type==='locale') return 'locale';
  if(condition==='server' || (condition==='isolato' && type==='remoto')) return 'attesa';
  return 'previsto';
}
export const continuity = {
  rete:'Con i collegamenti ipotizzati si possono confrontare le revisioni. Un conflitto fra due rapporti va risolto prima di aggiornare lo storico.',
  isolato:'Al campo restano i documenti preparati e le registrazioni locali. Niente richieste a M3 dal campo. Al ritorno della rete inviare ogni pratica una volta sola e verificare la ricevuta.',
  server:'L’archivio centrale e l’IA su M3 si fermano. Conservare il lavoro locale. Verificare archivio e permessi dopo il ripristino, prima di riaprire gli scambi.',
  cloud:'Si ipotizzano linea tra sedi e autenticazione autonoma ancora disponibili. I flussi in proprio possono proseguire. Rimandare le funzioni che richiedono fornitori esterni, come Gemini.',
};

export const phases = [
  ['Ingresso','Aprire la pratica','Il referente registra il motivo della presa in carico e controlla chi può autorizzare il lavoro.','Pratica riservata con responsabile e scopo.','flottalab/flotta'],
  ['Identificazione','Scegliere la documentazione corretta','Lo specialista di marca verifica variante, motorizzazione, anno e copertura degli strumenti. Conservare gli identificativi soltanto nell’archivio privato.','Manuale applicabile con edizione e licenza.','REV4-VDIAG'],
  ['Diagnostica','Dal sintomo alle evidenze','Il tecnico autorizzato affianca al sintomo il rapporto OBD, cioè la lettura diagnostica di bordo. Confronta sessioni datate in condizioni simili. Un codice da solo non identifica il ricambio da ordinare.','Rilievi originali separati dalle ipotesi e dalle prove ancora necessarie.','REV4-VTEST'],
  ['Condizioni','Valutare il fermo','Il capo officina digitale ordina segnalazioni e precedenti. Il tecnico valuta le condizioni, le urgenze e se occorre uno specialista esterno.','Valutazione firmata e disponibilità del mezzo da aggiornare.','flottalab/flotta'],
  ['Stima','Controllare il preventivo','Confrontare codici ricambio, revisioni e compatibilità con il catalogo autorizzato. Separare manodopera, forniture, trasporto e tempi di fermo. Un importo mancante rimane aperto.','Preventivo per voci, con fonte, data e validità.','flottalab/economia'],
  ['Decisione','Confrontare gli esiti economici','Il socio incaricato confronta impiego previsto, costo del fermo, liquidità e valore residuo. Se manca un dato decisivo, chiedere una nuova stima.','Decisione umana tracciata fra preparazione, attesa e uscita.','flottalab/impatto'],
  ['Preparazione','Coordinare persone e materiali','Prenotare uno spazio idoneo, verificare dotazioni e assegnare gli interventi a personale qualificato. Il Vito potrebbe consegnare quanto manca.','Rapporto del tecnico con controlli conclusivi e documenti da aggiornare.','flottalab/campo'],
  ['Impiego','Aggiornare la disponibilità','Il responsabile verifica idoneità, documenti e coperture prima di assegnare il mezzo. Condividere con il socio solo le istruzioni necessarie.','Assegnazione con consegna registrata e data prevista di rientro.','flottalab/soci'],
  ['Manutenzione','Pianificare il prossimo controllo','Confrontare date e percorrenze con il piano del costruttore. Registrare intervento, materiali, fattura e prossima verifica. In caso di anomalia riaprire la diagnosi.','Scadenza proposta da confermare e storico aggiornato.','flottalab/flotta'],
  ['Dismissione','Chiudere le dipendenze','Rimuovere il mezzo dalle disponibilità, revocare gli accessi, separare i dati da consegnare da quelli soggetti a conservazione e aggiornare il conto economico.','Verbale di uscita e riconciliazione dei costi.','flottalab/economia'],
];
export const agents = [
  ['Amministrazione','Fattura e ordine','Estrarre con OCR righe, imponibile e totale, evidenziare discordanze e possibili duplicati.','Confronto con originale prima della registrazione.','PAPERLESS'],
  ['Officina e marca','Sessioni OBD e manuale pertinente','Il capo officina digitale smista allo specialista di marca. Una ricerca semantica recupera i passaggi rilevanti e cita pagina ed edizione.','Il tecnico verifica applicabilità, prove e conclusioni.','LLM'],
  ['Ricambi','Distinta e catalogo del fornitore','Raggruppare alternative per codice e tempi, distinguere compatibilità attestata e somiglianza.','Il ricambista verifica variante e disponibilità prima dell’ordine.','NEXTCLOUD'],
  ['Commerciale','Preventivo e condizioni approvate','Preparare una bozza per il cliente priva di costi interni e storico di terzi.','Il responsabile decide importi e invio.','HERMES'],
  ['Valutazione del mezzo','Storico e stime datate','Confrontare il costo di preparazione con il valore previsto e segnalare voci prive di prova.','Il socio verifica le fonti e decide se procedere.','OPENWEBUI'],
  ['Manutenzione','Registro, scadenze e disponibilità','Ordinare le attività per urgenza e proporre una finestra di fermo senza sovrapporre impieghi.','Il coordinatore verifica le risorse e conferma il calendario.','VIKUNJA'],
  ['Analisi economica','Costi e ricavi autorizzati','Spiegare gli scostamenti del margine e produrre per i soci un rapporto aggregato con le ipotesi.','Il calcolo rimane nel simulatore. I soci verificano i numeri e deliberano.','N8N'],
];

export const gates = {
  diritto:'Licenza compatibile con uso aziendale e copie locali',
  pacchetto:'Pesi, configurazione, tokenizer e programma di inferenza disponibili offline',
  risorse:'Memoria, spazio e prestazioni verificati con un carico rappresentativo',
  fonti:'Manuali autorizzati, indice locale e permessi separati per pratica',
  prova:'Avvio e risposta con riferimenti verificati senza servizi cloud',
  recupero:'Copia indipendente e ripristino provato con controllo di integrità',
};

export function readiness(checks, mode) {
  const absent = Object.keys(gates).filter(id=>checks[id]!==true);
  const blockers = absent.filter(id=>id!=='recupero');
  const local = mode!=='server' && !blockers.length;
  return { absent, local, field:local && mode!=='isolato', recovery:!absent.includes('recupero') };
}
