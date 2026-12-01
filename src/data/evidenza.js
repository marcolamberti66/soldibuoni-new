// Pagine da spingere con i link interni, scelte sui dati di Search Console (ultimi 3 mesi, 30 agosto
// a 29 novembre 2026, letti il 1° dicembre 2026). Si cambiano qui e le pagine si aggiornano da sole.

// Scadenza in evidenza in home, in /casa e in /tasse-casa. Dopo la data `fino` la striscia sparisce
// (alla build e, nel browser, anche prima della build successiva).
export const SCADENZA = {
  fino: '2026-12-16',
  k: 'In scadenza',
  t: 'Saldo IMU 2026 entro mercoledì 16 dicembre',
  d: 'Rendita, aliquota 2026 del Comune e acconto di giugno: calcola quanto pagare.',
  href: '/guida/imu#calcola',
  cta: 'Calcola il saldo',
};

// Pagine stipendio per importo in posizione 7 a 11 con CTR sotto lo 0,3%.
// Titoli cambiati il 27 novembre 2026: non toccarli prima della lettura di metà gennaio 2027.
export const STIPENDI_EVIDENZA = [22000, 25000, 26000, 28000];

// Pagine mutuo per importo e durata in posizione 10 a 12.
export const MUTUI_EVIDENZA = [
  { importo: 80000, durata: 15 },
  { importo: 80000, durata: 20 },
];
