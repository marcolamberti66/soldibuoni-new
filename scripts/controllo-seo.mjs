// Controllo SEO dopo la build: se fallisce, la build fallisce e il deploy non parte.
// Nasce dopo che guide e notizie sono sparite due volte dalle pagine dell'app.
// Controlla:
//  1. /casa, /guida e la home linkano tutte le guide; /casa e /notizie le ultime notizie;
//  2. ogni pagina indicizzabile ha un solo h1, un title e un canonical;
//  3. nessun link interno porta a una pagina che non esiste;
//  4. le sitemap non perdono URL rispetto al minimo in scripts/seo-minimi.json;
//  5. nessuna pagina noindex è in sitemap, e le pagine indicizzabili fatte da un modello (TARI, mutuo,
//     stipendio, affitto, dati per città) non superano il massimo in scripts/seo-minimi.json.
// Uso: node scripts/controllo-seo.mjs [cartella] (di default dist/client o dist).
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { GUIDE } from '../src/data/guide.js';
import { NOTIZIE } from '../src/data/notizie.js';

const arg = process.argv[2];
const radice = arg || (existsSync('dist/client/index.html') ? 'dist/client' : 'dist');
const minimi = JSON.parse(readFileSync(new URL('./seo-minimi.json', import.meta.url), 'utf8'));
const errori = [];
const leggi = (p) => readFileSync(join(radice, p), 'utf8');

function tutti(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) tutti(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
}

// 1. Guide e notizie raggiungibili
const ultime = NOTIZIE.slice(0, 4).map((n) => `/notizie/${n.slug}`);
const guide = GUIDE.map((g) => `/guida/${g.slug}`);
const richiesti = {
  'casa.html': [...guide, ...ultime, '/guida', '/notizie'],
  'guida.html': guide,
  'notizie.html': ultime,
  'index.html': ['/guida', '/notizie'],
};
for (const [pagina, link] of Object.entries(richiesti)) {
  if (!existsSync(join(radice, pagina))) { errori.push(`${pagina}: pagina mancante`); continue; }
  const html = leggi(pagina);
  for (const l of link) if (!html.includes(`href="${l}"`)) errori.push(`${pagina}: manca il link a ${l}`);
}

// 2 e 3. Struttura di ogni pagina e link interni
const pagine = tutti(radice);
const esiste = (path) => {
  const p = path.replace(/[#?].*$/, '').replace(/\/$/, '') || '/';
  if (p === '/') return true;
  return existsSync(join(radice, p + '.html')) || existsSync(join(radice, p)) || existsSync(join(radice, p, 'index.html'));
};
const redirect = readFileSync('netlify.toml', 'utf8').match(/from = "([^"]+)"/g)?.map((r) => r.slice(8, -1)) || [];
for (const file of pagine) {
  const rel = '/' + relative(radice, file).replace(/\\/g, '/');
  const html = readFileSync(file, 'utf8');
  const noindex = /name="robots" content="[^"]*noindex/.test(html);
  if (!noindex && !/^\/(404|offline)\.html$/.test(rel)) {
    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) errori.push(`${rel}: ${h1} h1 nell'HTML statico (serve 1)`);
    if (!/<title>[^<]+<\/title>/.test(html)) errori.push(`${rel}: title mancante`);
    if (!/rel="canonical"/.test(html)) errori.push(`${rel}: canonical mancante`);
  }
  for (const m of html.matchAll(/href="(\/[^"]*)"/g)) {
    const h = m[1];
    if (/^\/(_astro|api)\//.test(h) || /\.(png|ico|svg|webmanifest|xml|txt|js|css|pdf)$/.test(h)) continue;
    if (redirect.some((r) => r === h || (r.endsWith('*') && h.startsWith(r.slice(0, -1))))) continue;
    if (!esiste(h)) errori.push(`${rel}: link interno rotto ${h}`);
  }
}

// 4. Sitemap
let urlSitemap = 0;
let daModello = 0;
for (const f of readdirSync(radice).filter((f) => /^sitemap-.*-\d+\.xml$/.test(f))) {
  for (const [, url] of leggi(f).matchAll(/<loc>([^<]+)<\/loc>/g)) {
    urlSitemap++;
    const p = new URL(url).pathname.replace(/\/$/, '');
    if (/^\/(tari|mutuo|calcolo-stipendio|affitto-vs-mutuo|dati)\/./.test(p)) daModello++;
    const file = join(radice, (p || '/index') + '.html');
    // 5. Una pagina esclusa da Google in sitemap è un segnale contraddittorio.
    if (existsSync(file) && /name="robots" content="[^"]*noindex/.test(readFileSync(file, 'utf8'))) errori.push(`sitemap: ${p} è noindex`);
  }
}
if (urlSitemap < minimi.urlSitemap) errori.push(`sitemap: ${urlSitemap} URL, il minimo è ${minimi.urlSitemap}. Se le pagine sono state tolte apposta (con redirect), abbassa il minimo in scripts/seo-minimi.json.`);

if (daModello > minimi.maxDaModello) errori.push(`pagine da modello in sitemap: ${daModello}, il massimo è ${minimi.maxDaModello}. Prima di aggiungerne altre leggi "Pagine da modello" in ops/AGENTI.md.`);

const unici = [...new Set(errori)];
if (unici.length) {
  console.error(`\nControllo SEO: ${unici.length} problemi\n- ` + unici.slice(0, 60).join('\n- '));
  process.exit(1);
}
console.log(`Controllo SEO: ok (${pagine.length} pagine, ${urlSitemap} URL in sitemap, ${daModello} da modello, ${guide.length} guide, ${ultime.length} notizie in /casa)`);
