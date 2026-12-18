# Nomenclatura generale · Faldone e Regia

Edizione 2.0 · Archivio generale di direzione · Schema posizionale proposto

## 1. Sei cifre, tre coppie fisse

**TT BB NN** si legge sempre da sinistra a destra. Esempio **42 03 07** significa rapporto cliente, terzo blocco, settima voce. Il codice da registrare è **420307**. Gli spazi aiutano la lettura e si omettono nei dati.

| Posizioni | Campo | Interpretazione senza eccezioni |
|---|---|---|
| 1–2 | TT · tipo | La prima cifra indica l’ambito, la seconda individua la classe in quell’ambito. La coppia identifica un solo tipo nel repertorio. |
| 3–4 | BB · blocco | Numero del blocco di registrazione all’interno del tipo, da 01 a 99. Ogni blocco contiene 99 posti. |
| 5–6 | NN · voce | Posizione all’interno del blocco, da 01 a 99. |

Le coppie si leggono per posizione. In **42 03 07** e **61 03 07** cambiano solo i tipi. Il blocco 03 e la voce 07 hanno identica funzione in ogni famiglia. Non indicano la terza filiale, il mese di marzo, l’anno o il grado di riservatezza.

| Lettura | Codice | Esempio di interpretazione |
|---|---|---|
| 11 01 03 | 110103 | Macchina principale, blocco 01, voce 03 |
| 13 01 01 | 130101 | Client, blocco 01, voce 01 |
| 21 01 05 | 210105 | Agente software, blocco 01, voce 05 |
| 51 01 79 | 510179 | Bene inventariato, blocco 01, voce 79 |
| 51 02 01 | 510201 | Bene inventariato, centesimo posto della serie |

Si conserva il codice come testo di sei cifre ASCII, zeri compresi. **00** è vietato in tutte le posizioni. Le sigle storiche e i nomi restano consultabili come alias. Non fanno parte delle sei cifre. Gli esempi non assegnano identità effettive.

## 2. Repertorio dei tipi

Ogni numero di due cifre occupa sempre la prima coppia. La sigla tra parentesi è un ausilio di lettura. Il repertorio è conservato anche in `prefissi.csv`.

| Ambito | Tipi registrabili |
|---|---|
| 1 · Infrastruttura | **11** macchina principale (M) · **12** supporto (S) · **13** client o nodo complementare (C) · **14** macchina personale (MP) · **15** linea esterna (WAN) |
| 2 · Software | **21** agente (AG) · **22** servizio (SV) · **23** applicazione (AP) · **24** modello (ML) · **25** rete (RT) · **26** automazione (AU) |
| 3 · Organizzazione | **31** filiale (FL) · **32** sede (SED) · **33** locale (LO) · **34** progetto (PR) · **35** fascicolo (FA) |
| 4 · Relazioni | **41** persona o organizzazione (AN) · **42** rapporto cliente (CL) · **43** fornitura (FO) · **44** collaborazione (CO) · **45** partnership (PA) · **46** delega (DE) |
| 5 · Patrimonio | **51** bene inventariato (I) · **52** veicolo (VE) · **53** immobile (IM) · **54** articolo (AR) · **55** lotto (LT) · **56** movimento (MV) |
| 6 · Documentazione | **61** documento (D) · **62** scheda (SC) · **63** procedura (PC) · **64** allegato autonomo (AL) · **65** raccolta dati (DS) · **66** copia (CP) |
| 7 · Operazioni | **71** commessa (CM) · **72** attività (AT) · **73** intervento (IN) · **74** preventivo (PV) · **75** ordine (OR) · **76** spesa (SP) |
| 8 · Direzione e ricerca | **81** idea (ID) · **82** esperimento (ES) · **83** prototipo (PT) · **84** decisione (DC) · **85** verifica (VR) · **86** questione (QU) · **87** competenza (AB) |

Le coppie non elencate sono riservate. I codici da 91 a 99 restano disponibili per eventuali nuovi ambiti da formalizzare. Ogni estensione richiede una nuova edizione del repertorio. Un tipo già usato conserva il significato originario anche dopo il ritiro.

**Una sola identità.** Usare il tipo più specifico. Un veicolo 52 può apparire nell’inventario senza una seconda identità 51. Una procedura 63 può comparire fra i documenti senza duplicarla come 61. La classificazione operativa può evolvere separatamente dalla famiglia di prima registrazione.

## 3. Collegare senza duplicare

**Cliente e collaboratore.** 410142 identifica un’organizzazione. 420117 e 440108 descrivono due rapporti distinti con quella stessa organizzazione. Terminare una collaborazione lascia intatti il rapporto cliente e la storia delle pratiche. Verificare separatamente tutte le deleghe.

**Sede e filiale.** Una filiale può usare più sedi e uno stesso locale può ospitare più filiali. Registrare il legame con la sua durata. Un locale condiviso resta un solo elemento di tipo 33.

**Macchina e funzione.** Una sigla operativa come M3 identifica il nodo descritto nel Faldone. L’esemplare fisico sostituibile ha un riferimento di inventario distinto quando i due cicli di vita sono diversi. Conservare il periodo di assegnazione. Un agente di tipo 21 può usare più nodi o modelli senza cambiare identità.

