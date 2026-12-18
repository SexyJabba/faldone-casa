# Regia 1.0 e calcolo locale

Nel Faldone aprire [il percorso](../index.html#percorsi/regia-ia), la [decisione DEC-REGIA-IA](../index.html#realizza/decisioni/DEC-REGIA-IA), la [domanda Q-REGIA-IA](../index.html#contribuisci/Q-REGIA-IA) e i [collaudi](../index.html#realizza/collaudi). La revisione storica 4.4 rimane consultabile. La distinzione tra sedi è aggiornata. La configurazione di progetto è approvata. Il registro dei collaudi documenta separatamente l’attuazione.

## Sedi e dati

Casa e laboratorio esterno usano servizi della sala server secondo i rispettivi permessi. Verificare connettività, alimentazione e capacità del laboratorio separatamente. La simulazione non presume la disponibilità di una rete tra le sedi. Il Vito è un distaccamento del laboratorio per il lavoro e di casa per il camper. C1 conserva in locale i materiali necessari. Una commessa rientra al laboratorio con un identificatore stabile. Manuali e contenuti personali restano nel profilo casa. Cambiare modalità a bordo non concede nuovi permessi.

Il laboratorio di prova di Regia va distinto dalla sede fisica. Prima di destinare C1 al bordo, trasferire la beta su un nodo applicativo verificato. M2 è candidato dopo misura di RAM, spazio e carico concorrente. Ripristinare una copia isolata senza C1, confrontare archivi, chiavi e permessi, fermare le scritture, applicare le differenze e cambiare destinazione. Al ritorno riconciliare le nuove voci prima di riattivare la vecchia origine. Una sola origine scrivibile.

## Configurazione di riferimento

| Componente | Profilo iniziale | Criterio di adozione |
|---|---|---|
| Dispositivo | Acquisizione offline, regole, dettatura e funzioni disponibili | Il turno può restare solo sul dispositivo |
| Nodo applicativo | Permessi, coda persistente, fonti versionate e ricevute | Continua a lavorare con il calcolo spento |
| M3 | Proxmox autonomo, GPU assegnata alla VM, llama.cpp CUDA, una richiesta attiva e 8K di contesto | Misurare prima risposta, tempo di cambio e correttezza degli strumenti |
| M8 | Solo CPU, 2 × E5-2630L v2 e 12 × 16 GiB ECC, senza voto | Misurare qualità, memoria e Wh per incarico rispetto a M3 |
| S4 | Risveglio richiesto dalla coda | Impedire spegnimenti durante caricamento, trasferimento o analisi |

Su M3 controllare se la CPU è E5-2678 v3 o E5-2697 v3 prima di fissare i thread. Provare Qwen3 8B Q5_K_M per la risposta immediata, Devstral Small 2 24B Q4_K_M per gli strumenti e Qwen3-30B-A3B-Instruct-2507 Q4_K_M ibrido per lo Studio. Priorità a utente, agenti, poi batch. Per i documenti provare testo nativo, OCR e infine visione sulle sole pagine incerte.

Il [profilo di M8](../index.html#e/M8) usa come impostazioni iniziali di sviluppo Debian GNU/Linux su macchina fisica, llama.cpp compilato per AVX senza AVX2, zero strati GPU, una richiesta, 12 thread e NUMA predefinito. Il primo profilo è gpt-oss-120b MXFP4 con contesto 8K. Qwen3 costituisce il confronto. Sono scelte di partenza per il collaudo. Non risultano versioni installate, prestazioni misurate o consumo alla presa. La configurazione leggibile da Regia è in `entities[].configurazione` di `data/core.json`. Le impostazioni non autorizzano avvii o acquisti.

Su M8 verificare il secondo processore, la distribuzione dei moduli e il supporto AVX senza AVX2. Provare gpt-oss-120b MXFP4 e Qwen3-235B-A22B-Thinking-2507 Q4_K_M solo dopo controllo di licenza, file, hash, formato e template. Confrontare 6, 12 e 24 thread, default e NUMA distribuito, 8K poi 32K e 64K. Registrare separatamente caricamento, lettura, generazione, memoria, energia e qualità su dieci casi. Nessun acquisto o aumento del quorum è previsto dalla prova.

## Regia e le sei filiali

Nora separa le intenzioni solo dopo aver verificato negazioni e revoche sul turno completo. Iris conserva provenienza e rettifiche. Astra riceve nello Studio una copia autorizzata del dossier e restituisce un secondo parere anche a client disconnesso. Solo un estratto scelto passa a Nora. Linus verifica il recupero. Nessun modello riceve credenziali dei gestionali. Un motore assente lascia il lavoro in coda, senza inoltro esterno automatico.

| Ambito | Dato da mantenere una sola volta | Prova di integrazione |
|---|---|---|
| Edilizia | Commessa e materiali | ERPNext e InvenTree, movimento riletto senza duplicati |
| Automotive | Intervento | LubeLogger, collegamento alla pratica e al documento |
| Tecnologia | Assegnazione | Snipe-IT, confronto con la destinazione prevista nel Faldone |
| Ricerca | Esperimento | Excalidraw, trasferimento esplicito a Vikunja |
| Studio legale | Documento | Paperless, scadenza verificata su Radicale |
| Capital | Movimento | Firefly III, scenari separati in Actual |

La vista Direzione simulata di FlottaLab è un simulatore locale distinto dal gestionale. Esportare solo aggregati e ipotesi scelti. Le pagine pubbliche non interrogano i servizi privati. Mantenere separati previsione, fattura e pagamento.

## Prove da registrare

- T-REGIA-NORA verifica correzioni, citazioni, revoca finale, doppia consegna e rientro offline. Un riepilogo del modello non prova il salvataggio.
- T-REGIA-ASTRA verifica isolamento, qualità del secondo parere, recupero dopo riavvio e revoca prima della consegna. A parità di qualità preferire il percorso più semplice.
- T-REGIA-MIG verifica il recupero indipendente dal laboratorio di prova, con i due motori spenti. Arca rimane protetta nei termini del piano di transizione esistente.

## Consegna alla Commissione Regia 1.0

Il [Faldone](https://faldone.rinaldi.build/) è l’archivio generale di direzione personale e imprenditoriale. Descrive destinazioni previste, dipendenze, procedure, decisioni e prove. La direzione di FlottaLab è una simulazione locale. Il gestionale personale può usare l’atlante come fonte di consultazione, mantenendo separati dati operativi e documentazione pubblica.

1. Linus acquisisce in sola lettura [data/core.json](https://faldone.rinaldi.build/data/core.json). Controlla schema, versione della build e integrità del file rispetto al commit scelto. Conserva l’ultima copia valida per il lavoro offline.
2. Iris indicizza per identificatore stabile. Conserva versione, fonte e stato. Un valore ignoto resta ignoto. Una proposta non costituisce un ordine di acquisto. L’assenza di un esito di collaudo non prova che un servizio sia disponibile.
3. Nora mostra «Come lo sai?» con il collegamento al [percorso](https://faldone.rinaldi.build/#percorsi/regia-ia), alla [decisione](https://faldone.rinaldi.build/#realizza/decisioni/DEC-REGIA-IA) o alla [questione aperta](https://faldone.rinaldi.build/#contribuisci/Q-REGIA-IA). Per Astra si selezionano gli estratti necessari alla singola analisi. Nessuna scrittura automatica nel Faldone.
4. Il collaudatore verifica il funzionamento offline, il rifiuto di una versione corrotta e tre risposte con fonte. M8 elabora i dossier in differita, il laboratorio è esterno e il Vito estende il laboratorio sul lavoro e casa in camper. Registrare build, esiti e limiti prima di dichiarare attiva l’integrazione.

## Impresa e migrazione delle app

La [pianificazione per impresa, persone e sedi](regia-impresa.md) descrive il passaggio da Lavoro a Regia, il ruolo delle sei filiali, le prove di accesso per clienti e collaboratori e i criteri per mantenere separati i progetti specialistici.
