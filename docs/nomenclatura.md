# Nomenclatura generale · Faldone e Regia

Edizione 1.0 · Archivio generale di direzione · Metodo per la registrazione progressiva

## 1. Regola comune

Ogni elemento che deve essere ritrovato, trasferito o citato nel tempo riceve un codice stabile. Il codice completo occupa **al massimo sei caratteri**, prefisso incluso. Si scrive senza spazi o trattini, con una, due o tre lettere maiuscole ASCII seguite da un numero decimale positivo. Il primo numero utile è 1. Lo zero da solo è riservato. Il registro conserva il codice come testo.

| Famiglia | Prima emissione | Passaggio di soglia | Ultimo codice |
|---|---|---|---|
| M · macchina | M1 | M9 → M10 | M99999 |
| AG · agente software | AG01 | AG99 → AG100 | AG9999 |
| PR · progetto | PR001 | PR999 → PR1000 | PR9999 |
| SED · sede | SED001 | SED099 → SED100 | SED999 |
| I · inventario | I00001 | I09999 → I10000 | I99999 |
| D · documento | D00001 | D09999 → D10000 | D99999 |

La larghezza minima è quella del primo esempio di ciascuna serie nel repertorio. Si aggiungono cifre solo quando occorre. In ricerca, “ag1” e “AG001” rimandano allo stesso AG01. In emissione è ammessa solo la forma canonica. Ordinare per serie e valore numerico. Gli esempi non assegnano codici reali.

**Identità e descrizione.** Il prefisso esprime la famiglia di registrazione. Sede, filiale, proprietario, stato, anno, priorità, permessi, revisione e nome sono dati separati. Un trasferimento o un cambio di impiego conserva il codice. Un oggetto sostitutivo riceve un nuovo codice.

**Che cosa ottiene un codice.** Un documento, un bene, un incarico o una prova possono essere citati autonomamente. Per una lettura di un sensore bastano il riferimento alla sorgente, l’istante e la chiave tecnica. Un insieme di letture conservato come evidenza può ricevere un codice di archivio.

## 2. Repertorio iniziale

Le serie M, S, C, MP, AG, FL, PR e SED riprendono la convenzione concordata. Le altre sono l’estensione editoriale proposta per coprire il gruppo. Il file allegato `prefissi.csv` è il repertorio leggibile dalle applicazioni.

| Ambito | Serie e formato iniziale |
|---|---|
| Infrastruttura | M1 macchina principale · S1 supporto · C1 client o nodo complementare · MP1 macchina personale · WAN1 linea esterna |
| Software | AG01 agente · SV001 servizio · AP001 applicazione · ML001 modello · RT001 rete · AU001 automazione |
| Organizzazione | FL01 filiale · SED001 sede · LO001 locale · PR001 progetto · FA001 fascicolo |
| Relazioni | AN0001 persona o organizzazione · CL0001 rapporto cliente · FO0001 fornitura · CO0001 collaborazione · PA0001 partnership · DE0001 delega |
| Patrimonio | I00001 bene inventariato · VE0001 veicolo · IM0001 immobile · AR0001 articolo · LT0001 lotto · MV0001 movimento |
| Documentazione | D00001 documento · SC0001 scheda · PC0001 procedura · AL0001 allegato autonomo · DS0001 raccolta dati · CP0001 copia |
| Operazioni | CM0001 commessa · AT0001 attività · IN0001 intervento · PV0001 preventivo · OR0001 ordine · SP0001 spesa |
| Direzione e ricerca | ID0001 idea · ES0001 esperimento · PT0001 prototipo · DC0001 decisione · VR0001 verifica · QU0001 questione · AB0001 competenza |

Usare la famiglia più specifica per una nuova identità. Un veicolo VE può apparire nell’inventario senza un secondo codice I. Una procedura PC può essere consultata fra i documenti senza duplicarla come D. Un bene già censito conserva il suo codice quando la classificazione diventa più precisa.

## 3. Collegare senza duplicare

**Cliente e collaboratore.** AN0042 identifica una sola organizzazione. CL0017 e CO0008 descrivono due rapporti distinti con quella stessa organizzazione. Terminare una collaborazione lascia intatti il rapporto cliente e la storia delle pratiche. Verificare separatamente tutte le deleghe.

**Sede e filiale.** Una filiale può usare più sedi e uno stesso locale può ospitare più filiali. Registrare il legame con la sua durata. Un locale condiviso resta un solo LO.

**Macchina e funzione.** Una sigla operativa come M3 identifica il nodo descritto nel Faldone. L’esemplare fisico sostituibile ha un riferimento di inventario distinto quando i due cicli di vita sono diversi. Conservare il periodo di assegnazione. Un agente AG può usare più nodi o modelli senza cambiare identità.

