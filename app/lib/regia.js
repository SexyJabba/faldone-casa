import {DAYS_MONTH} from './energy.js';

// Proiezione esplicita: nessun testo, identificativo o allegato lascia il lettore.
export function aggrega(o){
 const elenco=Array.isArray;
 if(o?.formato==='flottalab-storia' && o.versione===1 && elenco(o.decisioni) && elenco(o.accordo?.p?.cars)){
  const e=o.esito;
  if(e?.turns===o.decisioni.length && e.turns<=20 && e.months===3*e.turns &&
     (e.turns===0 || [e.cash,e.low,e.belowReserve].every(Number.isFinite) && e.belowReserve>=0 && e.belowReserve<=1))
   return {tipo:'storia',turni:e.turns,mezzi:o.accordo.p.cars.length,cassa:e.turns?e.cash:null,minimo:e.turns?e.low:null,rischio:e.turns?e.belowReserve:null};
 }
 if(o?.app==='vito-officina' && [o.state?.inventario,o.state?.lavori,o.state?.spese].every(elenco))
  return {tipo:'vito',beni:o.state.inventario.length,lavori:o.state.lavori.length,spese:o.state.spese.length};
 if(elenco(o?.stored)&&elenco(o.pending))
  return {tipo:'diagnosi',memorizzati:o.stored.length,pendenti:o.pending.length,permanenti:elenco(o.permanent)?o.permanent.length:null};
 if(o?.cmd==='1802FF00'&&elenco(o.list)&&o.count===o.list.length)
  return {tipo:'diagnosi',rilevati:o.count};
 throw Error('Formato o versione non riconosciuti');
}

export function confronto(p){
 const {mezzi,ricavo,capitale,fissi,fermi,giorni,preventivo,alternativa,attesa,trimestre}=p;
 if(!Object.values(p).every(x=>Number.isFinite(x)&&x>=0&&x<=1e9)||
 ![mezzi,fermi,giorni,attesa,trimestre].every(Number.isInteger)||!mezzi||fermi>mezzi||!fermi||giorni>30||attesa>30||trimestre<1||trimestre>20)return null;
 const ordinario=3*(mezzi*ricavo-fissi);
 return [[0,0],[giorni,preventivo],[attesa,alternativa]].map(([durata,costo])=>{
  const perso=fermi*ricavo*durata/DAYS_MONTH;
  const totale=costo+perso;
  const serie=Array.from({length:21},(_,i)=>capitale+i*ordinario-(i>=trimestre?totale:0));
  return {perso,costo,totale,serie,minimo:Math.min(...serie),negativo:serie.findIndex(x=>x<0)};
 });
}
