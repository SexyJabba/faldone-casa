// Schema funzionale ipotetico. Nessuna coordinata o misura del sito.
export const zone = [
  ['Accessi', 'Verificare il titolo di accesso, la visibilità e le svolte dalla strada con il mezzo più ingombrante. Separare arrivi, partenze e pedoni. Prevedere illuminazione e accessi per ruolo solo dopo il sopralluogo.'],
  ['Manovra', 'Riservare spazio di inversione, attesa, transito e soccorso. Rilevare pendenze, portanza e ingombri reali, compreso il Vito a pieno carico. Tenere libera la corsia durante le consegne.'],
  ['Sosta', 'Distinguere mezzi pronti, in attesa di verifica e indisponibili. Verificare su rilievo l’apertura delle portiere e la possibilità di estrarre ogni veicolo. Le corsie non sono posti aggiuntivi.'],
  ['Preparazione', 'Ipotizzare una zona di controllo documentale e visivo. Prima di prevedere lavaggio o lavori meccanici, verificare titoli, scarichi, gestione dei residui e coperture. Valutare in alternativa un partner autorizzato.'],
  ['Deposito', 'Separare ricambi, attrezzature in prestito e beni edili. Registrare titolare, entrata e prelievo. Per rifiuti e materiali speciali servono spazi dedicati, classificazione e indicazioni di un tecnico.'],
  ['Ufficio', 'Valutare una postazione modulare o il Vito in sosta. Misurare la copertura dati, definire permessi per socio e preparare copie offline dei documenti indispensabili. I dati dei clienti restano separati dai dati di casa.'],
  ['Impianti', 'Censire fornitura elettrica, carichi, illuminazione e rete. Verificare drenaggio, acque meteoriche ed eventuali scarichi. Prima di valutare fotovoltaico e accumulo servono profilo orario dei consumi, superfici ammesse e preventivi.'],
  ['Espansione', 'Conservare una riserva libera da ingombri. Confrontare moduli rimovibili, più stalli e servizi esterni solo dopo verifica dei vincoli. Anche una struttura temporanea può richiedere un titolo.'],
];

export const controlli = [
  ['Affitto e disponibilità', 'Proprietà e consulente', 'Recuperare bozza, perimetro, durata, canone, adeguamenti, ripartizione delle spese, consenso agli usi e obblighi di ripristino. Verificare che gli investimenti rientrino nel periodo di disponibilità.'],
  ['Urbanistica', 'Tecnico e Comune', 'Confrontare destinazione urbanistica, vincoli e titoli esistenti con sosta aziendale, transito, deposito, pavimentazione, eventuali moduli e accesso dalla viabilità pubblica. Richiedere riscontro scritto.'],
  ['Ambiente', 'Tecnico ambientale ed enti competenti', 'Verificare permeabilità, acque di prima pioggia, scarichi, rumore, rischio di dispersioni e gestione dei rifiuti per ogni lavorazione ipotizzata. Separare i flussi prima di valutare usi agricoli.'],
  ['Amministrazione', 'SUAP e consulenti', 'Definire le attività effettive e chiedere quali pratiche, requisiti professionali, verifiche antincendio e adempimenti per salute e sicurezza si applicano. Distinguere custodia, preparazione e interventi di officina.'],
  ['Assicurazione', 'Assicuratore e titolari dei mezzi', 'Richiedere conferma scritta per custodia di beni propri o affidati, movimentazione, danni a terzi, eventi atmosferici, responsabilità ambientale e attività dei partner. Confrontare franchigie ed esclusioni.'],
  ['Convenienza commerciale', 'Soci e commercialista', 'Confrontare domanda, tempi di trasferimento, giornate di fermo, costo del capitale e margine per mezzo con un deposito esterno. Verificare le condizioni di impiego dei veicoli conferiti prima di includerli nei ricavi.'],
];

export const fasi = [
  ['Verifiche', 'Rilievo e pratiche', 'Chiarire usi consentiti e condizioni della locazione prima di impegnare capitale.'],
  ['Avvio', 'Adeguamento e sosta', 'Se consentito, organizzare accessi e sosta. Valutare i costi esterni per le altre funzioni.'],
  ['Servizi', 'Deposito e ufficio', 'Confrontare costi di allestimento e spazio sottratto alla flotta con i viaggi risparmiati.'],
  ['Sviluppo', 'Impianti ed espansione', 'Aumentare la capacità soltanto se la domanda e la liquidità lo giustificano.'],
];

export function calcolaCampo({area, stallo, mezzi, esclusa, costi = []} = {}) {
  const valid = x => Number.isFinite(x) && x >= 0;
  const domanda = valid(mezzi) && Number.isInteger(mezzi) ? mezzi : null;
  const errore = valid(area) && valid(esclusa) && esclusa > area;
  // Le superfici immesse sono espresse al centesimo di m².
  const cent = n => Math.round(n * 100);
  const netta = valid(area) && area > 0 && valid(esclusa) && !errore ? cent(area) - cent(esclusa) : null;
  const posti = netta !== null && valid(stallo) && cent(stallo) > 0 ? Math.floor(netta / cent(stallo)) : null;
  const saldo = posti !== null && domanda !== null ? posti - domanda : null;
  const saturazione = posti > 0 && domanda !== null ? domanda / posti * 100 : null;
  let totale = 0;
  const progressione = fasi.map((_, i) => {
    totale = totale !== null && valid(costi[i]) ? totale + cent(costi[i]) : null;
    return totale === null ? null : totale / 100;
  });
  return { posti, mezzi: domanda, errore, saldo, saturazione, progressione, investimento: progressione.at(-1) };
}
