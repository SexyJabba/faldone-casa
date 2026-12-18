# Commissione Regia 1.0

**Faldone · Direzione 1.0**
Specifica di integrazione e piano di verifica

Le 26 decisioni sono approvate come indirizzo progettuale. La Commissione deve verificare sul gestionale privato quali funzioni esistono, quali richiedono adattamenti e quali vanno realizzate. Le prove descritte qui sono criteri di accettazione. Lo stato di una sede, di un servizio o di un acquisto richiede evidenza propria.

## 1. Mandato e confini

Il Faldone è l’archivio generale di direzione personale e imprenditoriale. Serve a ritrovare cosa si è deciso, perché, con quali fonti, cosa è stato provato e cosa rimane incerto. La parte pubblica documenta soltanto materiale condivisibile. Usare un linguaggio da archivio, senza inviti commerciali, promesse di carriera o personificazioni degli strumenti.

Regia è il gestionale privato. Coordina persone, incarichi, tempi, consuntivi e autorizzazioni. Deve poter lavorare con l’ultima copia verificata del Faldone anche se il sito è irraggiungibile. Il Faldone deve funzionare senza una sessione di Regia e con tutti i modelli IA spenti. Il sito pubblico non richiede chiavi del gestionale e non lo interroga.

**Primo risultato richiesto alla Commissione.** Importare il registro in un ambiente isolato e produrre per ogni DIR una riga con funzione equivalente, responsabile, differenza rilevata, prova, evidenza, stato e prossimo passo. Distinguere le funzioni provate dalle sole schermate e dalle ipotesi. Prima di introdurre un servizio verificare se Regia possiede già la funzione.

### Dove consultare

