# Atlante interattivo · dicembre 2026

Il riferimento tecnico resta la revisione 4.4. La data prevista di attuazione è il 23 dicembre 2026. La panoramica conta le entità del progetto. Ogni stato operativo va verificato sul campo.

## Percorsi e manutenzione

| Destinazione | Fonte e criterio |
|---|---|
| `#` | `app/views/home.js`, indicatori da `core.meta` e dalle entità. Le due tavole WebP locali sono illustrazioni di fantasia generate per il sito. I luoghi, il mezzo e le macchine raffigurati non attestano configurazioni o collocazioni. |
| `#presenta?t=visite` | `app/lib/tours.js` combina il testo della presentazione storica con scene tematiche ed esercizi. Mantenere gli identificatori per la ripresa locale. |
| `#mondi/casa`, `#mondi/lavoro`, `#mondi/vito`, `#mondi/persone` | `app/lib/worlds.js` distingue le proposte dai flussi di progetto. Ogni scena punta a schede e componenti del modello. |
| `#servizi` | `app/lib/service-guide.js` aggiunge esempi e termini di confronto editoriali. Le associazioni del diagramma derivano dai servizi e dai loro nodi. La vista continuità ripete un guasto singolo per ciascuna macchina e conta i cambiamenti fra i servizi selezionati. |
| `#inventario` | `content/legacy`, assegnazioni del modello, saldi descrittivi dalla tabella REV3-INV e stime REV4-RIUSO. I saldi cumulativi rimangono testuali. I sette codici provvisori DA-ASSOCIARE mantengono URL propri. Confermare marca, saldo e integrità prima del riuso. |
| `#simula?f=M2` | `app/lib/sim.js` e `app/views/sim.js`. I parametri ref_ conservano lo scenario di confronto. L’isolamento modifica i percorsi e i voti modellati. Le ipotesi di collaudo restano temporanee. |
| `#costi` | `app/lib/energy.js` e `app/views/costs.js`. Scenari locali A/B. Una frazione imputata a un servizio è un’ipotesi. Inserire Wh netti e W di carico per stimare ore di autonomia. |

Il foglio finale è `app/atlante.css`. Le pagine sono caricate su richiesta dal router. La build include moduli, tavole e dati di base nella cache. Per i testi completi usare il download offline. Le immagini del catalogo sono memorizzate alla consultazione. Le app personali conservano le proprie regole. Non inserire dati riservati in testo, query, test o schermate.

## Verifica riproducibile

Usare Node 20 o successivo e Chromium con Playwright. Avviare il server locale indicato nel README. Per axe impostare AXE sul percorso di axe.min.js. Usare un profilo temporaneo per evitare di modificare i preferiti reali.

```sh
node tools/build.mjs
node tools/build.mjs --check
node --test tools/test/*.test.mjs
node tools/e2e/smoke.cjs
node tools/e2e/rotte.cjs
node tools/e2e/a11y.cjs
node tools/e2e/presentation.cjs
node tools/e2e/atlante.cjs http://localhost:8811/
node tools/e2e/perf.cjs
```

Per le schermate aggiungere una cartella come secondo argomento di atlante.cjs. Le prove automatiche vanno integrate con verifica manuale tramite lettore di schermo e prove su dispositivi fisici. Il test prestazioni usa tre caricamenti a cache fredda. Le tavole portano il peso oltre il budget storico di 200 kB compressi.

## Pubblicazione e ritorno alla versione precedente

GitHub Pages serve la radice di main. Verificare che il commit del deployment coincida con quello atteso, che l’HTTPS funzioni e che la versione di sw.js corrisponda alla build. Verificare una scheda, il kit e un vecchio URL da un profilo pulito.

La base precedente è `847af351c0cda17a817f22cc56af9bdc071c4436`. Per annullare questo rilascio, partire da main aggiornato e creare un ramo di ripristino. Eseguire `git revert --no-commit` indicando i commit del rilascio dal più recente al più vecchio, verificare il diff e registrare un unico commit. Eseguire build e prove e integrare su main secondo le protezioni correnti. Conservare CNAME, cronologia e dati locali. Verificare la riattivazione del worker precedente e ricaricare le schede già aperte.

## Prossime verifiche utili

1. Associare i sette riferimenti provvisori, ricontare le disponibilità e fotografare gli esemplari privi di evidenza originale.
2. Misurare potenza a riposo e sotto carico, capacità netta di UPS e batteria del mezzo e tariffe effettive.
3. Registrare esiti di prove di ripristino, accesso remoto, automazioni locali e funzionamento senza rete. Aggiornare le fonti e il registro collaudi.
4. Verificare i percorsi con familiari e collaboratori, completare i test assistivi e ridurre il costo del primo caricamento mobile.

## FlottaLab e consultazione professionale

La nuova panoramica tecnica sostituisce le illustrazioni con accessi agli strumenti. Il riferimento per la destinazione del campo è content/model/flottalab.json. Il proprietario valuta di proporre l’affitto, senza contratto. Nessun parametro iniziale del simulatore storico equivale a un accordo. La pagina economia legge su richiesta il CSV di Campo e Cantiere senza sommare le due attività.

Le sette viste in app/views sono caricate da flottalab.js. Le simulazioni rimangono in memoria fino al ricaricamento. I calcoli in app/lib sono ipotesi e non attestano fattibilità. Il tavolo a otto posti è locale. La Regia legge localmente i JSON di storia FlottaLab v1, guasti Jabba Diag e backup Vito. Mostra aggregati separati dalle ipotesi del confronto a 20 trimestri. La scelta A o B alimenta il simulatore mensile. Non sono attivi collegamenti diretti a OBD, multiplayer o archivio IA. Tenere eventuali risposte e documenti riservati fuori dal repository.

Verificare con node tools/e2e/flottalab.cjs e le prove generali. Per tornare alla versione precedente annullare il commit di questa estensione con git revert. Base 7957b59.
