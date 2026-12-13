// ─────────────────────────────────────────────────────────────
// Scarica i prospetti delle aliquote IMU dei capoluoghi di provincia dal
// sito del Dipartimento delle Finanze e ne estrae le aliquote che servono
// alla pagina /dati/imu-seconda-casa.
//
// Fonte: Dipartimento delle Finanze, "IMU: regolamenti e aliquote, ricerca"
// (prospetti delle aliquote previsti dall'art. 1, c. 757, L. 160/2019).
// Le aliquote sono fissate dalle delibere comunali (atti pubblici).
//
// Uso:   NODE_USE_ENV_PROXY=1 node scripts/finanze/imu.mjs 2026
// Esce:  ops/finanze/imu-<anno>.json (aliquote e righe trovate, da rileggere)
// Serve: pdftotext (poppler-utils) nel PATH.
//
// Regola: se il comune non ha pubblicato il prospetto dell'anno, valgono le
// aliquote dell'anno prima (art. 1, c. 169, L. 296/2006): lo script cerca
// fino a due anni indietro e lo scrive nel campo `annoProspetto`.
// Una richiesta ogni 800 ms.
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analizza, classifica } from './imu-analisi.mjs';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const BASE = 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_imu/';
const anno = Number(process.argv[2]);
if (!(anno > 2024)) { console.error('Indica l\'anno, per esempio: node scripts/finanze/imu.mjs 2026'); process.exit(1); }
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));

async function leggi(url, opz = {}, tipo = 'text') {
  for (let t = 1; t <= 3; t++) {
    try {
      const r = await fetch(url, { ...opz, headers: { 'User-Agent': 'SoldiBuoni-dati/1.0 (aggiornamento annuale)', ...(opz.headers || {}) } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return tipo === 'buf' ? Buffer.from(await r.arrayBuffer()) : await r.text();
    } catch (e) {
      if (t === 3) throw new Error(`${url}: ${e.message}`);
      await dorme(3000 * t);
    }
  }
}

const pulisci = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const data = (s) => { const [g, m, a] = s.split('-'); return `${a}-${m}-${g}`; };

// Prospetti (file DIMUNIC) dell'anno, con data di pubblicazione: si tiene il più recente.
async function prospetto(cc, a) {
  const html = await leggi(BASE + 'risultato.htm', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ anno: String(a), cc, lista: '1', r: '1', pagina: 'x.htm', cm: '', pr: '' }).toString(),
  });
  await dorme(800);
  const righe = [];
  for (const tr of html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)) {
    const link = tr[1].match(/download_lib\.php\?key=([^&"']+)&(?:amp;)?nome=([^"']*DIMUNIC[^"']*\.pdf)/);
    if (!link) continue;
    const td = [...tr[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((m) => pulisci(m[1]));
    const date = td.filter((x) => /^\d\d-\d\d-\d{4}$/.test(x));
    righe.push({ key: link[1], nome: link[2], delibera: td[0], dataDelibera: date[0] && data(date[0]), pubblicato: date[1] && data(date[1]), note: td.find((x) => /[A-Z]{4,}/.test(x) && !x.endsWith('.pdf') && x !== 'IMU') || '' });
  }
  righe.sort((x, y) => (x.pubblicato || '').localeCompare(y.pubblicato || ''));
  return righe.at(-1) || null;
}

const capoluoghi = JSON.parse(await readFile(join(QUI, '..', 'omi', 'capoluoghi.json'), 'utf8'));
const risultati = [];
for (const c of capoluoghi) {
  let p = null, a = anno;
  for (; a >= anno - 2 && !p; a--) p = await prospetto(c.codcat, a);
  a++;
  if (!p) { risultati.push({ ...c, errore: 'nessun prospetto' }); console.log(`${c.nome}: nessun prospetto dal ${anno - 2} al ${anno}`); continue; }
  const pdf = await leggi(`${BASE}download_lib.php?key=${p.key}&nome=${p.nome}`, {}, 'buf');
  await dorme(800);
  const f = join(tmpdir(), `imu-${c.codcat}.pdf`);
  await writeFile(f, pdf);
  const testo = execFileSync('pdftotext', ['-layout', f, '-'], { encoding: 'utf8' });
  const imposta = (testo.match(/Prospetto aliquote (\w+)/) || [])[1] || '';
  const a1 = analizza(testo);
  a1.condizioni = a1.condizioni.map((x) => ({ ...x, tipi: classifica(x) }));
  risultati.push({ ...c, annoProspetto: a, imposta, prospetto: p, url: `${BASE}download_lib.php?key=${p.key}&nome=${p.nome}`, ...a1 });
  console.log(`${c.nome}: ${imposta} ${a}, altri fabbricati ${a1.altriFabbricati}%, ${a1.condizioni.length} righe condizionate`);
}

const file = join(RADICE, 'ops', 'finanze', `imu-${anno}.json`);
await mkdir(dirname(file), { recursive: true });
await writeFile(file, JSON.stringify({ anno, scaricato: new Date().toISOString().slice(0, 10), fonte: 'Dipartimento delle Finanze, prospetti delle aliquote IMU', risultati }, null, 1) + '\n');
console.log(`\nScritto ${file}`);
