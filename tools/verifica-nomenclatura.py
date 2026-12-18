"""Verifica e consultazione del catalogo 4.0. Python 3, nessuna dipendenza."""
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


italiani = {}
brevi = {}
basi = {}
percorsi = {}
for r in leggi('codici-italiani.csv'):
    k, lungo, breve = r['base'], r['percorso'], r['breve']
    if (k not in rami or len(k) != 6 or k in italiani
            or not re.fullmatch('[A-Z]+(-[A-Z]+){3}', lungo)
            or not re.fullmatch('[A-Z]+(-[A-Z]+){1,2}', breve)
            or breve.split('-')[0] != lungo.split('-')[0]):
        raise ValueError(r)
    for i, n in enumerate((2,3,4,6),1):
        ramo = '-'.join(lungo.split('-')[:i])
        if percorsi.setdefault(k[:n],ramo) != ramo or basi.setdefault(ramo,k[:n]) != k[:n]:
            raise ValueError('Ramo ambiguo ' + ramo)
    italiani[k], brevi[k] = lungo, breve
for k, breve in brevi.items():
    if breve in basi:
        raise ValueError('Sigla ambigua ' + breve)
    basi[breve] = k
if set(italiani) != {k for k in rami if len(k)==6}:
    raise ValueError('Traduzione mancante')


def traduci(testo):
    """Restituisce riferimento tecnico, percorso italiano e codice da etichetta."""
    t = testo.strip().upper().replace(',', '.').replace('×', 'X')
    if t[:1].isdigit():
        k, extra = t[:6], t[6:]
    else:
        parti = t.split('-')
        for n in (4,3,2):
            pref = '-'.join(parti[:n])
            k = basi.get(pref, '')
            if len(k) == 6:
                extra = t[len(pref):]
                break
        else:
            raise ValueError('Sigla sconosciuta')
        if k == '541101' and extra and not extra.startswith('-N'):
            m = re.fullmatch(rf'-(LEGNO|METALLO)-({misura})X({misura})(.*)', extra)
            if not m:
                raise ValueError('Indicare impiego e misure della vite')
            extra = f'-{m[1][:3]}-D{m[2]}-L{m[3]}{m[4]}'
    decodifica(k + extra)
    suffisso = extra
    if k == '541101' and extra and not extra.startswith('-N'):
        m = re.fullmatch(rf'-(LEG|MET)-D({misura})-L({misura})(.*)', extra)
        uso = 'LEGNO' if m[1]=='LEG' else 'METALLO'
        suffisso = f'-{uso}-{m[2]}x{m[3]}{m[4]}'
    return k+extra, italiani[k]+suffisso, brevi[k]+suffisso


def verifica():
    voci = [k for k in rami if len(k) == 6]
    for k in voci:
        for codice in (k,k+'-N100-R2'):
            for etichetta in traduci(codice):
                if traduci(etichetta)[0] != codice:
                    raise ValueError(etichetta)
        decodifica(k + '-N100-R2')
    for s in ['541101-LEG-D2.5-L25','541101-LEG-D2.5-L35','541101-MET-D2.5-L25-V2',
              '571101-V3-N8','421101-N17','341101-N4','611102-N27-R2','741101-N128-R3']:
        for etichetta in traduci(s):
            if traduci(etichetta)[0] != s:
                raise ValueError(etichetta)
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
        codice, percorso, breve = traduci(s)
        print(breve, percorso, codice, ' → '.join(decodifica(codice)), sep=' | ')
