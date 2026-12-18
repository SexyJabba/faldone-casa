"""Verifica offline dell'edizione Direzione 1.0. Nessuna scrittura in Regia."""
import hashlib
import json
import sys
from pathlib import Path


def check(ok, error):
    if not ok:
        raise ValueError(error)


def records(raw, digest):
    check(hashlib.sha256(raw).hexdigest() == digest, 'Impronta inattesa')
    core = json.loads(raw)
    m = core['impresa']
    check(core['meta']['schemaVersion'] == 1 and m['edizione'] == 'Direzione 1.0', 'Versione inattesa')
    check(len(m['indici']) == 12 and len(m['proposte']) == len(m['decisioni']) == 26, 'Registro incompleto')
    check({n for *_, ids in m['indici'] for n in ids} == set(range(1,27)), 'Indice incompleto')
    out = {}
    for i, (key, area, title, text, test, route) in enumerate(m['proposte'], 1):
        d = m['decisioni'][key]
        check(key not in out and d['numero'] == f'{i:02}', 'Identità ambigua')
        check(d['scelta'] == {2:'C', 5:'D rivista', 16:'B'}.get(i, 'D'), 'Scelta inattesa')
        check(d['stato'] == 'approvata' and d['verifica'] == 'da eseguire', 'Stato incoerente')
        check(all((area, title, text, test, route, d['motivo'], d['ipotesiIniziale'])), 'Campo mancante')
        out[key] = dict(d, id=key, codice='DIR-'+d['numero'], area=area, titolo=title,
                        indirizzo=text, prova=test, percorso=route, fonte='#direzione/'+key,
                        build=core['meta']['build'], edizione=m['edizione'], sha256=digest)
    return out


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('Uso: python3 verifica-direzione.py core.json SHA256_ATTESO')
    data = Path(sys.argv[1]).read_bytes()
    print(json.dumps(records(data, sys.argv[2]), ensure_ascii=False, indent=2))
