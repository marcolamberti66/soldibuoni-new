// ─────────────────────────────────────────────────────────────
// Tassi di mercato usati da tutte le pagine sul mutuo.
// Un solo posto da aggiornare, una volta al mese: le pagine mostrano
// la data e la fonte, così chi legge sa quanto sono freschi i numeri.
// ─────────────────────────────────────────────────────────────
export const TASSI = {
  aggiornato: '2026-11-18',
  aggiornatoTesto: 'novembre 2026',
  fonte: 'Facile.it, media dei tassi sui mutui di novembre 2026',
  fonteUrl: 'https://www.facile.it/mutui/news/mutui-media-novembre-2026.html',
  // Cosa misura: media di quattro offerte simulate su Facile.it per 160.000 € in 30 anni, prima casa,
  // valore dell'immobile 200.000 €. Articolo pubblicato il 17/11/2026. Non è una media di mercato.
  fonteNota: 'media di quattro offerte simulate per un mutuo prima casa da 160.000 € in 30 anni, pubblicata il 17 novembre 2026',
  // Tassi medi (TAN) delle offerte di mutuo prima casa.
  fisso: 3.06,
  variabile: 2.75,
  // Parametri di riferimento, verificati il 27/11/2026: Euribor 3 mesi fixing del 10/11/2026,
  // curva Eurirs (IRS) fixing dell'11/11/2026. Fonte: Facile.it (pagine Euribor ed Eurirs).
  euribor3m: 2.738,
  irs: { 10: 3.40, 15: 3.45, 20: 3.42, 25: 3.35, 30: 3.27 },
};

/** IRS della durata più vicina. */
export function irsPer(anni) {
  const d = anni <= 10 ? 10 : anni <= 15 ? 15 : anni <= 20 ? 20 : anni <= 25 ? 25 : 30;
  return TASSI.irs[d];
}

export const fmtPerc = (n) => n.toFixed(2).replace('.', ',') + '%';