- [Archivio di direzione](https://faldone.rinaldi.build/#direzione) con dodici aree, cinque gruppi di decisioni e schede raggiungibili per codice.
- [Percorso Regia e IA](https://faldone.rinaldi.build/#percorsi/regia-ia) per il piano locale e le dipendenze.
- [Revisioni tecniche](https://faldone.rinaldi.build/#documenti/revisioni) per confrontare il registro con le edizioni precedenti.
- Nel pacchetto, il registro originale conserva le precisazioni del titolare. Trattarlo come materiale di direzione. Le schede pubbliche ne riportano la sintesi.

### Come leggere il documento

Le sezioni 2–7 descrivono il contratto tecnico proposto. Le schede successive riportano il perimetro approvato, lo scopo e una verifica prevista per ciascuna decisione. La lettera indica l’alternativa scelta nella relativa discussione. Vale il testo della singola scelta. DIR-02 è C, DIR-05 è D rivista, DIR-16 è B. Le altre sono D.

## 2. Fonti e responsabilità

| Fonte principale | Informazioni di competenza | Passaggio consentito |
|---|---|---|
| Faldone | Storia, metodi, schemi, conoscenze e modelli di riferimento | Lettura da Regia con codice e revisione |
| Regia | Identità, incarichi, consensi, agenda, autorizzazioni e attività effettive | Bozze documentali sottoposte a revisione |
| Studio di Astra | Strade possibili, obiezioni, confronti e motivi di sospensione | Solo un estratto scelto dal titolare per Nora |
| Capital | Scenari e valutazioni, distinti dai registri contabili | Sintesi autorizzate con ipotesi e periodo |
| Lo Scout | Preferenze, ricerche, annunci, prezzi osservati | Opportunità selezionata e successive variazioni |
| Officina | Schemi, configurazioni, diagnosi e interventi tecnici | Riferimenti, scadenze e costi confermati |
| FlottaLab | Progetto e simulazioni, distinti dall’eventuale impresa | Sintesi approvata marcata come simulazione |
| Controllo locale | Stato osservato della sede e comandi ammessi | Eventi con origine, ora e validità |

**Una sola fonte per campo.** Un dato documentato può differire da una telemetria recente. Conservare entrambi con fonte, istante e contesto. Aprire una verifica quando divergono. Una simulazione non può creare fatture, pagamenti, prenotazioni o soci. Un preventivo accettato non prova il pagamento.

### Identificazione comune

Usare un identificatore tecnico immutabile e una sigla unica nel proprio prefisso. Il titolo quotidiano combina sigla e nome italiano. Se cambia la destinazione, mantenere alias e intervalli di validità. C1-Vito esemplifica la lettura. C1-Laboratorio è un esempio di variazione, senza riassegnazione reale.

La classificazione conserva tipo, categoria, sottocategoria, voce, varianti e revisioni. MAG-VITE-LEGNO-2,5×25 individua una variante, mentre il numero individuale identifica un esemplare dove necessario. Per le funzioni tecniche usare sigla e descrizione. Nome proprio da solo riservato a Nora e agli specialisti esplicitamente riconosciuti come fidati. L’elenco resta da confermare.

Il repertorio 4.1 allegato contiene classificazioni ed esempi. Il verificatore della nomenclatura controlla il catalogo. Il registro delle assegnazioni quotidiane resta da realizzare in Regia. Conservare gli identificativi storici del Faldone.

## 3. Contratto di lettura verificabile

Il file canonico di scambio è [data/core.json](https://faldone.rinaldi.build/data/core.json). Il pacchetto contiene una copia fissata alla revisione indicata nel manifesto. La versione dello schema è numerica e vale 1. La versione documentale del registro è Direzione 1.0. Il campo meta.build identifica la build e non sostituisce la verifica crittografica.

| Percorso JSON | Uso |
|---|---|
| meta.revision, meta.build, meta.builtAt | Edizione tecnica, build e data di produzione |
| impresa.sezioni | Cinque raggruppamenti tematici |
| impresa.indici | Dodici aree con titolo, descrizione, destinazione e numeri DIR |
| impresa.proposte | Nome storico del campo. Ogni riga contiene ID, sezione, titolo, testo approvato, prova e destinazione |
| impresa.decisioni[id] | Numero, scelta, motivo, stato, verifica e ipotesi iniziale |
| impresa.origine | Revisione di partenza del confronto storico |
| decisions, issues, tests, testResults | Decisioni tecniche, questioni e collaudi distinti dalle 26 scelte di direzione |
| cards, entities, relations, paths | Schede, entità, legami e percorsi tecnici |

### Procedura sul banco di prova

1. Ottenere il commit di riferimento da un canale fidato. Confrontare l’impronta SHA-256 del file con quella del commit. Il manifesto distribuito insieme ai dati consente anche il controllo di integrità della copia.
2. Dalla cartella del kit eseguire il comando riportato nel file LEGGIMI. Il lettore Python usa solo la libreria standard. Confrontare il risultato con decisioni.json.
3. Importare in una tabella di prova usando la coppia fonte e ID stabile come chiave, conservando build e impronta per ogni revisione. Aggiornare solo i campi della fonte. Ripetere l’importazione e verificare 26 identità, zero duplicati e zero incarichi.
4. Promuovere l’intera copia in una sola transazione dopo i controlli. Su schema sconosciuto, impronta errata, ID duplicato o riferimento mancante mantenere la copia precedente, mostrare la sua data e registrare il rifiuto.
5. Mostrare documento, versione e collegamento nella vista di provenienza. Per esempio DIR-26 ha ID faldone e percorso #direzione/faldone. La ricerca locale deve funzionare anche se il sito non risponde.

Le schede integrali richiedono anche i file di gruppo sotto data/schede. Usare un’unica revisione del repository per l’intero insieme. Il kit copre il registro e i suoi riferimenti, senza replicare tutti gli allegati del sito.

## 4. Aggiornamenti, storico e permessi

Regia prepara una bozza privata a partire da un intervento verificato. Il titolare o un revisore delegato confronta la bozza con la scheda di origine. Rimuovere dati riservati e verificare gli allegati prima di proporre la pubblicazione. Conservare la decisione di revisione anche in caso di rifiuto. Esempio sintetico di scambio da implementare nel gestionale privato.

```json
{
  "eventId": "esempio-001",
  "source": "regia",
  "target": "energia",
  "baseBuild": "<build consultata>",
  "kind": "bozza",
  "visibility": "direzione",
  "summary": "Confronto fra due periodi di misura",
  "evidence": ["prova-sintetica-01"],
  "review": "in_attesa"
}
```

Associare internamente autore, data UTC, oggetto, azione, revisore e ricevuta. Due invii identici con lo stesso eventId restituiscono la stessa ricevuta. Se il contenuto è diverso, fermare l’operazione. Se la base è superata, richiedere un nuovo confronto. Una bozza approvata passa attraverso modifica delle fonti, build, prove e pubblicazione controllata. Nessuna chiave di scrittura nel sito.

### Accessi privati

- **Pubblico** per materiale deliberatamente condivisibile. Escludere identità private, credenziali, ubicazioni sensibili, cartelle di lavoro e dati economici individuali.
- **Autorizzato** per una risorsa, un rapporto, un’azione e un intervallo precisi.
- **Interno** per gli incarichi consentiti nella filiale o nel progetto.
- **Direzione** per strategie, margini e valutazioni riservate.
- **Personale** per la sfera individuale e lo Studio privato.

Queste classi non formano una scala automatica di privilegi. Verificare sul servizio privato il soggetto, il ruolo attivo, l’ambito, la delega e la scadenza. Negare in caso di dubbio. Ripetere il controllo a ricerca, esportazione e consegna, compresi allegati, cache e risposte IA. In assenza di rete sospendere le operazioni sensibili senza autorizzazione locale valida. Una revoca blocca nuovi accessi. Le copie già scaricate richiedono gestione esplicita.

## 5. Operatività locale e calcolo

### Sedi

Casa e laboratorio esterno sono sedi distinte. Ogni filiale può usare più sedi. Il Vito estende il laboratorio durante il lavoro e la casa in modalità camper. Le funzioni essenziali di ogni sede devono operare localmente. Registrare origine, istante di osservazione, scadenza e attendibilità. Un sensore senza risposta lascia lo stato ignoto. Al ritorno della rete scartare i comandi scaduti e verificare lo stato effettivo prima di agire.

### IA locale

Il piano distingue configurazione di progetto e stato di attuazione. Conservare sul nodo applicativo permessi, coda e ricevute, indipendenti dall’inferenza. Prima del passaggio di C1 al bordo provare un ripristino isolato su un nodo con risorse verificate. M2 è candidato. La destinazione indicata sul Faldone non certifica un servizio attivo.

- **M3** per prove GPU su richiesta. Verificare CPU effettiva, memoria, compatibilità e assegnazione della GPU. Partire da una richiesta alla volta e misurare latenza, correttezza e consumo.
- **[M8](https://faldone.rinaldi.build/#e/M8)** analizza i dossier dello Studio su CPU, senza voto nel cluster. Leggere il [profilo di sviluppo](regia-ia.md) e i campi `configurazione`, `hardware` e `status` della macchina. Il servizio `LLM-M8` resta distinto da `LLM` su M3. Verificare processori, memoria, istruzioni e compatibilità prima del collaudo.
- Ripetere lo stesso insieme di incarichi su entrambi, separando avvio a freddo e a caldo. Confrontare qualità, errori, secondi e Wh per incarico completato, includendo il costo a riposo. Nessuna soglia di spesa implicita.
- Con entrambi spenti provare indici, mappe, ricerca, decisioni, fonti e confronto storico. Rendere esplicita la data dell’ultima copia verificata.

### Prima prova energetica

Misurare alla stessa frontiera l’energia totale e le quote di calcolo, rete, perdite UPS e raffreddamento, evitando somme duplicate. Rilevare ore e carichi confrontabili. Integrare nel tempo la potenza in kW per ottenere kWh. Per il recupero confrontare calore effettivamente ceduto, fabbisogno simultaneo, consumi ausiliari e riscaldamento evitato. Tenere separati valori di targa, stime, misure e fatture. Conservare anche un esito di scarsa convenienza.

## 6. Passaggi operativi e migrazione

### Lavoro → Regia

Censire ogni dispositivo. Proteggere le esportazioni originali e verificare il ripristino in isolamento. Mappare ID, revisioni, cancellazioni, progetti, ore, spese con valuta, liste, rapportini e allegati. Segnalare timer aperti, conflitti tra copie e trasferimenti parziali. Confrontare conteggi, totali per progetto e impronte degli allegati. Ripetere l’importazione. Bloccare il passaggio se rimangono differenze inspiegate o riferimenti orfani. In caso di errore ripristinare il precedente archivio e registrare la causa. Conservare la storia progettuale nel Faldone.

### Sistemi specialistici

Lo Scout mantiene preferenze e cronologia. Un annuncio selezionato conserva fonte, ID esterno, data e prezzo osservato. Officina conserva procedure e configurazioni. Valutare LubeLogger come registro dei mezzi evitando due fonti per lo stesso intervento. Tenere distinti mezzo personale, aziendale, di terzi e in valutazione. Una sintesi da FlottaLab richiede scenario, data, ipotesi e approvazione esplicita. Il costo simulato deve restare fuori dal libro dei movimenti.

### Isolamento dei casi di prova

Per la sandbox fiscale selezionare copie in sola lettura. Separare quesito, periodo, fonti datate, calcoli, dubbi e documenti mancanti. Il confronto con il commercialista può essere preventivo o parallelo. Conservare separatamente il suo parere e la decisione finale. Nessuna operazione di invio, pagamento o registrazione contabile dalla sandbox.

Per clienti e professionisti creare due pratiche sintetiche, una persona con due ruoli e una delega scaduta. Verificare che il cambio di ruolo preservi l’identità e che la chiusura del singolo incarico revochi solo i diritti pertinenti. Familiari e ospiti restano entro DIR-16.

### Componenti da valutare

Vikunja per attività, ERPNext per gestione aziendale, Snipe-IT per assegnazioni, InvenTree per componenti, Paperless per archivio documentale, Radicale per calendari e Actual o Firefly III per scenari e finanza personale. Verificare esportazione, costi, licenze, carico e sovrapposizioni prima dell’adozione. L’utente accede da Regia alle funzioni gestionali comuni.

## 7. Piano di accettazione

| Fase | Risultato da consegnare | Condizione per procedere |
|---|---|---|
| 1 · Lettura | Copia verificata, indice locale e citazioni | Due importazioni senza duplicati. Copia corrotta rifiutata |
| 2 · Identità | Ruoli, revoche e registrazione delle operazioni | Nessuna esposizione tra pratiche, anche in una risposta in corso |
| 3 · Indipendenza | Prova a IA spenta, sito assente e sede scollegata | Archivio leggibile, azioni scadute scartate, comandi locali disponibili |
| 4 · Casi interni | Bilancio della sala server e una manutenzione reale autorizzata | Dati confrontabili, una pratica per anomalia, risultato verificato |
| 5 · Migrazione | Prova di recupero Lavoro e importazioni dai progetti specialistici | Nessuna discrepanza irrisolta, simulazioni isolate |
| 6 · Aggiornamento | Bozza, confronto, rifiuto, nuova versione e ripristino | Storico integro e nessuna diffusione privata |
| 7 · Estensione | Un pilota circoscritto alla singola filiale | Responsabile, permessi, limiti di costo e criterio di arresto espliciti |

**Evidenza minima.** Per ciascuna prova riportare ID DIR, versione del gestionale, build della fonte, ambiente, operatore, data, input, risultato atteso, osservazione, esito e riferimento all’evidenza. Usare il foglio collaudi.csv. Una prova non eseguita resta tale. Un errore di isolamento blocca l’estensione ai dati reali.

**Questioni aperte.** Verificare con la Commissione le interfacce già disponibili, le capacità dei nodi, le politiche di conservazione per categoria, le soglie economiche, le deleghe effettive e gli specialisti fidati. Non dedurre tali valori dalle alternative discusse.

**Storico.** Il confronto online copre la formulazione iniziale e la scelta approvata. Per estendere il confronto a qualsiasi data conservare per ciascuna pubblicazione commit, build, indice, contenuti, fonti e motivazione. Usare l’ultima versione pubblicata entro la data richiesta, dichiarando eventuali lacune. Una sospensione o un abbandono conserva le conoscenze e chiude le attività ancora aperte solo su conferma.

Le pagine seguenti del dossier associano a ciascuna decisione il requisito e il caso di prova. Il registro di direzione e la matrice di collaudo hanno finalità distinte.

## 8. Scegliere una strada

### [DIR-01](https://faldone.rinaldi.build/#direzione/domanda) · Dal problema al primo cliente · D

Strade possibili resta nello Studio di Astra. Autonomia e budget configurabili per valutare opportunità, competenze, fattibilità e rischi. Il titolare decide quali ipotesi condividere con Nora e quali impegni esterni assumere.

**Scopo** — Limitare l’esposizione prima di assumere impegni verso un cliente.

**Prova prevista** — Simulare una richiesta oltre budget. Nessun contatto esterno e nessun passaggio a Nora senza scelta esplicita.

### [DIR-02](https://faldone.rinaldi.build/#direzione/tempo) · Confrontare due strade · C

Confronto personale e imprenditoriale in «Strade possibili». Valutare costi, ricavi, margini, investimenti e rischi insieme a tempo, competenze, crescita, delegabilità, sinergie, libertà, interessi, qualità della vita e obiettivi personali. Il confronto riguarda alternative concrete, senza simulare intere vite.

**Scopo** — Capire quale strada lascia spazio alla vita privata anche se i ricavi cambiano.

**Prova prevista** — Rifai i conti con un pagamento in ritardo e una settimana in meno. Se il risultato cambia, chiarisci prima quell’incertezza.

### [DIR-03](https://faldone.rinaldi.build/#direzione/riuso) · Far rendere ciò che già possiedi · D

Patrimonio completo con catalogazione progressiva. Includere risorse materiali, digitali, intellettuali, relazionali, infrastrutturali e progettuali. Astra propone opportunità di riuso e valorizzazione fra filiali, verificando disponibilità e proprietà. Nessun impegno automatico. Per ogni bene distinguere titolarità, sede, disponibilità e possibilità di riuso.

**Scopo** — Riconoscere le risorse già disponibili prima di impegnare capitale.

**Prova prevista** — Verifica proprietà, disponibilità e responsabilità. Chiedi un preventivo comparabile prima di comprare altro.

## 9. Verificare e riprendere

### [DIR-04](https://faldone.rinaldi.build/#direzione/abbonamento) · Assistenza periodica a piccoli locali · D

Implementazione progressiva dei fascicoli tecnici partendo dalle esigenze interne di casa, laboratorio e filiali. Estensione ai clienti con accessi individuali, assistenza, manutenzioni, documenti e servizi IA autorizzati. L’offerta commerciale resta da valutare in Strade possibili.

**Scopo** — Misurare l’impegno richiesto prima di proporre il servizio all’esterno.

**Prova prevista** — Avviare una prova interna in laboratorio. Misurare ore di assistenza e interventi evitati prima di valutare un servizio a terzi.

### [DIR-05](https://faldone.rinaldi.build/#direzione/memoria) · Riprendere un’idea accantonata · D rivista

In Strade possibili si conservano motivi della sospensione e condizioni per riesaminare un progetto. Il titolare sceglie cosa documentare e cosa riavviare. Regia gestisce in privato le collaborazioni spontanee.

**Scopo** — Capire se il vincolo che ha fermato un’idea esiste ancora.

**Prova prevista** — Variare un vincolo e verificare che la rivalutazione conservi le ragioni originarie senza riavviare il progetto.

## 10. Filiali produttive e tecniche

### [DIR-06](https://faldone.rinaldi.build/#direzione/edilizia) · Edilizia e artigianato · D

Filiale produttiva e imprenditoriale per edilizia e artigianato pratico. La componente artistica resta separata come previsto in Regia. Includere valutazione delle commesse, archivio delle lavorazioni, manutenzioni, prototipi e allestimenti per le altre filiali, prodotti replicabili e possibili piccole serie. Prevedere autonomia gestionale progressiva con collaboratori o partner.

**Scopo** — Conservare il metodo di una lavorazione utile anche fuori dal singolo cantiere.

**Prova prevista** — Prova ERPNext per preventivo e commessa, InvenTree per i materiali. Rileggi una sola uscita di magazzino dopo un reinvio.

### [DIR-07](https://faldone.rinaldi.build/#direzione/auto) · Automotive · D

Filiale tecnica, patrimoniale e imprenditoriale. Riferimento tecnico Automotive affidato a Dario. FlottaLab resta un progetto autonomo, con le simulazioni distinte dai dati reali. Separare mezzi personali, aziendali e in valutazione, inclusi costi e impegni. Prevedere manutenzione, diagnostica, restauri, allestimenti, ricambi, valutazione delle acquisizioni, servizi a terzi e autonomia progressiva.

**Scopo** — Evitare che una stima di acquisto diventi una spesa o un mezzo in inventario.

**Prova prevista** — Prova LubeLogger su un intervento. Distingui costo stimato, fattura e giorni di fermo. Escludi i costi privati del camper.

### [DIR-08](https://faldone.rinaldi.build/#direzione/tech) · Tecnologia · D

Filiale tecnologica completa con infrastruttura interna, servizi per le altre filiali, configurazioni replicabili, laboratorio e sviluppo di prodotti e servizi, anche per terzi. Autonomia imprenditoriale progressiva. Distinguere progetto, assegnazione e stato osservato. Nomenclatura 4.1 con sigla stabile e nome italiano aggiornabile. Conservare percorso gerarchico e denominazioni precedenti. Il nome proprio da solo è riservato a Nora e agli specialisti di fiducia. Le altre funzioni si riconoscono da sigla e descrizione.

**Scopo** — Replicare una configurazione solo dopo aver verificato le condizioni locali.

**Prova prevista** — Confronta un prestito in Snipe-IT con il Faldone. Alla restituzione chiudi l’assegnazione e verifica le autorizzazioni residue.

## 11. Ricerca, tutela e capitale

### [DIR-09](https://faldone.rinaldi.build/#direzione/ricerca) · Ricerca e sviluppo · D

Centro di ricerca e sviluppo del gruppo con implementazione progressiva. Libertà di sperimentare anche solo per curiosità, senza obbligo di redditività. Ricerca applicata trasversale alle filiali, collaborazioni esterne e possibilità di trasformare risultati promettenti in nuove attività attraverso Strade possibili nello Studio di Astra. Conservare anche gli esiti negativi e separare le prove dai servizi operativi.

**Scopo** — Rendere ripetibile un esperimento anche se manca un obiettivo economico.

**Prova prevista** — Fai ripetere la prova a un collaboratore che vede soltanto il protocollo. Conserva anche l’esito negativo.

### [DIR-10](https://faldone.rinaldi.build/#direzione/legale) · Studio legale e notarile · D

Avvio dalle esigenze personali, patrimoniali e interne alle filiali. Collegare pratiche, documenti, scadenze e storico ai soggetti e ai beni interessati. Accessi riservati per singola pratica. Resta aperto lo sviluppo di servizi per terzi con professionisti abilitati. Supporto fiscale in sandbox prima o in parallelo al commercialista. Preparare il fascicolo e confrontare i pareri senza invii, pagamenti o scritture contabili.

**Scopo** — Preparare il confronto con il professionista mantenendo riconoscibili le ipotesi.

**Prova prevista** — Confrontare due ipotesi fiscali su copie di prova. Verificare fonti, periodo, divergenze e assenza di scritture o invii.

### [DIR-11](https://faldone.rinaldi.build/#direzione/capital) · Capital · D

Direzione finanziaria e strategica del gruppo, pianificazione patrimoniale, ricerca di opportunità e valutazione delle partecipazioni. Tempo libero e indipendenza personale sono obiettivi espliciti da considerare insieme a redditività, rischio e impegno richiesto. Tenere distinti patrimonio personale, contabilità delle singole realtà e simulazioni. Resta aperta la possibilità che Capital diventi una vera struttura di partecipazione e investimento nel gruppo.

**Scopo** — Stimare quanta autonomia resta dopo un investimento o una riduzione del lavoro operativo.

**Prova prevista** — Prova Firefly III per il personale e Actual per scenari derivati. Nel consolidato elimina i trasferimenti interni fra filiali.

## 12. Clienti, squadra e deleghe

### [DIR-12](https://faldone.rinaldi.build/#direzione/clienti) · Clienti · D

Gestione trasversale alle filiali in Regia, Faldone personale del cliente, servizi digitali, documentazione e assistenza per tutto il ciclo di vita dei prodotti. Attivazione progressiva delle funzionalità per ciascuna persona. Identità unica e più ruoli, ciascuno con accessi revocabili separatamente per progetto e durata. Dalla richiesta alla consegna conservare versione accettata, allegati, ricevuta, garanzie e prossima risposta.

**Scopo** — Ritrovare cosa è stato promesso, consegnato e coperto dall’assistenza.

**Prova prevista** — Verifica la versione accettata con data e ricevuta. Prova che un secondo cliente non veda la pratica, i margini o le note interne.

### [DIR-13](https://faldone.rinaldi.build/#direzione/squadra) · Collaboratori · D

Ambiente personale in Regia, incarichi, passaggi di consegne, competenze, formazione, sperimentazione e accesso alle risorse autorizzate. Autonomia progressiva per ambito. Eventuali collaborazioni imprenditoriali o partecipazioni come partner richiedono accordi specifici.

**Scopo** — Permettere a un’altra persona di riprendere un incarico con le risorse adatte.

**Prova prevista** — Simula una sostituzione. Trasferisci le attività aperte, ritira i prestiti, revoca l’accesso e controlla le copie offline.

### [DIR-14](https://faldone.rinaldi.build/#direzione/gestore) · Responsabile di filiale · D

Direzione configurabile con autonomia progressiva e deleghe per ambito, durata e soglie. Mantenere separati responsabilità, autonomia decisionale, autorizzazioni di accesso e partecipazione societaria. Documentare chi può decidere, in quali limiti e a chi competono le eccezioni.

**Scopo** — Chiarire chi decide quando un impegno supera una delega.

**Prova prevista** — Verifica un acquisto oltre delega. La richiesta resta sospesa e mostra chi deve decidere.

## 13. Accessi e assistenza

### [DIR-15](https://faldone.rinaldi.build/#direzione/partner) · Fornitori e professionisti esterni · D

Catalogazione progressiva a partire dalle persone già conosciute, dai materiali utilizzati e dalle lavorazioni di interesse. Collegare fonti di approvvigionamento e competenze esterne a progetti, articoli e pratiche. Conservare offerte, alternative, motivazioni ed esiti per confrontare acquisto, produzione interna, affidamento a terzi ed eventuali collaborazioni industriali. Accessi circoscritti al singolo incarico e offerte concorrenti separate.

**Scopo** — Sapere chi può realizzare una lavorazione e perché era stata scelta una fornitura.

**Prova prevista** — Chiudi il confronto ritirando i link temporanei. Mantieni le offerte concorrenti separate.

### [DIR-16](https://faldone.rinaldi.build/#direzione/ospiti) · Familiari, amici e ospiti · B

Ospitalità domestica, condivisioni essenziali, servizi cloud, multimedia e archivio familiare. Accessi per persona e servizio. Restano fuori da questa scelta il Faldone individuale, i prestiti, il laboratorio, i progetti condivisi e le deleghe di emergenza.

**Scopo** — Condividere solo ciò che serve a una visita o alla famiglia.

**Prova prevista** — Prova un invito a un album. Verifica scadenza e revoca tenendo conto dei file già scaricati.

### [DIR-17](https://faldone.rinaldi.build/#direzione/ia) · Assistenza IA per ruolo · D

IA discreta e integrata negli strumenti. Risorse, autonomia e budget configurabili per persona, ruolo e progetto. Rispettare i permessi anche in caso di revoca durante l’elaborazione. Conservare i riferimenti alle fonti autorizzate e mantenere privato lo Studio di Astra. Il Faldone deve restare interamente consultabile e comprensibile anche con tutti i modelli IA spenti.

**Scopo** — Poter verificare ogni risposta alla fonte, anche dopo una rettifica.

**Prova prevista** — Revocare una fonte prima della risposta e bloccarne la consegna anche da cache. Verificare ricerca, mappe e fonti con IA spenta.

## 14. Sedi e risorse

### [DIR-18](https://faldone.rinaldi.build/#direzione/apertura) · Apertura e chiusura dei locali · D

Architettura domotica comune a casa, laboratorio esterno e filiali, con implementazione progressiva e autonomia locale. Prevedere preparazione degli ambienti, gestione per zone, eccezioni e continuità delle funzioni essenziali senza collegamento centrale o IA. Al ripristino verificare lo stato reale e scartare i comandi scaduti. Per le future sedi archiviare modelli replicabili con prerequisiti, schemi, costi, procedure manuali e prove locali.

**Scopo** — Mantenere utilizzabile una sede anche quando il collegamento centrale manca.

**Prova prevista** — Con collegamento interrotto prova i comandi sul posto. Alla ripresa scarta i comandi scaduti e verifica lo stato reale.

### [DIR-19](https://faldone.rinaldi.build/#direzione/spazi) · Spazi condivisi e attrezzature · D

Gestione delle risorse fisiche e digitali tra sedi e filiali, con tracciamento configurabile per categoria e singolo bene. Integrare kit modulari, prenotazioni per attività, domotica, pianificazione e analisi degli investimenti. Distinguere proprietà, assegnazione, ubicazione e utilizzo. Una prenotazione spostata o annullata libera le risorse e annulla le automazioni collegate. Le abilitazioni all’uso restano separate.

**Scopo** — Evitare conflitti di prenotazione e riconoscere una dotazione incompleta.

**Prova prevista** — Sposta una riunione fra due sedi. Verifica che la vecchia prenotazione liberi le risorse e non attivi automazioni residue.

## 15. Energia e manutenzione

### [DIR-20](https://faldone.rinaldi.build/#direzione/energia) · Consumi per ora di utilizzo · D

Gestione energetica integrata, simulazione degli investimenti, produzione, accumulo, recupero energetico e analisi economica con Capital. Strumentazione progressiva e proporzionata all’utilità delle informazioni. Distinguere dati dichiarati, stime, misure e costi consuntivi. Prime priorità in sala server. Ricostruire il bilancio energetico e misurare quanto calore sia recuperabile quando gli ambienti richiedono riscaldamento.

**Scopo** — Capire se il calore disponibile coincide con una domanda reale di riscaldamento.

**Prova prevista** — Confrontare consumi e calore utile in periodi omogenei. Una lettura scaduta deve risultare mancante e richiedere verifica locale.

### [DIR-21](https://faldone.rinaldi.build/#direzione/manutenzione) · Dall’anomalia alla manutenzione · D

Gestione del ciclo di vita dei beni, manutenzione, modifiche, ricambi e valutazione delle sostituzioni. Documentazione progressiva e proporzionata all’importanza del bene. Riunire le segnalazioni della stessa anomalia in una pratica e verificare l’esito sul posto. Archiviare configurazione, sintomi, tentativi falliti, ricambi e prove del risultato per ritrovare le soluzioni negli anni.

**Scopo** — Recuperare a distanza di anni una soluzione a partire dal sintomo.

**Prova prevista** — Ripeti lo stesso avviso. Verifica un solo incarico e chiudilo dopo il riscontro sul posto.

## 16. Evoluzione delle applicazioni

### [DIR-22](https://faldone.rinaldi.build/#direzione/lavoro) · Lavoro · D

Assorbimento completo in Regia, con progetti trasversali alle attività, vista rapida, operatività offline e diario. Conservare nel Faldone la storia progettuale, le scelte, le soluzioni recuperate e le ragioni della dismissione. Lavoro è deprecata. Conservare gli archivi originali fino alla verifica di migrazione, assenza di duplicati e ripristino. Migrare anche liste, rapportini, spese, attività e timer aperti, conservando gli identificativi.

**Scopo** — Conservare ore, costi e legami storici durante il passaggio a un unico gestionale.

**Prova prevista** — Esporta una copia protetta, prova due importazioni e confronta conteggi e totali. Conserva il vecchio archivio fino alla prova di ripristino.

### [DIR-23](https://faldone.rinaldi.build/#direzione/scout) · Lo Scout · D

Progetto autonomo integrato in Regia per esplorare opportunità personali e imprenditoriali tra filiali. Conservare la libertà di curiosare senza generare attività o impegni. Lo Scout mantiene ricerca, preferenze, confronti e storico dei prezzi. Solo le opportunità selezionate passano a Regia con identificativo, fonte, data e motivazioni. Aggiornare le variazioni senza duplicare gli annunci. Nel Faldone conservare metodo, valutazioni significative ed esiti.

**Scopo** — Conservare una scoperta senza trasformare la curiosità in un incarico.

**Prova prevista** — Importa lo stesso annuncio due volte. Un cambio di prezzo aggiorna la storia senza creare una seconda opportunità.

### [DIR-24](https://faldone.rinaldi.build/#direzione/officina) · Officina · D

Progetto tecnico autonomo integrato in Regia per progettazione, diagnostica, restauri e allestimenti. Sviluppo progressivo dalle esigenze reali del Vito, lasciando aperta la possibilità di lavorare su mezzi di terzi. Il Vito è un distaccamento del laboratorio per il lavoro e di casa per il camper. Tenere un solo fascicolo tecnico del mezzo e distinguere gli usi privati e aziendali. Regia gestisce incarichi, scadenze e costi verificati. Il Faldone conserva configurazioni, scelte e soluzioni.

**Scopo** — Ritrovare le configurazioni e le modifiche di uno stesso mezzo nei diversi impieghi.

**Prova prevista** — Riconcilia un intervento con il fascicolo del mezzo. Separa viaggio privato e incarico aziendale.

## 17. Simulazione e indipendenza

### [DIR-25](https://faldone.rinaldi.build/#direzione/flottalab) · FlottaLab · D

Progetto automobilistico autonomo e laboratorio di simulazione imprenditoriale. Tenere separati il progetto FlottaLab, il simulatore e l’eventuale impresa reale. Rendere riutilizzabili i metodi di valutazione dalle altre filiali. In Regia trasferire solo sintesi approvate, esplicitamente qualificate come ipotesi. La simulazione non genera movimenti, soci o impegni reali. Conservare le conoscenze anche dei progetti sospesi o abbandonati.

**Scopo** — Riusare il metodo di valutazione senza confondere scenari e impegni reali.

**Prova prevista** — Trasferisci unicamente una sintesi approvata. Verifica che una spesa simulata non generi un movimento reale.

### [DIR-26](https://faldone.rinaldi.build/#direzione/faldone) · Faldone e Regia · D

Archivio generale di direzione personale e imprenditoriale. Faldone e Regia rimangono funzionalmente indipendenti. Regia consulta schede, fonti e revisioni in sola lettura e può preparare bozze di aggiornamento da verificare. Il Faldone conserva progetti, criteri, alternative, prove e conoscenze nel tempo. Separare pubblico, autorizzato, interno, direzione e personale. Conservare cronologia e possibilità di confronto tra revisioni. Consultazione completa senza IA e senza dipendenza dai servizi privati. Nessuna pubblicazione automatica delle attività private. Registrare data, motivo, fonti, alternative e stato di ogni revisione. Mantenere il carattere di archivio personale, senza inviti commerciali.

**Scopo** — Ricostruire cosa si sapeva e perché si è deciso, anche con Regia e IA spente.

**Prova prevista** — Con Regia e IA spente ritrovare scheda, versione e fonte. Provare una bozza su una revisione superata e fermarla prima della pubblicazione.
