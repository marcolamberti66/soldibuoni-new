// ─────────────────────────────────────────────────────────────
// Calcoli per capoluogo usati dalle pagine /dati e dall'app: addizionali
// IRPEF, IMU sulla seconda casa, anni di reddito per una casa da 80 m².
// I dati stanno in src/data (generati dagli script in scripts/); qui solo
// i calcoli, tutti NOSTRI e dichiarati come tali nelle pagine.
// ─────────────────────────────────────────────────────────────
import { ADDIZIONALI_COMUNALI } from '../data/addizionali-comunali.js';
import { REDDITI_CAPOLUOGHI } from '../data/redditi-capoluoghi.js';
import { RENDITE_CAPOLUOGHI } from '../data/rendite-capoluoghi.js';
import { IMU_CAPOLUOGHI } from '../data/imu-capoluoghi.js';
import { PREZZI_CAPOLUOGHI } from '../data/prezzi-capoluoghi.js';
import { addizionaleRegionale, calcolaStipendio, INPS } from './stipendio.js';

// Redditi imponibili usati come esempio nelle classifiche.
export const REDDITI_ESEMPIO = [20000, 30000, 50000];
export const MQ_CASA = 80;

// Coefficienti di legge per la base imponibile IMU di un'abitazione (gruppo A esclusa A/10):
// rendita rivalutata del 5% (L. 662/1996, art. 3 c. 48) per il moltiplicatore 160 (L. 160/2019, art. 1 c. 745).
export const IMU_RIVALUTAZIONE = 1.05;
export const IMU_MOLTIPLICATORE = 160;
// Riduzione al 75% dell'imposta per le case affittate a canone concordato (L. 160/2019, art. 1 c. 760).
export const IMU_RIDUZIONE_CONCORDATO = 0.75;

export const CAPOLUOGHI = ADDIZIONALI_COMUNALI.map(({ slug, nome, sigla, regione }) => ({ slug, nome, sigla, regione }));
export const capoluogo = (slug) => CAPOLUOGHI.find((c) => c.slug === slug);

// Nome della regione come lo usa il motore dello stipendio (Trentino-Alto Adige diviso per provincia).
function regioneStipendio(c) {
  if (c.regione === 'Trentino-Alto Adige') return c.sigla === 'BZ' ? 'Alto Adige (Bolzano)' : 'Trentino (Trento)';
  if (c.regione === 'Friuli-Venezia Giulia') return 'Friuli Venezia Giulia';
  return c.regione;
}

const progressiva = (r, scaglioni) => {
  let t = 0, prec = 0;
  for (const [fino, aliq] of scaglioni) {
    if (r <= prec) break;
    t += (Math.min(r, fino) - prec) * aliq / 100;
    prec = fino;
  }
  return t;
};

/** Addizionale comunale annua per un reddito imponibile, secondo la delibera in vigore. */
export function addizionaleComunaleCapoluogo(slug, imponibile) {
  const d = ADDIZIONALI_COMUNALI.find((x) => x.slug === slug);
  if (!d || d.nonApplica || imponibile <= d.esenzione) return 0;
  return progressiva(imponibile, d.scaglioni);
}

/** Addizionale comunale e regionale per un reddito imponibile in un capoluogo. */
export function addizionali(slug, imponibile) {
  const c = capoluogo(slug);
  const comunale = addizionaleComunaleCapoluogo(slug, imponibile);
  const regionale = addizionaleRegionale(regioneStipendio(c), imponibile);
  return { comunale, regionale, totale: comunale + regionale };
}

/** Aliquota comunale "a regime" (quella dello scaglione più alto), per descrivere la delibera. */
export const aliquotaMassima = (d) => (d.nonApplica ? 0 : Math.max(...d.scaglioni.map((s) => s[1])));

export const datiAddizionale = (slug) => ADDIZIONALI_COMUNALI.find((x) => x.slug === slug);

/** IMU annua su una seconda casa da 80 m² con la rendita media del capoluogo. */
export function imuSecondaCasa(slug) {
  const imu = IMU_CAPOLUOGHI[slug];
  const r = RENDITE_CAPOLUOGHI[slug];
  if (!imu || imu.esclusa) return imu ? { ...imu } : null;
  const rendita = r ? r.renditaMq * MQ_CASA : null;
  const base = rendita ? rendita * IMU_RIVALUTAZIONE * IMU_MOLTIPLICATORE : null;
  const conto = (aliq, rid = 1) => (base && aliq != null ? Math.round(base * aliq / 100 * rid) : null);
  return {
    ...imu,
    rendita: rendita ? Math.round(rendita) : null,
    imuDisposizione: conto(imu.disposizione),
    imuConcordato: conto(imu.concordato, IMU_RIDUZIONE_CONCORDATO),
  };
}

/** Anni di reddito medio da lavoro dipendente per comprare 80 m² al valore OMI medio del comune. */
export function anniPerCasa(slug) {
  const p = PREZZI_CAPOLUOGHI[slug];
  const r = REDDITI_CAPOLUOGHI[slug];
  const c = capoluogo(slug);
  if (!p || !r || !c) return null;
  const prezzo = p.prezzoMq * MQ_CASA;
  const reddito = r.redditoDipendenteMedio;
  // Netto stimato: dal reddito imponibile si risale alla retribuzione lorda aggiungendo i contributi
  // INPS a carico del lavoratore (9,19% sotto la prima fascia), poi si applica il motore dello
  // stipendio 2026 con addizionale regionale e comunale del capoluogo. Nostra stima.
  const ral = reddito / (1 - INPS.aliquota);
  const s = calcolaStipendio({ ral, regione: regioneStipendio(c), comune: 'Altro comune' });
  const netto = s.netto + s.addCom - addizionaleComunaleCapoluogo(slug, s.imponibile);
  return {
    prezzoMq: p.prezzoMq, prezzo, reddito, netto: Math.round(netto),
    anniLordo: prezzo / reddito, anniNetto: prezzo / netto,
    affittoMese: Math.round(p.affittoMq * MQ_CASA),
    quotaAffittoNetto: (p.affittoMq * MQ_CASA * 12) / netto,
  };
}

const ordina = (arr, k, desc = true) => [...arr].sort((a, b) => (desc ? b[k] - a[k] : a[k] - b[k]));

export function classificaAddizionali(imponibile = 30000) {
  return ordina(CAPOLUOGHI.map((c) => ({ ...c, ...addizionali(c.slug, imponibile) })), 'totale');
}
export function classificaImu() {
  return ordina(CAPOLUOGHI.map((c) => ({ ...c, ...imuSecondaCasa(c.slug) })).filter((x) => x.imuDisposizione != null), 'imuDisposizione');
}
export function classificaAnni() {
  return ordina(CAPOLUOGHI.map((c) => ({ ...c, ...anniPerCasa(c.slug) })).filter((x) => x.anniLordo), 'anniLordo');
}
export const posizione = (lista, slug) => lista.findIndex((x) => x.slug === slug) + 1;
