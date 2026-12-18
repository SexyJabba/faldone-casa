// Convenzione editoriale per valori assenti nelle schede pubbliche.
// Il contenuto privato, invece, rimane cifrato finché non viene aperto.
const campo=/\b(?:da (?:compilare|censire|registrare|documentare|assegnare|rilevare|completare|definire|chiarire)|non (?:ancora )?(?:not[oaie]|documentat[oaie]|attestat[oaie]|rilevat[oaie]|eseguit[oaie]|indicat[oaie]|compilat[oaie])|sconosciut[oaie]|dati? mancanti?|dato mancante|nessun esito registrato)\b|\bn\.d\./i;
export const maschera='Dettaglio non visibile';

export function oscura(root){
  if(root.nodeType===Node.TEXT_NODE){
    const p=root.parentElement;
    if(!p||p.closest('script,style,textarea,input,option,pre,code,[contenteditable],.velato'))return;
    if(campo.test(root.data)){
      if(p.closest('.pratica,.dir-index,.storico-scelta,a,dt,h1,h2,h3'))return;
      // Mantieni visibili etichette delle voci e avvisi di sicurezza.
      if(p.closest('.limit,.errbox,[role=alert]'))return;
      root.data=root.data.split(/(\s*·\s*|(?<=[.!?])\s+(?=[A-ZÀ-Ü]))/u).map(t=>campo.test(t)?maschera:t).join('');
    }
    return;
  }
  if(root.nodeType!==Node.ELEMENT_NODE)return;
  for(const node of root.querySelectorAll('[title],[aria-label]')){
    for(const a of ['title','aria-label'])if(campo.test(node.getAttribute(a)||''))node.setAttribute(a,maschera);
  }
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(w.nextNode())oscura(w.currentNode);
}

export function vistaOspite(main){
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='characterData')oscura(r.target);
      else for(const n of r.addedNodes)oscura(n);
    }
  });
  observer.observe(main,{childList:true,subtree:true,characterData:true});
  return observer;
}
