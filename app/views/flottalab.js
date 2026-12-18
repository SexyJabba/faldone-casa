import {icon,esc} from '../ui.js';
export async function flottalab(app,[key]){
 const model=app.core.flottalab;
 const nav=`<nav class="labnav" aria-label="Sezioni FlottaLab">${[['','FlottaLab'],...model.sezioni].map(([id,title])=>`<a href="#flottalab${id?'/'+id:''}" ${(key||'')===id?'aria-current="page"':''}>${title}</a>`).join('')}</nav>`;
 const view=key?await (await import('./'+key+'.js'))[key](app):{title:'FlottaLab',html:`
 <header class="labintro"><p>Studio di fattibilità · Impresa automobilistica</p><h1 id="ptitle">FlottaLab</h1><p>${esc(model.decision)}</p><a class="btn" href="#flottalab/regia">Apri la direzione simulata →</a> <a class="btn" href="#presenta?t=flottalab">Visita guidata →</a></header>
 <h2>Verifiche e simulazioni</h2><div class="labindex">${model.sezioni.map(([id,title,desc,ic],i)=>`<a href="#flottalab/${id}">${icon(ic)}<strong>0${i+1}　${title}</strong><span>${desc}</span></a>`).join('')}</div>
 <p><a href="#direzione/flottalab">DIR-25 · Progetto, simulatore e impresa reale</a></p><h2>Prima di impegnare capitale</h2><p>Il modello commerciale e i contratti sono da precisare. Per ogni ipotesi di impiego con privati o professionisti, verificare domanda, titolo di utilizzo, copertura e margine minimo. Il Vito può supportare le operazioni, ma costi e disponibilità restano separati fino a un accordo.</p>
 <p>La <a href="#REV4-CAMPO">scheda agricola 4.4</a> resta un riferimento storico. Le simulazioni usano ipotesi temporanee. Evita dati identificativi o riservati.</p>`};
 return {...view,html:nav+(key ? '<p class="small">Simulazioni e ipotesi separate dall’eventuale impresa. <a href="#percorsi/restauro">Dal mezzo in valutazione alla flotta →</a> · <a href="#direzione/flottalab">Criteri di passaggio a Regia</a></p>' : '')+'<div class="labpage">'+view.html+'</div>'};
}
