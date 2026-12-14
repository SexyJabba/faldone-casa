// Ipotesi temporanee di FlottaLab. Non modificano né l'inventario né il modello tecnico.
import { simulate, ST, worst } from './sim.js';
import { dailyKwh, DAYS_MONTH } from './energy.js';
import { proiezione } from './economia.js';

export const eventi = {
  sala: ['Sala server indisponibile', 'Tutti i nodi e gli apparati censiti in sala sono fuori servizio. Prima di riprendere, verificare gli originali e provare il recupero dei documenti.'],
  archivio: ['Guasto del disco di M2', 'Controllare le copie indipendenti prima di riaprire i fascicoli. La replica potrebbe aver propagato un errore.'],
  rete: ['Campo senza Internet', 'Il campo perde il percorso remoto. Lavorare solo su copie autorizzate già disponibili e riconciliare le modifiche al ritorno della rete.'],
  vito: ['Vito indisponibile', 'Si perde anche l’accesso alla postazione C1 a bordo. Organizzare il trasporto alternativo dei ricambi. Il Vito resta fuori dal conteggio dei mezzi aziendali.'],
  guasti: ['Manutenzione o guasti multipli', 'I mezzi fermi occupano ancora spazio. Registrare insieme solo i veicoli distinti con lo stesso intervallo di fermo.'],
  partnerOff: ['Partner indisponibile', 'Verificare le lavorazioni in attesa. Inserire il costo aggiuntivo della sostituzione e includere eventuali fermi una sola volta.'],
  socio: ['Socio con veicolo personale', 'Si ipotizza la disponibilità di un mezzo in più per il mese, senza trasferire la proprietà. Verificare accordo e assicurazione prima dell’uso.'],
  crescita: ['Espansione della flotta', 'Verificare il fabbisogno di posti prima dell’ingresso di altri mezzi. Gli esuberi richiedono una sistemazione esterna.'],
  canone: ['Aumento del canone', 'Ricalcolare il fabbisogno mensile. Il canone effettivo richiede verifica sul contratto.'],
  riserva: ['Liquidità ridotta', 'Il prelievo riduce la cassa iniziale senza modificare il risultato operativo.'],
  tariffa: ['Rincaro energetico', 'Applicare il rincaro alla sola spesa energetica inclusa nella simulazione.'],
  campo: ['Investimento al campo', 'Verificare adeguamenti, potenza disponibile e autorizzazioni. La spesa iniziale non aumenta automaticamente i posti.'],
  servizio: ['Nuovo servizio locale', 'Verificare capacità residua, alimentazione e backup prima di attivare il carico aggiuntivo.'],
  locale: ['Dal cloud al locale', 'Ridurre il costo IT solo per abbonamenti realmente sostituibili. Verificare esportazione, licenze e recupero dei dati.']
};

export function impattoTecnico(idx, active) {
  const ids = new Set();
  if (active.sala) for (const e of idx.core.entities) {
    if (e.place === 'P-SALA' && ['node','device'].includes(e.kind)) ids.add(e.id);
  }
  if (active.archivio) ids.add('ST-P310');
  if (active.vito) ids.add('C1');
  const sim = simulate(idx, {events:[...ids].map(id=>({type:'fail',id}))});
  const base = simulate(idx);
  const links = [
    ['NEXTCLOUD','Fascicoli condivisi'], ['PAPERLESS','Archivio documentale'],
    ['VIKUNJA','Pianificazione'], ['OPENWEBUI','Consultazione AI'], ['VITO-KIT','Postazione a bordo']
  ];
  const processi = links.map(([id,nome])=>{
    const bordo = id==='VITO-KIT';
    const remoto = sim.access(id).remote;
    const attuale = sim.status(id);
    const prima = worst(base.status(id).status, base.access(id).remote?.status || ST.AVAILABLE);
    const dopo = worst(attuale.status, remoto?.status || ST.AVAILABLE, !bordo && active.rete ? ST.BLOCKED : ST.AVAILABLE);
    const cause = [!bordo && active.rete && 'Connessione del campo interrotta per ipotesi.',
      ...attuale.reasons.map(r=>r.text), ...remoto?.reasons.map(r=>r.text) || []].filter(Boolean);
    return {id,nome,prima,dopo,cause};
  });
  return {ids:[...ids],processi,fermi:processi.filter(p=>p.dopo===ST.BLOCKED).length};
}

