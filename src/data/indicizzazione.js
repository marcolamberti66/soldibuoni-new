// Pagine che restano online e raggiungibili dal sito ma non chiedono di stare nei risultati di ricerca:
// hanno "noindex, follow" e non entrano nella sitemap (astro.config.mjs). Decisione del 28 dicembre 2026
// dopo il crollo delle impressioni del 5 dicembre: sono pagine da modello con poche o nessuna impressione
// in Search Console e nessun dato proprio della città o dell'importo oltre ai numeri.
//
// Per rimettere una pagina su Google: si toglie da qui, si alza il minimo in scripts/seo-minimi.json.
// Va fatto quando la pagina ha contenuto suo (per la TARI: una voce in src/data/tari-comuni.js con le
// tariffe del Comune), non prima. scripts/controllo-seo.mjs verifica che noindex e sitemap coincidano.
export const TARI_FUORI = [
  'agrigento', 'alessandria', 'ancona', 'aosta', 'arezzo', 'ascoli-piceno', 'asti', 'avellino', 'bari',
  'belluno', 'benevento', 'bergamo', 'biella', 'bolzano', 'brescia', 'brindisi', 'caltanissetta',
  'campobasso', 'caserta', 'catanzaro', 'cesena', 'chieti', 'como', 'cosenza', 'cremona', 'crotone', 'cuneo',
  'enna', 'fermo', 'ferrara', 'firenze', 'forli', 'frosinone', 'gorizia', 'grosseto', 'imperia', 'isernia',
  'l-aquila', 'la-spezia', 'latina', 'lecco', 'livorno', 'lodi', 'lucca', 'mantova', 'massa', 'matera',
  'messina', 'modena', 'novara', 'nuoro', 'oristano', 'padova', 'parma', 'pavia', 'perugia', 'pescara',
  'piacenza', 'pisa', 'pistoia', 'pordenone', 'potenza', 'prato', 'ragusa', 'ravenna', 'reggio-calabria',
  'reggio-emilia', 'rieti', 'rovigo', 'salerno', 'savona', 'siena', 'siracusa', 'sondrio', 'taranto',
  'teramo', 'terni', 'trento', 'trieste', 'udine', 'urbino', 'varese', 'venezia', 'verbania', 'vercelli',
  'verona', 'vibo-valentia', 'vicenza',
];

// RAL in euro delle pagine /calcolo-stipendio/<RAL>-euro-lordi.
export const STIPENDI_FUORI = [
  16000, 17000, 19000, 21000, 23000, 29000, 31000, 32000, 34000, 35000, 37000, 39000, 41000, 43000, 44000,
  46000, 47000, 49000, 50000, 70000, 120000, 150000,
];

const FUORI = new Set([
  ...TARI_FUORI.map((s) => `/tari/${s}`),
  ...STIPENDI_FUORI.map((r) => `/calcolo-stipendio/${r}-euro-lordi`),
]);

export const fuoriDaGoogle = (percorso) => FUORI.has(percorso);
