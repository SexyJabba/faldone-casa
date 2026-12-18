// Approfondimenti trasversali alle scene editoriali. Le pagine sono quelle fisiche
// del fascicolo «Sfoglia le mappe» della revisione 4.4.
function chapter(id, short, question, title, body, type, rows, caption, text, entities, cards, page, label, route) {
  const items = rows.map(([label, sub]) => ({label, sub}));
  return {
    id, short, question, title, body: [body], caption, page,
    visual: type === 'sequence' ? { type, steps: items, links: ['poi', 'infine'] } : { type, items },
    alt: rows.map(pair => pair.join(' — ')).join('. '),
    deep: { label: 'Esplora le fonti', text, entities, cards, links: [{ label, route }] },
  };
}

const chapters = [
 chapter('impresa','FlottaLab','Quali verifiche precedono l’avvio?', 'Dalla proposta di affitto al primo mezzo',
 'Lo stesso campo è allo studio come base per la flotta. Non esiste un contratto di affitto. Prima della proposta vanno verificati gli usi ammessi, gli accessi e gli impianti.', 'sequence',
 [['Campo','Rilievo e fattibilità'],['Mezzo','Titolo, condizioni e costi'],['Gestione','Soci, manutenzione e margine']], 'Ipotesi di sviluppo automobilistico.',
 'Il documento agricolo resta storico. La verifica tecnica va aggiornata prima di impegnare capitale.', ['C1'],['REV4-CAMPO'],null,'Esamina il campo','flottalab/campo'),
 chapter('fermo','Continuità aziendale','Come incide un fermo?', 'Un guasto coinvolge anche la disponibilità',
 'Simula una consegna sospesa. Se manca la connessione, il Vito può usare solo materiali già disponibili. Valuta tempi di recupero, mezzi sostitutivi e spese aggiuntive.', 'columns',
 [['Officina','Controlla ricambi e tempi'],['Rete','Riconcilia le bozze'],['Cassa','Misura il mancato margine']], 'Simulazione con parametri da confermare.',
 'Non attribuire al mezzo aziendale i costi già registrati per il Vito.', ['C1','M2'],['REV4-VDIAG'],null,'Prova lo scenario','flottalab/impatto'),
  chapter('album', 'L’album', 'Dove ritrovo le foto?', 'Una foto ha bisogno anche del suo contesto',
    'Immagina di cercare le immagini di una vacanza. L’album ti aiuta a ritrovarle, il file conserva lo scatto. Quando provi il recupero, verifica entrambi.', 'columns',
    [['Originali', 'I file delle immagini e dei video'], ['Informazioni', 'Le date e i dettagli che accompagnano gli scatti'], ['Archivio', 'L’organizzazione degli album in Immich']],
    'Tre elementi da controllare dopo un ripristino.',
    'Il servizio fotografico dipende da M2. Se il server si ferma, la consultazione può attendere. Per distinguere un’interruzione da una perdita bisogna verificare separatamente supporto, originali e database.',
    ['IMMICH','D-FOTO','M2'], ['ATL-06','ATL-11'], 4, 'Segui le copie', 'e/D-FOTO'),
  chapter('luce', 'Le luci', 'La luce risponde senza il server?', 'Dal pulsante alla lampada ci sono due strade possibili',
    'Per una luce compatibile il progetto considera un comando radio diretto. Uno scenario che coordina più dispositivi richiede invece il sistema di automazione.', 'columns',
    [['Comando diretto', 'Un interruttore associato alla lampada'], ['Automazione', 'Il sistema valuta le condizioni e invia il comando'], ['Da provare', 'Quali luci rispondono se si ferma il server?']],
    'Esempio da verificare su ciascuna coppia di dispositivi.',
    'La radio Zigbee su S3 ha un ruolo distinto da Home Assistant e MQTT su M5. La replica selettiva verso C3 richiede collaudo. Il binding diretto dipende dalla compatibilità e dalla configurazione.',
    ['ZB-BINDING','S3','HAOS','CP-REPL-C3'], ['ATL-26','REV4-DOM'], 19, 'Visita la casa', 'mondi/casa'),
  chapter('invito', 'Gli inviti', 'Che cosa vede un amico?', 'Un invito per guardare un film',
    'Il progetto prevede due piccoli computer per gli amici. Ogni persona accede con la propria identità. Per guardare un film senza rete serve prepararlo prima.', 'sequence',
    [['Scegli', 'Un titolo consentito dalla raccolta'], ['Prepara', 'Trasferisci la copia sul supporto USB'], ['Verifica', 'Prova la riproduzione senza collegamento']],
    'La prova riguarda soltanto i titoli già copiati.',
    'I due HP t520 hanno 8 GB per il sistema. Lo spazio per i contenuti è separato. L’accesso a Jellyfin resta distinto dai servizi personali e dall’amministrazione di casa.',
    ['HP-AMICI','JF-OFFLINE','JELLYFIN'], ['REV4-TERZI','ATL-08'], 23, 'Esplora i profili', 'mondi/persone'),
  chapter('confini', 'I permessi', 'Chi può aprire i miei file?', 'Ogni condivisione ha un confine',
    'Prima di invitare qualcuno, individua i file che gli servono. Una prova utile consiste nell’entrare con il suo profilo e verificare sia ciò che si apre sia ciò che resta privato.', 'columns',
    [['Personale', 'Accesso privato ai propri documenti'], ['Lavoro', 'Profilo dedicato e registri condivisi'], ['Ospiti', 'Account individuale limitato al servizio offerto']],
    'Criteri di progetto da verificare prima della consegna.',
    'Il meccanismo concreto dell’accesso privato da fuori resta da precisare. I profili esterni devono rimanere separati dalla rete fidata. Il Mac prevede un utente distinto per il lavoro.',
    ['ACCESSO-PRIVATO','NEXTCLOUD','MP1'], ['ATL-30','REV4-TERZI','REV4-CLIENT'], 5, 'Confronta le esigenze', 'mondi/persone'),
  chapter('specchio', 'Il secondo disco', 'Che cosa succede se cancello un file?', 'Due dischi possono ripetere lo stesso errore',
    'Considera lo spazio previsto per gli utenti esterni. I due dischi mantengono gli stessi dati. Anche una cancellazione si propaga su entrambi.', 'columns',
    [['Un disco guasto', 'La seconda unità sostiene il servizio se il resto è disponibile'], ['File cancellato', 'Lo specchio segue la modifica'], ['Recupero', 'Serve una copia precedente indipendente']],
    'Per Seafile il progetto non prevede un backup aggiuntivo.',
    'Seafile su M6 prevede dieci utenti con 50 GB ciascuno. Prima di affidare file unici al servizio, chiarire chi conserva una copia separata e come verificarne il recupero.',
    ['SEAFILE','CP-MIRROR-M6','ST-M6-MIRROR'], ['ATL-08','REV4-TERZI'], 12, 'Esamina la ridondanza', 'e/CP-MIRROR-M6'),
  chapter('voti', 'Il quorum', 'Chi può decidere dopo un guasto?', 'Tre voti mantengono la maggioranza',
    'Nel gruppo stabile cinque nodi votano. Dopo due arresti, i tre membri rimasti possono ancora raggiungere il quorum se comunicano tra loro. Per riavviare un servizio servono anche dati e risorse.', 'columns',
    [['Cinque votanti', 'M1, M2, M5, C3 e C4'], ['Fuori dal voto', 'M3, M4, M6 e M8 si accendono a richiesta'], ['Riserva selettiva', 'C3 e C4 per i soli carichi compatibili e replicati']],
    'Il numero dei voti da solo non determina la disponibilità.',
    'S4 ha compiti di sorveglianza e risveglio. La configurazione di riferimento non gli assegna un voto aggiuntivo. C1 opera fuori dal cluster.',
    ['CLUSTER','C3','C4','S4'], ['ATL-23','ATL-29'], 17, 'Simula un arresto', 'simula?f=M2'),
  chapter('calcolo', 'L’assistente', 'Che cosa accendo per una domanda?', 'Scrivere e calcolare sono due lavori diversi',
    'Immagina di voler riassumere una nota di lavoro. Puoi preparare il testo anche mentre il computer dedicato al calcolo è spento. Per ottenere la risposta locale dovrai attenderne la disponibilità.', 'sequence',
    [['Prepara', 'Controlla quali dati puoi usare'], ['Chiedi', 'Interfaccia Open WebUI su M2'], ['Elabora', 'Modello locale su M3, su conferma o in coda']],
    'Percorso locale di progetto. Il tempo di attesa resta da misurare.',
    'L’inferenza su M3 usa la RTX 3060. Il riconoscimento del testo nelle scansioni ha un percorso distinto con Paperless. Il trasferimento dei documenti tra i servizi non è dato per automatico.',
    ['OPENWEBUI','LLM','PAPERLESS'], ['ATL-09','ATL-02'], 12, 'Segui una commessa', 'mondi/lavoro'),
  chapter('rientro', 'La consegna', 'Come evito due rapportini uguali?', 'La bozza resta a bordo fino alla conferma',
    'Supponi che la connessione cada subito dopo l’invio delle ore di cantiere. Prima di consegnarle di nuovo, verifica che cosa risulta nel registro condiviso.', 'sequence',
    [['Partenza', 'Apri i manuali in modalità offline'], ['Sul posto', 'Salva ore, materiali e note in locale'], ['Laboratorio', 'Verifica una sola riga nel registro condiviso']],
    'Percorso di collaudo proposto per una connessione intermittente.',
    'Il registro condiviso fa fede. La selezione di viaggio ha una data e una capacità da verificare sul disco di C1. I nuovi dati rimangono a bordo fino a consegna accertata.',
    ['VITO-KIT','D-VITO','C1'], ['REV4-VSYNC','REV4-VTEST'], 22, 'Esplora il Vito', 'mondi/vito'),
  chapter('sosta', 'La sosta', 'Cosa resta quando spengo il computer?', 'In sosta contano i comandi locali',
    'Prima di progettare la schermata del camper, prova i comandi essenziali a computer spento. In viaggio può mancare la connessione e la sera può essere necessario risparmiare energia.', 'columns',
    [['Da censire', 'Acqua, temperature e illuminazione'], ['Da misurare', 'Modem, computer e schermo durante l’uso'], ['Da decidere', 'Dove eseguire le automazioni di bordo']],
    'Categorie di verifica. La dotazione effettiva resta da censire.',
    'L’alimentazione dei servizi è prevista separata dall’avviamento. Modello, capacità e autonomia restano aperti. Home Assistant a bordo è un’opzione da valutare dopo la prova di C1.',
    ['C1','ST-C1'], ['REV4-VCAMP','REV4-VENE'], 22, 'Da casa al camper', 'percorsi/camper'),
];

