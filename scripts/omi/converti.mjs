// ─────────────────────────────────────────────────────────────
// Converte le quotazioni OMI per zona in una media per comune e scrive
// src/data/prezzi-casa.js, letto dalle pagine /affitto-vs-mutuo.
//
// Uso:   node scripts/omi/converti.mjs <file.csv> "<data di pubblicazione>"
//        es. node scripts/omi/converti.mjs ops/omi/omi-20261.csv "16 ottobre 2026"
//        node scripts/omi/converti.mjs ops/omi/omi-capoluoghi-20261.csv "16 ottobre 2026" capoluoghi
//        (terzo argomento facoltativo: con "capoluoghi" legge scripts/omi/capoluoghi.json e
//        scrive src/data/prezzi-capoluoghi.js, letto dalle pagine /dati. Il file dei capoluoghi
//        contiene anche le 20 città di comuni.json, quindi basta un solo download per entrambi.)
//
// Accetta due formati con lo stesso tracciato:
//  - il CSV prodotto da scarica.mjs (servizio pubblico GEOPOI);
//  - il file VALORI delle "Forniture dati OMI" dell'area riservata
//    (QI_..._VALORI.csv: prima riga di didascalia, separatore ;, virgola
//    decimale, separatore in fondo alla riga).
//
// Metodo (NOSTRO CALCOLO, dichiarato in pagina):
//  - tipologia "Abitazioni civili", stato conservativo "Normale";
//  - escluse le zone rurali (fascia R), dove le abitazioni sono poche;
//  - per ogni zona il punto medio tra valore minimo e massimo;
//  - per il comune la media semplice dei punti medi delle zone, senza
//    pesi (l'OMI non pubblica il numero di abitazioni per zona);
//  - solo le zone dove l'OMI quota sia la vendita sia l'affitto, così il
//    confronto usa le stesse zone (nel centro storico di Venezia, per
//    esempio, molte zone non hanno il canone per lo stato normale).
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const [fileCsv, pubblicato, elenco = 'comuni'] = process.argv.slice(2);
const CAP = elenco === 'capoluoghi';
if (!fileCsv || !pubblicato) {
  console.error('Uso: node scripts/omi/converti.mjs <file.csv> "<data di pubblicazione, es. 16 ottobre 2026>"');
  process.exit(1);
}

const num = (s) => {
  const t = String(s ?? '').trim().replace(/\./g, '').replace(',', '.');
  const n = Number(t);
  return t === '' || !Number.isFinite(n) ? null : n;
};

const testo = (await readFile(fileCsv, 'latin1')).toString();
// Il file ufficiale non dichiara la codifica: si legge in latin1, i campi usati sono codici e numeri.
const linee = testo.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
const iInt = linee.findIndex((l) => /comune_amm/i.test(l));
if (iInt < 0) { console.error('Intestazione con Comune_amm non trovata.'); process.exit(1); }
const campi = linee[iInt].split(';').map((s) => s.trim().toLowerCase());
const col = (nome) => {
  const i = campi.indexOf(nome.toLowerCase());
  if (i < 0) { console.error(`Colonna ${nome} mancante. Colonne: ${campi.join(', ')}`); process.exit(1); }
  return i;
};
const C = {
  amm: col('Comune_amm'), fascia: col('Fascia'), zona: col('Zona'), tip: col('Descr_Tipologia'), stato: col('Stato'),
  cmin: col('Compr_min'), cmax: col('Compr_max'), lmin: col('Loc_min'), lmax: col('Loc_max'),
};

// Semestre dal nome del file (omi-20261.csv) o dalla didascalia del file ufficiale.
const mSem = fileCsv.match(/(20\d\d)([12])/) || testo.match(/(20\d\d)\s*[-/]?\s*([12])/);
if (!mSem) { console.error('Semestre non riconosciuto dal nome del file: rinominalo come omi-AAAAS.csv'); process.exit(1); }
const periodo = `${mSem[2] === '1' ? 'primo' : 'secondo'} semestre ${mSem[1]}`;

const comuni = JSON.parse(await readFile(join(QUI, `${CAP ? 'capoluoghi' : 'comuni'}.json`), 'utf8'));
const perCod = new Map(comuni.map((c) => [c.codcat, { ...c, zone: new Map() }]));

