"""Verifica e consultazione del catalogo 3.0. Python 3, nessuna dipendenza."""
import csv
import re
import sys
from pathlib import Path

base = Path(__file__).resolve().parent
docs = base if (base / 'prefissi.csv').exists() else base.parent / 'docs'


def leggi(nome):
    with (docs / nome).open(encoding='utf-8') as f:
        return list(csv.DictReader(f))


def albero():
    rami, sigle, nomi = {}, set(), {}
    for r in leggi('prefissi.csv'):
        t = r['tipo']
        if (not re.fullmatch('[0-9]{2}', t) or t == '00' or t in rami
                or not r['sigla'] or r['sigla'] in sigle or not r['descrizione'].strip()):
            raise ValueError(r)
        sigle.add(r['sigla'])
        rami[t] = r['descrizione']
    tipi = set(rami)
    usati = set()
    for r in leggi('classi.csv'):
        k = r['base']
        if (not re.fullmatch('[0-9]{2}[1-9]{2}[0-9]{2}', k) or k[-2:] == '00'
                or k[:2] not in tipi or k in rami):
            raise ValueError(r)
        usati.add(k[:2])
        for i,j,campo in [(2,3,'categoria'), (3,4,'sottocategoria'), (4,6,'voce')]:
            nome = r[campo].strip()
            chiave = (k[:i], nome.casefold())
            if (not nome or rami.setdefault(k[:j], nome) != nome
                    or nomi.setdefault(chiave, k[:j]) != k[:j]):
                raise ValueError('Percorso ambiguo ' + k)
    if not tipi or tipi != usati:
        raise ValueError('Tipi mancanti o privi di voci')
    return rami


rami = albero()
misura = r'(?:[1-9][0-9]*(?:\.[0-9]*[1-9])?|0\.[0-9]*[1-9])'
vite = rf'-(LEG|MET)-D({misura})-L({misura})(?:-V(?:[2-9]|[1-9][0-9]+))?'
finale = r'(?:-N[1-9][0-9]*(?:-R[1-9][0-9]*)?)?'


def decodifica(testo):
    k, extra = testo[:6], testo[6:]
    if k not in rami or len(k) != 6:
        raise ValueError('Base sconosciuta')
    variante = vite if k == '541101' else r'-V[1-9][0-9]*'
    if not re.fullmatch('(?:' + variante + ')?' + finale, extra):
        raise ValueError('Suffisso non valido')
    return [rami[k[:i]] for i in (2,3,4,6)] + ([extra[1:]] if extra else [])


def verifica():
    voci = [k for k in rami if len(k) == 6]
    for k in voci:
        decodifica(k)
        decodifica(k + '-N100-R2')
    for s in ['541101-LEG-D2.5-L25','541101-LEG-D2.5-L35','541101-MET-D2.5-L25-V2',
              '571101-V3-N8','421101-N17','341101-N4','611102-N27-R2','741101-N128-R3']:
        decodifica(s)
    for s in ['5411', '541100', '541101-V1', '541101-LEG-D0-L25','541101-LEG-D2.50-L25',
              '541101-LEG-D2.5-L25-V1','611102-LEG-D2-L25','611102-R2','421101-N01',
              '741101-N1-R0','541101-', '000000']:
        try:
            decodifica(s)
        except ValueError:
            continue
        raise ValueError('Accettato per errore ' + s)
    print(sum(len(k) == 2 for k in rami), 'tipi,', len(voci), 'voci e controlli dei suffissi superati')


if __name__ == '__main__':
    verifica()
    for s in sys.argv[1:]:
        print(s, ' → '.join(decodifica(s)))
