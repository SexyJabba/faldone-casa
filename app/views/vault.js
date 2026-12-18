import {esc,href,phead,ctxbar,icon} from '../ui.js';

export const oscurato='<span class="velato">Dettaglio non visibile</span>';

export function lockForm(app,{title='Accesso proprietario'}={}){
  return `<form data-submit="vault-unlock" class="lock-f">
  <label class="f">${esc(title)}<input type="password" name="password" aria-label="Password proprietario" placeholder="Password" required autocomplete="current-password"></label>
  <button type="submit" class="btn primary">Entra</button>
  <p class="lock-s small" role="status"></p></form>`;
}

async function verifica(app,form){
  const btn=form.querySelector('button'),pw=form.elements.password,st=form.querySelector('.lock-s');
  if(btn.disabled||!pw.value)return false;
  btn.disabled=true;
  st.textContent='Verifica in corso…';
  try{
    if(await app.vault.unlock(pw.value))return true;
    st.textContent='Password non valida. Riprova.';
  }catch{st.textContent='Archivio cifrato non raggiungibile. Riprova quando sei in rete.'}
  finally{pw.value='';btn.disabled=false}
  pw.focus();
  return false;
}

export function bindLock(app,onOk){
  app.on('vault-unlock',async form=>{
    if(await verifica(app,form)){app.caricaProfilo();onOk()}
  });
}

export async function ingresso(app){
  try{if(sessionStorage.getItem('faldone.ospite')==='1')return}catch{}
  const dialog=document.createElement('dialog');
  dialog.className='ingresso';
  dialog.setAttribute('aria-labelledby','benvenuto');
  dialog.innerHTML=`<p class="eyebrow">Rinaldi Build · Archivio di direzione</p>
  <h1 id="benvenuto">Il Faldone</h1>
  <p>Esplora casa, laboratorio, persone e progetti. Puoi seguire ogni collegamento anche come ospite.</p>
  <button class="btn primary" type="button" autofocus id="ospite">Entra come ospite →</button>
  <p class="small">Alcuni dettagli sono oscurati. I tuoi appunti restano in questa scheda del browser.</p>
  ${lockForm(app)}
  <p class="small">La password apre i contenuti cifrati sul dispositivo. Ricaricando la pagina si chiude l’accesso proprietario.</p>`;
  document.body.append(dialog);
  dialog.addEventListener('cancel',e=>e.preventDefault());
  dialog.showModal();
  await new Promise(resolve=>{
    const ospite=dialog.querySelector('#ospite');
    ospite.onclick=()=>{
      try{sessionStorage.setItem('faldone.ospite','1')}catch{}
      resolve();
    };
    dialog.querySelector('form').onsubmit=async e=>{
      e.preventDefault();e.stopPropagation();
      ospite.disabled=true;
      if(await verifica(app,e.target))resolve();
      ospite.disabled=false;
    };
  });
  dialog.close();dialog.remove();
}

export async function vaultPage(app){
  const data=await app.vault.ready();
  const imp=await app.load('impianti','data/impianti.json').catch(()=>({impianti:[]}));
  const voci=data?[...Object.keys(data.impianti||{}).map(id=>['impianti/'+id,imp.impianti.find(i=>i.id===id)?.title||id]),
    ...Object.keys(data.entita||{}).map(id=>['e/'+id,app.idx.get(id)?.name||id])]:[];
  const html=`${ctxbar([['Panoramica',''],['Accesso']])}
  ${phead({title:data?'Accesso proprietario':'Accesso ospite',eyebrow:'Il Faldone'})}
  ${data?`<p>Al termine della consultazione blocca questa scheda prima di lasciare il dispositivo.</p>
    <button class="btn primary" data-action="vault-lock">${icon('lock')} Blocca e passa a ospite</button>
    <h2>Sezioni decifrate</h2>${voci.map(([r,t])=>`<p><a href="${href(r)}">${esc(t)}</a></p>`).join('')}
    <p><a href="#quadro?locale=1">Il mio punto</a> · <a href="#contribuisci">Questioni aperte</a></p>`:
    `<p>Le schede restano consultabili. Dove il dettaglio è oscurato compare sempre la stessa indicazione.</p>
    ${lockForm(app)}<a href="#quadro">Continua come ospite →</a>`}
    <p class="small">L’area riservata usa la cifratura AES-GCM. Gli appunti del browser restano in chiaro sul dispositivo. I documenti pubblici e la cronologia Git restano accessibili.</p>`;
  return {title:'Accesso',html,mount(){
    bindLock(app,()=>{
      const dest=app.legami.get(app.query.torna);
      app.go(dest?.path||'riservato',{replace:true});
    });
    app.on('vault-lock',()=>app.vault.lock());
  }};
}
