// Navigazione laterale: una sola definizione, usata dalla pagina generata (tools/lib/static.mjs) e dall'app.
// Ogni voce: [rotta, etichetta, icona, espressione che riconosce le pagine a cui appartiene].
import { icon, esc, href } from '../ui.js';

export const NAV = [
  { items: [
    ['', 'Panoramica', 'home', '^$'],
    ['quadro','Quadro generale','atlas','^quadro$'],
    ['legami','Collegamenti','atlas','^legami$'],
    ['storie','Da dove cominciare','path','^storie$'],
    ['direzione', 'Archivio di direzione', 'docs', '^direzione'],
    ['esplora', 'Indice del progetto', 'explore', '^esplora$'],
    ['presenta?t=visite', 'Visite guidate', 'explore', '^presenta'],
  ] },
  { title: 'Sistema', items: [
    ['mondi/casa', 'Casa e domotica', 'home', '^mondi/(casa|vito/camper)|^ambito/casa$'],
    ['ambito/sala-server', 'Sala server', 'server', '^ambito/sala-server$'],
    ['mondi/lavoro', 'Laboratorio esterno', 'lab', '^mondi/(lavoro|vito(?!/camper))|^ambito/laboratorio$'],
    ['esplora/dati', 'Dati e copie', 'data', '^esplora/dati'],
  ] },
  { title: 'Impresa', items: [
    ['impresa', 'Idee e opportunità', 'explore', '^impresa($|/idee)'],
    ['impresa/filiali', 'Sei filiali', 'lab', '^impresa/filiali'],
    ['impresa/persone', 'Clienti e collaboratori', 'people', '^impresa/persone'],
    ['impresa/sedi', 'Locali e automazioni', 'home', '^impresa/sedi'],
    ['impresa/app', 'App e migrazione', 'build', '^impresa/app'],
  ] },
  { title: 'Consultazione', items: [
    ['quadro/rete','Rete e consumi','server','^quadro/rete$'],
    ['mappa', 'Mappa relazionale', 'map', '^mappa'],
    ['servizi', 'Catalogo servizi', 'service', '^servizi$'],
    ['inventario', 'Inventario', 'box', '^inventario|^ambito/inventario$'],
    ['documenti', 'Schede', 'docs', '^documenti$'],
    ['emergenza', 'Guasti e recupero', 'fix', '^emergenza|^procedura/'],
  ] },
  { title: 'Progetti e mobilità', items: [
    ['percorsi/regia-ia', 'Regia 1.0 e IA locale', 'lab', '^percorsi/regia-ia$'],
    ['flottalab','FlottaLab','van','^flottalab'],
    ['ambito/vito', 'Vito · lavoro e camper', 'van', '^ambito/vito$'],
  ] },
  { title: 'Infrastruttura', items: [
    ['impianti', 'Impianti di casa', 'plug', '^impianti'],
    ['esplora/macchine', 'Macchine', 'server', '^esplora/macchine'],
    ['esplora/rete', 'Rete', 'network', '^esplora/rete'],
    ['esplora/rack', 'Rack e porte', 'rack', '^esplora/rack'],
    ['esplora/postazioni', 'Postazioni e client', 'lab', '^esplora/postazioni'],
    ['esplora/servizi', 'Indice dei servizi', 'service', '^esplora/servizi'],
    ['mondi/persone', 'Persone e accessi', 'people', '^mondi/persone|^ambito/terzi$'],
    ['connettori', 'Connettori', 'network', '^connettori'],
  ] },
  { title: 'Realizzazione', items: [
    ['realizza', 'Roadmap', 'build', '^realizza$|^realizza/attivita'],
    ['realizza/decisioni', 'Decisioni', 'check', '^realizza/decisioni'],
    ['realizza/acquisti', 'Acquisti', 'van', '^realizza/acquisti'],
    ['realizza/collaudi', 'Collaudi', 'kit', '^realizza/collaudi'],
    ['contribuisci', 'Questioni aperte', 'people', '^contribuisci'],
  ] },
  { title: 'Analisi e simulazione', items: [
    ['simula', 'Simulatore guasti', 'sim', '^simula'],
    ['costi', 'Costi ed energia', 'bolt', '^costi'],
    ['atlante', 'Atlante delle funzioni', 'atlas', '^atlante'],
    ['percorsi', 'Mappa dei progetti e percorsi', 'path', '^percorsi(?!/regia-ia)'],
  ] },
  { title: 'Fonti e manuali', items: [
    ['glossario', 'Glossario', 'bulb', '^glossario'],
    ['documenti/revisioni', 'Revisioni e fonti', 'file', '^documenti/revisioni'],
    ['documenti/stampa', 'Faldone stampabile', 'file', '^documenti/stampa'],
    ['documenti/download', 'Download', 'offline', '^documenti/download'],
    ['guida', 'Come si usa', 'explore', '^guida'],
  ] },
  { title: 'App personali', items: [
    ['officina/', 'Officina del Vito', 'van', '^$a'],
    ['scout/', 'Lo Scout', 'explore', '^$a'],
  ] },
  { title: 'Su questo dispositivo', items: [
    ['riservato', 'Area riservata', 'lock', '^riservato'],
    ['preferiti', 'Preferiti e dati locali', 'star', '^preferiti'],
  ] },
];
const ITEMS = NAV.flatMap((g) => g.items);
const KIND_ROUTE = { node: 'esplora/macchine', service: 'esplora/servizi', dataset: 'esplora/dati', storage: 'esplora/dati', copy: 'esplora/dati', network: 'esplora/rete', device: 'esplora/rete', place: 'esplora', cluster: 'esplora/macchine' };

/** La voce della barra a cui appartiene una pagina. kindOf: tipo di un elemento del modello; isCard: è il codice di una scheda. */
export function navRouteFor(path, { kindOf = () => null, isCard = () => false } = {}) {
  if (path.startsWith('e/')) return KIND_ROUTE[kindOf(path.slice(2))] || 'esplora';
  if (isCard(path)) return 'documenti';
  const hit = ITEMS.find(([, , , m]) => new RegExp(m).test(path));
  return hit ? hit[0] : null;
}

/** Marcatura della barra laterale. Senza JavaScript restano collegamenti normali. */
export function sidebarHtml({ revision = '' } = {}) {
  return `<a class="brand" href="#"><span class="mark" aria-hidden="true">${icon('atlas')}</span><span><strong>Il Faldone</strong><small>Rinaldi Build · ${revision}</small></span></a>
<nav class="side-nav" aria-label="Navigazione principale">${NAV.map((g, i) => `<div class="side-group"${g.title ? ` role="group" aria-labelledby="sg-${i}"` : ''}>${g.title ? `<p class="side-h" id="sg-${i}">${g.title}</p>` : ''}${g.items.map(([r, l, ic]) => (r.endsWith('/') ? `<a href="${r}">${icon(ic)}<span>${l}</span></a>` : `<a href="#${r}" data-side="${r}">${icon(ic)}<span>${l}</span></a>`)).join('')}</div>`).join('')}</nav>`;
}

export function indexSection(title, items) {
  return `<section><h2>${esc(title)}</h2>${items.map(([route, label, glyph]) =>
    `<a href="${href(route)}">${icon(glyph)}<span>${esc(label)}</span>${icon('arrow')}</a>`).join('')}</section>`;
}
