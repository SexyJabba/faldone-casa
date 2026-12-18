// Verifica offline della copia pubblica. Lo stato locale viene sostituito solo dopo tutti i controlli.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const hash = value => createHash('sha256').update(value).digest('hex');

export function verifica(raw) {
  const {sha256,...m}=JSON.parse(raw);
  if(m.id!=='PRG-IDENTITA-DIGITALE' || hash(JSON.stringify(m))!==sha256) throw Error('Indice non valido');
  const ids=new Set();
  for(const {sha256,...s} of m.schede){
    if(ids.has(s.id) || s.link!==m.link+'/'+s.id || sha256!==hash(JSON.stringify(s))) throw Error('Scheda non valida');
    ids.add(s.id);
  }
  if(!ids.size) throw Error('Indice vuoto');
  return {...m,sha256};
}

export function importa(raw,file) {
  const nuovo=verifica(raw);
  if(existsSync(file)){
    const ultimo=verifica(readFileSync(file,'utf8'));
    if(ultimo.sha256===nuovo.sha256) return 'invariato';
    if(ultimo.revisione.localeCompare(nuovo.revisione,'it',{numeric:true})>=0) throw Error('Conflitto di revisione');
  }
  const tmp=file+'.'+process.pid+'.tmp';
  writeFileSync(tmp,raw,{flag:'wx'});
  renameSync(tmp,file);
  return 'aggiornato';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(importa(readFileSync(process.argv[2],'utf8'),process.argv[3]));
