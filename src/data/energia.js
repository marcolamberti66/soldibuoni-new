// Prezzi di riferimento ARERA per i clienti vulnerabili: l'unico prezzo "ufficiale" pubblicato per una
// famiglia tipo. Sul mercato libero ognuno paga il prezzo del proprio contratto.
export const LUCE = {
  periodo: 'gennaio, febbraio e marzo 2027', aggiornato: '2026-12-30',
  prezzoKwh: 0.4012, // €/kWh tasse incluse, cliente tipo vulnerabile in Maggior Tutela
  consumoTipo: 2000, potenzaTipo: 3, // kWh/anno, kW
  spesaAnno2026: 665.38, // € spesa annua stimata del cliente tipo, dal 1/1 al 31/12/2026
  // La spesa 2026 sta nel comunicato del quarto trimestre 2026, non in quello del prezzo corrente.
  fonteAnno: 'ARERA, comunicato del 29 settembre 2026',
  urlAnno: 'https://www.arera.it/comunicati-stampa/dettaglio/elettricità-maggior-tutela-373-nel-iv-trimestre-2026-per-i-clienti-vulnerabili',
  fonte: 'ARERA, comunicato del 30 dicembre 2026',
  url: 'https://www.arera.it/comunicati-stampa/dettaglio/elettricita-maggior-tutela-76-nel-i-trimestre-2027-per-i-clienti-vulnerabili',
};
export const GAS = {
  periodo: 'novembre 2026', aggiornato: '2026-12-02',
  prezzoSmc: 1.7901, // €/Smc tasse incluse, nuovo cliente tipo nel Servizio di tutela della vulnerabilità (179,01 c€/Smc)
  consumoTipo: 1100, // Smc/anno
  fonte: 'ARERA, comunicato del 2 dicembre 2026',
  url: 'https://www.arera.it/comunicati-stampa/dettaglio/gas-arera-comunica-il-valore-della-materia-prima-del-servizio-di-tutela-della-vulnerabilita-per-novembre-2026',
};
export const ISTAT = {
  anno: 2025, spesaMese: 2782, quotaAbitazione: 36.0, affittoMedio: 438, rataMutuoMedia: 565,
  famiglieAffitto: '4,8 milioni', famiglieMutuo: '3,4 milioni', single: 2070,
  aree: { 'Nord-est': 3087, 'Centro': 3052, 'Nord-ovest': 2974, 'Isole': 2338, 'Sud': 2215 },
  fonte: 'ISTAT, Le spese per i consumi delle famiglie, anno 2025 (8 ottobre 2026)',
  url: 'https://www.istat.it/comunicato-stampa/spese-per-consumi-delle-famiglie-anno-2025/',
};
export const eur = (n, d = 0) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
