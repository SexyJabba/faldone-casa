import {simulate,diff} from './sim.js';
import {energyTotals} from './energy.js';

export function confronto(idx, spenti, tariffa) {
  const {core}=idx;
  const apparati=core.entities.filter(e=>['node','device','network'].includes(e.kind));
  const esclusi=new Set(apparati.filter(e=>spenti.includes(e.id)).map(e=>e.id));
  const prima=simulate(idx,{});
  // Il motore gestisce le interruzioni di alimentazione come guasti.
  const events=[...esclusi].map(id=>({id,type:['GRID','PS-RACK'].includes(id)?'fail':'off'}));
  const dopo=simulate(idx,{events});
  const param=['fail','off'].map(type=>[type==='fail'?'f':'o',events.filter(e=>e.type===type).map(e=>e.id).join(',')])
    .filter(([,ids])=>ids).map(([k,ids])=>k+'='+ids).join('&amp;');
  const servizi=core.entities.filter(e=>e.kind==='service').map(e=>e.id);
  const variazioni=diff(prima,dopo,servizi);
  const profili=core.energy.profiles;
  const base=energyTotals(profili,tariffa);
  const scenario=energyTotals(profili.map(p=>esclusi.has(p.id)?{...p,hoursOn:0,hoursLoad:0}:p),tariffa);
  const senzaProfilo=[...esclusi].filter(id=>!profili.some(p=>p.id===id));
  return {param,apparati,esclusi,prima,dopo,servizi,variazioni,base,scenario,senzaProfilo};
}

export const ambiti = ['direzione','casa','sistemi','sedi','impresa','persone','beni','progetti','energia','ricerca','biblioteca','storia'];
export const stati=['In esame','In corso','In attesa','Sospeso','Concluso'];
export const prefisso='__quadro/';
export function segnalibri(notes) {
  const righe=[];
  for(const [k,v] of Object.entries(notes)){
    if(!k.startsWith(prefisso))continue;
    try{
      const s=JSON.parse(v.text);
      if(ambiti.includes(s.area)&&stati.includes(s.stato)&&typeof s.titolo==='string'&&typeof s.passo==='string'&&typeof s.data==='string')
        righe.push({...s,key:k});
    }catch{ /* Ignora appunti incompatibili. */ }
  }
  return righe.sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999'));
}

// Tutti i tempi sono in minuti. Il costo iniziale si conta una sola volta.
export function tempo(prima,dopo,volte,preparazione){
  const singolo=prima-dopo;
  const annuo=volte*12;
  return {prima:prima*annuo,dopo:dopo*annuo+preparazione,
    saldo:singolo*annuo-preparazione,
    pareggio:singolo>0&&volte>0?Math.ceil(preparazione/singolo):null};
}
