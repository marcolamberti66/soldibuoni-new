// ─────────────────────────────────────────────────────────────
// Elenco unico degli strumenti: lo leggono /strumenti (sito) e la scheda Strumenti dell'app.
// Qui sta solo quello che calcola o prepara qualcosa. Guide e notizie si leggono: stanno altrove.
//   sito: pagina pubblica, senza account · app: schermata dell'app (#/...), usa i dati della casa
// Nell'app vince `app`, nel sito vince `sito`. `soloSito`: nell'app c'è già un posto suo.
// ─────────────────────────────────────────────────────────────
export const GRUPPI_STRUMENTI = [
  { id: 'bollette', t: 'Bollette e consumi' },
  { id: 'mutuo', t: 'Mutuo, acquisto e affitto' },
  { id: 'tasse', t: 'Tasse e dichiarazione' },
  { id: 'documenti', t: 'Lettere e pratiche' },
  { id: 'budget', t: 'Persone e stipendio' },
];

export const STRUMENTI = [
  { g: 'bollette', i: 'luce', t: 'Controlla la tua bolletta', d: 'Il costo pieno al kWh o al metro cubo, la fine del prezzo, stime e conguagli.', sito: '/controlla-bolletta', soloSito: true },
  { g: 'bollette', i: 'luce', t: 'Prezzo dei tuoi contratti', d: 'Quando scadono le condizioni di luce, gas e internet e quanto paghi rispetto al riferimento ARERA.', app: 'prezzi' },
  { g: 'bollette', i: 'acqua', t: 'Quanto costa davvero', d: 'Una doccia, la stufetta, il phon, il forno: il costo di ogni gesto.', sito: '/quanto-costa', app: 'quanto-costa' },

  { g: 'mutuo', i: 'mutuo', t: 'Rata del mutuo', d: 'Rata, interessi totali e piano di ammortamento.', sito: '/mutuo' },
  { g: 'mutuo', i: 'dividi', t: 'Affitto o mutuo', d: 'Dopo quanti anni comprare costa meno che restare in affitto.', sito: '/affitto-vs-mutuo' },
  { g: 'mutuo', i: 'chiave', t: 'Spese per comprare casa', d: "Imposte di registro, ipotecaria e catastale, IVA e imposta sul mutuo, prima o seconda casa.", sito: '/spese-acquisto-casa' },
  { g: 'mutuo', i: 'panoramica', t: 'Mutuo e stipendio', d: 'Quanto mutuo regge il tuo stipendio netto, a 20, 25 e 30 anni.', sito: '/mutuo/stipendio-1500-euro' },
  { g: 'mutuo', i: 'panoramica', t: 'Tassi dei mutui', d: "I tassi medi dei nuovi mutui in Italia, mese per mese, dalla Banca d'Italia.", sito: '/tassi-mutui' },
  { g: 'mutuo', i: 'casa', t: 'Affitto breve o lungo', d: "Il confronto in un anno, con commissioni e imposte.", sito: '/guida/affitti-brevi#simulatore' },

  { g: 'tasse', i: 'documento', t: 'Il tuo 730', d: 'Interessi del mutuo, affitto, lavori e documenti da avere pronti.', app: '730' },
  { g: 'tasse', i: 'casa', t: 'Saldo IMU', d: 'Quanto versare per una seconda casa, da rendita e aliquota del Comune.', sito: '/guida/imu#calcola' },
  { g: 'tasse', i: 'tari', t: 'La TARI della tua città', d: 'Quanto si paga nei capoluoghi e come è cambiata rispetto all\'anno prima.', sito: '/tari' },
  { g: 'tasse', i: 'calendario', t: 'Scadenze della casa 2027', d: 'IMU, 730, canone TV e riscaldamento, da aggiungere al calendario del telefono.', sito: '/scadenze-casa', soloSito: true },

  { g: 'documenti', i: 'matita', t: 'Lettere pronte', d: "Disdetta di una polizza, reclamo sulla bolletta, richiesta all'amministratore, garanzia.", app: 'lettere' },
  { g: 'documenti', i: 'chiave', t: 'Trasloco', d: "Utenze, TARI, residenza e canone nell'ordine giusto, con le date.", app: 'trasloco' },
  { g: 'documenti', i: 'scudo', t: 'Scheda per il tecnico', d: 'Modello, numero di serie e garanzia di un apparecchio, da mandare su WhatsApp.', app: 'registro/garanzia' },

  { g: 'budget', i: 'dividi', t: 'Dividi le spese', d: 'Coinquilini, coppia, vacanza: chi deve a chi, con il minimo di bonifici.', sito: '/dividi', soloSito: true },
  { g: 'budget', i: 'archivio', t: 'Stipendio lordo e netto', d: 'Il netto in busta paga con IRPEF, contributi e detrazioni.', sito: '/calcolo-stipendio' },
];

const raggruppa = (lista) => GRUPPI_STRUMENTI
  .map((g) => ({ ...g, voci: lista.filter((s) => s.g === g.id) })).filter((g) => g.voci.length);

export const strumentiApp = () => raggruppa(STRUMENTI.filter((s) => !s.soloSito));
export const strumentiSito = () => raggruppa(STRUMENTI);
