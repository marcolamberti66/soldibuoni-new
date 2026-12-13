// ─────────────────────────────────────────────────────────────
// Inflazione della casa: indici ISTAT dei prezzi al consumo (NIC, ECOICOP 2,
// base 2025=100) per le voci della casa, e spesa media mensile delle famiglie
// per le stesse voci (ISTAT, spese per consumi). Scrive
// src/data/inflazione-casa.json. Non modificare a mano il file.
//
// Uso:   NODE_USE_ENV_PROXY=1 node scripts/istat/inflazione-casa.mjs
//
// Fonte: ISTAT, esploradati.istat.it (API SDMX pubblica, nessuna chiave),
// licenza CC-BY 4.0. Dataflow:
//   167_745_DF_DCSP_NIC1B2025_6  NIC mensili, tutte le basi, ECOICOP 2
//   31_740_DF_DCCV_SPEMEFAM_COICOP_2018_8  spesa media mensile per voce
// L'ultimo mese è di solito la stima preliminare (stato "p"), che ISTAT
// conferma a metà del mese dopo: rilanciare lo script dopo il dato definitivo.
// ─────────────────────────────────────────────────────────────
import { writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const API = 'https://esploradati.istat.it/SDMXWS/rest/data/';
const VOCI = {
  '00': 'Indice generale',
  '04': 'Abitazione, acqua, elettricità, gas e altri combustibili',
  '041': 'Affitti',
  '043': 'Manutenzione e riparazione della casa',
  '0441': 'Acqua',
  '0442': 'Rifiuti',
  '0443': 'Fognatura',
  '04441': 'Spese condominiali',
  '0451': 'Elettricità',
  '0452': 'Gas',
  '0453': 'Gasolio da riscaldamento',
  '0454': 'Legna e pellet',
};
// Spesa media mensile: stessa voce in COICOP 2018 (le spese condominiali sono nella 0444).
const SPESA = { '041': '041', '043': '043', '0441': '0441', '0442': '0442', '0443': '0443', '04441': '0444', '0451': '0451', '0452': '0452', '0453': '0453', '0454': '0454' };

async function csv(url) {
  for (let t = 1; t <= 5; t++) {
    try {
      const r = await fetch(url, { headers: { Accept: 'application/vnd.sdmx.data+csv;version=1.0.0', 'Accept-Language': 'it', 'User-Agent': 'SoldiBuoni-dati/1.0' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const righe = (await r.text()).trim().split(/\r?\n/).map((l) => l.split(','));
      const h = righe[0];
      return righe.slice(1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
    } catch (e) {
      if (t === 5) throw e;
      await new Promise((r) => setTimeout(r, 5000 * t));
    }
  }
}

const inizio = '2026-01';
// Misura 4: numeri indici (base 2025=100); misura 7: variazioni percentuali sullo stesso mese dell'anno prima.
const nic = await csv(`${API}IT1,167_745_DF_DCSP_NIC1B2025_6,1.0/M.IT.85.4+7.${Object.keys(VOCI).join('+')}?startPeriod=${inizio}`);
const serie = {}, tend = {};
for (const r of nic) {
  const dove = r.MEASURE === '7' ? tend : serie;
  (dove[r.ECOICOP_2] ||= {})[r.TIME_PERIOD] = { v: Number(r.OBS_VALUE), p: r.OBS_STATUS === 'p' };
}
const mesi = [...new Set(nic.filter((r) => r.MEASURE === '4').map((r) => r.TIME_PERIOD))].sort();
for (const k of Object.keys(VOCI)) if (!serie[k]) throw new Error(`Voce ${k} assente nella risposta ISTAT`);

const spese = await csv(`${API}IT1,31_740_DF_DCCV_SPEMEFAM_COICOP_2018_8,1.0/A.IT.........`);
const annoSpesa = Math.max(...spese.map((r) => Number(r.TIME_PERIOD)));
const spesa = {};
for (const r of spese) if (Number(r.TIME_PERIOD) === annoSpesa) spesa[r.COICOP_2018] = Number(r.OBS_VALUE);

const out = {
  generato: new Date().toISOString().slice(0, 10),
  fonte: 'ISTAT, prezzi al consumo per l\'intera collettività (NIC), indici mensili base 2025=100, ECOICOP 2',
  url: `${API}IT1,167_745_DF_DCSP_NIC1B2025_6,1.0/M.IT.85.4+7.${Object.keys(VOCI).join('+')}?startPeriod=${inizio}&format=csv`,
  urlSpesa: `${API}IT1,31_740_DF_DCCV_SPEMEFAM_COICOP_2018_8,1.0/A.IT.........?startPeriod=${annoSpesa}&format=csv`,
  urlComunicati: 'https://www.istat.it/comunicato-stampa/',
  fonteSpesa: `ISTAT, spese per consumi delle famiglie, spesa media mensile per voce, anno ${annoSpesa}`,
  annoSpesa,
  voci: Object.entries(VOCI).map(([codice, nome]) => ({ codice, nome, spesaMese: SPESA[codice] ? spesa[SPESA[codice]] ?? null : null })),
  mesi: mesi.map((m) => ({ mese: m, provvisorio: Object.values(serie).some((s) => s[m]?.p), indici: Object.fromEntries(Object.keys(VOCI).map((k) => [k, serie[k][m]?.v ?? null])), suAnnoPrima: Object.fromEntries(Object.keys(VOCI).map((k) => [k, tend[k]?.[m]?.v ?? null])) })),
};
await writeFile(join(RADICE, 'src', 'data', 'inflazione-casa.json'), JSON.stringify(out, null, 1) + '\n');
const u = out.mesi.at(-1);
console.log(`Scritto src/data/inflazione-casa.json: ${out.mesi.length} mesi, ultimo ${u.mese}${u.provvisorio ? ' (provvisorio)' : ''}; spesa ${annoSpesa}.`);
