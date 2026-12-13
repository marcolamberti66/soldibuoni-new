import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import netlify from '@astrojs/netlify';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { TASSI } from './src/data/tassi.js';
// L'inflazione della casa si aggiorna ogni mese: le pagine /dati cambiano con lei.
const INFLAZIONE_CASA = JSON.parse(readFileSync('./src/data/inflazione-casa.json', 'utf8'));

// Data di modifica reale per ogni pagina (Google ignora le date se cambiano a ogni build).
const DATE = { '/': '2026-12-13', '/casa': '2026-12-13', '/app-spese-casa': '2026-12-13', '/controlla-bolletta': '2026-12-08', '/scadenze-casa': '2026-12-08', '/metodo': '2026-12-09', '/quanto-costa': '2026-12-01', '/strumenti': '2026-11-26',
  '/guida': '2026-11-30', '/bollette': '2026-11-30', '/tasse-casa': '2026-11-30', '/costi-casa': '2026-12-09', '/tassi-mutui': '2026-12-09', '/spese-acquisto-casa': '2026-12-09', '/famiglia': '2026-11-27',
  '/tari': '2026-11-27', '/calcolo-stipendio': '2026-12-01', '/mutuo': '2026-12-09', '/affitto-vs-mutuo': '2026-12-08', '/chi-siamo': '2026-12-09' };
for (const f of readdirSync('./src/pages/guida')) {
  const m = readFileSync(`./src/pages/guida/${f}`, 'utf8').match(/aggiornato="(\d{4}-\d{2}-\d{2})"/);
  if (m) DATE['/guida/' + f.replace('.astro', '')] = m[1];
}
for (const f of readdirSync('./src/pages/notizie')) {
  const m = readFileSync(`./src/pages/notizie/${f}`, 'utf8').match(/aggiornato="(\d{4}-\d{2}-\d{2})"/);
  if (m) DATE['/notizie/' + f.replace('.astro', '')] = m[1];
}
// L'indice delle notizie cambia con l'ultima notizia pubblicata.
DATE['/notizie'] = Object.entries(DATE).filter(([p]) => p.startsWith('/notizie/')).map(([, d]) => d).sort().pop();
// Le pagine che mostrano i tassi del mese cambiano davvero quando cambia TASSI: la data è la più
// recente tra l'ultima modifica del testo e l'aggiornamento dei tassi.
const piuRecente = (...d) => d.filter(Boolean).sort().pop();
for (const p of ['/', '/mutuo', '/affitto-vs-mutuo', '/tassi-mutui']) DATE[p] = piuRecente(DATE[p], TASSI.aggiornato);
const dataPer = (p) => DATE[p] || (p.startsWith('/tari/') ? '2026-11-27'
  : /^\/affitto-vs-mutuo\//.test(p) ? piuRecente('2026-12-01', TASSI.aggiornato)
  : /^\/mutuo\/stipendio-/.test(p) ? piuRecente('2026-12-09', TASSI.aggiornato)
  : /^\/mutuo\//.test(p) ? piuRecente('2026-11-30', TASSI.aggiornato)
  : /^\/calcolo-stipendio\//.test(p) ? '2026-11-30'
  : /^\/dati(\/|$)/.test(p) ? piuRecente('2026-12-13', INFLAZIONE_CASA.generato) : undefined);

// Su Netlify usa l'adapter Netlify; in locale/StackBlitz l'adapter Node.
const isNetlify = process.env.NETLIFY;

export default defineConfig({
  site: 'https://soldibuoni.it',
  // Pagine statiche di default (CDN, LCP basso); solo le route /api/* girano on-demand.
  output: 'static',
  adapter: isNetlify ? netlify() : node({ mode: 'standalone' }),
  // URL senza barra finale, come il sito li ha sempre avuti (niente redirect, niente duplicati).
  trailingSlash: 'never',
  build: { inlineStylesheets: 'auto', format: 'file' },
  integrations: [
    react(),
    sitemap({
      filter: (url) => !/\/(api|offline|statistiche|widget|calendario)(\/|$)/.test(url),
      changefreq: 'weekly',
      // Una sitemap per tipo di pagina: in Search Console si vede quale gruppo viene indicizzato.
      chunks: {
        notizie: (item) => (/^\/notizie(\/|$)/.test(new URL(item.url).pathname) ? item : undefined),
        guide: (item) => (/\/(guida|bollette|tasse-casa|costi-casa|famiglia)(\/|$)/.test(new URL(item.url).pathname) ? item : undefined),
        citta: (item) => (/^\/tari(\/|$)/.test(new URL(item.url).pathname) ? item : undefined),
        dati: (item) => (/^\/dati(\/|$)/.test(new URL(item.url).pathname) ? item : undefined),
        calcolatori: (item) => (/^\/(mutuo|affitto-vs-mutuo|calcolo-stipendio|tassi-mutui|spese-acquisto-casa)(\/|$)/.test(new URL(item.url).pathname) ? item : undefined),
      },
      serialize(item) {
        const u = item.url.replace(/\/$/, '') || item.url;
        const p = new URL(u).pathname;
        item.url = u;
        const d = dataPer(p || '/');
        if (d) item.lastmod = d;
        item.priority = p === '' || p === '/' ? 1.0 : /^\/(casa|app-spese-casa|guida|notizie|bollette|tasse-casa|costi-casa|famiglia|tari|dati)$/.test(p) ? 0.9 : /^\/(guida|tari)\//.test(p) ? 0.8 : /^\/notizie\//.test(p) ? 0.7 : /^\/(mutuo|affitto-vs-mutuo|calcolo-stipendio)\//.test(p) ? 0.5 : 0.7;
        return item;
      },
    }),
  ],
});
