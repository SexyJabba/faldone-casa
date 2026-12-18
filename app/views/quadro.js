import {esc,href} from '../ui.js';
import {ambiti,stati,segnalibri,prefisso} from '../lib/quadro.js';

const percorsi=['diario','camper','calore','affiancamento','serie','relazioni','restauro','regia-ia','assistenza','opportunita','documento','diario'];
const opzioni=(list,selected)=>list.map(([val,nome])=>`<option value="${val}" ${val===selected?'selected':''}>${esc(nome)}</option>`).join('');
const oggi=()=>new Date().toLocaleDateString('sv-SE');
export function quadro(app){
  const {core}=app,m=core.impresa;
  const aree=m.indici.map(([nome],i)=>[ambiti[i],nome]);
  const righe=segnalibri(app.data.notes);
  const aperti=righe.filter(s=>s.stato!=='Concluso');
  const scadenze=aperti.filter(s=>s.data&&s.data<=oggi());
  const domande=core.issues.filter(q=>q.kind==='domanda'&&q.status==='aperta');
  const decisioni=core.decisions.filter(d=>d.status==='da_chiarire');
  const mostra=app.query.locale==='1';
  const area=ambiti.includes(app.query.area)?app.query.area:'';
  const rotta=(id,personale=mostra)=>'quadro?area='+id+(personale?'&locale=1':'');
  function form(s={}){
    return `<form class="q-form" data-submit="registra" data-key="${esc(s.key||'')}">
      <label>Progetto o impegno<input required name="titolo" maxlength="96" value="${esc(s.titolo||'')}" placeholder="Es. Prova di recupero del calore"></label>
      <label>Ambito<select name="area">${opzioni(aree,s.area||area)}</select></label>
      <label>Stato personale<select name="stato">${opzioni(stati.map(s=>[s,s]),s.stato)}</select></label>
      <label>Da rivedere il<input type="date" name="data" value="${esc(s.data||'')}"></label>
      <label>Prossimo passo<input name="passo" maxlength="320" value="${esc(s.passo||'')}"></label>
      <button class="btn primary">Salva sul dispositivo</button>
      ${s.key?'<button type="button" class="btn" data-action="rimuovi-voce">Elimina voce</button>':''}
    </form>`;
  }
  app.on('registra',el=>{
    const v=Object.fromEntries(new FormData(el));
    if(!v.titolo.trim()){el.elements.titolo.focus();return}
    const k=el.dataset.key||prefisso+crypto.randomUUID();
    app.data.notes[k]={text:JSON.stringify(v),at:new Date().toISOString()};
    if(app.persist()){app.toast('Voce salvata');app.go(rotta(area&&v.area!==area?'':area,true),{replace:true})}
  });
  app.on('rimuovi-voce',el=>{
    if(!confirm('Eliminare questa voce dal dispositivo?'))return;
    delete app.data.notes[el.form.dataset.key];app.persist();app.go(rotta(area,true),{replace:true});
  });
  const locale=mostra?`<section class="q-pannello q-locale"><h2>Il mio punto</h2>
  <p class="small">${app.vault.data?'Solo in questo browser, in chiaro e senza sincronizzazione.':'Ospite · gli appunti rimangono in questa scheda fino alla chiusura.'} Evita dati riservati. <a href="#preferiti">Esporta o ripristina i dati locali</a>.</p>
  <div class="q-bar"><strong>${aperti.length} aperti · ${scadenze.length} da rivedere entro oggi</strong>
  <a href="#quadro?locale=1">Tutti gli ambiti</a></div>
  ${righe.filter(s=>!area||s.area===area).map(s=>`<details><summary>${scadenze.includes(s)?'Da rivedere · ':''}${esc(s.titolo)} · ${esc(s.stato)} ${s.data?' · '+esc(s.data):''}</summary>${form(s)}</details><p class="small">${esc(aree.find(a=>a[0]===s.area)[1])} · ${esc(s.passo||'Prossimo passo da definire')}</p>`).join('')}
  <details ${!righe.length?'open':''}><summary>+ Aggiungi un progetto o un impegno</summary>${form()}</details></section>`:'';
  const html=`<div class="q-tit"><div><p class="eyebrow">Direzione · Archivio personale</p><h1 id="ptitle">Quadro generale</h1></div>
    <a class="btn primary" href="${href(rotta(area,!mostra))}">${mostra?'Nascondi i miei appunti':'Il mio punto · dati locali'}</a></div>
    <nav class="q-numeri">
    <a href="#quadro/rete"><small>Sala server</small><b>Rete e consumi</b>Prova uno spegnimento →</a>
    <a href="#realizza/decisioni"><small>Scelte tecniche</small><b>${app.vault.data?decisioni.length+' da chiarire':'Alternative'}</b>Valuta le alternative →</a>
    <a href="#contribuisci"><small>Questioni tecniche</small><b>${app.vault.data?domande.length+' aperte':'Prove e fonti'}</b>Controlla le fonti →</a>
    <a href="#realizza"><small>Piano di lavoro</small><b>${core.roadmap.tasks.length} attività</b>Fasi e dipendenze →</a></nav>
    ${locale}
    <div class="field-title"><h2>Ambiti e progetti</h2><a href="#direzione">Le 26 decisioni →</a></div>
    <p>Apri un ambito o isolalo per vedere cosa comporta ogni scelta e come verificarla. Gli stati personali restano distinti dai collaudi.</p>
    <div class="q-bar"><a class="chip" href="${href(rotta(''))}">Tutti</a>
    ${aree.map(([id,n])=>`<a href="${href(rotta(id))}" class="chip" ${id===area?'aria-current="page"':''}>${esc(n)}</a>`).join('')}</div>
    <div class="q-aree ${area?'singola':''}">${m.indici.map(([nome,desc,route,nums],i)=>{
      const id=ambiti[i];if(area&&id!==area)return '';
      const piste=m.proposte.filter(([k])=>nums.includes(+m.decisioni[k].numero));
      return `<section class="q-pannello"><span class="code">${String(i+1).padStart(2,'0')} / ${nums.length} decisioni</span>
      <h2><a href="${href(route)}">${esc(nome)}</a></h2><p>${esc(desc)}</p>
      ${i===2?'<a class="btn" href="#quadro/rete">Simula la rete →</a>':''}
      ${i===7?'<p><a href="#direzione/identita">Identità digitale</a> · <a href="#flottalab">FlottaLab</a> · <a href="#percorsi/regia-ia">Regia</a></p>':''}
      ${area?piste.map(([k,,titolo,testo,prova])=>`<article class="q-effetto"><h3><a href="#direzione/${k}">${esc(titolo)}</a></h3>
      <p>${esc(testo)}</p><p><strong>Prova prevista →</strong> ${esc(prova)}</p>
      <a href="#documenti?dir=${m.decisioni[k].numero}&amp;r=1">Schede collegate</a></article>`).join(''):`<div class="q-indice">${piste.map(([k,,titolo])=>`<a href="#direzione/${k}">${esc(titolo)}</a>`).join(' · ')}</div>`}
      <div class="q-bar"><a href="${href(rotta(area?'':id))}">${area?'Torna a tutti':'Scelte e verifiche'} →</a><a href="#percorsi/${percorsi[i]}">Esempio</a></div></section>`;
    }).join('')}</div>`;
  return {title:'Quadro generale',html};
}
