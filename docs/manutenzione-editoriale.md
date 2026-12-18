# Manutenzione editoriale

Ogni modifica si fa nei sorgenti (`content/`), poi:

```sh
node tools/build.mjs        # valida e rigenera data/, schede/, e/, kit/, index.html, sw.js
node --test tools/test/*.test.mjs
```

Se la build si ferma, il messaggio dice quale riferimento manca o quale regola è violata. Non modificare mai a mano i file generati (`data/`, `schede/`, `e/`, `kit/`, `index.html`, `sw.js`).

## Aggiornare il testo di una scheda

1. Trova il gruppo: `docs/migrazione/mappa-codici.csv` (colonna `gruppo`) oppure la prima riga dei file `content/corpus/schede/gNNN.html`.
2. Modifica il testo comune nel corpo, o la parte specifica dopo `<!--tail CODICE-->`.
3. Non cambiare i codici nell'intestazione `<!--faldone {...} -->`: sono gli identificativi stabili. Per aggiungere un nuovo codice serve anche una voce in `content/corpus/cards.json` con PDF e Markdown.
4. Build: la modifica arriva a ricerca, pagine statiche di tutti i codici del gruppo, kit e sito (verificato dal test A23).

Dopo la build, se il testo di una scheda è cambiato, si rigenera il suo PDF: `node tools/stampa.mjs` (serve Playwright con Chromium). Lo strumento rifà solo i PDF il cui testo è cambiato; le prove falliscono se qualche PDF è rimasto indietro.

I PDF e l'EPUB d'archivio della 4.4 (`02_PDF_correnti/`, `INF_*.pdf`) non vengono rigenerati: restano marcati come revisione 4.4.

## Faldone stampabile

Il raccoglitore a schede sostituibili si genera dagli stessi testi del sito; non c'è più una copia da allineare altrove.