for (const l of linee.slice(iInt + 1)) {
  const f = l.split(';');
  const c = perCod.get((f[C.amm] || '').trim());
  if (!c) continue;
  if (!/^abitazioni civili$/i.test((f[C.tip] || '').trim())) continue;
  if (!/^normale$/i.test((f[C.stato] || '').trim())) continue;
  if ((f[C.fascia] || '').trim().toUpperCase() === 'R') continue;
  const cmin = num(f[C.cmin]), cmax = num(f[C.cmax]), lmin = num(f[C.lmin]), lmax = num(f[C.lmax]);
  // Solo zone con entrambi i valori: il confronto tra acquisto e affitto usa le stesse zone.
  const ok = (a, b) => a != null && b != null && a > 0 && b > 0;
  if (!ok(cmin, cmax) || !ok(lmin, lmax)) { c.soloUno = (c.soloUno || 0) + 1; continue; }
  c.zone.set((f[C.zona] || '').trim(), { compra: (cmin + cmax) / 2, affitto: (lmin + lmax) / 2 });
}

const media = (a) => a.reduce((t, x) => t + x, 0) / a.length;
const r1 = (x) => Math.round(x * 10) / 10;
const out = {};
const mancanti = [];
for (const c of perCod.values()) {
  const z = [...c.zone.values()];
  if (z.length < 3) { mancanti.push(`${c.nome} (${z.length} zone)`); continue; }
  const pc = z.map((x) => x.compra), pa = z.map((x) => x.affitto);
  out[c.slug] = {
    nome: c.nome, regione: c.regione,
    prezzoMq: Math.round(media(pc)), affittoMq: r1(media(pa)),
    prezzoMqMin: Math.round(Math.min(...pc)), prezzoMqMax: Math.round(Math.max(...pc)),
    affittoMqMin: r1(Math.min(...pa)), affittoMqMax: r1(Math.max(...pa)),
    zone: z.length, zoneSenzaCanone: c.soloUno || 0,
  };
}
if (mancanti.length) {
  console.error('Comuni con meno di 3 zone utilizzabili, esclusi: ' + mancanti.join(', '));
}

const js = `// ─────────────────────────────────────────────────────────────
// Prezzi di compravendita e affitto per comune, €/m² di superficie lorda.
// GENERATO da scripts/omi/converti.mjs il ${new Date().toISOString().slice(0, 10)}: non modificare a mano,
// rigenerare con lo script (istruzioni in ops/AGENTI.md).
//
// Fonte: Agenzia delle Entrate - OMI, quotazioni ${periodo} (licenza CC-BY 4.0).${CAP ? '\n// Capoluoghi di provincia (scripts/omi/capoluoghi.json), per le pagine /dati.' : ''}
// Media comunale: NOSTRO CALCOLO. Abitazioni civili in stato normale,
// zone rurali escluse, media semplice dei punti medi tra minimo e massimo
// di ogni zona OMI. Sono valori di mercato stimati dall'Agenzia, non
// prezzi chiesti negli annunci.
// ─────────────────────────────────────────────────────────────
export const ${CAP ? 'FONTE_OMI_CAPOLUOGHI' : 'FONTE_OMI'} = {
  nome: 'Agenzia delle Entrate - OMI',
  periodo: ${JSON.stringify(periodo)},
  pubblicato: ${JSON.stringify(pubblicato)},
  url: 'https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/banche-dati/quotazioni-immobiliari',
  licenza: 'CC-BY 4.0',
  licenzaUrl: 'https://creativecommons.org/licenses/by/4.0/deed.it',
};

export const ${CAP ? 'PREZZI_CAPOLUOGHI' : 'PREZZI_CASA'} = ${JSON.stringify(out, null, 2)};
`;
const destinazione = CAP ? 'prezzi-capoluoghi.js' : 'prezzi-casa.js';
await writeFile(join(RADICE, 'src', 'data', destinazione), js);
console.log(`Scritto src/data/${destinazione}: ${Object.keys(out).length} comuni, ${periodo}.`);
for (const [s, v] of Object.entries(out)) console.log(`${v.nome.padEnd(9)} ${String(v.prezzoMq).padStart(5)} €/m²  ${String(v.affittoMq).padStart(5)} €/m² mese  ${v.zone} zone, ${v.zoneSenzaCanone} escluse perché senza vendita o canone`);
