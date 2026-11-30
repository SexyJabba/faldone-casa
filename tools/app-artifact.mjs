#!/usr/bin/env node
// Il Faldone come app nell'Artifact privato di Claude (da aprire nell'app Claude sul Mac o su claude.ai).
//   node tools/app-artifact.mjs /cartella/di/uscita
// Raccoglie la versione interattiva già generata (index.html, app/, data/, assets/, foto dell'inventario) in una
// cartella da pubblicare: la pagina è faldone-app.html, gli altri file si pubblicano accanto con lo stesso percorso.
// L'Artifact non esegue service worker, non scarica file e non chiama altri siti: le pagine fuori dall'app
// (schede statiche, Faldone stampabile, Officina, Scout, PDF) si aprono sul sito pubblico.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(process.argv[2] || '');
if (!process.argv[2]) { console.error('Uso: node tools/app-artifact.mjs /cartella/di/uscita'); process.exit(1); }
const SITE = `https://${readFileSync(join(ROOT, 'CNAME'), 'utf8').trim()}/`;
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
rmSync(OUT, { recursive: true, force: true });
const files = [];
const put = (rel) => { const to = join(OUT, rel); mkdirSync(dirname(to), { recursive: true }); copyFileSync(join(ROOT, rel), to); files.push(rel); };

for (const d of ['app', 'data', 'assets']) for (const f of walk(join(ROOT, d))) {
  const rel = f.slice(ROOT.length + 1);
  if (rel === 'data/offline-manifest.json' || rel.startsWith('assets/icons/')) continue;
  put(rel);
}
// foto dell'inventario citate dai dati
const photos = new Set();
for (const f of ['data/inventory.json', 'data/core.json']) for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(/"(04_Sorgenti\/[^"]+\.(?:jpe?g|png|webp))"/g)) photos.add(m[1]);
for (const p of [...photos].sort()) if (existsSync(join(ROOT, p))) put(p);

// la pagina: il guscio della versione interattiva senza intestazioni di documento, CSP, manifest e versioni nei collegamenti
const shell = readFileSync(join(ROOT, 'index.html'), 'utf8');
const head = shell.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<meta charset[^>]*>|<meta name="viewport"[^>]*>|<meta http-equiv[^>]*>|<link rel="manifest"[^>]*>|<link rel="apple-touch-icon"[^>]*>|<meta name="apple-mobile-web-app-title"[^>]*>|<link rel="modulepreload"[^>]*>|<meta name="theme-color"[^>]*>/g, '')
  .replace(/<title>[^<]*<\/title>/, '<title>Il Faldone</title>');
const body = shell.match(/<body>([\s\S]*?)<\/body>/)[1];
const out = `${head}
<script>
// Collegamenti a pagine fuori dall'app: si aprono sul sito pubblico del Faldone.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  var h = a.getAttribute('href');
  if (!h || h.charAt(0) === '#' || /^(https?:|mailto:|tel:|data:|blob:)/.test(h)) return;
  a.setAttribute('href', ${JSON.stringify(SITE)} + h.replace(/^\\.\\//, ''));
  a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
}, true);
</script>
${body}`.replace(/\?v=[0-9a-f]+/g, '');
writeFileSync(join(OUT, 'faldone-app.html'), out);
writeFileSync(join(OUT, 'files.json'), JSON.stringify(files));
const size = files.reduce((n, f) => n + statSync(join(OUT, f)).size, 0);
console.log(`App per Artifact: ${files.length} file, ${(size / 1048576).toFixed(1)} MB, in ${OUT}`);
