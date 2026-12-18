import {dettagli} from './dettagli.js';
import {KINDS,REL_LABEL} from './model.js';
import {worldsData} from './worlds.js';
import {ambiti} from './quadro.js';

// Una relazione si dichiara una volta. I due versi spiegano perché seguire il link.
export function legami(c){
  const indice=new Map(), chiavi=new Map(), archi=[];
  function voce(path,tipo,titolo,id){
    indice.set(path,{path,tipo,titolo,link:new Map()});
    if(id)chiavi.set(id,path);
  }
  function unisci(a,b,andata,ritorno=andata){archi.push([a,b,andata,ritorno])}
  function riferimenti(path,x){
    for(const k of x.cards||[])unisci(path,k,'Fonte','Riferimento per');
    for(const k of x.entities||[])unisci(path,k,'Coinvolge','Interviene in');
  }
  const m=c.impresa;
  const dir=n=>'direzione/'+m.proposte.find(([k])=>Number(m.decisioni[k].numero)===n)[0];
  const sezioni={costi:'Consumi e autonomia',mappa:'Mappa relazionale',inventario:'Inventario',impianti:'Impianti',flottalab:'FlottaLab',
    'documenti/revisioni':'Revisioni','quadro/rete':'Rete e consumi','direzione/identita':'Identità digitale',
    'esplora/postazioni':'Postazioni','esplora/macchine':'Macchine','realizza/decisioni':'Decisioni tecniche',
    documenti:'Biblioteca', 'realizza/collaudi':'Registro collaudi',realizza:'Piano di lavoro',contribuisci:'Questioni tecniche'};
  for(const [k,t] of Object.entries(sezioni))voce(k,'Indice',t);
  for(const [k,t] of m.sezioni)voce('impresa/'+k,'Sezione',t);
  m.indici.forEach(([nome,,r,ns],i)=>{
    const a='quadro?area='+ambiti[i];
    voce(a,'Ambito',nome);
    unisci(a,r,'Vai a','Ambito');
    for(const n of ns)unisci(a,dir(n),'Scelta','Ambito');
  });
  for(const [k,area,title,,,target] of m.proposte){
    const path='direzione/'+k,p=c.pratiche[k];
    voce(path,'Decisione','DIR-'+m.decisioni[k].numero+' · '+title);
    unisci(path,'impresa/'+area,'Sezione','Scelta');
    for(const key of p.altre)unisci(path,'direzione/'+key,'Scelta collegata');
    for(const r of new Set([...p.link,target]))if(!r.endsWith('/'))unisci(path,r,'Applicazione','Scelta di riferimento');
  }
  for(const item of c.identita.schede){
    voce(item.link,'Identità',item.titolo);
    unisci(item.link,'direzione/identita','Repertorio','Elemento');
    for(const k of item.relazioni)unisci(item.link,'direzione/'+k,'Scelta','Identità');
  }
  for(const [k,t] of c.flottalab.sezioni){
    voce('flottalab/'+k,'FlottaLab',t);
    unisci('flottalab/'+k,'flottalab','Progetto','Simulazione');
    unisci('flottalab/'+k,'direzione/flottalab','Perimetro','Scenario');
  }
  for(const g of c.groups){
    for(const code of g.codes){
      const scheda=c.cards.find(x=>x.code===code);
      voce(code,'Scheda',code+' · '+scheda.title);
      for(const n of g.direzione)unisci(code,dir(n),'Scelta','Fonte');
      if(code!==g.sheet)unisci(code,g.sheet,'Scheda principale','Nello stesso fascicolo');
    }
  }
  for(const e of c.entities){
    const path='e/'+e.id;
    voce(path,KINDS[e.kind],e.id+' · '+(e.title||e.name),e.id);
    for(const s of e.scopes||[])unisci(path,'ambito/'+s,'Ambito','Comprende');
    if(e.place)unisci(path,e.place,'Luogo','Ospita');
    const pezzi=[...e.inventory||[],...[...e.hardware?.devices||[],...e.hardware?.disks||[]].map(d=>d.inventory).filter(Boolean)];
    for(const k of pezzi)if(c.repertorio.beni.some(([code])=>code===k))unisci(path,'inventario/'+k,'Componente','Associato a');
    if(e.configurazione)unisci(path,e.configurazione.fonte,'Configurazione','Configurazione di');
  }
  for(const s of c.scopes){
    voce('ambito/'+s.id,'Luogo e uso',s.name);
    riferimenti('ambito/'+s.id,s);
  }
  for(const [code,model] of c.repertorio.beni){
    const path='inventario/'+code;
    voce(path,'Inventario',code+' · '+model);
    unisci(path,'direzione/riuso','Criterio di riuso','Bene');
    unisci(path,'REV3-INV','Registro','Inventario');
    unisci(path,'inventario','Catalogo','Bene');
  }
  for(const i of c.repertorio.impianti){
    const path='impianti/'+i.id;
    voce(path,'Impianto',i.title);
    unisci(path,'impianti','Indice','Impianto');
    unisci(path,'ambito/casa','Ambito','Impianto');
    riferimenti(path,i.refs||{});
    for(const q of i.questions||[])unisci(path,q,'Verifica','Impianto');
    for(const k of i.profilo?.decisioni||['apertura','manutenzione'])unisci(path,'direzione/'+k,'Scelta','Impianto');
    for(const r of i.profilo?.link||[])unisci(path,r,'Approfondimento','Impianto');
  }
  for(const [k,w] of Object.entries(worldsData)){
    const path='mondi/'+k;
    voce(path,'Ambito',w.name);
    for(const s of w.scenes){
      const a=path+'/'+s.id;
      voce(a,'Situazione',s.title);
      unisci(a,path,'Ambito','Situazione');
      riferimenti(a,s);
    }
  }
  for(const p of c.paths){
    const path='percorsi/'+p.id;
    voce(path,'Percorso',p.title);
    for(const n of p.direzione)unisci(path,dir(n),'Scelta','Percorso');
    if(p.decision)unisci(path,p.decision,'Scelta tecnica','Percorso');
    for(const s of p.steps){
      riferimenti(path,s);
      if(s.entity)unisci(path,s.entity,s.label,'Tappa di');
      if(s.gap)unisci(path,s.gap,'Verifica','Percorso');
    }
  }
  for(const [lista,prefix,tipo,index] of [
    [c.decisions,'realizza/decisioni/','Decisione tecnica','realizza/decisioni'],
    [c.issues,'contribuisci/','Questione','contribuisci'],
    [c.roadmap.tasks,'realizza/attivita/','Attività','realizza'],
    [c.procedures,'procedura/','Procedura'],
    [c.tests,'collaudo/','Collaudo','realizza/collaudi']
  ])for(const x of lista){
    const path=prefix+x.id;
    voce(path,tipo,x.title||x.name,x.id);
    if(index)unisci(path,index,'Registro',tipo);
    riferimenti(path,x);
    for(const t of x.targets||[])unisci(path,t,'Verifica','Collaudo');
    for(const s of x.sources||[])if(s.card)unisci(path,s.card,'Fonte','Questione');
  }
  for(const [k,t] of [['realizza/acquisti','Acquisti'],['connettori','Connettori'],['simula','Simulatore']])voce(k,'Indice',t);
  for(const x of dettagli(c)){
    voce(x.path,x.tipo,x.titolo,x.id);
    for(const k of x.link)unisci(x.path,k,'Riferimento',x.tipo);
  }
  for(const t of c.roadmap.tasks)for(const n of t.needs||[])if(n.acq)unisci(t.id,n.acq,n.optional?'Facoltativo':'Prerequisito','Attività collegata');
  voce('glossario','Indice','Glossario');
  for(const g of c.glossary){
    const path='glossario/'+g.term;
    voce(path,'Glossario',g.term);
    unisci(path,'glossario','Indice','Voce');
    for(const k of c.esempiGlossario[g.term])unisci(path,k,'Esempio','Termine');
  }
  for(const r of c.relations)unisci(r.fromId,r.toId,...REL_LABEL[r.type]);
  function collega(a,b,motivo){
    const x=indice.get(chiavi.get(a)||a),y=indice.get(chiavi.get(b)||b);
    if(!x||!y)throw Error('Riferimento assente '+a+' → '+b);
    if(x!==y&&!x.link.has(y.path))x.link.set(y.path,motivo);
  }
  for(const [a,b,f,r] of archi){collega(a,b,f);collega(b,a,r)}
  return indice;
}