- **Una scheda per testo.** Un testo che vale per più codici è una scheda sola, sotto il suo primo codice (nell'ordine di `cards.json`); l'indice di ogni blocco dice in quale scheda si legge ciascun codice.
- **Pagine** (rifatte da `node tools/build.mjs`): `stampa/index.html` (indice senza JavaScript), `stampa/faldone.html` (intero), `stampa/blocco-XX.html` (un blocco, completo da solo), `stampa/scheda/CODICE.html` (una scheda), `stampa/parti/` (frontespizio e indici dei blocchi). Impaginazione in `tools/lib/stampa.mjs` e `app/stampa.css`.
- **PDF** (rifatti da `node tools/stampa.mjs`): un file per scheda e per parte in `stampa/pdf/`, sempre con pagine pari, con codice, revisione, data e «pagina n di N» della scheda in ogni piè di pagina. `stampa/pdf/manifest.json` registra da quale testo è nato ogni PDF.
- **PDF intero e di blocco**: non sono file nel repository. Li compone il browser al momento, unendo i PDF delle schede (`app/lib/pdfmerge.js`), dalla pagina `#documenti/stampa`.
- **Se cambia l'impaginazione** (`app/stampa.css` o il modello di pagina) tutti i PDF risultano da rigenerare: è voluto.
- Data e revisione stampate sono quelle del documento (`meta.revision`, `meta.documentDate`): il corpus non ha una data per singola scheda e non se ne inventa una.

## Aggiornare un nodo

`content/model/infra.json`. Ruolo, accensione (`power`), voto, luogo, stato (`decision`, `realization`, nota e fonte), limiti, relazioni. L'hardware viene da `content/legacy/hardware.json` tramite `hardwareRef`: per cambiarlo si aggiorna quel file (o il suo successore), non si ricopia nell'entità.

## Aggiornare un servizio

`content/model/services.json`. Indica sempre `hosted_on`, le dipendenze (`depends_on` con `req: optional` se facoltative, `ev: unknown` se il collegamento non è documentato), le attività in linguaggio comune, `remote` (`none`, `caddy`, `private`) e, se previsto, `recovers_on` con una condizione strutturata.

## Aggiungere o correggere una relazione

Nella lista `rel` dell'entità di origine: `["tipo", "DESTINAZIONE", { "label": "…", "src": ["CODICE"], "ev": "documented" }]`. Se un collegamento è ignoto, scrivilo con `"ev": "unknown"` e una domanda in `issues.json`: il sito mostrerà il vuoto invece di inventarlo.

## Aggiornare una procedura

`content/model/procedures.json`: sintomo, destinatario, competenze, condizioni di arresto, controlli non distruttivi con risultato atteso, passaggi (comandi con `where`, `does`, `expect`; parametri espliciti in `params`), ritorno indietro, evidenza da registrare, fonti. `verifiedAt` resta `null` finché la procedura non è provata sul campo.

## Registrare una decisione

`content/model/decisions.json`: problema, alternative, scelta (o `null`), motivazione, compromessi, stato, data, entità, fonti. Per sostituirne una: nuova decisione con `supersedes`, la vecchia con `status: "superata"` e `supersededBy`.

## Registrare un collaudo (l'unico modo per «completare»)

`content/model/test-results.json`:

```json
[{ "testId": "T-COPIE", "outcome": "superato", "date": "2027-01-10", "unit": "M4 / WD RAIDZ2", "conditions": "…", "evidence": "registro restore del 10/01, hash confrontati" }]
```

La build rifiuta un «superato» senza evidenza. Da quel momento simulatore, roadmap e schede usano l'esito; le spunte nel browser non contano mai.

## Incongruenze e domande

`content/model/issues.json`: fonti a confronto, impatto, stato, eventuale risoluzione. Risolvi solo quando la fonte approvata è inequivocabile.

## Migrazione ripetibile

`node tools/migrate-legacy.mjs` rigenera `content/corpus` e `content/legacy` dal commit 4.4 (`f43ecf0`). Serve solo per verifiche: dopo la migrazione i sorgenti di riferimento sono quelli in `content/`. Rieseguirla **sovrascrive** le modifiche fatte ai testi.

## App nell'Artifact di Claude

Il Faldone esiste anche come app privata nell'Artifact di Claude, da aprire nell'app Claude sul Mac o su claude.ai. È la stessa versione interattiva: interfaccia, dati, schede, foto dell'inventario e area riservata, che si sblocca con la stessa password.

- Si prepara con `node tools/app-artifact.mjs /cartella/di/uscita` dopo `node tools/build.mjs`. Lo strumento scrive `faldone-app.html` e accanto gli stessi file del sito; l'elenco è in `files.json`.
- L'Artifact è una copia: non si aggiorna da solo. Dopo una modifica al Faldone va ripubblicato allo stesso indirizzo. Si pubblicano al massimo 255 file alla volta, quindi servono due invii.
- Nell'Artifact non ci sono service worker, scaricamenti e collegamenti verso altri siti. Le pagine fuori dall'app (schede statiche, Faldone stampabile, Officina, Scout, PDF) si aprono sul sito pubblico, e il PDF composto del Faldone stampabile si scarica dal sito.

## Dalla decisione alla consultazione

Il registro in `content/model/impresa.json` conserva la formulazione approvata. Il numero di ciascuna decisione collega le schede e i percorsi. Mantienilo stabile anche se cambi l’ordine di presentazione.

1. Aggiorna il testo corrente in `tools/lib/edizione.mjs` quando cambia il significato di una procedura della 4.4. Identifica esplicitamente le procedure precedenti che servono per la migrazione.
2. In `content/model/letture.json` ogni riga contiene, nell’ordine, numeri di gruppo, numeri delle decisioni, titolo e testo di applicazione. Assegna ogni gruppo una volta sola. Se una nota vale per un solo gruppo, separalo dai precedenti. Il testo deve spiegare quale scelta fare o quale prova ripetere su quel bene.
3. In `content/model/paths.json` aggiorna `direzione` e i passaggi coinvolti. I percorsi con `caso` alimentano la mappa dei progetti. La prima scheda di ogni tappa è la destinazione del collegamento sulla mappa. Le ipotesi mantengono lo stato `proposed` anche quando il criterio di direzione è approvato.
4. Controlla la scheda nella biblioteca filtrata, per esempio `#documenti?dir=20&r=1`, e segui i rimandi da `#percorsi?caso=calore`. Verifica anche le sintesi per ambito, le scene e le viste tecniche. Il diagramma di rete descrive i collegamenti tecnici, mentre la mappa dei progetti descrive casi di utilizzo.
5. Dopo la build esegui `node --test tools/test/letture.test.mjs` per controllare i rimandi nei due sensi, le pagine statiche, la ricerca e la versione stampabile. Esegui anche i controlli generali e rigenera i PDF modificati prima della pubblicazione.

## Collegamenti fra ambiti

Ogni decisione ha un caso in `content/model/pratiche.json`, con persone coinvolte, dati, tre passaggi, eccezione ed evidenza da conservare. Le chiavi corrispondono alle decisioni di `impresa.json`. Le applicazioni autonome rimangono destinazioni esterne al grafo del Faldone.

In `app/lib/legami.js` si dichiara ogni collegamento una volta. Si indicano le due letture della relazione. «Esempio» e «Scelta collegata» sono rimandi editoriali e non diventano dipendenze operative nel simulatore. I richiami del glossario vengono da `content/model/glossario-esempi.json`. Le schede derivate in `app/lib/dettagli.js` leggono le stesse sorgenti del registro acquisti, dei consumi e dei connettori.

Una nuova scheda può essere controllata da `#legami` cercando il codice in entrambi i versi. La compilazione rifiuta riferimenti inesistenti o isolati. Il test `tools/test/legami.test.mjs` controlla la raggiungibilità globale. In locale su porta 8811 eseguire anche `node tools/e2e/legami.cjs` e `node tools/e2e/accesso.cjs`. Quest’ultimo usa dati sintetici cifrati con una password temporanea.

I contenuti dei profili pubblici e dell’indice sono pubblici anche nei file di dati. Scrivere i dettagli sensibili solo nell’area cifrata secondo [la procedura riservata](area-riservata.md).
