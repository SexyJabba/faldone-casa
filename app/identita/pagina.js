import {rami} from './rami.js';
import {esc} from '../ui.js';

export function scheda({core},[id]){
  const m=core.identita;
  const s=m.schede.find(x=>x.id===id);
  if (!s) return {title:'Scheda assente',html:'<a href="#direzione/identita">Torna a Identità digitale</a>'};
  return {title:s.titolo,html:`<a href="#direzione/identita">← Identità digitale</a>
    <section class="phead"><p class="eyebrow">${s.id} · ${esc(s.stato)}</p><h1 id="ptitle">${esc(s.titolo)}</h1><p class="lead">${esc(s.motivo)}</p></section>
    <div class="grid"><section class="card"><h2>Prova da eseguire</h2><p>${esc(s.prova)}</p></section>
    <section class="card"><h2>Alternativa</h2><p>${esc(s.alternativa)}</p></section></div>
    <h2>Decisioni collegate</h2><div class="chips">${core.impresa.proposte.filter(([k])=>s.relazioni.includes(k)).map(([k,,nome])=>`<a class="chip" href="#direzione/${k}">${esc(nome)}</a>`).join('')}</div>
    <p>${esc(m.fonte)} · ${m.revisione}</p><p class="small code" style="overflow-wrap:anywhere;white-space:normal">SHA-256 · ${s.sha256}</p>
    <a href="#percorsi/identita-digitale">Dal ramo al documento →</a>`};
}

export function identita(core){
return `<article id="identita-build">
<a href="#direzione">← Archivio di direzione</a>
<header class="rb-copertina"><img width="162" alt="Rinaldi Build" src="app/identita/R-nuova-con-scritta-piccola.svg"><h1>Identità digitale</h1><p>Registro del 18 dicembre 2026</p></header>
<p>La stessa attività deve essere riconoscibile su uno schermo, su un documento e in laboratorio. Il numero segue il ramo. L’identificativo tecnico conserva lo storico anche quando cambia il nome.</p>
<p><a class="btn" href="#percorsi/identita-digitale">Segui il percorso dal ramo al documento</a></p><h2>Mappa del progetto</h2>
<nav class="rb-mappa" aria-label="Schede di identità">${['Fondamenti','Strumenti','Supporti','Produzione'].map((fase,i)=>`<section><h3>${fase}</h3>${core.identita.schede.slice(i*3,i*3+3).map(s=>`<a href="#${s.link}"><small class="code">${s.id} · ${esc(s.stato)}</small>${esc(s.titolo)}</a>`).join('')}</section>`).join('')}</nav>
<p><a href="identita.html">Versione statica e stampa</a> · <a href="data/identita.json">Indice per Regia</a></p>
<h2>Marchio e trama</h2>
<div class="grid"><section class="card"><h3>La pianta</h3><p>Muri a doppia linea, pancia larga 77 su 100, porta di luce 32 centrata in basso. La scala è staccata dai muri. La rampa sfuma e la curva resta piena. Per i rami cambia l’accento sulla scala.</p><a href="app/identita/R-nuova-piccola.svg">R piccola</a> / <a href="app/identita/R-nuova-piccola-negativo.svg">Variante negativa</a></section>
<section class="card"><h3>Spatola</h3><p>Sette fili a spina, poi un filo di pausa. Sui supporti comuni si leggono tutti i colori. Su quelli di un ramo si usa il suo segno.</p><a href="app/identita/spatola.png">Campione digitale</a></section></div>
<h2>Rami e segni</h2><p>Usare almeno due indizi tra nome, segno e colore. I campioni riportano pieno, gemello e velo da schermo. Per Idee il velo KK 98 resta in confronto con KK 101.</p>
<div class="grid">${rami.map(([num,n,sign,kk,c,g,v,svg])=>`<section class="card" style="border-top:5px solid ${c}"><svg width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">${svg}</svg><h3>${num} ${n}</h3><p>${sign}</p><small>KK ${kk}</small>${[c,g,v].map(x=>`<div><span style="display:inline-block;width:42%;height:12px;background:${x}"></span> <code>${x}</code></div>`).join('')}</section>`).join('')}</div>
<p>00 indica direzione o Idee secondo il tipo di documento. 06 resta libero. 08 è il primo numero futuro. Esempio di preventivo <code>01-PRV-26-041</code>. Un ramo grafico non attribuisce permessi, titolarità o forma societaria.</p>
<h2>Regia e sito</h2><p>Inter Tight Light nella firma, Archivo per leggere e IBM Plex Mono per misure e codici. Griglia da 4, icone da 24, tratto 1,25. Velatura del ramo e Passata di 300 ms con movimento ridotto disponibile. La scala che si colora è il riferimento di progetto per le attese.</p>
<p>Il fascicolo collega il lavoro interno e l’area clienti. I due ingressi richiedono autorizzazioni distinte. La plancia, i messaggi e i dati dei clienti rimangono privati.</p>
<h2>Applicazioni e prove</h2><ul><li>Biglietti con fronte a secco. Confrontare KK 95 e KK 42 in stampa. Sul retro usare il gemello per i muri e il velo per porta e scala. Provare il QR su tre telefoni prima di confermare il colore.</li><li>Ricamo e secco richiedono i rispettivi tagli. Verificare su campione.</li><li>Magneti da 620 × 400, 465 × 300 e 340 × 220 mm. Verificare gli ingombri reali e le autorizzazioni prima di usare URL sui mezzi.</li></ul>
<h2>Storia e fonti</h2><p>17 dicembre · Definizione del segno nelle tavole M10–M16. 18 dicembre · Prima integrazione locale r48. Revisione ${core.identita.revisione} · Estensione alle viste e alla stampa del Faldone. Gli originali completi e i collaudi fisici rimangono da verificare. Una modifica grafica richiede confronto con la versione precedente e approvazione prima della pubblicazione.</p>
<a href="#direzione/tech">Tecnologia</a> / <a href="#direzione/faldone">Faldone e Regia</a> / <a href="#percorsi">Percorsi</a> / <a href="#documenti">Schede</a></article>`
}
