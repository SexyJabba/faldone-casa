import {ctxbar, phead, esc, href} from '../ui.js';

const scelte = {tenere:'Tenere', prova:'Provare', scartare:'Scartare'};
export function esportaPiano(core, voti) {
  const righe = ['# Proposte per la Commissione Regia 1.0', 'Faldone · build ' + core.meta.build,
    'Selezione personale da discutere. Nessuna autorizzazione operativa.'];
  for (const [k, nome] of Object.entries(scelte)) {
    const scelteUtente = core.impresa.proposte.filter(([id]) => voti[id] === k);
    if (!scelteUtente.length) continue;
    righe.push('## ' + nome);
    for (const [id, sezione, titolo, testo, prova] of scelteUtente)
      righe.push('### ' + titolo, testo, '**Prova**  \n' + prova, '[Fonte](https://faldone.rinaldi.build/#impresa/' + sezione + ') · ' + id);
  }
  return righe.join('\n\n');
}

export function impresa(app, [area]) {
  const {sezioni, proposte} = app.core.impresa;
  const [key,, title, lead] = sezioni.find(([id]) => id === area) || sezioni[0];
  const voti = {...app.data.progress?.impresa};
  const elenco = proposte.filter(([,a]) => a === key);
  const html = `${ctxbar([['Esplora','esplora'],['Impresa e filiali','impresa']])}
  ${phead({eyebrow:'Proposte per Regia 1.0',title,lead:esc(lead)})}
  <nav class="chips" aria-label="Impresa">${sezioni.map(([id,n])=>`<a class="btn ${id===key?'primary':''}" ${id===key?'aria-current="page"':''} href="#impresa/${id}">${esc(n)}</a>`).join('')}</nav>
  <div class="phead"><p>Selezione su questo dispositivo. Le scelte non attivano servizi o permessi.</p>
  <div class="actions"><button type="button" class="btn" id="scarica-piano">Esporta per la Commissione</button><span id="conteggio-piano" role="status"></span></div></div>
  <div class="grid">${elenco.map(([id,,nome,descrizione,prova,route])=>`<article class="card"><h2>${esc(nome)}</h2>
  <p>${esc(descrizione)}</p><p><strong>Prova pratica</strong><br>${esc(prova)}</p>
  <p><a href="${href(route)}">${route==='lavoro/'?'Apri Lavoro · app deprecata':'Approfondisci'} →</a></p>
  <label>Valutazione <select data-idea="${id}" aria-label="Valutazione · ${esc(nome)}"><option value="">Da discutere</option>${Object.entries(scelte).map(([v,n])=>`<option value="${v}" ${voti[id]===v?'selected':''}>${n}</option>`).join('')}</select></label></article>`).join('')}</div>
  <h2>Segui un caso</h2><div class="chips"><a class="chip" href="#percorsi/opportunita">Dall’idea alla decisione</a><a class="chip" href="#percorsi/relazioni">Clienti e collaboratori</a><a class="chip" href="#percorsi/sedi">Locali e manutenzione</a></div>`;
  return {title, html, mount(root) {
    const download = root.querySelector('#scarica-piano');
    const aggiorna = () => {
      const n = proposte.filter(([id]) => Object.hasOwn(scelte,voti[id])).length;
      root.querySelector('#conteggio-piano').textContent = n + ' di ' + proposte.length + ' valutate in tutte le sezioni';
      download.disabled = !n;
    };
    aggiorna();
    for (const el of root.querySelectorAll('[data-idea]')) el.onchange = () => {
      voti[el.dataset.idea] = el.value;
      app.data.progress.impresa = voti;
      app.persist();
      aggiorna();
    };
    download.onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([esportaPiano(app.core,voti)], {type:'text/markdown;charset=utf-8'}));
      a.download = 'scelte-regia.md';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href), 5000);
    };
  }};
}
