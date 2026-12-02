// "Quanto costa davvero": i dati fissi del calcolatore.
// Le costanti fisiche e i prezzi hanno una fonte. I valori di partenza dei campi (potenze, consumi,
// tempi, temperature, frequenze) sono stime SoldiBuoni per un apparecchio e un uso comuni, non medie
// statistiche: l'utente li modifica e la pagina lo dichiara.
import { LUCE, GAS } from './energia.js';

// Energia per scaldare un litro d'acqua di un grado: 4,186 kJ, cioè 1,163 Wh (calore specifico dell'acqua).
export const WH_LITRO_GRADO = 4.186 / 3.6;

// Potere calorifico convenzionale usato da ARERA per convertire i prezzi del gas: 0,03852 GJ/Smc.
export const PCS = {
  gjSmc: 0.03852,
  kwhSmc: (0.03852 * 1e6) / 3600, // 10,7 kWh per Smc
  fonte: 'ARERA, Atlante per il consumatore: il potere calorifico superiore',
  url: 'https://www.arera.it/en/atlante-per-il-consumatore/gas/la-bolletta/letture-e-consumi/cosa-e-il-potere-calorifico-superiore-p-indicato-in-bolletta',
};

// Acqua: spesa media nazionale 2025 di una famiglia di 3 persone con 182 m³ l'anno.
// Il prezzo al m³ è un nostro calcolo (spesa divisa per i metri cubi) e comprende le quote fisse.
export const ACQUA = {
  spesaAnno: 528, mc: 182, anno: 2025,
  prezzoMc: Math.round((528 / 182) * 100) / 100, // 2,90 €/m³
  fonte: 'Cittadinanzattiva, XXI Rapporto sul servizio idrico integrato (19 marzo 2026)',
  url: 'https://www.cittadinanzattiva.it/comunicati/17677-xxi-rapporto-sul-servizio-idrico-integrato-e-di-528eur-la-spesa-media-a-famiglia-per-la-bolletta-idrica.html',
};

export const PREZZI_BASE = { luce: LUCE.prezzoKwh, gas: GAS.prezzoSmc, acqua: ACQUA.prezzoMc };

// Come si scalda l'acqua. Rendimenti e COP sono ipotesi modificabili.
export const SCALDA = {
  caldaia: { l: 'Caldaia a gas', rend: 0.85, nota: 'Rendimento ipotizzato 85%' },
  boiler: { l: 'Boiler elettrico', rend: 0.9, nota: 'Ipotesi: 10% perso dal serbatoio' },
  pompa: { l: 'Pompa di calore', rend: 3, nota: 'Ipotesi: 3 kWh di calore per 1 kWh di luce' },
};

