// Registro pubblico delle correzioni (/metodo#correzioni) e data dell'ultima verifica delle fonti.
// Una voce per ogni errore sostanziale corretto in una pagina pubblicata: cifra, regola o calcolo.
// Le voci più recenti in cima. Le date sono quelle della correzione pubblicata (storia del repository).

export const VERIFICA_FONTI = '2026-12-09';

export const CORREZIONI = [
  {
    data: '2026-12-09', pagina: '/tassi-mutui', titolo: 'Tassi dei mutui: fonte primaria',
    prima: 'Rate e stipendi necessari nelle pagine sul mutuo usavano la media di quattro offerte simulate da un comparatore (fisso 3,06%, variabile 2,75% a novembre 2026): erano sotto i tassi dei contratti firmati davvero di circa 0,6 o 0,7 punti (TAN di ottobre 2026, nostro calcolo sui dati Banca d\'Italia).',
    ora: 'Usano i tassi medi dei nuovi mutui per la casa in Italia pubblicati dalla Banca d\'Italia nelle statistiche della BCE, aggiornati ogni mese, con lo storico nella pagina dei tassi.',
  },
  {
    data: '2026-12-01', pagina: '/calcolo-stipendio', titolo: 'Calcolo dello stipendio: deducibilità del fondo pensione',
    prima: 'I versamenti al fondo pensione erano indicati come deducibili fino a 5.164,57 € l\'anno.',
    ora: 'Il limite è 5.300 € l\'anno dal 2026 (d.lgs. 252/2005, art. 8, comma 4).',
  },
  {
    data: '2026-12-01', pagina: '/mutuo', titolo: 'Simulatore mutuo: quanto vale lo spread',
    prima: 'Tra un tasso dell\'1% e uno dell\'1,5% su 200.000 € in 30 anni la differenza era indicata in circa 15.000 €.',
    ora: 'Con l\'ammortamento alla francese la differenza è di circa 16.900 € (rata di 643,28 € contro 690,24 €, nostro calcolo). Il testo è stato riscritto e l\'esempio ora usa il tasso fisso medio del mese.',
  },
  {
    data: '2026-11-26', pagina: '/calcolo-stipendio', titolo: 'Calcolo dello stipendio 2026',
    prima: 'Il calcolo non applicava il taglio del cuneo fiscale e riduceva il trattamento integrativo in modo lineare tra 15.000 e 28.000 €, invece di calcolarlo secondo il DL 3/2020.',
    ora: 'Applica il taglio del cuneo (legge 207/2024), il trattamento integrativo corretto e la detrazione per i figli a carico di 21 anni o più (art. 12 TUIR).',
  },
  {
    data: '2026-11-26', pagina: '/mutuo', titolo: 'Tassi dei mutui',
    prima: 'Le pagine sul mutuo usavano tassi diversi tra loro, senza data né fonte.',
    ora: 'Tutte le pagine usano gli stessi tassi, con fonte e data di aggiornamento indicate.',
  },
];
