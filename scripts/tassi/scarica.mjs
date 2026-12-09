// Scarica i tassi sui nuovi mutui per la casa in Italia dal portale dati della BCE (statistiche MIR,
// compilate dalla Banca d'Italia) e scrive src/data/tassi-bce.json. Nessuna chiave, nessun costo.
// Condizioni d'uso: statistiche SEBC riutilizzabili gratis anche per uso commerciale, citando la fonte
// e senza modificare i valori (https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.it.html).
// I valori si salvano così come pubblicati; le conversioni (per esempio in TAN) si fanno nelle pagine
// e si dichiarano come nostro calcolo. Niente Euribor: è un dato di terzi (EMMI), escluso da quella licenza.
// Uso: node scripts/tassi/scarica.mjs [mesi, default 25]
import { writeFileSync } from 'node:fs';

const MESI = Number(process.argv[2] || 25);
const BASE = 'https://data-api.ecb.europa.eu/service/data/MIR/';
// Chiave: M.IT.B.A2C.<periodo di determinazione del tasso>.<tipo>.A.2250.EUR.N
const SERIE = {
  totale: 'A.R',      // tasso medio, tutti i periodi di determinazione
  variabile: 'F.R',   // variabile e fisso fino a 1 anno
  fisso1_5: 'I.R',    // fisso da 1 a 5 anni
  fisso5_10: 'O.R',   // fisso da 5 a 10 anni
  fisso10: 'P.R',     // fisso oltre 10 anni
  taeg: 'A.C',        // TAEG medio, tutti i periodi
};

const attendi = (ms) => new Promise((r) => setTimeout(r, ms));
async function scarica(codice) {
  const chiave = `M.IT.B.A2C.${codice.replace('.', '.')}.A.2250.EUR.N`;
  const url = `${BASE}${chiave}?lastNObservations=${MESI}&format=jsondata`;
  for (let prova = 1; prova <= 4; prova++) {
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (r.ok) {
      const j = await r.json();
      const serie = Object.values(j.dataSets[0].series)[0];
      const tempi = j.structure.dimensions.observation[0].values.map((v) => v.id);
      const attr = j.structure.attributes.observation;
      const iStato = attr.findIndex((a) => a.id === 'OBS_STATUS');
      const out = {};
      for (const [k, v] of Object.entries(serie.observations)) {
        const stato = attr[iStato].values[v[iStato + 1] ?? 0]?.id;
        out[tempi[Number(k)]] = { v: v[0], p: stato === 'P' };
      }
      return { chiave: `MIR.${chiave}`, out };
    }
    await attendi(3000 * prova);
  }
  throw new Error(`Serie ${chiave} non scaricata`);
}

const dati = {};
const chiavi = {};
for (const [nome, codice] of Object.entries(SERIE)) {
  const { chiave, out } = await scarica(codice);
  chiavi[nome] = chiave;
  for (const [mese, o] of Object.entries(out)) {
    dati[mese] ??= { mese, provvisorio: false };
    dati[mese][nome] = o.v;
    if (o.p) dati[mese].provvisorio = true;
  }
  await attendi(1500);
}
const mesi = Object.values(dati).filter((m) => Object.keys(SERIE).every((k) => typeof m[k] === 'number')).sort((a, b) => a.mese.localeCompare(b.mese));
const json = { scaricato: new Date().toISOString().slice(0, 10), serie: chiavi, mesi };
writeFileSync(new URL('../../src/data/tassi-bce.json', import.meta.url), JSON.stringify(json, null, 1) + '\n');
console.log(`Scritti ${mesi.length} mesi, ultimo ${mesi.at(-1).mese}:`, mesi.at(-1));
