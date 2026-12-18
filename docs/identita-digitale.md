# Identità digitale nel Faldone

Il progetto PRG-IDENTITA-DIGITALE affianca il registro delle 26 decisioni. I codici ID-01…ID-12 restano nel progetto e non sostituiscono i codici storici delle schede tecniche. Il repertorio è accessibile da `#direzione/identita`, `#percorsi/identita-digitale` e `identita.html` per la stampa.

## Fonti e manutenzione

La consegna r48 fornisce i tre tagli SVG, i campioni digitali, i segni e la trama. Il repertorio è una fonte di lavoro. Per certificare la corrispondenza con gli originali occorre confrontarlo con le tavole complete e il registro delle decisioni grafiche. I caratteri inclusi sono accompagnati dalle licenze OFL. La firma usa i tracciati dell’SVG. Le icone installabili sono rasterizzazioni del segno piccolo su fondo chiaro.

- Modificare le schede in `content/model/identita.json`. Ogni riga contiene codice, titolo, motivazione, verifica, alternativa, stato e relazioni col registro.
- Aggiornare le tappe in `content/model/paths.json` e i campioni in `app/identita/rami.js`. I rami sono indicazioni visive senza effetti sui permessi. La tabella di associazione alle viste è editoriale e rivedibile.
- Verificare anche la revisione se cambia una risorsa. Ricostruire gli indici con `node tools/build.mjs`. Se cambia il modello di stampa eseguire anche `node tools/stampa.mjs` e una seconda build.
- Verificare la navigazione con `node tools/e2e/identita.cjs` sul server locale alla porta 8811.

## Lettura da Regia

Acquisire `data/identita.json` dalla stessa revisione Git della release scelta. Il campo link delle schede è un frammento da aggiungere a `index.html#`. I link delle risorse sono percorsi relativi alla radice. Il digest di una risorsa è lo SHA-256 dei suoi byte. Quello di una scheda e dell’indice è calcolato sul rispettivo oggetto privo del solo campo sha256 di primo livello, serializzato in UTF-8 tramite JSON.stringify senza spazi e mantenendo l’ordine delle proprietà. Le impronte verificano l’integrità. Per l’autenticità usare una revisione Git verificata e un’impronta del file ottenuta separatamente.

Il comando di riferimento `node tools/indice-identita.mjs data/identita.json /tmp/identita-cache.json` usa una copia locale dedicata. Verifica prima di sostituirla con una rinomina atomica. A parità di contenuto non riscrive il file. Un conflitto di revisione, una versione arretrata o dati corrotti interrompono l’importazione. Mantenere la copia precedente se il download fallisce. In produzione, verificare separatamente i byte delle risorse prima di usarle. L’importatore dimostrativo gestisce soltanto l’indice. Il ritorno verso il Faldone avviene mediante una bozza privata da revisionare.
