# Regia 1.0 · Impresa, persone e sedi

Documento di lavoro per la Commissione. Il [catalogo del Faldone](https://faldone.rinaldi.build/#direzione) riporta le 26 decisioni approvate in Direzione 1.0. I casi seguenti sono prove da eseguire. La dismissione di Lavoro come destinazione per nuove funzioni è una scelta del proprietario. La migrazione dei dati e le altre integrazioni richiedono ancora verifica.

## Un caso da provare prima di costruire tutto

Un piccolo esercente chiede perché il suo locale consumi tanto a serranda abbassata. Si può vendere una diagnosi una tantum, offrire assistenza periodica o rinunciare. La prova deve poter terminare anche con una decisione negativa.

| Passaggio | Responsabilità | Risultato verificabile |
|---|---|---|
| Ascolto | Nora raccoglie il bisogno. Iris controlla se il referente compare già in altre pratiche | Contatto da confermare e fonte. Nessuna duplicazione automatica |
| Studio privato | Astra confronta due offerte e cerca una causa che le renderebbe inutili | Una sola ipotesi condivisa per scelta del titolare |
| Ricerca e sviluppo | Definisce una misura iniziale, un periodo confrontabile e una condizione di arresto | Protocollo ripetibile, anche in caso di risultato negativo |
| Tecnologia | Verifica attendibilità e data dei dati locali | Letture mancanti segnalate e nessun comando remoto implicito |
| Capital | Confronta incasso atteso, ore, trasferte, anticipo, assistenza successiva e mancato pagamento | Scenario separato dai movimenti contabili |
| Studio legale e notarile | Verifica incarico, autorizzazioni e durata di conservazione con il professionista | Condizioni revisionate prima dell’offerta |
| Edilizia e artigianato | Valuta eventuali interventi fisici solo se necessari | Preventivo separato e subordinato alla scelta del cliente |
| Automotive | Se occorre spostarsi, verifica disponibilità e costo marginale del mezzo | Una sola trasferta imputata, con usi personali esclusi |
| Consegna | Un referente autorizza la versione visibile al cliente | Ricevuta, prossima verifica e scelta fra ripetere, correggere e fermarsi |

Coinvolgere solo le filiali utili. Se bastano una telefonata e due bollette, il primo esperimento finisce lì. Il secondo test riguarda un’opportunità senza sede, per esempio un servizio di ricerca ricambi. Deve usare lo stesso ciclo senza richiedere locale, mezzo o cantiere.

## Che cosa terrei nella prima versione

1. Una casella di ingresso per idee, richieste e impegni. Ogni voce può essere sospesa con un motivo e una condizione per riprenderla.
2. Una scheda di relazione per persona o organizzazione, con ruoli distinti per progetto. Una sola prossima azione in evidenza con referente e data.
3. Una prova con limite di ore e spesa definito dal titolare, risultato atteso, costo effettivo e decisione motivata.
4. Un riepilogo delle eccezioni. Evidenziare decisioni ferme, impegni in ritardo, deleghe in scadenza e anomalie persistenti.
5. Condivisione circoscritta di una consegna e ricevuta verificabile. Attendere una seconda esigenza reale prima di creare un portale dedicato.

Rinvierei l’automazione degli acquisti, la pubblicazione automatica delle offerte, il controllo centralizzato di ogni locale e un assistente separato per ogni ruolo. Prima misurare il beneficio di ciascuna funzione.

## Contratto di integrazione proposto

| Oggetto | Informazioni minime | Regola |
|---|---|---|
| Relazione | ID, riferimento, organizzazione, fonte, referente | Stessa persona, più ruoli con validità indipendente |
| Opportunità | ID, bisogno, alternative, costo massimo, prova, data di riesame, esito | Nessuna conversione automatica in contratto |
| Incarico | ID, progetto, filiale responsabile, esecutore, risultato, scadenza, stato | Ogni delega è revocabile |
| Sede | ID, referente, funzioni locali, data ultimo riscontro | Relazione molti a molti fra sedi e filiali |
| Autorizzazione | Soggetto, ruolo, oggetto, azione, durata, approvatore, revoca | Negare se manca una condizione. Verificare anche a consegna e riuso |
| Consegna | ID operazione, versione, fonte, destinatario, ricevuta | Un nuovo tentativo con lo stesso ID non duplica la scrittura |

Tenere le anagrafiche esclusivamente nei sistemi privati. Il registro pubblico documenta le scelte approvate e le prove previste. Il file Markdown esportato contiene le 26 decisioni. Non avvia operazioni né crea autorizzazioni. Linus verifica versione e integrità del catalogo. Iris conserva origine e rettifiche. Nora propone il prossimo passo. Astra conserva nello Studio le alternative private.

## Migrazione e confini delle app

- **Lavoro** è deprecata. Prima di dismetterla censire tutti i dispositivi, proteggere le esportazioni in chiaro e provare il ripristino in isolamento. Preservare identificativi, versioni, cancellazioni, rapportini, spese, attività e liste. Verificare separatamente timer aperti e trasferimenti parziali. Confrontare totali per progetto, contare i record orfani e ripetere l’importazione. Bloccare la sostituzione in caso di divergenza. Mantenere l’originale recuperabile.
- **Lo Scout** può fornire opportunità selezionate con fonte e variazioni. **Officina** può fornire interventi, costi e scadenze. Lasciare agli strumenti specialistici ricerca, procedure e diagnostica. Evitare calendari e liste parallele.
- **FlottaLab** rimane un progetto automobilistico autonomo, distinto dal simulatore e dall’eventuale impresa reale. **Faldone** rimane archivio generale di direzione versionato. Regia consulta entrambi attraverso riferimenti espliciti.
- Per ogni nuova app chiedere quale dato possiede, quale azione non è già coperta e se serve autonomia offline o un ciclo di vita distinto. Se non emerge una ragione concreta, estendere Regia.

## Collaudo richiesto

Usare dati sintetici. Provare due clienti, un collaboratore che cambia progetto e una persona con due ruoli. Revocare un permesso durante una risposta IA. Verificare isolamento anche per ricerca, allegati, esportazioni, riepiloghi e cache. Simulare una sede offline e il reinvio dello stesso avviso. Al rientro devono risultare un solo incarico e nessuna esecuzione tardiva di comandi scaduti. Registrare versione, esito, evidenza e problemi aperti prima di procedere con dati reali.
