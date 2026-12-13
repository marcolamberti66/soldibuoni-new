// ─────────────────────────────────────────────────────────────
// Addizionale comunale all'IRPEF dei capoluoghi di provincia.
// Scarica dal Dipartimento delle Finanze l'elenco generale delle aliquote
// (CSV, aggiornato ogni giorno) dell'anno indicato e dell'anno prima e
// scrive src/data/addizionali-comunali.js. Non modificare a mano il file.
//
// Uso:   NODE_USE_ENV_PROXY=1 node scripts/finanze/addizionali.mjs 2026
//
// Regola (indicata dal Dipartimento nella pagina degli elenchi): se per l'anno
// il comune non ha una delibera (valore "0*"), valgono aliquota ed esenzione
// dell'anno prima. Lo script lo fa da sé e lo scrive nel campo `anno`.
// Le righe con esenzioni particolari (ISEE, invalidità, categorie di reddito)
// sono riportate in `note` e non entrano nel calcolo, che vale per un
// lavoratore senza agevolazioni personali.
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const URL_CSV = (a) => `https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/download/download.php?anno=${a}`;
const PAGINA = 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/download/tabella.htm';
const anno = Number(process.argv[2]);
if (!(anno > 2024)) { console.error('Indica l\'anno, per esempio: node scripts/finanze/addizionali.mjs 2026'); process.exit(1); }

async function csv(a) {
  const r = await fetch(URL_CSV(a), { headers: { 'User-Agent': 'SoldiBuoni-dati/1.0 (aggiornamento annuale)' } });
  if (!r.ok) throw new Error(`Elenco ${a}: HTTP ${r.status}`);
  const righe = (await r.text()).split(/\r?\n/).filter(Boolean).map((l) => l.split(';'));
  const h = righe[0];
  if (h[0] !== 'CODICE_CATASTALE' || !h.includes('FLAG_NUOVA')) throw new Error(`Elenco ${a}: intestazione cambiata, ricontrollare il tracciato`);
  return new Map(righe.slice(1).map((r) => [r[0], Object.fromEntries(h.map((k, i) => [k, (r[i] || '').trim()]))]));
}

const n = (s) => Number(String(s).replace(/\./g, '').replace(',', '.'));
const euro = (s) => { const m = s.match(/euro\s*([\d.]+(?:,\d+)?)/i); return m ? n(m[1]) : null; };

// Coppie aliquota / descrizione (12 al massimo nel tracciato dal 2021).
function regole(r) {
  const coppie = [];
  for (let i = 1; i <= 12; i++) {
    const a = r[i === 1 ? 'ALIQUOTA' : `ALIQUOTA_${i}`], f = r[i === 1 ? 'FASCIA' : `FASCIA_${i}`];
    if (a || f) coppie.push({ a: a ? n(a.startsWith(',') ? '0' + a : a) : 0, f: f || '' });
  }
  let esenzione = 0;
  const scaglioni = [], note = [];
  for (const { a, f } of coppie) {
    if (/^Esenzione/i.test(f)) {
      // Solo la soglia generale di reddito entra nel calcolo; le altre esenzioni vanno nelle note.
      const generale = /(redditi imponibili fino a|reddito imponibile .*(?:<|inferiore|non superiore)|reddito complessivo.*(?:non superiore|inferiore\/uguale|fino a))/i.test(f) && !/nucleo|ISEE|handicap|invalid|pension|categoria/i.test(f);
      if (generale && euro(f) != null) esenzione = euro(f);
      else note.push(f);
    } else if (/Aliquota unica/i.test(f)) scaglioni.push([null, a]);
    else if (/oltre euro/i.test(f)) scaglioni.push([null, a]);
    else if (/fino a euro/i.test(f)) scaglioni.push([euro(f.replace(/^.*fino a/i, 'fino a')), a]);
    else if (f) note.push(f);
  }
  return { esenzione, scaglioni: scaglioni.map(([fino, a]) => [fino ?? 'Infinity', a]), note };
}

const capoluoghi = JSON.parse(await readFile(join(QUI, '..', 'omi', 'capoluoghi.json'), 'utf8'));
const [ora, prima] = [await csv(anno), await csv(anno - 1)];
const out = [];
const avvisi = [];
for (const c of capoluoghi) {
  let r = ora.get(c.codcat), a = anno;
  if (!r) { avvisi.push(`${c.nome}: assente nell'elenco ${anno}`); continue; }
  if (r.ALIQUOTA === '0*') { r = prima.get(c.codcat); a = anno - 1; }
  const nonApplica = !r || r.ALIQUOTA === '0*' || /NON APPLICA/i.test(r.NOTE);
  const g = nonApplica ? { esenzione: 0, scaglioni: [['Infinity', 0]], note: [] } : regole(r);
  if (!g.scaglioni.length) avvisi.push(`${c.nome}: nessuna aliquota letta, ricontrollare`);
  out.push({ slug: c.slug, nome: c.nome, sigla: c.sigla, regione: c.regione, codcat: c.codcat, anno: a,
    delibera: nonApplica ? null : { numero: r.NUMERO_DELIBERA, data: r.DATA_DELIBERA, pubblicata: r.DATA_PUBBLICAZIONE, nota: r.NOTE },
    nonApplica, ...g });
}
const oggi = new Date().toISOString().slice(0, 10);
const js = `// ─────────────────────────────────────────────────────────────
// Addizionale comunale all'IRPEF ${anno} nei capoluoghi di provincia.
// GENERATO da scripts/finanze/addizionali.mjs il ${oggi}: non modificare a mano,
// rigenerare con lo script (istruzioni in ops/AGENTI.md).
//
// Fonte: Dipartimento delle Finanze, elenco generale delle aliquote ${anno}
// (CSV aggiornato ogni giorno). Dove il comune non ha ancora una delibera per
// il ${anno} valgono aliquota ed esenzione del ${anno - 1} (campo anno).
// scaglioni: [reddito imponibile fino a, aliquota %]; sopra la soglia di
// esenzione l'addizionale si paga su tutto il reddito.
// ─────────────────────────────────────────────────────────────
export const FONTE_ADDIZIONALI = {
  nome: 'Dipartimento delle Finanze, addizionale comunale all\\'IRPEF: elenco generale delle aliquote',
  anno: ${anno},
  scaricato: '${oggi}',
  url: '${PAGINA}',
};

export const ADDIZIONALI_COMUNALI = ${JSON.stringify(out, null, 1).replace(/"Infinity"/g, 'Infinity')};
`;
await writeFile(join(RADICE, 'src', 'data', 'addizionali-comunali.js'), js);
console.log(`Scritto src/data/addizionali-comunali.js: ${out.length} capoluoghi, ${out.filter((x) => x.anno === anno).length} con delibera ${anno}.`);
if (avvisi.length) console.log('Da ricontrollare:\n' + avvisi.join('\n'));
for (const x of out) if (x.note.length) console.log(`${x.nome}: note ${x.note.map((s) => s.slice(0, 80)).join(' | ')}`);