// Ogni caso: campi modificabili con valore di esempio, frequenza tipica e la funzione che restituisce
// { kwh, smc, litri } per un uso. f = frequenza: 'g' al giorno, 's' a settimana, 'a' sempre acceso.
export const CASI = [
  {
    id: 'doccia', l: 'Una doccia', g: 'Acqua calda', f: { n: 7, u: 's' },
    campi: [
      { k: 'min', l: 'Minuti', v: 8, min: 1, max: 30, step: 1 },
      { k: 'lmin', l: 'Litri al minuto', v: 9, min: 4, max: 20, step: 1, aiuto: 'Per misurarlo riempi un secchio per 10 secondi e moltiplica i litri per 6.' },
      { k: 'tf', l: 'Acqua fredda (°C)', v: 15, min: 5, max: 25, step: 1 },
      { k: 'tc', l: 'Acqua della doccia (°C)', v: 38, min: 30, max: 45, step: 1 },
    ],
    acqua: true,
    calc: (p) => { const litri = p.min * p.lmin; return { litri, calore: (litri * (p.tc - p.tf) * WH_LITRO_GRADO) / 1000 }; },
  },
  {
    id: 'vasca', l: 'Un bagno in vasca', g: 'Acqua calda', f: { n: 1, u: 's' },
    campi: [
      { k: 'litri', l: 'Litri nella vasca', v: 150, min: 60, max: 300, step: 10 },
      { k: 'tf', l: 'Acqua fredda (°C)', v: 15, min: 5, max: 25, step: 1 },
      { k: 'tc', l: 'Acqua del bagno (°C)', v: 39, min: 30, max: 45, step: 1 },
    ],
    acqua: true,
    calc: (p) => ({ litri: p.litri, calore: (p.litri * (p.tc - p.tf) * WH_LITRO_GRADO) / 1000 }),
  },
  {
    id: 'stufetta', l: 'La stufetta elettrica', g: 'Scaldare', f: { n: 1, u: 'g' },
    campi: [
      { k: 'w', l: 'Potenza (W)', v: 2000, min: 400, max: 3000, step: 100 },
      { k: 'ore', l: 'Ore accesa', v: 2, min: 0.5, max: 12, step: 0.5 },
    ],
    nota: 'Con il termostato la stufetta si spegne e si riaccende: il conto è il massimo possibile.',
    calc: (p) => ({ kwh: (p.w / 1000) * p.ore }),
  },
  {
    id: 'condizionatore', l: 'Il condizionatore', g: 'Scaldare', f: { n: 1, u: 'g' },
    campi: [
      { k: 'w', l: 'Potenza assorbita (W)', v: 800, min: 200, max: 3000, step: 50, aiuto: "È la potenza elettrica scritta sull'etichetta, non quella in BTU o di raffrescamento." },
      { k: 'ore', l: 'Ore acceso', v: 4, min: 0.5, max: 24, step: 0.5 },
    ],
    nota: 'Raggiunta la temperatura il compressore rallenta: il conto è il massimo possibile.',
    calc: (p) => ({ kwh: (p.w / 1000) * p.ore }),
  },
  {
    id: 'phon', l: 'Il phon', g: 'Ogni giorno', f: { n: 5, u: 's' },
    campi: [
      { k: 'w', l: 'Potenza (W)', v: 2000, min: 800, max: 2600, step: 100 },
      { k: 'min', l: 'Minuti', v: 10, min: 1, max: 40, step: 1 },
    ],
    calc: (p) => ({ kwh: (p.w / 1000) * (p.min / 60) }),
  },
  {
    id: 'forno', l: 'Il forno elettrico', g: 'Cucina', f: { n: 3, u: 's' },
    modi: [
      { k: 'statico', l: 'Statico o ventilato', quota: 0.5 },
      { k: 'grill', l: 'Con il grill', quota: 0.9 },
    ],
    campi: [
      { k: 'w', l: 'Potenza (W)', v: 2200, min: 800, max: 3600, step: 100 },
      { k: 'pre', l: 'Minuti di preriscaldamento', v: 10, min: 0, max: 25, step: 1 },
      { k: 'min', l: 'Minuti di cottura', v: 40, min: 5, max: 180, step: 5 },
      { k: 'quota', l: 'Resistenza accesa durante la cottura (%)', v: 50, min: 20, max: 100, step: 5, aiuto: 'Raggiunta la temperatura il termostato accende e spegne la resistenza. La quota è una nostra ipotesi.' },
    ],
    calc: (p) => ({ kwh: (p.w / 1000) * (p.pre / 60 + (p.min / 60) * (p.quota / 100)) }),
  },
  {
    id: 'friggitrice', l: 'La friggitrice ad aria', g: 'Cucina', f: { n: 3, u: 's' },
    campi: [
      { k: 'w', l: 'Potenza (W)', v: 1500, min: 800, max: 2500, step: 100 },
      { k: 'min', l: 'Minuti', v: 20, min: 5, max: 60, step: 1 },
      { k: 'quota', l: 'Resistenza accesa (%)', v: 70, min: 20, max: 100, step: 5, aiuto: 'Come per il forno, la quota è una nostra ipotesi.' },
    ],
    calc: (p) => ({ kwh: (p.w / 1000) * (p.min / 60) * (p.quota / 100) }),
  },
  {
    id: 'bollitore', l: "Il bollitore per l'acqua", g: 'Cucina', f: { n: 2, u: 'g' },
    campi: [
      { k: 'litri', l: 'Litri', v: 1, min: 0.25, max: 2, step: 0.25 },
      { k: 'tf', l: 'Acqua di partenza (°C)', v: 15, min: 5, max: 25, step: 1 },
    ],
    nota: 'Ipotesi: il 90% dell\'energia va nell\'acqua.',
    calc: (p) => ({ kwh: (p.litri * (100 - p.tf) * WH_LITRO_GRADO) / 1000 / 0.9 }),
  },
  {
    id: 'lavatrice', l: 'Un bucato in lavatrice', g: 'Elettrodomestici', f: { n: 4, u: 's' },
    campi: [
      { k: 'kwh', l: 'kWh a lavaggio', v: 0.7, min: 0.2, max: 2.5, step: 0.05, aiuto: "L'etichetta energetica indica i kWh ogni 100 cicli del programma eco 40-60: dividi per 100. A 90 °C il consumo cresce molto." },
      { k: 'litri', l: 'Litri a lavaggio', v: 50, min: 20, max: 100, step: 5 },
    ],
    acqua: true,
    calc: (p) => ({ kwh: p.kwh, litri: p.litri }),
  },
  {
    id: 'lavastoviglie', l: 'La lavastoviglie', g: 'Elettrodomestici', f: { n: 5, u: 's' },
    campi: [
      { k: 'kwh', l: 'kWh a lavaggio', v: 0.9, min: 0.3, max: 2, step: 0.05, aiuto: "Anche qui l'etichetta indica i kWh ogni 100 cicli del programma eco." },
      { k: 'litri', l: 'Litri a lavaggio', v: 11, min: 6, max: 20, step: 1 },
    ],
    acqua: true,
    calc: (p) => ({ kwh: p.kwh, litri: p.litri }),
  },
  {
    id: 'asciugatrice', l: "Un carico nell'asciugatrice", g: 'Elettrodomestici', f: { n: 3, u: 's' },
    campi: [
      { k: 'kwh', l: 'kWh a carico', v: 1.5, min: 0.5, max: 5, step: 0.1, aiuto: "L'etichetta indica i kWh ogni 100 cicli: dividi per 100. Le asciugatrici a pompa di calore consumano meno di quelle a resistenza." },
    ],
    calc: (p) => ({ kwh: p.kwh }),
  },
  {
    id: 'frigo', l: 'Il frigorifero', g: 'Sempre acceso', f: { n: 1, u: 'a' },
    campi: [
      { k: 'kwhAnno', l: "kWh all'anno", v: 200, min: 60, max: 600, step: 10, aiuto: "È il numero grande sull'etichetta energetica." },
    ],
    calc: (p) => ({ kwh: p.kwhAnno / 365 }),
  },
  {
    id: 'standby', l: 'Una spia rossa in stand-by', g: 'Sempre acceso', f: { n: 1, u: 'a' },
    campi: [
      { k: 'w', l: 'Potenza in stand-by (W)', v: 1, min: 0.3, max: 20, step: 0.1, aiuto: 'Una presa con misuratore la mostra. Decoder e console possono assorbire molto più di una TV.' },
      { k: 'quanti', l: 'Apparecchi', v: 5, min: 1, max: 20, step: 1 },
    ],
    calc: (p) => ({ kwh: (p.w * p.quanti * 24) / 1000 }),
  },
  {
    id: 'telefono', l: 'Ricaricare il telefono', g: 'Ogni giorno', f: { n: 1, u: 'g' },
    campi: [
      { k: 'wh', l: 'Batteria (Wh)', v: 15, min: 5, max: 30, step: 1, aiuto: 'Se trovi solo i mAh: Wh = mAh × 3,85 / 1000.' },
    ],
    nota: 'Ipotesi: il caricatore perde il 20%.',
    calc: (p) => ({ kwh: p.wh / 1000 / 0.8 }),
  },
];
