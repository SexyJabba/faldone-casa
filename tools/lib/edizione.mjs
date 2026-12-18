// La 4.4 rimane consultabile nei PDF e nei Markdown originali.
// Applica gli aggiornamenti prima di produrre indice, pagine, ricerca e stampa.
export function aggiornaEdizione(src) {
  function gruppo(n) {
    return src.groups.find(g => g.n === n);
  }
  function correggi(n, prima, dopo) {
    const g = gruppo(n);
    if (!g.html.includes(prima)) throw new Error(g.id + ': testo da aggiornare assente: ' + prima);
    g.html = g.html.replaceAll(prima, dopo);
  }
  function titolo(n, nome) {
    const g = gruppo(n);
    g.title = nome;
    for (const card of src.cards.filter(c => c.group === g.id)) card.title = nome;
  }
  function nota(numeri, testo) {
    for (const n of numeri) {
      const g = gruppo(n);
      if (!g.html.startsWith('<div class="brief">')) throw new Error(g.id + ': sintesi mancante');
      g.html = g.html.replace('</div>', '</div><p><strong>Assetto attuale.</strong> ' + testo + '</p>');
    }
  }

  titolo(175, 'Casa, sala server, laboratorio esterno, dati e copie');
  correggi(175, 'Vito, domotica, sala server, laboratorio, servizi a terzi, inventario: sei rami con responsabilità proprie. Collaborano scambiando servizi autorizzati, non unendo le reti.', 'Casa gestisce la vita quotidiana. La sala server ospita i servizi. Il laboratorio esterno coordina le commesse. Dati e copie descrivono dove si conserva e come si recupera il lavoro di ciascuno.');
  correggi(175, 'Il Vito è laboratorio mobile e piccola casa autonoma.', 'Il Vito estende il laboratorio in cantiere e la casa in camper. C1 opera offline e resta fuori dal quorum.');
  correggi(175, 'Sei mondi', 'Ambiti e usi');
  correggi(175, 'Mondo</th>', 'Ambito o uso</th>');
  const mobile = gruppo(175).html.match(/<tr><td>Vito .*?<\/tr>/)[0];
  correggi(175, mobile, '');
  correggi(175, 'Domotica · ambienti', 'Casa · domotica e ambienti');
  correggi(175, 'Laboratorio · gestione', 'Laboratorio esterno · gestione');
  correggi(175, '<tr><td>Servizi e client', '<tr><td>Dati e copie</td><td>Distinguere originali, repliche e backup. Provare il recupero.</td><td><a href="#REV3-BCK">REV3-BCK</a></td></tr>' + mobile.replace('laboratorio mobile e camper', 'lavoro e camper') + '<tr><td>Servizi e client');

  for (const n of [16,151]) correggi(n, 'Appartamento e laboratorio PT', 'Casa. La copertura del laboratorio esterno va verificata a parte.');
  correggi(32, 'Windows su MP3 Aspire si collega via VirtIO o collegamento a 10 Gb.', 'MP3 è una postazione fisica nel laboratorio esterno. Il percorso autorizzato verso M2 e la sua velocità restano da verificare.');
  nota([6,19,29,35,39,60,61,62,63,70,72,73,75,96,123,130,173], 'MP3 e il Wyse del laboratorio sono in una sede esterna. Per usare servizi fra casa e laboratorio occorre verificare collegamento, permessi e prestazioni. Una prova locale non dimostra che lo streaming funzioni fra le sedi.');
  nota([26,38,79], 'Per la Commissione Regia 1.0 il piano IA è una proposta. M3 lavora su richiesta, con CPU da identificare. M8 è solo un’ipotesi di calcolo su CPU. Nessuno dei due aggiunge voti al cluster.');
  correggi(26, 'Intel Xeon E5-2678 v3', 'Intel Xeon E5-2678 v3 nella scheda 4.4. Verificare sul nodo la discordanza con E5-2697 v3 prima delle prove.');
  titolo(159, 'Vito · lavoro per il laboratorio e camper per casa');
  correggi(159, "Il Vito è un luogo operativo: laboratorio di giorno, camper in viaggio. Funziona da solo e, quando c'è rete, scambia dati con casa.", 'Il Vito è un distaccamento del laboratorio esterno per il lavoro e di casa per il camper. I due profili funzionano anche senza rete.');
  correggi(159, 'laboratorio mobile', 'postazione di cantiere');
  correggi(159, 'Lo stesso schema vale per un sopralluogo nel campo dietro casa', 'Nello scenario agricolo storico si ipotizzava un sopralluogo nel campo dietro casa');
  correggi(76, 'si collega a casa quando la rete lo consente', 'tiene separati i registri del laboratorio esterno e i contenuti personali di casa');
  correggi(160, 'Il Vito affianca il laboratorio', 'Il Vito estende in cantiere il laboratorio esterno');
  titolo(161, 'Rete di bordo · lavoro, casa e servizi remoti');
  correggi(161, 'verso casa passa solo ciò che serve', 'il profilo lavoro usa i registri del laboratorio esterno, quello camper i servizi personali di casa');
  correggi(161, 'Verso casa', 'Accessi per profilo');
  correggi(161, 'Dalla casa arrivano elaborazioni su M3, archivi su M2, raccolta dello stato nel monitoraggio.', 'Eventuali servizi della sala server, come calcolo su M3 o archivi su M2, richiedono un accesso autorizzato da verificare per ciascun profilo.');
  nota([156,162,171], 'Prima della partenza prova separatamente il kit di commessa del laboratorio esterno e i contenuti di casa per il camper. Al rientro verifica il registro di lavoro prima di ripetere un invio. Tieni i rilievi dei clienti fuori dagli album personali.');
  titolo(172, 'Archivio 4.4 · ipotesi agricola per il campo');
  nota([172,174,176,180], 'Il campo agricolo è uno scenario storico della 4.4. La proposta attuale riguarda l’uso automotive del campo. Disponibilità e autorizzazioni restano da verificare.');
  correggi(172, 'Il campo è un dominio futuro', 'Nell’ipotesi agricola il campo era un dominio futuro');
  correggi(174, 'Casa, laboratorio, Vito e (in futuro) campo sono ambienti separati con lo stesso metodo', 'Casa e laboratorio esterno mantengono comandi distinti. A bordo del Vito entrambi i profili seguono lo stesso metodo');
  titolo(176, 'Laboratorio esterno · gestione delle commesse');
  correggi(176, 'Il laboratorio è il centro operativo', 'Il laboratorio esterno è il centro operativo del lavoro');
  correggi(176, 'fa musica, Jellyfin, pannello casa', 'è previsto per musica, Jellyfin e pannello casa, con accesso tra sedi da verificare');
  correggi(176, 'Campo e attività future', 'Scenario agricolo storico');
  correggi(180, 'la sala server conserva ed elabora', 'la sala server conserva ed elabora solo i dati autorizzati per la commessa');
  correggi(180, 'Dal campo al registro agricolo', 'Scenario storico · dal campo al registro agricolo');
}
