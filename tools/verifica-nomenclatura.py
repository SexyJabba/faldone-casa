"""Schema TT BB NN, edizione 2.0. Verifica in sola lettura con Python 3."""
import csv
import json
import re
from pathlib import Path

base = Path(__file__).resolve().parent
docs = base if (base / 'prefissi.csv').exists() else base.parent / 'docs'
with (docs / 'prefissi.csv').open(encoding='utf-8') as f:
    serie = list(csv.DictReader(f))
tipi = {r['tipo']: r['sigla'] for r in serie}
sigle = {r['sigla']: r['tipo'] for r in serie}


def codice(tipo, numero):
    if tipo not in tipi or type(numero) is not int or not 1 <= numero <= 99**2:
        raise ValueError('Tipo o progressivo non valido')
    b, n = divmod(numero-1, 99)
    return f'{tipo}{b+1:02d}{n+1:02d}'


def leggi(valore):
    if not isinstance(valore, str) or not re.fullmatch(r'[0-9]{6}|[0-9]{2} [0-9]{2} [0-9]{2}', valore):
        raise ValueError('Usare TTBBNN oppure TT BB NN')
    v = valore.replace(' ', '')
    tipo, b, n = v[:2], int(v[2:4]), int(v[4:])
    if tipo not in tipi or not b or not n:
        raise ValueError('Tipo ignoto o coppia nulla')
    return tipo, (b-1)*99+n


def verifica():
    if not serie or len(serie) != len(tipi) or len(serie) != len(sigle):
        raise ValueError('Serie assenti o duplicate')
    ambiti = {}
    for r in serie:
        t = r['tipo']
        if not re.fullmatch('[1-9]{2}', t) or ambiti.setdefault(t[0],r['ambito']) != r['ambito']:
            raise ValueError(r)
        for n in (0, 9802):
            try:
                codice(t,n)
            except ValueError:
                continue
            raise ValueError((t,n))
        for n in range(1,9802):
            if leggi(codice(t,n)) != (t,n):
                raise ValueError((t,n))
    for v in ('000101','110001','110100','11011','11 0101','11 01 010','M3'):
        try:
            leggi(v)
        except ValueError:
            continue
        raise ValueError(v)
    if codice('51',99) != '510199' or codice('51',100) != '510201' or leggi('42 03 07') != ('42',205):
        raise ValueError('Errore di posizione')
    print(len(tipi), 'tipi,', len(tipi)*9801,'codici verificati')
    data = base.parent / 'data'
    if not (data / 'core.json').exists():
        return
    entities = json.loads((data / 'core.json').read_text(encoding='utf-8'))['entities']
    items = json.loads((data / 'inventory.json').read_text(encoding='utf-8'))['items']
    candidati = []
    for e in entities:
        m = re.fullmatch('([A-Z]+)([0-9]+)', e['id'])
        if m and m[1] in sigle:
            candidati.append(codice(sigle[m[1]],int(m[2])))
    nodi = len(candidati)
    for item in items:
        m = re.fullmatch('INV-([0-9]+)', item['code'])
        if m:
            candidati.append(codice(sigle['I'],int(m[1])))
    if len(set(candidati)) != len(candidati):
        raise ValueError('Collisione fra candidati')
    print(nodi, 'entità e', len(candidati)-nodi, 'beni candidati senza collisioni')

if __name__ == '__main__':
    verifica()
