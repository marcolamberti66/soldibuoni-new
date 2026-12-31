// ─────────────────────────────────────────────────────────────
// Regole fiscali degli affitti (brevi e lunghi) usate dall'app e dal sito.
// Un solo posto da aggiornare: ogni valore ha la sua fonte primaria.
// Verificate il 6 dicembre 2026.
// ─────────────────────────────────────────────────────────────
export const FISCO_AFFITTI = {
  verificato: '2026-12-06',
  verificatoTesto: '6 dicembre 2026',
  breve: {
    // Cedolare sulle locazioni fino a 30 giorni: 26%, ridotta al 21% per una sola unità
    // a scelta del contribuente, indicata in dichiarazione. Base: intero canone, senza
    // l'abbattimento del 5%. Fonte: Agenzia delle Entrate, guida aprile 2026, cap. 2.
    aliquota: 26,
    ridotta: 21,
    // Ritenuta degli intermediari che incassano: 21% a titolo d'acconto, sul lordo
    // pagato dall'ospite, compresa la provvigione dovuta dall'host. Stessa guida, cap. 3.
    ritenuta: 21,
    // Dal 2026 il regime vale con non più di due appartamenti destinati per periodo
    // d'imposta; oltre, l'attività si presume d'impresa. L. 199/2025, art. 1, c. 17.
    maxAppartamenti: 2,
  },
  lungo: {
    // Cedolare sulle locazioni abitative ordinarie: 21%, 10% per il canone concordato
    // nei comuni previsti. Fonte: istruzioni Redditi PF 2026, quadro RB, colonna 11.
    // Il 10% resta per i contratti concordati firmati entro il 31/12/2026. Per quelli firmati nel 2027
    // è 5% (1% con inquilino sotto i 36 anni): legge 242/2026, art. 1, comma 23. Non ancora nei calcoli.
    libero: 21,
    concordato: 10,
  },
  // Regime ordinario: il canone entra nel reddito IRPEF. Per gli affitti lunghi si dichiara
  // il 95% del canone (abbattimento forfettario del 5%, richiamato nella guida AdE).
  abbattimentoOrdinario: 5,
};

export const FONTI_AFFITTI = [
  { t: 'Agenzia delle Entrate, Locazioni brevi: la disciplina fiscale e le regole per gli intermediari, aprile 2026', url: 'https://www.agenziaentrate.gov.it/portale/documents/d/guest/locazioni_brevi_disciplina_fiscale_e_regole_per_intermediari_aprile-2026' },
  { t: 'Legge 30 dicembre 2025, n. 199, art. 1, comma 17 (Gazzetta Ufficiale n. 301 del 30 dicembre 2025, S.O. n. 42/L)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-12-30;199' },
  { t: 'Agenzia delle Entrate, istruzioni Redditi Persone fisiche 2026, fascicolo 1, quadro RB (aggiornate al 28 maggio 2026)', url: 'https://www.agenziaentrate.gov.it/portale/documents/d/guest/pf1_istruzioni_2026_agg-28-05-2026' },
];

export const USI = {
  principale: { l: 'Ci vivo', sub: 'abitazione principale', icona: 'casa' },
  seconda: { l: 'Seconda casa', sub: 'per me o la famiglia', icona: 'chiave' },
  breve: { l: 'Affitto breve', sub: 'Airbnb, Booking, diretto', icona: 'calendario' },
  lungo: { l: 'Affitto lungo', sub: 'contratto 4+4 o 3+2', icona: 'documento' },
};
export const usoDi = (casa) => (casa?.uso && USI[casa.uso] ? casa.uso : 'principale');
export const rende = (casa) => ['breve', 'lungo'].includes(usoDi(casa));
