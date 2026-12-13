// ─────────────────────────────────────────────────────────────
// Scarica le quotazioni OMI (Agenzia delle Entrate, Osservatorio del
// Mercato Immobiliare) dei comuni in comuni.json dal servizio pubblico
// di consultazione GEOPOI, senza credenziali.
//
// Fonte: Agenzia delle Entrate - OMI. Licenza CC-BY 4.0 dichiarata nella
// pagina "Forniture dati OMI" dell'Agenzia (aggiornata il 5 ottobre 2026).
//
// Uso:   node scripts/omi/scarica.mjs 20261
//        (semestre nel formato AAAAS: 20261 = primo semestre 2026)
//        node scripts/omi/scarica.mjs 20261 capoluoghi
//        (secondo argomento facoltativo: elenco scripts/omi/<nome>.json,
//        file ops/omi/omi-<nome>-<semestre>.csv; senza, comuni.json)
// Esce:  ops/omi/omi-<semestre>.csv, stesso tracciato del file VALORI
//        delle "Forniture dati OMI" (separatore ; e virgola decimale),
//        così converti.mjs legge indifferentemente questo file o il CSV
//        ufficiale scaricato dall'area riservata.
//
// Una richiesta ogni 700 ms: circa 900 zone, una quindicina di minuti.
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const BASE = 'https://www1.agenziaentrate.gov.it/servizi/geopoi_omi';
const PAUSA = 700;

const semestre = process.argv[2];
if (!/^20\d\d[12]$/.test(semestre || '')) {
  console.error('Indica il semestre, per esempio: node scripts/omi/scarica.mjs 20261');
  process.exit(1);
}
const anno = semestre.slice(0, 4), sem = semestre.slice(4);
const elenco = process.argv[3] || 'comuni';
if (!/^[a-z-]+$/.test(elenco)) { console.error('Nome elenco non valido'); process.exit(1); }

const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
async function leggi(url, tipo = 'text') {
  for (let t = 1; t <= 3; t++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'SoldiBuoni-OMI/1.0 (aggiornamento semestrale)' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return tipo === 'json' ? await r.json() : await r.text();
    } catch (e) {
      if (t === 3) throw new Error(`${url}: ${e.message}`);
      await dorme(3000 * t);
    }
  }
}

const pulisci = (s) => s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// Righe della tabella "Risultato interrogazione" della pagina stampaomi.php.
function righeTabella(html) {
  const out = [];
  for (const tr of html.matchAll(/<tr>(.*?)<\/tr>/gs)) {
    const td = [...tr[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((m) => pulisci(m[1]));
    if (td.length === 8 && /^\d/.test(td[2] || '')) out.push(td);
  }
  return out;
}

const comuni = JSON.parse(await readFile(join(QUI, `${elenco}.json`), 'utf8'));
const intestazione = 'Comune_amm;Comune_descrizione;Fascia;Zona;LinkZona;Descr_Tipologia;Stato;Stato_prev;Compr_min;Compr_max;Sup_NL_compr;Loc_min;Loc_max;Sup_NL_loc';
const righe = [];
const problemi = [];

for (const c of comuni) {
  const zone = await leggi(`${BASE}/zoneomi.php?richiesta=3&codcom=${c.codcat}`, 'json');
  await dorme(PAUSA);
  let n = 0;
  for (const z of zone) {
    const url = `${BASE}/stampaomi.php?${c.codcat}/${z.LINK_ZONA}/${semestre}/R/${z.ZONA}/0/0`;
    const html = await leggi(url);
    await dorme(PAUSA);
    // Controlli: semestre e comune devono essere quelli chiesti.
    if (!new RegExp(`Anno ${anno}\\s*-\\s*Semestre ${sem}`).test(pulisci(html))) { problemi.push(`${c.nome} ${z.ZONA}: semestre diverso`); continue; }
    if (!html.includes(`(${c.codcat})`)) { problemi.push(`${c.nome} ${z.ZONA}: comune diverso`); continue; }
    for (const [tip, stato, cmin, cmax, supc, lmin, lmax, supl] of righeTabella(html)) {
      const prev = stato === stato.toUpperCase() ? 'P' : '';
      righe.push([c.codcat, c.nome.toUpperCase(), z.FASCIA, z.ZONA, z.LINK_ZONA, tip, stato.toUpperCase(), prev, cmin, cmax, supc, lmin, lmax, supl].join(';'));
      n++;
    }
  }
  console.log(`${c.nome}: ${zone.length} zone, ${n} righe residenziali`);
}

const file = join(RADICE, 'ops', 'omi', elenco === 'comuni' ? `omi-${semestre}.csv` : `omi-${elenco}-${semestre}.csv`);
await mkdir(dirname(file), { recursive: true });
await writeFile(file, `# Agenzia delle Entrate - OMI, quotazioni ${sem === '1' ? 'primo' : 'secondo'} semestre ${anno}, residenziale. Scaricato da GEOPOI il ${new Date().toISOString().slice(0, 10)}. Licenza CC-BY 4.0.\n${intestazione}\n${righe.join('\n')}\n`);
console.log(`\nScritto ${file}: ${righe.length} righe.`);
if (problemi.length) { console.log('Zone scartate:\n' + problemi.join('\n')); }
