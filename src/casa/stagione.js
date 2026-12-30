// ─────────────────────────────────────────────────────────────
// Promemoria di stagione: cose da fare in casa legate al
// calendario, filtrate sul profilo della casa. Solo indicazioni
// stabili; date di legge solo dove sono fisse (IMU 16/6 e 16/12).
// ─────────────────────────────────────────────────────────────

const TUTTI = [
  {
    id: 'imu-saldo', mesi: [11, 12], fino: '12-16', quando: (c) => c.titolo !== 'affitto',
    titolo: 'IMU: saldo entro il 16 dicembre',
    testo: 'Riguarda seconde case, immobili non abitativi e abitazioni principali di lusso (A/1, A/8, A/9). Sulla prima casa ordinaria non è dovuta.',
    categoria: 'imu', link: { href: '/guida/imu#calcola', t: 'Calcola il saldo' },
  },
  {
    id: 'imu-acconto', mesi: [5, 6], fino: '06-16', quando: (c) => c.titolo !== 'affitto',
    titolo: 'IMU: acconto entro il 16 giugno',
    testo: 'Vale per seconde case e immobili non abitativi. Se hai solo la prima casa ordinaria non devi nulla.',
    categoria: 'imu', link: { href: '/guida/imu#calcola', t: 'Come si calcola' },
  },
  {
    id: 'autolettura-inverno', mesi: [11, 12, 1, 2, 3], quando: (c) => c.riscaldamento === 'gas_autonomo',
    titolo: 'D\'inverno, l\'autolettura del gas conviene',
    testo: 'Nei mesi freddi le stime sbagliano di più. Comunicare la lettura del contatore quando il fornitore apre la finestra evita conguagli pesanti in primavera.',
    categoria: 'gas',
  },
  {
    id: 'caldaia-autunno', mesi: [9, 10], quando: (c) => c.riscaldamento === 'gas_autonomo',
    titolo: 'Caldaia: manutenzione prima dell\'inverno',
    testo: 'La manutenzione periodica è obbligatoria con la cadenza indicata nel libretto d\'impianto. Farla prima dell\'accensione costa meno e ti evita l\'attesa dei mesi freddi.',
    categoria: 'manutenzione',
  },
  {
    id: 'interessi-mutuo', mesi: [1, 2, 3], quando: (c) => c.titolo === 'proprieta_mutuo',
    titolo: 'Certificazione interessi del mutuo',
    testo: 'Nei primi mesi dell\'anno la banca rende disponibile la certificazione degli interessi pagati: serve per la detrazione nel 730. Scaricala e conservala.',
    categoria: 'mutuo', link: { href: '#/730', t: 'Apri il tuo 730' },
  },
  {
    id: '730-mutuo', mesi: [4, 5, 6], quando: (c) => c.titolo === 'proprieta_mutuo',
    titolo: '730: controlla gli interessi del mutuo',
    testo: 'Nel precompilato verifica che gli interessi passivi del mutuo sulla prima casa ci siano e siano corretti: valgono una detrazione del 19%.',
    categoria: 'mutuo', link: { href: '#/730', t: 'Confronta con la nostra stima' },
  },
  {
    id: 'condizionatori', mesi: [5, 6], quando: () => true,
    titolo: 'Climatizzatori: filtri puliti prima dell\'estate',
    testo: 'Filtri sporchi fanno lavorare di più il compressore e consumare più energia. Si lavano con acqua tiepida in pochi minuti.',
    categoria: 'luce',
  },
  {
    id: 'rinnovi-gennaio', mesi: [12, 1], quando: () => true,
    titolo: 'Inizio anno: il momento dei ritocchi di prezzo',
    testo: 'Molti operatori telefonici e fornitori aggiornano i listini a inizio anno. Leggi le comunicazioni in arrivo: per le modifiche unilaterali hai diritto di recesso senza penali.',
    categoria: 'internet',
  },
  {
    id: 'affitto-ricevute', mesi: [1, 2, 3], quando: (c) => c.titolo === 'affitto',
    titolo: 'Affitto: conserva le ricevute per il 730',
    testo: 'Per chi vive in affitto nell\'abitazione principale esistono detrazioni che dipendono dal reddito e dal tipo di contratto. Tieni a portata contratto e prove di pagamento.',
    categoria: 'affitto', link: { href: '#/730', t: 'Apri il tuo 730' },
  },
  {
    id: '730-casa', mesi: [4, 5, 6, 7, 8, 9], quando: (c) => c.titolo !== 'proprieta_mutuo' && c.titolo !== 'affitto',
    titolo: 'Il 730 della casa',
    testo: 'Da fine aprile è disponibile il 730 precompilato, da inviare entro il 30 settembre. Le spese della casa dell\'anno scorso e i documenti da avere pronti sono riuniti in un\'unica pagina.',
    categoria: 'imu', link: { href: '#/730', t: 'Apri il tuo 730' },
  },
  {
    id: 'anno-casa', mesi: [12, 1], quando: () => true,
    titolo: 'Com\'è andato l\'anno della casa',
    testo: 'Il totale delle spese, voce per voce, il mese più pesante e il confronto con l\'anno prima, dalle bollette e dalle spese fisse che hai registrato.',
    categoria: 'altro', link: { href: '#/anno', t: 'Vedi il riepilogo' },
  },
  {
    id: 'canone-tv', mesi: [12, 1], quando: () => true,
    titolo: 'Canone TV: la dichiarazione entro il 31 gennaio',
    testo: 'Il canone di 90 euro arriva nella bolletta della luce. Se in casa non c\'è un televisore, la dichiarazione di non detenzione presentata entro il 31 gennaio vale per tutto l\'anno.',
    categoria: 'luce', link: { href: '/guida/canone-rai-bolletta', t: 'Come si presenta' },
  },
  {
    id: 'isee-bonus', mesi: [1, 2], quando: () => true,
    titolo: 'Bonus sociale: serve un ISEE dell\'anno nuovo',
    testo: 'Lo sconto su luce, gas, acqua e TARI arriva in automatico con un ISEE fino a 9.796 euro, o 20.000 con quattro figli a carico. Se pensi di averne diritto, presenta la DSU all\'INPS a inizio anno.',
    categoria: 'luce', link: { href: '/guida/bonus-sociale-bollette', t: 'Chi ne ha diritto' },
  },
  {
    id: 'riscaldamento-zona', mesi: [10, 11], quando: (c) => c.riscaldamento === 'gas_autonomo' || c.riscaldamento === 'pompa_calore',
    titolo: 'Riscaldamento: date e ore dipendono dalla zona',
    testo: 'Periodo di accensione e ore al giorno cambiano con la zona climatica del Comune; in casa la media non deve superare 20 gradi, più 2 di tolleranza.',
    categoria: 'gas', link: { href: '/guida/riscaldamento-accensione', t: 'La tabella per zona' },
  },
  {
    id: 'prezzo-luce', mesi: [1, 4, 7, 10], quando: () => true,
    titolo: 'Nuovo trimestre, nuovo prezzo di riferimento della luce',
    testo: 'ARERA aggiorna ogni tre mesi il prezzo di riferimento. Confrontalo con il tuo costo al kWh per capire se il tuo contratto è in linea.',
    categoria: 'luce', link: { href: '/notizie', t: 'Le notizie del periodo' },
  },
];

// Un consiglio con una scadenza (`fino`, mese e giorno) sparisce il giorno dopo. Se la data cade di sabato
// o domenica il termine slitta al lunedì (art. 7, comma 1, lettera h, DL 70/2011).
function scaduto(fino, oggi) {
  if (!fino) return false;
  const d = new Date(oggi.slice(0, 4) + '-' + fino + 'T12:00:00Z');
  while (d.getUTCDay() % 6 === 0) d.setUTCDate(d.getUTCDate() + 1);
  return oggi > d.toISOString().slice(0, 10);
}

export function consigliDelMese(casa, data = new Date()) {
  const oggi = data.toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
  const m = Number(oggi.slice(5, 7));
  return TUTTI.filter((t) => t.mesi.includes(m) && !scaduto(t.fino, oggi) && t.quando(casa || {}));
}
