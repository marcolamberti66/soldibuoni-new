// Detrazioni della casa nel 730. Si aggiornano qui quando cambia la legge (di solito con la legge di
// Bilancio di fine anno). Fonti: TUIR (DPR 917/1986) artt. 15, 16 e 16-bis; legge 199/2025, art. 1,
// comma 22, per le aliquote dei lavori pagati nel 2026; legge 242/2026, art. 1, comma 19, per il 2027. Stessi valori della guida /guida/730-casa.
export const DETRAZIONI = {
  // Anno delle spese a cui si riferiscono le regole sotto, e anno del 730 in cui si indicano.
  annoSpese: 2026, anno730: 2027,
  mutuo: { aliquota: 0.19, tettoInteressi: 4000 },
  affitto: [
    { t: 'Canone libero', v: '300 € con reddito fino a 15.493,71 €, 150 € fino a 30.987,41 €' },
    { t: 'Canone concordato', v: '495,80 € con reddito fino a 15.493,71 €, 247,90 € fino a 30.987,41 €' },
    { t: 'Giovani dai 20 ai 31 anni', v: 'il 20% del canone, da 991,60 € a 2.000 €, con reddito fino a 15.493,71 €, nei primi quattro anni del contratto' },
  ],
  lavori: { principale: 0.5, altre: 0.36, tetto: 96000, anni: 10, nota: 'aliquote per le spese pagate nel 2026 e nel 2027' },
  mobili: { aliquota: 0.5, tetto: 5000, anni: 10 },
  calendario: { precompilato: 'fine aprile', invio: '30 settembre' },
  fonte: { t: 'TUIR artt. 15, 16 e 16-bis; legge 199/2025, art. 1, comma 22; legge 242/2026, art. 1, comma 19', url: '/guida/730-casa' },
};
