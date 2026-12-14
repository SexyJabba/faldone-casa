// Flussi mensili incrementali. I parametri omessi escludono una voce dal perimetro.
const n = v => Number.isFinite(v) ? v : 0;
export const strategie = [
  'Realistico · parametri di base','Configurazione minima','Avvio progressivo',
  'Crescita autofinanziata','Ingresso di soci','Ingresso di investitori',
  'Espansione accelerata','Prudente','Ottimistico','Crisi'
];

export function proiezione(p, years=1, strategy=0) {
  const v = k => n(p[k]);
  let mezzi = v('mezzi'), cassa = v('capitale') + v('prestito');
  const soci = Array.from({length:8},(_,i)=>v('socio'+i));
  cassa += soci.reduce((a,b)=>a+b,0);
  const prezzo = v('prezzo'), riserva = v('riserva');
  const rate = v('durata'), quota = rate ? v('prestito')/rate : 0;
  let debito = v('prestito'), utileCum = 0, flusso = 0;
  const acquisti = [];
  return Array.from({length:12*years}, (_,i)=>{
    const mese = i+1, anno = Math.floor(i/12), gennaio = i%12===0;
    const ingresso = mese===v('ingresso');
    const apporto = ingresso ? strategy===4 ? v('nuovoSocio') : strategy===5 ? v('investitore') : 0 : 0;
    cassa += apporto;
    let nuovi = 0;
    if (gennaio && anno && strategy!==1) {
      nuovi = strategy===2 && anno%2===0 ? 0 : v('crescita') * (strategy===6 ? 2 : 1);
      if (strategy===3) nuovi = prezzo ? Math.max(0, Math.min(nuovi,Math.floor((cassa-riserva)/prezzo))) : 0;
      mezzi += nuovi;
    }
    const acquisto = prezzo*(i===0 ? Math.max(0,mezzi-v('conferiti')) : nuovi);
    const area = i===0 ? v('investimento')+v('avvio') : 0;
    acquisti.push(acquisto+area);
    const vita = v('vita')*12;
    const ammortamento = vita ? acquisti.slice(-vita).reduce((a,b)=>a+b,0)/vita : 0;
    const valore = acquisti.reduce((a,b,j)=>a+(b-(j===0?v('investimento')+v('avvio'):0))*(1-v('svalutazione')/100)**((mese-j)/12),0);
    const interesse = debito*v('tasso')/1200;
    const rimborso = Math.min(debito,quota);
    debito -= rimborso;
    const crisi = strategy===9 && mese<=v('mesiCrisi');
    const fattore = strategy===7 ? 1-v('variazione')/100 : strategy===8 ? 1+v('variazione')/100 : crisi ? 1-v('calo')/100 : 1;
    const attivi = Math.max(0,mezzi-v('fermi'));
    const ricavi = attivi*v('ricavo')*fattore*(1+v('trim'+Math.floor(i%12/3))/100);
    const fissi = v('affitto')+v('energia')+v('it')+v('partner')+v('extra')+v('amministrazione');
    const diretti = mezzi*(v('assicurazione')+v('manutenzione')+v('ricambi'))+(mese===v('evento')?v('guasto'):0);
    const costi = fissi+diretti+interesse+ammortamento;
    const utile = ricavi-costi;
    const netto = ricavi-fissi-diretti-interesse-rimborso-acquisto-area;
    cassa += netto;
    flusso += netto;
    utileCum += utile;
    return { mese,mezzi,attivi,ricavi,fissi,diretti,interesse,rimborso,ammortamento,acquisto,area,apporto,valore,costi,utile,utileCum,cassa,flusso,debito };
  });
}

// Formato dedicato all'esportazione di Campo e Cantiere. Non accetta formule o testo libero.
export function leggiCampo(csv) {
  const righe = csv.trim().split(/\r?\n/).map(x=>x.split(';').map(c=>c.replace(/^"|"$/g,'').trim()));
  const errore = new Error('Serve il CSV dei risultati di Campo e Cantiere.');
  if(righe.shift()?.join(';')!=='Anno;Fatturato edile;Netto edile;Netto agricolo;Netto al mese;Quota agricola'|| !righe.length || righe.length>100) throw errore;
  return righe.map(r=>{
    const euro = s=>{
      const raw = s?.replace(/[\s€]/g,'').replace('−','-');
      if(!raw || !/^-?\d+(\.\d{3})*(,\d+)?$/.test(raw)) throw errore;
      const val = Number(raw.replaceAll('.','').replace(',','.'));
      if (!Number.isFinite(val)) throw errore;
      return val;
    };
    if (!/^\d{4}$/.test(r[0]) || r.length!==6) throw errore;
    return {anno:r[0],edile:euro(r[2]),agricolo:euro(r[3]),mese:euro(r[4])};
  });
}