const pages = {visione:1,valore:5,giornata:22,luoghi:1,servizi:15,funzionamento:18,dati:4,continuita:7,realizzazione:8,quadro:1};

export function tours(source) {
  const library = new Map([...source.scenes.map(s => ({...s,page:pages[s.id]})), ...chapters].map(s => [s.id,s]));
  function tour(id, title, icon, intro, order) {
    return { id, title, icon, intro, scenes: order.split(' ').map(key => library.get(key)) };
  }
  return [
    { id:'', title:source.title, icon:'explore', intro:'Casa, sala server e laboratorio esterno.', scenes:source.scenes.map(s=>library.get(s.id)) },
    tour('completo','Il tour completo','atlas','Dalle prime esigenze fino alle prove sul campo.',
      'visione valore luoghi funzionamento voti dati continuita specchio album luce invito confini servizi calcolo giornata rientro impresa fermo sosta realizzazione quadro'),
    tour('famiglia','In famiglia','home','Ritrovare una foto, accendere la luce e condividere un film.', 'album luce invito confini'),
    tour('it','Per professionisti IT','server','Distribuzione dei carichi, quorum e limiti del subentro.', 'luoghi funzionamento voti calcolo continuita dati realizzazione'),
    tour('privacy','Privacy e autonomia digitale','lock','Chi vede i file, dove avviene il calcolo e quali copie escono di casa.', 'confini calcolo rientro dati specchio'),
    tour('resilienza','Resilienza','sim','Segui un guasto, dalla prima interruzione al recupero.', 'continuita voti luce specchio dati'),
    tour('servizi','I servizi','service','Album, assistenza al lavoro e servizi per gli amici.', 'servizi album calcolo invito specchio'),
    tour('flottalab','FlottaLab','van','Dal campo alla gestione dei mezzi.','impresa rientro calcolo fermo'),
    tour('vito','Sul Vito','van','Dalla partenza per il cantiere alla sera in camper.', 'luoghi giornata rientro sosta'),
  ];
}

