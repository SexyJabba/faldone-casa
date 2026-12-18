import {dailyKwh} from './energy.js';

// Descrizioni di progetto condivise dall'indice, dalla ricerca e dalle singole viste.
export function dettagli(c){
  const righe=[];
  const aggiungi=(id,tipo,titolo,descrizione,campi,link)=>{
    righe.push({id,path:'dettaglio/'+id,tipo,titolo,descrizione,campi,link});
  };
  const destinazioni={
    'A44-01':['M2','M6'],'A44-02':['M1'],'A44-03':['M2','M3','M4'],'A44-04':['M4','M6','SW'],
    'A44-05':['M5','M6'],'A44-06':['ST-RDX','CP-RDX'],'A44-07':[],'A44-08':['ST-P310'],'A44-09':['SW']
  };
  for(const a of c.acquisitions){
    aggiungi(a.id,'Acquisto',a.item,a.target,[
      ['Quantità',a.qty],['Importo riportato',a.amount==null?'n.d.':a.amount.toLocaleString('it-IT',{style:'currency',currency:'EUR'})],
      ['Stato',a.state],['Riscontro',a.detail],
      ['Prima dell’assegnazione','Confronta codice, quantità e destinazione con il registro. Una spesa registrata non certifica la messa in servizio.']
    ],['realizza/acquisti','REV3-ACQ','direzione/riuso',...destinazioni[a.id]]);
  }
  for(const x of c.connectors){
    aggiungi(x.id,'Connettore',x.source,x.purpose,[
      ['Dati in lettura',x.reads.join(' · ')],['Intervallo',x.everyS+' s'],['Limite di attesa',x.timeoutS+' s'],
      ['Validità della copia',x.cacheS+' s'],['Dato scaduto dopo',x.staleAfterS+' s'],
      ['Regole',[x.readOnly?'Sola lettura':'Scrittura prevista',x.wakesNodes?'Risveglio previsto':'Nessun risveglio'].join(' · ')],
      ['Implementazione',x.implemented],['In caso di ritardo','Controlla la data del campione. Una lettura scaduta non dimostra lo stato attuale del servizio.']
    ],['connettori','direzione/tech',...x.entities]);
  }
  for(const p of c.profiles){
    aggiungi('uso-'+p.id,'Uso del Vito',p.title,p.summary,[
      ...p.steps.map((s,i)=>['Passo '+(i+1),s]),['Senza rete',p.offline],['Energia',p.energy]
    ],['ambito/vito','C1','VITO-KIT','mondi/vito/'+(p.id==='offline'?'viaggio':p.id),'collaudo/T-VITO']);
  }
  for(const p of c.energy.profiles){
    const value=dailyKwh(p).value;
    aggiungi('consumo-'+p.id,'Consumo',p.label,'Profilo giornaliero di progetto',[
      ['A riposo',p.idleW+' W'],['Sotto carico',p.loadW+' W'],['Accensione',p.hoursOn+' ore al giorno, di cui '+p.hoursLoad+' sotto carico'],
      ['Energia stimata',value===null?'n.d.':value.toLocaleString('it-IT',{maximumFractionDigits:4})+' kWh al giorno'],
      ['Confronto','Confronta la stima con una lettura dello stesso intervallo. Nel simulatore puoi cambiare potenze, ore e tariffa.']
    ],['costi','quadro/rete','direzione/energia','collaudo/T-ENERGIA',p.id==='CL'?'esplora/postazioni':p.id]);
  }
  for(const sc of c.scenarios){
    aggiungi('scenario-'+sc.id,'Scenario',sc.title,sc.text,[
      ['Come leggerlo','Il simulatore confronta lo stato dei servizi con la configurazione iniziale. Controlla la causa di ogni variazione e le condizioni per il recupero.']
    ],['simula','quadro/rete',...sc.events.map(e=>e.id)]);
  }
  return righe;
}
