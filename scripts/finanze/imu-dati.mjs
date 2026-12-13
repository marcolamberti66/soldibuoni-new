// ─────────────────────────────────────────────────────────────
// Dal file scaricato da imu.mjs (ops/finanze/imu-<anno>.json) scrive
// src/data/imu-capoluoghi.js con, per ogni capoluogo, l'aliquota per:
//  - disposizione: abitazione non affittata e non abitazione principale
//    (la "seconda casa"): la riga condizionata per le case a disposizione,
//    se il comune la prevede, altrimenti l'aliquota degli altri fabbricati;
//  - concordato: abitazione affittata a canone concordato (art. 2, c. 3,
//    L. 431/1998), prima della riduzione di legge al 75%;
//  - libero: abitazione affittata a canone libero.
// Le scelte fatte a mano dopo aver letto il prospetto stanno in
// scripts/finanze/imu-scelte.json e prevalgono sulla lettura automatica.
//
// Uso:   node scripts/finanze/imu-dati.mjs 2026
// ─────────────────────────────────────────────────────────────
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const RADICE = join(QUI, '..', '..');
const anno = Number(process.argv[2]);
const dati = JSON.parse(await readFile(join(RADICE, 'ops', 'finanze', `imu-${anno}.json`), 'utf8'));
const { _leggimi, ...scelte } = JSON.parse(await readFile(join(QUI, 'imu-scelte.json'), 'utf8'));
// Slug e nomi aggiornati da capoluoghi.json (il file scaricato può essere di una versione precedente).
const capoluoghi = JSON.parse(await readFile(join(QUI, '..', 'omi', 'capoluoghi.json'), 'utf8'));
const perCodice = new Map(capoluoghi.map((c) => [c.codcat, c]));
for (const r of dati.risultati) Object.assign(r, { slug: perCodice.get(r.codcat).slug, nome: perCodice.get(r.codcat).nome });

const out = {};
const daRivedere = [];
for (const r of dati.risultati) {
  const s = scelte[r.slug] || {};
  if (s.esclusa || r.errore || (r.imposta && r.imposta !== 'IMU')) {
    out[r.slug] = { esclusa: s.esclusa || (r.imposta ? `nel comune si applica ${r.imposta}, non l'IMU` : 'prospetto non trovato') };
    continue;
  }
  const tipo = (t) => r.condizioni.filter((c) => c.tipi.includes(t) && !c.tipi.includes('particolare') && !c.tipi.includes('transitorio'));
  const una = (lista) => (lista.length === 1 ? lista[0].aliquota : null);
  const disp = tipo('disposizione'), conc = tipo('concordato'), lib = tipo('libero');
  // Più righe dello stesso tipo (per esempio per categorie o durate diverse): serve una scelta a mano.
  for (const [nome, l] of [['disposizione', disp], ['concordato', conc], ['libero', lib]]) {
    if (l.length > 1 && s[nome] == null) daRivedere.push(`${r.nome}: ${l.length} righe "${nome}" (${l.map((x) => x.aliquota + '%').join(', ')})`);
  }
  out[r.slug] = {
    annoProspetto: r.annoProspetto,
    delibera: r.prospetto.delibera, dataDelibera: r.prospetto.dataDelibera, pubblicato: r.prospetto.pubblicato,
    url: r.url,
    altriFabbricati: r.altriFabbricati,
    disposizione: s.disposizione ?? una(disp) ?? r.altriFabbricati,
    concordato: s.concordato ?? una(conc) ?? r.altriFabbricati,
    libero: s.libero ?? una(lib) ?? r.altriFabbricati,
    ...(s.nota ? { nota: s.nota } : {}),
  };
  if (r.altriFabbricati == null) daRivedere.push(`${r.nome}: aliquota degli altri fabbricati non letta`);
}
const oggi = new Date().toISOString().slice(0, 10);
await writeFile(join(RADICE, 'src', 'data', 'imu-capoluoghi.js'), `// ─────────────────────────────────────────────────────────────
// Aliquote IMU ${anno} sulle abitazioni diverse dall'abitazione principale, capoluoghi di provincia.
// GENERATO da scripts/finanze/imu-dati.mjs il ${oggi} (dati scaricati il ${dati.scaricato}):
// non modificare a mano. Fonte: Dipartimento delle Finanze, prospetti delle aliquote IMU
// (art. 1, c. 757, L. 160/2019). annoProspetto: se il comune non ha pubblicato il prospetto
// ${anno}, valgono le aliquote dell'anno prima (art. 1, c. 169, L. 296/2006).
// Aliquote in percentuale. Il concordato è prima della riduzione al 75% (L. 160/2019, art. 1 c. 760).
// ─────────────────────────────────────────────────────────────
export const FONTE_IMU = {
  nome: 'Dipartimento delle Finanze, IMU: prospetti delle aliquote dei comuni',
  anno: ${anno},
  scaricato: '${dati.scaricato}',
  url: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_imu/sceltaregione.htm',
};

export const IMU_CAPOLUOGHI = ${JSON.stringify(out, null, 1)};
`);
console.log(`Scritto src/data/imu-capoluoghi.js: ${Object.values(out).filter((x) => !x.esclusa).length} capoluoghi con IMU.`);
if (daRivedere.length) console.log('Da rivedere a mano (scripts/finanze/imu-scelte.json):\n' + daRivedere.join('\n'));
