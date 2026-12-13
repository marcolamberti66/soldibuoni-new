// ─────────────────────────────────────────────────────────────
// Redditi dichiarati nei capoluoghi di provincia (statistiche sulle
// dichiarazioni fiscali, dati per comune). Scrive src/data/redditi-capoluoghi.js.
// Non modificare a mano il file.
//
// Uso:   NODE_USE_ENV_PROXY=1 node scripts/finanze/redditi.mjs 2024
//        (anno d'imposta: i dati escono circa 16 mesi dopo, in primavera)
// Serve: unzip nel PATH.
//
// Fonte: Dipartimento delle Finanze, Open Data Dichiarazioni, "Redditi e
// principali variabili IRPEF su base comunale", licenza CC-BY 3.0 IT.
// Medie per contribuente: NOSTRO CALCOLO (ammontare diviso frequenza).
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile, mkdtemp, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const anno = Number(process.argv[2]);
if (!(anno > 2020)) { console.error('Indica l\'anno d\'imposta, per esempio: node scripts/finanze/redditi.mjs 2024'); process.exit(1); }
const PAGINA = 'https://www1.finanze.gov.it/finanze/analisi_stat/public/index.php?opendata=yes';
const ZIP = `https://www1.finanze.gov.it/finanze/analisi_stat/public/v_4_0_0/contenuti/Redditi_e_principali_variabili_IRPEF_su_base_comunale_CSV_${anno}.zip`;

const r = await fetch(ZIP, { headers: { 'User-Agent': 'SoldiBuoni-dati/1.0 (aggiornamento annuale)' } });
if (!r.ok) throw new Error(`File ${anno} non disponibile (HTTP ${r.status}): forse non è ancora uscito`);
const dir = await mkdtemp(join(tmpdir(), 'redditi-'));
await writeFile(join(dir, 'dati.zip'), Buffer.from(await r.arrayBuffer()));
execFileSync('unzip', ['-o', '-q', join(dir, 'dati.zip'), '-d', dir]);
const nome = (await readdir(dir)).find((f) => f.endsWith('.csv'));
const righe = new TextDecoder('latin1').decode(await readFile(join(dir, nome))).split(/\r?\n/).filter(Boolean).map((l) => l.split(';'));
const h = righe[0].map((x) => x.trim());
const col = (k) => { const i = h.indexOf(k); if (i < 0) throw new Error(`Colonna assente: ${k}`); return i; };
const C = {
  cc: col('Codice catastale'), contribuenti: col('Numero contribuenti'),
  dipF: col('Reddito da lavoro dipendente e assimilati - Frequenza'), dipA: col('Reddito da lavoro dipendente e assimilati - Ammontare in euro'),
  compF: col('Reddito complessivo - Frequenza'), compA: col('Reddito complessivo - Ammontare in euro'),
  addF: col('Addizionale comunale dovuta - Frequenza'), addA: col('Addizionale comunale dovuta - Ammontare in euro'),
};
const perCodice = new Map(righe.slice(1).map((x) => [x[C.cc], x]));
const capoluoghi = JSON.parse(await readFile(join(QUI, '..', 'omi', 'capoluoghi.json'), 'utf8'));
const out = {};
for (const c of capoluoghi) {
  const x = perCodice.get(c.codcat);
  if (!x) { console.log(`${c.nome}: assente`); continue; }
  const v = (i) => Number(x[i] || 0);
  out[c.slug] = {
    contribuenti: v(C.contribuenti),
    dipendenti: v(C.dipF),
    redditoDipendenteMedio: Math.round(v(C.dipA) / v(C.dipF)),
    redditoComplessivoMedio: Math.round(v(C.compA) / v(C.compF)),
    addizionaleComunaleMedia: v(C.addF) ? Math.round(v(C.addA) / v(C.addF)) : 0,
    paganoAddizionale: v(C.addF),
  };
}
const oggi = new Date().toISOString().slice(0, 10);
await writeFile(join(RADICE, 'src', 'data', 'redditi-capoluoghi.js'), `// ─────────────────────────────────────────────────────────────
// Redditi dichiarati nei capoluoghi, anno d'imposta ${anno}.
// GENERATO da scripts/finanze/redditi.mjs il ${oggi}: non modificare a mano.
// Fonte: Dipartimento delle Finanze, Open Data Dichiarazioni, redditi e principali
// variabili IRPEF su base comunale (licenza CC-BY 3.0 IT). Medie: nostro calcolo,
// ammontare diviso numero di dichiaranti con quel reddito. Il reddito da lavoro
// dipendente è al netto dei contributi a carico del lavoratore e prima delle imposte;
// comprende part-time e chi ha lavorato solo una parte dell'anno.
// ─────────────────────────────────────────────────────────────
export const FONTE_REDDITI = {
  nome: 'Dipartimento delle Finanze, Open Data Dichiarazioni: redditi e principali variabili IRPEF su base comunale',
  annoImposta: ${anno},
  url: '${PAGINA}',
  licenza: 'CC-BY 3.0 IT',
  licenzaUrl: 'https://creativecommons.org/licenses/by/3.0/it/',
};

export const REDDITI_CAPOLUOGHI = ${JSON.stringify(out, null, 1)};
`);
console.log(`Scritto src/data/redditi-capoluoghi.js: ${Object.keys(out).length} capoluoghi, anno d'imposta ${anno}.`);
