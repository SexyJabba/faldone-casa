# Faldone e Regia · Nomenclatura gerarchica

Edizione 3.0 · Proposta per l’archivio generale di direzione

## 1. Leggere il percorso nelle sei cifre

**54 1 1 01** si legge da sinistra a destra, come si aprirebbero le cartelle di un archivio. Ogni livello restringe la ricerca. Il codice da registrare è **541101**.

| Cifre | Campo | Filtro progressivo | Risultato |
|---|---|---|---|
| 1–2 | TT · tipo | 54 | Articolo di magazzino |
| 3 | C · categoria | 541 | Ferramenta |
| 4 | S · sottocategoria | 5411 | Fissaggi |
| 5–6 | II · identificativo della voce | 541101 | Vite |
| Dopo il trattino | Dettaglio | 541101-LEG-D2.5-L25 | Vite per legno 2,5 × 25 mm |

Il ruolo di ogni posizione è fisso. Il significato di un valore si legge con il suo percorso. Nel ramo 54 la categoria 1 è ferramenta. Nel ramo 61 la categoria 1 è documentazione tecnica. A parità di prefisso si ritrova sempre lo stesso ramo.

**Perché due cifre iniziali.** Il gruppo ha già decine di tipi distinti. TT ammette 01–99, C e S ammettono ciascuno 1–9, II ammette 01–99. Lo zero iniziale di una coppia va conservato. Gli estremi 00 e le cifre singole 0 restano riservati. Il repertorio pubblica soltanto le combinazioni definite.

Il formato si applica a tutti i rami. Le sei cifre individuano la voce del catalogo. Il suffisso distingue le diverse varianti, i singoli esemplari, le pratiche o le revisioni. Una categoria e una sottocategoria devono avere un significato esplicito prima di ricevere voci.

## 2. Magazzino · dal reparto alla variante

| Prefisso o codice | Significato |
|---|---|
| 54 | Tutti gli articoli di magazzino |
| 541 | Ferramenta |
| 5411 | Fissaggi |
| 541101 | Vite |
| 541102 | Dado |
| 541103 | Rondella |
| 5412 | Movimentazione |
| 541201 | Cerniera |
| 542 | Elettrico |
| 542101 | Morsetto |

Per la vite la parte successiva alle sei cifre segue un ordine fisso. Prima il tipo di impiego, poi diametro nominale D e lunghezza L in millimetri. LEG significa per legno, MET per metallo. Il tipo di impiego e il materiale della vite sono proprietà distinte.

| Codice di variante | Descrizione |
|---|---|
| 541101-LEG-D2.5-L25 | Vite per legno 2,5 × 25 mm |
| 541101-LEG-D2.5-L35 | Vite per legno 2,5 × 35 mm |
| 541101-MET-D2.5-L25 | Vite per metallo 2,5 × 25 mm |
| 541101-MET-D2.5-L25-V2 | Seconda specifica registrata per la stessa combinazione |

Usare il punto decimale nel codice, senza zeri finali superflui. In etichetta mostrare la virgola italiana. Per distinguere passo, testa, impronta, materiale, finitura o norma si registra la specifica completa e si usa V2, V3 e così via. La prima variante conserva la forma senza V. Prima di accorpare le giacenze verificare tutte le proprietà che determinano l’intercambiabilità.

Quantità, costo, posizione, lotto e fornitore si registrano a parte. Una scatola da 100 viti aumenta la giacenza della variante di 100 pezzi. Solo per i beni tracciati individualmente serve una matricola interna.

## 3. Lo stesso schema per ogni fascicolo

| Base | Tipo | Categoria | Sottocategoria | Voce |
|---|---|---|---|---|
| 11 1 1 01 | Macchina | Calcolo | Inferenza locale | Server di inferenza |
| 21 2 1 01 | Agente | Analisi tecnica | Automotive | Diagnostica veicoli |
| 34 1 1 01 | Progetto | Sviluppo | Prototipazione | Progetto di allestimento |
| 42 1 1 01 | Cliente | Imprese | Commercio | Negozio al dettaglio |
| 52 1 1 01 | Veicolo | Commerciali | Furgoni | Furgone chiuso |
| 57 1 1 01 | Attrezzo | Elettroutensili | Foratura | Trapano a batteria |
| 61 1 1 02 | Documento | Tecnici | Manuali | Manuale di manutenzione |
| 61 2 1 01 | Documento | Amministrativi | Fatture | Fattura di acquisto |
| 74 1 1 01 | Preventivo | Servizi | Manutenzione | Riparazione |

**Ogni esempio è illustrativo.** Le sigle storiche si conservano come alias. M3 potrebbe puntare a 111101-N3 dopo verifica. Il ruolo tecnico del nodo e l’esemplare fisico sostituibile hanno cicli di vita distinti. Sede, filiale, assegnazione e modello installato sono relazioni aggiornabili.

