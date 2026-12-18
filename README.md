# Il Faldone

Atlante operativo dell'infrastruttura di casa, sala server, laboratorio e Vito: capire, esplorare, simulare, mantenere e discutere il sistema attraverso gli stessi dati. Pubblicato su https://faldone.rinaldi.build/ (GitHub Pages).

```sh
node tools/build.mjs                          # valida content/ e genera il sito
node tools/stampa.mjs                         # rigenera i PDF delle schede cambiate (Faldone stampabile)
node tools/app-artifact.mjs /cartella         # prepara il Faldone come app (Artifact privato di Claude)
node --test tools/test/*.test.mjs             # test
python3 -m http.server 8811 --bind 127.0.0.1  # anteprima
```

| Cartella | Contenuto |
|---|---|
| `content/corpus/` | testo leggibile delle 303 schede (181 gruppi) e loro anagrafica — **fonte editoriale** |
| `content/presentazione/` | le 10 scene di «Il progetto in cinque minuti» — **fonte** di presentazione, lettura, stampa |
| `content/model/` | modello strutturato: entità, relazioni, collaudi, roadmap, decisioni, procedure, percorsi — **fonte** |
| `content/legacy/` | dati 4.4 migrati (hardware, inventario, tabelle) |
| `app/` | interfaccia (moduli ES senza dipendenze) e motori puri in `app/lib/` |
| `tools/` | build, migrazione, test, verifiche nel browser, adapter di integrazione |
| `content/riservato/` | area riservata: dati sensibili **cifrati** con password (planimetria e, man mano, altri dati); si aggiorna con `tools/riservato.mjs` ([docs/area-riservata.md](docs/area-riservata.md)) |
| `officina/` | «Officina del Vito»: app a sé per ripristino e allestimento del Vito (lavori, mappa del vano, simulatore, budget, manuali), online su `/officina/`; dati solo nel dispositivo ([officina/README.md](officina/README.md), [officina/docs/STATO.md](officina/docs/STATO.md)) |
| `scout/` | vetrina dello Scout (auto, moto, gommoni): interfaccia e logica dello Scout nel browser, archivio **cifrato** con la password dell'area riservata; **generata** da `tools/scout-vetrina.mjs` ([docs/scout.md](docs/scout.md)) |
| `lavoro/` | «Lavoro»: cantieri, ore, spese e cose da fare per il Kindle sul Vito o in cantiere — scritto a mano, fuori dalla build ([docs/lavoro.md](docs/lavoro.md)) |
| `data/`, `schede/`, `e/`, `kit/`, `index.html`, `sw.js` | **generati** dalla build: non modificare a mano |
| `stampa/` | Faldone stampabile, **generato**: pagine dalla build, PDF delle schede da `tools/stampa.mjs` ([manutenzione editoriale](docs/manutenzione-editoriale.md#faldone-stampabile)) |
| `01_Vault_MD/`, `02_PDF_correnti/`, `04_Sorgenti/`, `07_Piani_di_attivazione/` | Markdown, PDF, evidenze e piani della revisione 4.4 |
| `docs/` | audit, modello dati, migrazione, manutenzione, rilascio, integrazioni, requisiti, screenshot |

Presentazione del progetto: `#presenta` (vedi [docs/presentazione.md](docs/presentazione.md)).

Documentazione: [audit](docs/audit.md) · [modello dati](docs/modello-dati.md) · [manutenzione editoriale](docs/manutenzione-editoriale.md) · [rilascio e rollback](docs/rilascio.md) · [integrazioni](docs/integrazioni.md) · [design system](docs/design-system.md) · [requisiti e verifiche](docs/requisiti.md) · [checkpoint](docs/CHECKPOINT.md).

[Atlante interattivo · percorsi, fonti, collaudo e rollback](docs/atlante-interattivo.md)

[Regia 1.0 e IA locale](docs/regia-ia.md) · Piano M3 e M8, laboratorio esterno e distaccamenti mobili.
