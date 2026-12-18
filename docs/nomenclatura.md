# Faldone e Regia · Codici leggibili in italiano

Edizione 4.1 · Metodo approvato per l’archivio generale di direzione. Assegnazioni da verificare.

**In primo piano nelle schede** si legge il codice con il nome italiano, per esempio **C1-Vito**. La sezione 6 spiega come collegarlo alla classificazione delle sezioni 1–5.

## 1. Leggere un’etichetta senza consultare una tabella

**MAG-VITE-LEGNO-2,5×25** si legge «magazzino, vite per legno, diametro 2,5 millimetri, lunghezza 25 millimetri». Cambiando la lunghezza cambia solo l’ultima misura. Cambiando l’impiego cambia solo la parola LEGNO.

| Dove | Stessa voce |
|---|---|
| Etichetta del cassetto | MAG-VITE-LEGNO-2,5×25 |
| Percorso completo | MAG-FERR-FISS-VITE-LEGNO-2,5×25 |
| Valore per file e scambio | MAG-FERR-FISS-VITE-LEGNO-2.5x25 |
| Riferimento tecnico compatibile con la v3 | 541101-LEG-D2.5-L25 |

**Regola di lettura.** Il percorso completo ha sempre quattro parole o abbreviazioni in ordine fisso. Tipo, categoria, sottocategoria, voce. Seguono le caratteristiche che distinguono la variante, poi eventuale numero individuale e revisione. Il trattino divide i campi. Le lettere hanno lunghezza libera. Una parola breve e nota, come VITE o DADO, resta intera.

La sigla da etichetta riporta il tipo e le parole più utili per riconoscere la voce. È registrata nel dizionario e deve essere univoca. Si può cercare la stessa voce da entrambe le forme. La classificazione tecnica a sei cifre resta disponibile per compatibilità e non va imparata a memoria.

**Prova di lettura.** Copri la seconda colonna. Se il codice non ti aiuta a ricostruire il significato, allunga la parola prima di assegnarlo.

| Etichetta | Lettura |
|---|---|
| CLI-NEGOZIO-N17 | Rapporto cliente con un negozio, numero 17 |
| UT-TRAPANO-BAT-N8 | Utensile, trapano a batteria, esemplare 8 |
| DOC-MANUALE-MANUT-N27-R2 | Manuale di manutenzione 27, revisione 2 |
| PREV-RIPARAZIONE-N128-R3 | Preventivo di riparazione 128, revisione 3 |
| AG-DIAGNOSI-AUTO | Funzione di diagnostica Automotive |

## 2. Dal reparto alla vite

| Percorso | Lettura |
|---|---|
| MAG | Articoli di magazzino |
| MAG-FERR | Ferramenta |
| MAG-FERR-FISS | Fissaggi |
| MAG-FERR-FISS-VITE | Viti |
| MAG-FERR-FISS-DADO | Dadi |
| MAG-FERR-FISS-RONDELLA | Rondelle |
| MAG-FERR-FISS-VITE-LEGNO | Filtro delle viti per legno |
| MAG-FERR-FISS-VITE-LEGNO-2,5×35 | Variante per legno, 2,5 × 35 mm |

**Sul cassetto.** I tre esempi usano la stessa voce MAG-VITE.

| Codice breve | Impiego | Diametro | Lunghezza |
|---|---|---|---|
| MAG-VITE-LEGNO-2,5×25 | Legno | 2,5 mm | 25 mm |
| MAG-VITE-LEGNO-2,5×35 | Legno | 2,5 mm | 35 mm |
| MAG-VITE-METALLO-2,5×25 | Metallo | 2,5 mm | 25 mm |

LEGNO e METALLO indicano il materiale su cui si lavora. Per distinguere viti con lo stesso impiego e le stesse misure registrare anche testa, impronta, passo, materiale e finitura, se rilevanti. Per le varianti successive usare V2, V3 e così via e stampare in chiaro le differenze sotto il codice. Una misura da sola non garantisce la compatibilità.

**Formato macchina.** Il separatore decimale è il punto, la separazione fra le due misure è la lettera x. In lettura sono ammesse anche virgola e ×. Niente zeri finali superflui nei decimali. I valori devono essere positivi. Quantità, prezzo e scaffale rimangono nella scheda della giacenza.