**Regia.** Nelle viste generali usare il titolo funzionale, per esempio «Diagnostica Automotive». Nelle schede e nelle mappe usare «AG05 · Diagnostica Automotive». Il nome mnemonico può comparire come attributo. Solo Nora e gli specialisti esplicitamente indicati come fidati possono comparire con il solo nome proprio. La numerazione AG01–AG08 discussa resta esemplificativa fino alla verifica delle corrispondenze. Il nome visualizzato non conferisce privilegi.

**Documenti.** D00027 conserva la propria identità passando dalla revisione 1 alla 2. Per citare un contenuto esatto registrare codice, revisione, data e impronta del file. Una nuova versione non sovrascrive quella firmata. Un nuovo atto indipendente ha un proprio codice. Nel nome file «D00027_r02_verbale.pdf» solo D00027 è il codice. Numeri di fattura, protocolli esterni e matricole restano campi separati.

## 4. Emissione e conservazione

1. Cercare prima fra codici, alias e riferimenti del sistema d’origine. Confrontare i dati identificativi. In caso di omonimia sospendere l’abbinamento.
2. Scegliere la serie. Il registro privato comune assegna il progressivo in una transazione con vincoli univoci su codice e coppia prefisso/numero. Salvare la chiave della richiesta per restituire lo stesso codice a ogni reinvio.
3. Registrare chiave tecnica interna, codice, famiglia, titolo, origine, stato, data, responsabile e visibilità. Conservare separatamente relazioni, alias, versioni e storico. Le chiavi interne ed esterne non sono codici da stampare.
4. Offline conservare una bozza con chiave locale e assegnare il codice alla riconnessione. Se servono etichette offline, prenotare prima intervalli esclusivi. Nessun dispositivo calcola il prossimo numero dal proprio ultimo record.
5. In caso di fusione mantenere un codice principale e un rinvio permanente dal duplicato. In caso di errore o cessazione ritirare il codice senza riassegnarlo. Dopo il ripristino verificare intervalli e ultimo progressivo prima di emettere nuovi codici.
6. All’80% di una serie preparare una serie di continuazione, con un prefisso libero e la stessa famiglia logica. Per esempio, esaurito D99999, si potrebbe aprire DA0001 previa registrazione. A esaurimento bloccare la serie. Mai troncare, ricominciare da uno sulla stessa serie o aggiungere un settimo carattere.

Il limite è finito. Per ogni nuova famiglia verificare prima che non ne esista una equivalente. Registrare prefisso, descrizione, larghezza minima, responsabile, data di apertura e serie precedente se presente. Nessun prefisso ritirato cambia significato.

## 5. Migrazione e accessi

Il Faldone conserva i collegamenti storici. Accettare la corrispondenza solo dopo verifica. Mantenere separati gli alias per fonte e tipo. Cercare prima una corrispondenza esatta, senza eliminare punteggiatura alla cieca.

| Riferimento attuale | Trattamento |
|---|---|
| M3, C1, MP3, WAN1 | Conservare le forme già compatibili e riservare i numeri esistenti |
| INV-079 | Candidato I00079 dopo verifica della singola voce e di eventuali conflitti |
| INF-03.07, REV4-LAB | Conservare come alias della rispettiva scheda SC, preservando PDF, link e revisioni |
| PR-NOACCESSO | Procedura storica da collegare a PC. PR con cifre identifica i progetti |
| ARCA, R5G e sigle descrittive | Conservare i nomi storici e classificare manualmente prima di associare il codice |
| DA-ASSOCIARE | Lasciare in revisione fino all’identificazione del bene |

La corrispondenza storica contiene fonte, tipo, riferimento originale, codice, data, esito e responsabile della verifica. In caso di conflitto fermare la singola riga e mantenere il vecchio collegamento. Conservare una copia ripristinabile e ripetere l’importazione di prova confrontando conteggi, duplicati e riferimenti irrisolti.

**Riservatezza.** Il codice è un riferimento facilmente enumerabile. Ogni consultazione, ricerca, esportazione o scansione QR richiede la verifica dei permessi sul contenuto. Nel Faldone pubblico compaiono solo riferimenti autorizzati. Nomi, contatti, deleghe e corrispondenze private rimangono in Regia. Il QR può riportare il codice o un collegamento soggetto a controllo degli accessi.

**Collaudo minimo.** Verificare il passaggio fra larghezze, il rifiuto di zero e overflow, due richieste concorrenti, un reinvio offline, una fusione, il recupero di una versione firmata, gli alias storici e il rifiuto di una richiesta priva di autorizzazione. Il controllo allegato riguarda solo il formato e la compatibilità preliminare con il Faldone.