Per i clienti distinguere l’anagrafica 41 dal rapporto cliente 42. Un’organizzazione può essere sia cliente sia fornitrice. Collegare i due rapporti alla stessa anagrafica. Non inserire nomi o recapiti nei codici.

Nelle viste del Faldone dare precedenza alla funzione. AG05 può essere un alias della diagnostica Automotive. Solo Nora e gli specialisti esplicitamente indicati come fidati possono apparire con il solo nome proprio. Il nome non conferisce privilegi.

## 4. Dal catalogo al singolo elemento

La sintassi completa è **TTCSII + variante facoltativa + numero individuale facoltativo + revisione facoltativa**. Separare i campi con trattini. Ogni lettera mantiene lo stesso ruolo in tutto il registro.

| Campo | Regola |
|---|---|
| Variante | V seguito da un numero positivo per una specifica registrata. Per le viti applicare prima il profilo dimensionale della sezione 2. |
| N | Numero stabile della singola registrazione nella voce o variante. Obbligatorio per distinguere beni individuali, rapporti, atti e pratiche. |
| R | Numero della revisione di una registrazione N. La prima revisione è R1. Il riferimento senza R indica la registrazione nel suo insieme. |

I numeri dei suffissi iniziano da 1 e crescono senza zeri iniziali. Il limite di sei cifre vale per la base. I suffissi sono aggiuntivi. Nessun campo facoltativo assente lascia un trattino vuoto.

| Codice | Oggetto consultato |
|---|---|
| 571101-V3-N8 | Ottavo esemplare del terzo modello di trapano a batteria |
| 421101-N17 | Diciassettesimo rapporto cliente di quel tipo |
| 341101-N4 | Quarto progetto di allestimento |
| 611102-N27-R2 | Revisione 2 del manuale di manutenzione 27 |
| 741101-N128-R3 | Revisione 3 del preventivo di riparazione 128 |

Un nuovo preventivo riceve un nuovo N. Una rettifica dello stesso preventivo conserva N e avanza R. Conservare file, data, firma e impronta delle versioni consegnate. Il numero fiscale o di protocollo è un riferimento esterno. Un PDF del preventivo può essere una sua rappresentazione, senza seconda registrazione come documento generico.

Per etichette e QR usare il codice completo al livello richiesto. Per contare i trapani raggruppare per base. Per sapere chi ha in prestito un trapano risalire al singolo N. Per riordinare le viti indicare la variante completa.

## 5. Governo del repertorio e migrazione

**Fonti.** Il file `prefissi.csv` elenca i tipi e le sigle mnemoniche. Il file `classi.csv` contiene le prime voci, con almeno un percorso per tipo. Si tratta di una proposta di classificazione, da ampliare progressivamente. Il verificatore controlla i percorsi definiti, non l’esistenza dei singoli elementi privati.

1. Cercare prima per alias, fonte e identificativo originario. Verificare che l’oggetto sia effettivamente distinto. Scegliere la tipologia più specifica, ad esempio 57 per un attrezzo consultabile anche nell’inventario.
2. Riutilizzare i rami esistenti. Aggiungere una categoria, una sottocategoria o una voce solo quando occorre una distinzione durevole. Registrare definizione, esempi, responsabile e data. Vietato cambiare il significato di un codice in uso.
3. Per nuove varianti definire unità, ordine e valori ammessi. Se un profilo non è ancora stabilito usare V con una specifica nel registro. Registrare sempre la chiave completa come testo. Non dedurre disponibilità o proprietà dalla classificazione.
4. Assegnare N e R nel registro privato con transazione, vincolo di unicità e chiave di richiesta per i reinvii. Offline usare una bozza con chiave locale fino alla sincronizzazione. Preservare una chiave interna immutabile anche in caso di riclassificazione. Ritirare il codice precedente con rinvio permanente, senza riutilizzarlo.
5. Con 9 categorie, 9 sottocategorie e 99 voci si hanno 8.019 basi per tipo. Il centesimo esemplare usa N100. Se si esauriscono le voci di una sottocategoria, rivedere la tassonomia prima di emettere altri codici. Non cambiare campo per semplice riporto numerico.

**Migrazione.** L’edizione 3 sostituisce la logica a blocchi dell’edizione 2. Lo stesso numero può avere significati diversi nelle due edizioni. Conservare fonte, versione, vecchio codice e nuova chiave in una tabella di corrispondenza. Nessuna conversione aritmetica. Conservare collegamenti storici, schede, etichette e revisioni. Riesaminare i casi ambigui e provare il ripristino prima del passaggio.

**Riservatezza.** Il codice identifica, il permesso autorizza. Verificare gli accessi a ogni ricerca, scansione, esportazione e apertura. Conservare informazioni personali e collegamenti riservati in Regia. Il Faldone pubblico espone solo contenuti autorizzati.