## 3. Lo stesso metodo su tutto il repertorio

| Percorso italiano | Etichetta compatta |
|---|---|
| M-CALCOLO-IA-SERVER | M-SERVER-IA |
| AG-TECN-AUTO-DIAGNOSI | AG-DIAGNOSI-AUTO |
| PR-SVIL-PROTO-ALLESTIMENTO | PR-ALLESTIMENTO |
| CLI-IMP-COMMERCIO-NEGOZIO | CLI-NEGOZIO |
| VEI-COMMERCIALI-FURG-CHIUSO | VEI-FURG-CHIUSO |
| UT-ELETTROUT-FORO-TRAPBAT | UT-TRAPANO-BAT |
| DOC-TEC-MAN-MANUT | DOC-MANUALE-MANUT |
| DOC-AMM-FATT-ACQUISTO | DOC-FATT-ACQUISTO |
| PREV-SERV-MANUT-RIPARAZIONE | PREV-RIPARAZIONE |

Ogni prefisso di percorso mantiene lo stesso significato. Se una sigla ha due letture, usare parole distinte. Per esempio, MAN indica manuali, MANUT manutenzione, MANO utensili manuali. Conservare il modello e il codice originale del produttore come chiavi di ricerca separate.

**Estensione del catalogo.** Registrare nella stessa modifica il tipo in `prefissi.csv`, il percorso tecnico in `classi.csv` e la forma italiana in `codici-italiani.csv`. Le 63 voci iniziali sono esempi da validare. Prima di introdurre un nuovo ramo, cercare sinonimi e voci esistenti. Quando due voci potrebbero avere la stessa etichetta, specificare la differenza nella nuova sigla. Non riassegnare una sigla precedente.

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

I numeri dei suffissi iniziano da 1 e crescono senza zeri iniziali. Le sei cifre riguardano solo la base tecnica interna. I suffissi sono aggiuntivi. Nessun campo facoltativo assente lascia un trattino vuoto.

| Codice | Oggetto consultato |
|---|---|
| UT-TRAPANO-BAT-V3-N8 | Ottavo esemplare del terzo modello di trapano a batteria |
| CLI-NEGOZIO-N17 | Diciassettesimo rapporto cliente di quel tipo |
| PR-ALLESTIMENTO-N4 | Quarto progetto di allestimento |
| DOC-MANUALE-MANUT-N27-R2 | Revisione 2 del manuale di manutenzione 27 |
| PREV-RIPARAZIONE-N128-R3 | Revisione 3 del preventivo di riparazione 128 |

Un nuovo preventivo riceve un nuovo N. Una rettifica dello stesso preventivo conserva N e avanza R. Conservare file, data, firma e impronta delle versioni consegnate. Il numero fiscale o di protocollo è un riferimento esterno. Un PDF del preventivo può essere una sua rappresentazione, senza seconda registrazione come documento generico.

Per etichette e QR usare il codice completo al livello richiesto. Per contare i trapani raggruppare per base. Per sapere chi ha in prestito un trapano risalire al singolo N. Per riordinare le viti indicare la variante completa.

## 5. Governo del repertorio e migrazione

**Fonti.** Il file `prefissi.csv` elenca i tipi e le sigle mnemoniche. Il file `codici-italiani.csv` collega le due forme italiane alla base. Il file `classi.csv` contiene le prime voci, con almeno un percorso per tipo. Si tratta di una proposta di classificazione, da ampliare progressivamente. Il verificatore controlla i percorsi definiti, non l’esistenza dei singoli elementi privati.

