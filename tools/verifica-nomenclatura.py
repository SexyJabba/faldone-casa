"""Verifica di formato in sola lettura. Eseguire con Python 3."""
import csv
import json
import re
from pathlib import Path

base = Path(__file__).resolve().parent
docs = base if (base / 'prefissi.csv').exists() else base.parent / 'docs'
with (docs / 'prefissi.csv').open(encoding='utf-8') as f:
    serie = list(csv.DictReader(f))
minimi = {r['prefisso']: int(r['min_cifre']) for r in serie}


def codice(prefisso, numero):
    if prefisso not in minimi or type(numero) is not int or numero < 1:
        raise ValueError('Serie o progressivo non valido')
    valore = prefisso + str(numero).zfill(minimi[prefisso])
    if len(valore) > 6:
        raise ValueError('Serie esaurita')
    return valore


def normalizza(valore):
    m = re.fullmatch(r'([A-Za-z]{1,3})([0-9]+)', valore)
    if not m or len(valore) > 6:
        raise ValueError('Formato non valido')
    return codice(m[1].upper(), int(m[2]))


def verifica():
    if not serie or len(minimi) != len(serie):
        raise ValueError('Serie assenti o duplicate')
    for r in serie:
        p = r['prefisso']
        if not re.fullmatch('[A-Z]{1,3}', p) or not 1 <= minimi[p] <= 6-len(p):
            raise ValueError(r)
        massimo = 10 ** (6-len(p)) - 1
        if codice(p, 1) != r['primo'] or codice(p, massimo) != r['ultimo']:
            raise ValueError(r)
        for n in (0, massimo+1):
            try:
                codice(p,n)
            except ValueError:
                continue
            raise ValueError((p,n))
        for n in range(1, massimo+1):
            if normalizza(codice(p,n)) != codice(p,n):
                raise ValueError((p,n))
    if normalizza('ag1') != 'AG01' or normalizza('AG001') != 'AG01':
        raise ValueError('Errore di normalizzazione')
    print(len(serie), 'serie verificate')
    data = base.parent / 'data'
    if not (data / 'core.json').exists():
        return
    entities = json.loads((data / 'core.json').read_text(encoding='utf-8'))['entities']
    items = json.loads((data / 'inventory.json').read_text(encoding='utf-8'))['items']
    registrati = set()
    for e in entities:
        k = e['id']
        if re.fullmatch('[A-Z]+[0-9]+', k):
            if normalizza(k) != k or k in registrati:
                raise ValueError(k)
            registrati.add(k)
    print(len(registrati), 'identificativi esistenti già in formato')
    candidati = 0
    for item in items:
        m = re.fullmatch('INV-([0-9]+)', item['code'])
        if m:
            k = codice('I', int(m[1]))
            if k in registrati:
                raise ValueError('Conflitto ' + k)
            registrati.add(k)
            candidati += 1
    print(candidati, 'candidati inventario,', len(items)-candidati, 'da esaminare separatamente')


if __name__ == '__main__':
    verifica()