// Domande per la visita guidata. La risposta rimanda alla scheda pertinente.
export const questions = {
  album: ['Se ritrovo gli originali, ho recuperato anche gli album?', 'Gli album vanno verificati nel database. Apri un album noto e controlla che mostri le immagini attese.'],
  luce: ['La radio indipendente basta per accendere la luce?', 'Occorre anche un comando diretto configurato su dispositivi compatibili. Le coppie effettive sono da verificare.'],
  invito: ['Posso scegliere un nuovo film senza rete?', 'Solo fra i titoli già trasferiti e provati sul dispositivo. Per ampliare la scelta bisogna preparare nuove copie.'],
  confini: ['Come controllo che un invito sia limitato?', 'Prova con il profilo invitato e dati di esempio. Verifica sia la risorsa condivisa sia una risorsa che deve restare privata.'],
  specchio: ['Posso recuperare il file dal secondo disco?', 'La cancellazione si riflette anche lì. Prima di procedere cerca una copia indipendente precedente alla cancellazione.'],
  voti: ['Tre voti bastano per recuperare un servizio?', 'Consentono il quorum se i nodi comunicano. Per il subentro occorrono anche una replica utilizzabile, una destinazione dimensionata e un collaudo.'],
  calcolo: ['Se la pagina si apre, il modello è pronto?', 'La pagina dipende da M2. Verifica separatamente che M3 sia disponibile per il calcolo.'],
  rientro: ['Dopo un invio senza conferma, cancello la bozza?', 'Conservala finché hai verificato la registrazione. Controlla prima di ritentare, per evitare una doppia consegna.'],
  sosta: ['Posso usare la durata dell’UPS di casa per pianificare la sosta?', 'Il mezzo ha carichi e riserva propri. Per stimare le ore a disposizione servono energia utile e potenza media di bordo.'],
};
