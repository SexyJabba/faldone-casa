// FlottaLab, richiesta del proprietario §§23, 27, 32, 34. Modello illustrativo,
// senza riferimenti a veicoli, contratti o registri operativi reali.
export const stages = [
  ['Ingresso', 'Distingui acquisto, trasferimento dal socio e semplice diritto d’uso. Chiedi chi sostiene spese, franchigie e fermo.'],
  ['Identificazione', 'Verifica titolarità e documenti in un archivio riservato. Qui usa solo i numeri progressivi della simulazione.'],
  ['Diagnosi', 'Richiedi una sessione compatibile con il modello e lo storico degli interventi. Una lettura incompleta richiede verifica in officina.'],
  ['Valutazione', 'Separa difetti confermati, controlli mancanti e interventi da preventivare. Indica se il mezzo dovrà restare fermo.'],
  ['Preventivo', 'Raccogli tempi, costi, ricambi compatibili e possibili alternative. Conta anche i giorni persi in attesa dei pezzi.'],
  ['Decisione', 'Confronta rendimento minimo, capitale impegnato e svalutazione. Se il margine è insufficiente, rinuncia prima della presa in carico.'],
  ['Preparazione', 'Da qui il mezzo entra nel conteggio. Servono titolo d’uso, copertura, interventi concordati e verifica finale prima della disponibilità.'],
  ['Disponibile', 'Il mezzo è libero nello scenario. Verifica scadenze, limiti contrattuali, requisiti di guida e autorizzazioni prima di assegnarlo.'],
  ['In uso', 'La capacità è impegnata. Registra responsabilità e rientro, poi verifica condizioni e costi effettivi prima di rimetterlo a disposizione.'],
  ['Manutenzione', 'Distingui intervento ordinario e guasto. Richiedi ricambi, preventivo e verifica di chiusura. Torna a Disponibile solo dopo il controllo.'],
  ['Uscita', 'Simula rinuncia, vendita o restituzione secondo il titolo. Chiudi assegnazioni, coperture e accessi. Archivia lo storico e riconcilia il risultato economico.'],
];
export const titles = ['Acquisto', 'Conferimento di proprietà', 'Accordo di utilizzo'];
export const deadlines = { insurance: 'Copertura assicurativa', service: 'Manutenzione programmata', review: 'Revisione', contract: 'Fine accordo' };
export const active = v => v.stage >= 6 && v.stage <= 9;
export const vehicle = id => ({ id, stage:0, title:0, place:'Da definire', manager:'Da definire', work:'Ordinaria' });

export function shift(day, delta) {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function sample(day) {
  return [
    { ...vehicle(1), stage:7, insurance:shift(day,14), service:shift(day,30) },
    { ...vehicle(2), title:1, stage:9, work:'Straordinaria', place:'Officina', service:day },
    { ...vehicle(3), title:2, stage:8, manager:'Socio B', contract:shift(day,7) },
  ];
}

export function status(v, day) {
  if (!active(v)) return v.stage === 10 ? 'Uscito' : 'Candidato';
  if (['contract','review','insurance'].some(k => v[k] && v[k] < day)) return 'Fermo per scadenza';
  return stages[v.stage][0];
}

export function metrics(fleet, day) {
  const current = fleet.filter(active);
  return {
    mezzi:current.length,
    conferiti:current.filter(v => v.title === 1).length,
    disponibili:current.filter(v => status(v,day) === 'Disponibile').length,
    inUso:current.filter(v => status(v,day) === 'In uso').length,
    fermi:current.filter(v => !['Disponibile','In uso'].includes(status(v,day))).length,
  };
}

export function calendar(fleet) {
  return fleet.filter(active).flatMap(v => Object.entries(deadlines)
    .filter(([k]) => v[k]).map(([k,label]) => ({ date:v[k], id:v.id, label })))
    .sort((a,b) => a.date.localeCompare(b.date) || a.id-b.id);
}

const unknown = 'Da verificare';
const asset = { owner:unknown, place:unknown, title:unknown, use:unknown, available:unknown };

// Le quantità di progetto e le liste acquisti non attestano disponibilità.
export function register(items, workshop, fleet, day, name) {
  return [
    ...items.map(i => ({
      ...asset, kind:['network','nic','switch','cavo'].includes(i.cat) ? 'Rete' : 'Informatica',
      label:i.code + ' · ' + i.model, use:i.assignment || unknown,
      source:i.inventory_state, link:'#inventario/' + i.code,
      place:i.places.length ? 'Nodi previsti · ' + i.places.map(name).join(', ') : unknown,
    })),
    { ...asset, kind:'Veicoli', label:'Vito', use:'Lavoro e camper · separato dalla flotta', source:'Progetto Vito', link:'#REV4-VITO' },
    ...workshop.map(i => ({
      ...asset, kind:i.id === 'i_elm' ? 'Diagnostica' : i.categoria === 'utensile' ? 'Utensili' : i.categoria === 'attrezzatura' ? 'Attrezzature Vito' : 'Materiali e componenti Vito',
      label:i.nome, use:i.id === 'i_elm' ? 'Diagnostica · lettura del Vito non riuscita' : 'Progetto Vito · ' + i.categoria,
      available:i.disp.replaceAll('_',' '), source:'Officina · ' + i.stato.replaceAll('_',' '), link:'officina/#/budget',
    })),
    ...fleet.map(v => ({
      kind:'Simulazione', label:'Mezzo ' + v.id,
      owner:active(v) ? v.title === 2 ? 'Socio simulato' : 'Azienda simulata' : 'Fuori flotta',
      title:titles[v.title] + (active(v) ? '' : ' · inattivo'), use:active(v) ? v.manager : 'Nessuna',
      place:v.place, available:status(v,day), source:'Ipotesi', vehicle:v.id,
    })),
  ];
}
