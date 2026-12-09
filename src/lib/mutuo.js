// Calcoli condivisi dalle pagine sul mutuo (per importo, per importo e durata) e dai collegamenti
// che arrivano da stipendio e affitto vs mutuo. I tassi stanno in src/data/tassi.js.
import { stipendioSenzaLuogo } from './stipendio.js';

// Importi e durate con una pagina propria. Scelti sulle ricerche reali (Search Console, 29 agosto a
// 28 novembre 2026): le durate di 5 anni e gli importi 270, 320, 380, 420 e 480 mila euro non
// avevano quasi impressioni e sono stati accorpati (redirect 301 in netlify.toml).
export const IMPORTI_MUTUO = [
  50000, 60000, 70000, 80000, 90000, 100000, 110000, 120000, 130000, 140000, 150000, 160000,
  170000, 180000, 190000, 200000, 220000, 240000, 250000, 280000, 300000, 350000, 400000, 450000, 500000,
];
export const DURATE_MUTUO = [10, 15, 20, 25, 30];

// Importi e durate ritirati, per generare i redirect.
export const IMPORTI_RITIRATI = [270000, 320000, 380000, 420000, 480000];
export const DURATE_RITIRATE = [5];

// Quota del netto che usiamo come limite prudente per affitto o rata. È una nostra convenzione, non
// un limite di legge: ogni banca valuta il proprio rapporto rata/reddito.
export const QUOTA_REDDITO = 0.30;

// Pagine stipendio per importo esistenti (stessa lista di calcolo-stipendio/[lordo].astro).
export const RAL_PAGINE = [
  ...Array.from({ length: 36 }, (_, i) => 15000 + i * 1000),
  55000, 60000, 65000, 70000, 75000, 80000, 85000, 90000, 100000, 120000, 150000,
];

export const piuVicino = (lista, x) => lista.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

/** Rata mensile con ammortamento alla francese. */
export function rata(capitale, anni, tassoPerc) {
  const i = tassoPerc / 100 / 12, n = anni * 12;
  return (capitale * i) / (1 - Math.pow(1 + i, -n));
}

/** Rata, interessi totali e piano annuale (quota capitale, quota interessi, debito residuo). */
export function piano(capitale, anni, tassoPerc) {
  const i = tassoPerc / 100 / 12, r = rata(capitale, anni, tassoPerc);
  const anniPiano = [];
  let debito = capitale;
  for (let a = 1; a <= anni; a++) {
    let qc = 0, qi = 0;
    for (let m = 0; m < 12; m++) {
      const int = debito * i;
      qi += int; qc += r - int; debito -= r - int;
    }
    anniPiano.push({ anno: a, capitale: qc, interessi: qi, residuo: Math.max(0, debito) });
  }
  const interessi = r * anni * 12 - capitale;
  return { rata: r, interessi, totale: capitale + interessi, anni: anniPiano };
}

/** RAL minima (a 100 €) con cui il netto annuo diviso 12 arriva a nettoMese. Motore stipendio 2026. */
export function ralPerNettoMese(nettoMese) {
  const nettoServe = nettoMese * 12;
  let lo = 5000, hi = 400000;
  while (hi - lo > 100) {
    const mid = Math.round((lo + hi) / 2 / 100) * 100;
    if (stipendioSenzaLuogo(mid).netto >= nettoServe) hi = mid; else lo = mid;
  }
  return hi;
}

/** RAL minima (a 100 €) perché la rata non superi il 30% del netto annuo diviso 12. Motore stipendio 2026. */
export function ralPerRata(rataMese) {
  return ralPerNettoMese(rataMese / QUOTA_REDDITO);
}

// Stipendi netti mensili con una pagina "mutuo con stipendio di X euro" (/mutuo/stipendio-X-euro).
// Scelti sui suggerimenti di ricerca di Google (dicembre 2026): da 1.000 a 3.000 € ogni 100, più 3.500 e 4.000.
export const NETTI_MUTUO = [...Array.from({ length: 21 }, (_, i) => 1000 + i * 100), 3500, 4000];
export const DURATE_STIPENDIO = [20, 25, 30];

/** Mutuo (capitale) che si sostiene con una rata data, a una durata e un tasso. */
export function capitalePerRata(rataMese, anni, tassoPerc) {
  const i = tassoPerc / 100 / 12, n = anni * 12;
  return (rataMese * (1 - Math.pow(1 + i, -n))) / i;
}

export const eur = (n) => new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' }).format(Math.round(n));