// Un mese medio, una sola contabilizzazione per ciascuna voce. Le ipotesi vuote
// vengono segnalate al chiamante e sono escluse dal calcolo parziale.
export function impattoMensile(p, a) {
  const mancanti = [];
  function leggi(k, usa=true) {
    if (!usa) return 0;
    if (p[k] == null || p[k] === '') { mancanti.push(k); return 0; }
    return Number(p[k]);
  }
  const iniziale = Object.fromEntries(['capitale','mezzi','ricavo','affitto','energia','it','partner','extra'].map(k=>[k,leggi(k)]));
  const posti = leggi('posti');
  const entrate = Number(!!a.socio) + leggi('nuovi',!!a.crescita);
  const mezzi = iniziale.mezzi + entrate;
  const fermi = leggi('fermi',!!a.guasti);
  const giorni = leggi('giorni',!!a.guasti);
  const perdita = fermi * Math.min(giorni / DAYS_MONTH,1) * iniziale.ricavo;
  const costoSostituto = leggi('sostituto',!!a.partnerOff) + leggi('trasporto',!!a.vito);
  const riparazioni = leggi('riparazioni',!!a.guasti);
  const riduzione = leggi('prelievo',!!a.riserva);
  const aumento = leggi('aumento',!!a.canone);
  const rincaro = leggi('rincaro',!!a.tariffa);
  const risparmio = leggi('cloud',!!a.locale);
  const investimento = leggi('investimento',!!a.campo) + leggi('acquisti',!!a.crescita) + leggi('hardware',!!(a.servizio || a.locale));
  const carico = !!(a.servizio || a.locale || a.campo);
  const watts = leggi('watts',carico);
  const ore = leggi('ore',carico);
  const tariffa = leggi('prezzo',carico);
  const kWh = dailyKwh({idleW:watts,loadW:watts,hoursOn:ore,hoursLoad:0}).value * DAYS_MONTH;
  const energia = (iniziale.energia + kWh * tariffa) * (1 + rincaro / 100);
  const interruzione = !!(a.sala || a.archivio || a.rete || a.vito || a.partnerOff);
  const ritardo = leggi('ritardo',interruzione);
  const recupero = ritardo * leggi('costoOra',interruzione);
  const errori = [];
  if (!mancanti.includes('mezzi') && fermi > mezzi) errori.push('I mezzi fermi superano la flotta ipotizzata.');
  if (!mancanti.includes('it') && risparmio > iniziale.it) errori.push('Il risparmio cloud supera la spesa IT.');
  if (!mancanti.includes('capitale') && riduzione > iniziale.capitale) errori.push('Il prelievo supera la cassa iniziale.');
  if (ore>24 || giorni>31) errori.push('Usa al massimo 24 ore al giorno e 31 giorni nel mese.');
  if (Object.values(p).some(v=>v!=null && (!Number.isFinite(Number(v)) || Number(v)<0))) errori.push('Usa solo numeri positivi o zero.');
  if (![iniziale.mezzi,entrate,fermi,posti].every(Number.isInteger)) errori.push('Mezzi e posti richiedono quantità intere.');
  if (errori.length) return {errori};
  const prima = proiezione(iniziale,1)[0];
  const voci = [
    ['Ricavo aggiuntivo dei mezzi',entrate * iniziale.ricavo],
    ['Mancato ricavo per fermo',-perdita], ['Riparazioni',-riparazioni],
    ['Lavoro di recupero',-recupero], ['Sostituzioni e trasporto',-costoSostituto],
    ['Variazione energia',iniziale.energia - energia], ['Aumento affitto',-aumento],
    ['Abbonamenti eliminati',risparmio], ['Investimenti iniziali',-investimento], ['Prelievo di cassa',-riduzione]
  ];
  const delta = voci.reduce((s,[,v])=>s+v,0);
  const flottaNota = !['mezzi','nuovi'].some(k=>mancanti.includes(k));
  return {mancanti,errori,voci,prima,delta,cassa:prima.cassa+delta,
    kWh,energia,ritardo,mezzi:flottaNota?mezzi:null,fermi,
    eccedenza:flottaNota && !mancanti.includes('posti') ? Math.max(mezzi-posti,0):null};
}
