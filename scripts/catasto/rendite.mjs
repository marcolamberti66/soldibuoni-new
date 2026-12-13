// ─────────────────────────────────────────────────────────────
// Rendita catastale media al metro quadro delle abitazioni nei comuni
// capoluogo, dalle Statistiche catastali dell'Agenzia delle Entrate (tabelle
// CSV per provincia e capoluogo). Scrive src/data/rendite-capoluoghi.js.
// Non modificare a mano il file.
//
// Uso:   NODE_USE_ENV_PROXY=1 node scripts/catasto/rendite.mjs 2025 "9 luglio 2026"
//        (anno dei dati, al 31 dicembre; data di pubblicazione del rapporto)
// Serve: unzip nel PATH.
//
// Abitazioni: categorie A/2, A/3, A/4, A/5, A/6, A/7 (escluse le abitazioni di
// lusso A/1, A/8, A/9, gli uffici A/10 e gli alloggi tipici A/11).
// Rendita al m²: NOSTRO CALCOLO, rendita totale divisa per la superficie
// catastale totale delle stesse unità. Le tabelle usano le province catastali:
// Monza, Fermo, Andria, Barletta, Trani e Carbonia non hanno una riga propria.
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const [anno, pubblicato] = [Number(process.argv[2]), process.argv[3]];
if (!(anno > 2020) || !pubblicato) { console.error('Uso: node scripts/catasto/rendite.mjs 2025 "9 luglio 2026"'); process.exit(1); }
const PAGINA = 'https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/pubblicazioni/statistiche-catastali';
const ZIP = `https://www.agenziaentrate.gov.it/portale/documents/d/guest/tabelle${anno}`;
// Sigle delle province catastali diverse da quelle attuali.
const SIGLA = { FC: 'FO', PU: 'PS' };
const CATEGORIE = ['A02', 'A03', 'A04', 'A05', 'A06', 'A07'];

const r = await fetch(ZIP, { headers: { 'User-Agent': 'SoldiBuoni-dati/1.0 (aggiornamento annuale)' } });
if (!r.ok) throw new Error(`Tabelle ${anno} non disponibili (HTTP ${r.status})`);
const dir = await mkdtemp(join(tmpdir(), 'catasto-'));
await writeFile(join(dir, 't.zip'), Buffer.from(await r.arrayBuffer()));
execFileSync('unzip', ['-o', '-q', join(dir, 't.zip'), '-d', dir]);
const righe = new TextDecoder('latin1').decode(await readFile(join(dir, 'Gruppo_A.csv'))).split(/\r?\n/).filter(Boolean).map((l) => l.split(';'));
const h = righe[0];
if (h.join(';') !== 'Area;Regione;Provincia;Cap;Categoria;Totale_UIU;Totale_Rendita;Totale_Superficie_MQ;Totale_Vani') throw new Error('Tracciato cambiato: ricontrollare Gruppo_A.csv');
const n = (s) => Number(String(s).replace(',', '.'));
const somme = {};
for (const [, , prov, cap, cat, uiu, rendita, sup] of righe.slice(1)) {
  if (cap !== 'cap' || !CATEGORIE.includes(cat)) continue;
  const s = (somme[prov] ||= { uiu: 0, rendita: 0, sup: 0 });
  s.uiu += n(uiu); s.rendita += n(rendita); s.sup += n(sup);
}
const capoluoghi = JSON.parse(await readFile(join(QUI, '..', 'omi', 'capoluoghi.json'), 'utf8'));
const out = {};
const usate = new Set();
for (const c of capoluoghi) {
  const p = SIGLA[c.sigla] || c.sigla;
  const s = somme[p];
  // Una sola riga "capoluogo" per provincia catastale: vale solo per il capoluogo storico.
  if (!s || usate.has(p) || ['MB', 'FM', 'BT', 'SU'].includes(c.sigla)) continue;
  usate.add(p);
  out[c.slug] = { renditaMq: Math.round((s.rendita / s.sup) * 100) / 100, superficieMedia: Math.round(s.sup / s.uiu), abitazioni: s.uiu };
}
const oggi = new Date().toISOString().slice(0, 10);
await writeFile(join(RADICE, 'src', 'data', 'rendite-capoluoghi.js'), `// ─────────────────────────────────────────────────────────────
// Rendita catastale media al m² delle abitazioni (A/2 a A/7) nei comuni capoluogo.
// GENERATO da scripts/catasto/rendite.mjs il ${oggi}: non modificare a mano.
// Fonte: Agenzia delle Entrate, Statistiche catastali ${anno} (dati al 31 dicembre ${anno},
// pubblicate il ${pubblicato}), tabelle per capoluogo. Rendita al m²: nostro calcolo.
// ─────────────────────────────────────────────────────────────
export const FONTE_RENDITE = {
  nome: 'Agenzia delle Entrate, Statistiche catastali ${anno}',
  anno: ${anno},
  pubblicato: '${pubblicato}',
  url: '${PAGINA}',
};

export const RENDITE_CAPOLUOGHI = ${JSON.stringify(out, null, 1)};
`);
console.log(`Scritto src/data/rendite-capoluoghi.js: ${Object.keys(out).length} capoluoghi.`);
