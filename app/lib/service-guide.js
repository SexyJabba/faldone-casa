// Esempi e criteri editoriali. Le tecnologie di confronto non appartengono all’inventario.
// Stato, operazioni, dipendenze e fonti sono sempre letti dal modello.
export const needs = {
  documenti: ['Ritrovare e condividere file', 'docs'],
  lavoro: ['Seguire una commessa', 'lab'],
  ia: ['Chiedere aiuto all’IA', 'service'],
  casa: ['Gestire la casa', 'home'],
  media: ['Guardare e ascoltare', 'people'],
  rete: ['Collegarsi in sicurezza', 'network'],
  gestione: ['Mantenere i sistemi', 'server'],
};
export const guide = {
  NEXTCLOUD: ['documenti lavoro', 'Riprendi sul telefono il preventivo preparato al PC. Se lo consegni con un link, verifica destinatario e scadenza.', 'Google Drive'],
  PAPERLESS: ['documenti lavoro', 'Cerca una fattura a partire da una parola stampata. Controlla il risultato OCR sul documento originale prima di registrare una cifra.', 'DocuWare'],
  IMMICH: ['documenti casa', 'Raccogli in un album le foto di viaggio. Prima di condividerlo controlla persone riconoscibili e coordinate negli originali.', 'Google Foto'],
  SYNCTHING: ['documenti lavoro', 'Porta una cartella di manuali sul portatile. Se cancelli un file, anche gli altri dispositivi possono perderlo.', 'Dropbox'],
  SMB: ['documenti', 'Apri dal computer un file sulla condivisione di casa. Limita la scrittura alle cartelle di lavoro necessarie.'],
  SEAFILE: ['documenti lavoro', 'Un collaboratore ritira una tavola dalla propria area. Deve conservare gli originali anche altrove, perché il mirror replica le cancellazioni.', 'Dropbox Business'],
  VIKUNJA: ['lavoro', 'Segna come completato il sopralluogo e pianifica il preventivo. Usa un riferimento di commessa al posto di dati personali nel titolo.', 'Asana'],
  N8N: ['lavoro ia', 'Dopo la scansione proponi un’attività di verifica. Prima della conferma evita di inviare l’intero documento a servizi esterni.', 'Zapier'],
  'VITO-KIT': ['lavoro documenti', 'Prepara le sole schede del giorno, compila un rapportino senza rete e verifica l’invio al rientro. Custodisci anche la copia a bordo.'],
  OPENWEBUI: ['ia lavoro', 'Chiedi un riepilogo di appunti anonimizzati. Se M3 è spento puoi dover attendere benché la pagina sia raggiungibile.', 'ChatGPT'],
  'LLM-M8': ['ia', 'Invia allo Studio un dossier da leggere in secondo piano e confronta le conclusioni con le fonti.', 'Analisi locale di documenti'],
  LLM: ['ia', 'Analizza localmente la foto di un componente. Verifica la sigla sul pezzo e considera il costo di accensione del nodo GPU.', 'Gemini'],
  HERMES: ['ia lavoro', 'Fatti proporre una destinazione per una ricevuta. Verifica cartella e commessa prima di autorizzare la scrittura.', 'Microsoft 365 Copilot'],
  OPENCLAW: ['ia lavoro', 'Prima di usare documenti reali, prova un incarico con dati fittizi e verifica a quali cartelle può accedere l’agente.'],
  GEMINI: ['ia lavoro', 'Detta un promemoria di lavoro privo di dettagli riservati. Il contenuto passa a un fornitore esterno e richiede una connessione.', 'Microsoft 365 Copilot'],
  VISIONGW: ['ia documenti', 'Valuta se accelerare l’analisi di una foto. Verifica quali immagini lasci transitare fra i nodi anche se restano in casa.'],
  HAOS: ['casa', 'Richiama una scena serale. Controlla chi può leggere la cronologia perché gli orari delle luci possono rivelare le abitudini.', 'SmartThings'],
  MQTT: ['casa', 'Segui il messaggio di un sensore fino all’automazione. Limita i lettori del messaggio alle integrazioni interessate.', 'HiveMQ Cloud'],
  Z2M: ['casa', 'Controlla se un evento radio arriva al broker. Una radio funzionante da sola non garantisce la consegna a Home Assistant.'],
  'ZB-BINDING': ['casa', 'Prova il comando della luce senza il server solo dove il collegamento diretto è stato verificato. Il resto dello scenario può fermarsi.'],
  FRIGATE: ['casa', 'Rivedi un evento entro la finestra di conservazione. Limita la visione alle persone incaricate ed evita esportazioni superflue.'],
  'DASH-INGRESSO': ['casa', 'Consulta lo stato della casa dal pannello. Verifica quali informazioni restano visibili a chi passa.'],
  'APPS-CASA': ['casa documenti', 'Controlla la dispensa mentre prepari la lista della spesa. Mantieni separati gli accessi alla contabilità.'],
  VAULTWARDEN: ['casa rete', 'Recupera una credenziale familiare. Verifica di poter reperire le chiavi di emergenza anche se S1 è spento.', '1Password'],
  JELLYFIN: ['media', 'Scegli un film dalla libreria autorizzata. Se la sorgente è in attesa, il primo avvio può richiedere tempo.', 'Plex Pass'],
  AUDIO: ['media', 'Riprendi un audiolibro o ascolta in più stanze. Distingui la libreria personale dall’audio diffuso in casa.'],
  ARR: ['media', 'Scarica un contenuto con licenza libera in un’area dedicata. Verifica che il processo non possa modificare il resto dell’archivio.'],
  SUNSHINE: ['media', 'Riprendi un gioco da un altro schermo. Autorizza solo client fidati perché la sessione mostra contenuti del PC.'],
  'JF-OFFLINE': ['media', 'Scegli un titolo già trasferito quando Internet manca. La chiavetta va custodita anche dopo la visione.'],
  OPNSENSE: ['rete gestione', 'Controlla se un servizio è raggiungibile dalla rete di lavoro. Distingui il permesso di attraversare la rete dal diritto di leggere i dati.', 'FortiGate'],
  CADDY: ['rete', 'Apri da fuori un servizio autorizzato. La cifratura del trasporto protegge il tragitto, mentre i permessi decidono chi può leggere.', 'Cloudflare Tunnel'],
  'ACCESSO-PRIVATO': ['rete lavoro', 'Prima di partire verifica l’accesso dal dispositivo di lavoro e la possibilità di revocarlo. Il meccanismo resta da definire.', 'Tailscale'],
  ZABBIX: ['gestione', 'Cerca una crescita anomala dello spazio usato. Prima di raccogliere log rimuovi i riferimenti a persone e documenti.', 'Datadog'],
  NOTIFY: ['gestione', 'Verifica se l’avviso coincide con uno spegnimento previsto. Evita dettagli sensibili nelle anteprime del telefono.', 'Better Stack'],
  WOL: ['gestione', 'Richiedi l’avvio prima di un lavoro pesante. Attendi che il servizio risponda prima di inviare i documenti.'],
  RELAY: ['gestione rete', 'Confronta la raggiungibilità da casa e da fuori. Limita i dati inviati all’osservatore esterno alle informazioni necessarie.', 'Pingdom'],
};

const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function catalogue(idx) {
  return idx.core.entities.filter(e => e.kind === 'service').map(e => {
    const [groups = '', example, alternative] = guide[e.id] || [];
    const hosts = idx.out(e.id, 'hosted_on').map(r => r.toId);
    const data = idx.out(e.id, 'depends_on').map(r => r.toId).filter(id => idx.get(id)?.kind === 'dataset');
    const reserve = idx.out(e.id, 'recovers_on').map(r => r.toId);
    const words = fold([e.id, e.name, e.title, e.oneLine, e.audience, example, alternative,
      ...(e.activities || []).map(a => a.text), ...hosts, ...data.map(id => idx.get(id).name)].join(' '));
    return { e, groups: groups.split(' '), hosts, data, reserve, example, alternative, words };
  }).sort((a,b) => a.e.name.localeCompare(b.e.name, 'it'));
}

export function selectServices(rows, { q = '', bisogno, nodo, utenti }) {
  const tokens = fold(q).trim().split(/\s+/);
  return rows.filter(r => (!bisogno || r.groups.includes(bisogno)) &&
    (!nodo || r.hosts.includes(nodo)) && (!utenti || r.e.audience === utenti) &&
    tokens.every(t => r.words.includes(t)));
}