1. Cercare prima per alias, fonte e identificativo originario. Verificare che l’oggetto sia effettivamente distinto. Scegliere la tipologia più specifica, ad esempio 57 per un attrezzo consultabile anche nell’inventario.
2. Riutilizzare i rami esistenti. Aggiungere una categoria, una sottocategoria o una voce solo quando occorre una distinzione durevole. Registrare definizione, esempi, responsabile e data. Vietato cambiare il significato di un codice in uso.
3. Per nuove varianti definire unità, ordine e valori ammessi. Se un profilo non è ancora stabilito usare V con una specifica nel registro. Registrare sempre la chiave completa come testo. Non dedurre disponibilità o proprietà dalla classificazione.
4. Assegnare N e R nel registro privato con transazione, vincolo di unicità e chiave di richiesta per i reinvii. Offline usare una bozza con chiave locale fino alla sincronizzazione. Preservare una chiave interna immutabile anche in caso di riclassificazione. Ritirare il codice precedente con rinvio permanente, senza riutilizzarlo.
5. Con 9 categorie, 9 sottocategorie e 99 voci si hanno 8.019 basi per tipo. Il centesimo esemplare usa N100. Se si esauriscono le voci di una sottocategoria, rivedere la tassonomia prima di emettere altri codici. Non cambiare campo per semplice riporto numerico.

**Migrazione.** L’edizione 4 aggiunge la lettura italiana al catalogo gerarchico della 3. La versione 2 usava blocchi progressivi. Lo stesso numero può avere significati diversi nelle due edizioni. Conservare fonte, versione, vecchio codice e nuova chiave in una tabella di corrispondenza. Nessuna conversione aritmetica. Conservare collegamenti storici, schede, etichette e revisioni. Riesaminare i casi ambigui e provare il ripristino prima del passaggio.

**Riservatezza.** Il codice identifica, il permesso autorizza. Verificare gli accessi a ogni ricerca, scansione, esportazione e apertura. Conservare informazioni personali e collegamenti riservati in Regia. Il Faldone pubblico espone solo contenuti autorizzati.

## 6. Il nome quotidiano nel Faldone e in Regia

**C1-Laboratorio** si legge «client uno, laboratorio». Il primo blocco permette di citarlo al volo. Il nome italiano ti ricorda dove lo usi o a cosa serve. Sotto il titolo, la scheda mostra il percorso completo. Su un’etichetta piccola bastano il titolo e il riferimento alla scheda.

| Titolo proposto | Dettaglio da mostrare quando serve |
|---|---|
| C1-Vito | Client → postazione → mobile → bordo |
| M3-Calcolo IA | Macchina → calcolo → IA → server |
| AG05-Diagnosi auto | Diagnostica Automotive · riferimento tecnico Dario |
| UT8-Trapano a batteria | 18 V · 60 Nm · modello ed esemplare in scheda |
| MAG12-Vite per legno 2,5×25 | Magazzino → ferramenta → fissaggi → vite |
| MAG13-Vite per legno 2,5×35 | Stessa famiglia, altra variante |
| PR4-Allestimento laboratorio | Progetto di allestimento |
| CLI17-Negozio | Rapporto cliente · ragione sociale in area privata |
| DOC27-Manuale di manutenzione-R2 | Documento 27 · seconda revisione |
| PREV128-Riparazione banco-R3 | Preventivo 128 · terza revisione |

**Come assegnare la sigla.** Usare il prefisso del repertorio e un numero libero, unico in tutto il prefisso, senza limite fisso di cifre. Riservare prima le sigle storiche, comprese grafie come AG05. Evitare di assegnare AG5 a un altro elemento. Conservare il collegamento al riferimento tecnico completo. N può ripetersi tra categorie diverse, quindi copiare N nella sigla solo se libero. Mai riciclare una sigla.

**Che cosa numerare.** Per MAG la sigla identifica la variante a catalogo, condivisa da tutte le confezioni equivalenti. Per UT identifica il singolo attrezzo. Per DOC e PREV resta la stessa tra revisioni. Le misure si scrivono con le unità della famiglia, per le viti diametro × lunghezza in mm. In caso di ambiguità aggiungere la caratteristica decisiva, per esempio la testa o il materiale.

**Cambio di nome.** G013 colloca C1 sul Vito. Se domani lo sposti in laboratorio, C1-Vito diventa C1-Laboratorio. Registra il vecchio nome e la data del cambio. Il collegamento stabile resta C1. Lo stesso criterio vale quando cambia il titolo di un progetto.

Tutti i titoli sono esempi da verificare prima dell’assegnazione. Il verificatore della classificazione tratta i codici delle sezioni 1–5. Le sigle quotidiane richiedono un registro delle assegnazioni in Regia.