**Regia.** Nelle viste generali usare il titolo funzionale, per esempio «Diagnostica Automotive». Nelle schede e nelle mappe usare «21 01 05 · Diagnostica Automotive». AG05 è un possibile alias. Solo Nora e gli specialisti esplicitamente indicati come fidati possono comparire con il solo nome proprio. Il nome visualizzato non conferisce privilegi.

**Documenti.** 610127 conserva la propria identità passando dalla revisione 1 alla 2. Per citare un contenuto esatto registrare codice, revisione, data e impronta del file. Una nuova versione non sovrascrive quella firmata. Un nuovo atto indipendente ha un proprio codice. Nel nome file «610127_r02_verbale.pdf» solo 610127 è il codice. Numeri di fattura, protocolli esterni e matricole restano campi separati.

**Stabilità.** Sede, filiale, proprietario, stato, anno, priorità, permessi, revisione e nome sono dati separati. Un trasferimento o un cambio di impiego conserva il codice. Un oggetto sostitutivo riceve un nuovo codice.

## 4. Emissione e conservazione

Il primo posto di ogni tipo è 01 01. Dopo 01 99 si apre 02 01. Per il progressivo p fra 1 e 9801, dividere p meno uno per 99. Il quoziente intero più uno dà BB, il resto più uno dà NN. Per risalire al posto usare (BB − 1) × 99 + NN.

1. Cercare prima fra codici, alias e riferimenti del sistema d’origine. Confrontare i dati identificativi. In caso di omonimia sospendere l’abbinamento.
2. Scegliere la serie. Il registro privato comune assegna il progressivo in una transazione con vincoli univoci su codice e terna tipo, blocco e voce. Salvare la chiave della richiesta per restituire lo stesso codice a ogni reinvio.
3. Registrare chiave tecnica interna, codice, famiglia, titolo, origine, stato, data, responsabile e visibilità. Conservare separatamente relazioni, alias, versioni e storico. Le chiavi interne ed esterne non sono codici da stampare.
4. Offline conservare una bozza con chiave locale e assegnare il codice alla riconnessione. Se servono etichette offline, prenotare prima intervalli esclusivi. Nessun dispositivo calcola il prossimo numero dal proprio ultimo record.
5. In caso di fusione mantenere un codice principale e un rinvio permanente dal duplicato. In caso di errore o cessazione ritirare il codice senza riassegnarlo. Dopo il ripristino verificare intervalli e ultimo progressivo prima di emettere nuovi codici.
6. All’80% di occupazione valutare l’apertura di una serie di continuazione, con una coppia TT libera nello stesso ambito, descritta separatamente e collegata al tipo iniziale. Se non vi è spazio disponibile, fermare l’emissione prima di superare 99 99 e rivedere lo standard. I numeri ritirati restano occupati.

**Capacità.** Ogni tipo ammette 9.801 posti. I 47 tipi iniziali offrono 460.647 posizioni complessive distribuite fra le famiglie. Per le letture ad alta frequenza conservare chiavi tecniche e data nel sistema di origine. Assegnare un codice di archivio alla raccolta di dati che occorre citare.

## 5. Migrazione e accessi

Il Faldone conserva i collegamenti storici. Accettare la corrispondenza solo dopo verifica. Mantenere separati gli alias per fonte e tipo. Cercare prima una corrispondenza esatta, senza eliminare punteggiatura alla cieca.

| Riferimento attuale | Trattamento |
|---|---|
| M3, C1, MP3, WAN1 | Proposte rispettive 110103, 130101, 140103, 150101. Conservare le sigle come alias |
| INV-079 | Candidato 510179 dopo verifica della singola voce e di eventuali conflitti |
| INF-03.07, REV4-LAB | Conservare come alias della rispettiva scheda SC, preservando PDF, link e revisioni |
| PR-NOACCESSO | Procedura storica di tipo 63. Il tipo 34 identifica i progetti |
| ARCA, R5G e sigle descrittive | Conservare i nomi storici e classificare manualmente prima di associare il codice |
| DA-ASSOCIARE | Lasciare in revisione fino all’identificazione del bene |

La corrispondenza storica contiene fonte, tipo, riferimento originale, codice, data, esito e responsabile della verifica. In caso di conflitto fermare la singola riga e mantenere il vecchio collegamento. Conservare una copia ripristinabile e ripetere l’importazione di prova confrontando conteggi, duplicati e riferimenti irrisolti.

**Riservatezza.** Il codice è un riferimento facilmente enumerabile. Ogni consultazione, ricerca, esportazione o scansione QR richiede la verifica dei permessi sul contenuto. Nel Faldone pubblico compaiono solo riferimenti autorizzati. Nomi, contatti, deleghe e corrispondenze private rimangono in Regia. Il QR può riportare il codice o un collegamento soggetto a controllo degli accessi.

**Collaudo minimo.** Verificare il passaggio fra blocchi, il rifiuto di zero e overflow, due richieste concorrenti, un reinvio offline, una fusione, il recupero di una versione firmata, gli alias storici e il rifiuto di una richiesta priva di autorizzazione. Il controllo allegato riguarda solo il formato e la compatibilità preliminare con il Faldone.
