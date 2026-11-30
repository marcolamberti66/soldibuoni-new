// ─────────────────────────────────────────────────────────────
// Prezzi di compravendita e affitto per comune, €/m² di superficie lorda.
// GENERATO da scripts/omi/converti.mjs il 2026-11-30: non modificare a mano,
// rigenerare con lo script (istruzioni in ops/AGENTI.md).
//
// Fonte: Agenzia delle Entrate - OMI, quotazioni primo semestre 2026 (licenza CC-BY 4.0).
// Media comunale: NOSTRO CALCOLO. Abitazioni civili in stato normale,
// zone rurali escluse, media semplice dei punti medi tra minimo e massimo
// di ogni zona OMI. Sono valori di mercato stimati dall'Agenzia, non
// prezzi chiesti negli annunci.
// ─────────────────────────────────────────────────────────────
export const FONTE_OMI = {
  nome: 'Agenzia delle Entrate - OMI',
  periodo: "primo semestre 2026",
  pubblicato: "16 ottobre 2026",
  url: 'https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/banche-dati/quotazioni-immobiliari',
  licenza: 'CC-BY 4.0',
  licenzaUrl: 'https://creativecommons.org/licenses/by/4.0/deed.it',
};

export const PREZZI_CASA = {
  "milano": {
    "nome": "Milano",
    "regione": "Lombardia",
    "prezzoMq": 4953,
    "affittoMq": 16.4,
    "prezzoMqMin": 2350,
    "prezzoMqMax": 11150,
    "affittoMqMin": 8.2,
    "affittoMqMax": 31.3,
    "zone": 40,
    "zoneSenzaCanone": 0
  },
  "roma": {
    "nome": "Roma",
    "regione": "Lazio",
    "prezzoMq": 3121,
    "affittoMq": 12.5,
    "prezzoMqMin": 1175,
    "prezzoMqMax": 9100,
    "affittoMqMin": 6.6,
    "affittoMqMax": 23.6,
    "zone": 208,
    "zoneSenzaCanone": 0
  },
  "firenze": {
    "nome": "Firenze",
    "regione": "Toscana",
    "prezzoMq": 3138,
    "affittoMq": 10.8,
    "prezzoMqMin": 2300,
    "prezzoMqMax": 4750,
    "affittoMqMin": 7.8,
    "affittoMqMax": 14,
    "zone": 32,
    "zoneSenzaCanone": 0
  },
  "bologna": {
    "nome": "Bologna",
    "regione": "Emilia-Romagna",
    "prezzoMq": 3007,
    "affittoMq": 11.9,
    "prezzoMqMin": 2450,
    "prezzoMqMax": 3750,
    "affittoMqMin": 9.5,
    "affittoMqMax": 14.8,
    "zone": 27,
    "zoneSenzaCanone": 1
  },
  "venezia": {
    "nome": "Venezia",
    "regione": "Veneto",
    "prezzoMq": 3290,
    "affittoMq": 10,
    "prezzoMqMin": 1100,
    "prezzoMqMax": 4700,
    "affittoMqMin": 6.3,
    "affittoMqMax": 13.5,
    "zone": 10,
    "zoneSenzaCanone": 18
  },
  "modena": {
    "nome": "Modena",
    "regione": "Emilia-Romagna",
    "prezzoMq": 1822,
    "affittoMq": 8.1,
    "prezzoMqMin": 1375,
    "prezzoMqMax": 2575,
    "affittoMqMin": 5.4,
    "affittoMqMax": 13,
    "zone": 19,
    "zoneSenzaCanone": 0
  },
  "parma": {
    "nome": "Parma",
    "regione": "Emilia-Romagna",
    "prezzoMq": 1670,
    "affittoMq": 7.5,
    "prezzoMqMin": 1275,
    "prezzoMqMax": 2200,
    "affittoMqMin": 5.6,
    "affittoMqMax": 11.1,
    "zone": 22,
    "zoneSenzaCanone": 0
  },
  "genova": {
    "nome": "Genova",
    "regione": "Liguria",
    "prezzoMq": 1819,
    "affittoMq": 7.5,
    "prezzoMqMin": 835,
    "prezzoMqMax": 3425,
    "affittoMqMin": 5.3,
    "affittoMqMax": 11.1,
    "zone": 64,
    "zoneSenzaCanone": 0
  },
  "torino": {
    "nome": "Torino",
    "regione": "Piemonte",
    "prezzoMq": 2111,
    "affittoMq": 8,
    "prezzoMqMin": 1050,
    "prezzoMqMax": 3750,
    "affittoMqMin": 5.8,
    "affittoMqMax": 13.3,
    "zone": 47,
    "zoneSenzaCanone": 0
  },
  "napoli": {
    "nome": "Napoli",
    "regione": "Campania",
    "prezzoMq": 2403,
    "affittoMq": 8,
    "prezzoMqMin": 1325,
    "prezzoMqMax": 4850,
    "affittoMqMin": 4.8,
    "affittoMqMax": 14.2,
    "zone": 61,
    "zoneSenzaCanone": 0
  },
  "bari": {
    "nome": "Bari",
    "regione": "Puglia",
    "prezzoMq": 1787,
    "affittoMq": 6.5,
    "prezzoMqMin": 1150,
    "prezzoMqMax": 2650,
    "affittoMqMin": 3.9,
    "affittoMqMax": 9.3,
    "zone": 26,
    "zoneSenzaCanone": 0
  },
  "verona": {
    "nome": "Verona",
    "regione": "Veneto",
    "prezzoMq": 2308,
    "affittoMq": 9.9,
    "prezzoMqMin": 1475,
    "prezzoMqMax": 4100,
    "affittoMqMin": 7,
    "affittoMqMax": 15.5,
    "zone": 13,
    "zoneSenzaCanone": 2
  },
  "padova": {
    "nome": "Padova",
    "regione": "Veneto",
    "prezzoMq": 1551,
    "affittoMq": 7.2,
    "prezzoMqMin": 1150,
    "prezzoMqMax": 2900,
    "affittoMqMin": 5.1,
    "affittoMqMax": 10.3,
    "zone": 17,
    "zoneSenzaCanone": 0
  },
  "brescia": {
    "nome": "Brescia",
    "regione": "Lombardia",
    "prezzoMq": 1841,
    "affittoMq": 7.4,
    "prezzoMqMin": 1450,
    "prezzoMqMax": 3000,
    "affittoMqMin": 4.4,
    "affittoMqMax": 11.3,
    "zone": 23,
    "zoneSenzaCanone": 0
  },
  "bergamo": {
    "nome": "Bergamo",
    "regione": "Lombardia",
    "prezzoMq": 1882,
    "affittoMq": 8.8,
    "prezzoMqMin": 1600,
    "prezzoMqMax": 2375,
    "affittoMqMin": 5.5,
    "affittoMqMax": 12,
    "zone": 19,
    "zoneSenzaCanone": 2
  },
  "trieste": {
    "nome": "Trieste",
    "regione": "Friuli-Venezia Giulia",
    "prezzoMq": 2223,
    "affittoMq": 8.2,
    "prezzoMqMin": 1875,
    "prezzoMqMax": 2800,
    "affittoMqMin": 6.5,
    "affittoMqMax": 10.3,
    "zone": 10,
    "zoneSenzaCanone": 0
  },
  "catania": {
    "nome": "Catania",
    "regione": "Sicilia",
    "prezzoMq": 1276,
    "affittoMq": 4.7,
    "prezzoMqMin": 870,
    "prezzoMqMax": 1875,
    "affittoMqMin": 3,
    "affittoMqMax": 6.5,
    "zone": 24,
    "zoneSenzaCanone": 0
  },
  "palermo": {
    "nome": "Palermo",
    "regione": "Sicilia",
    "prezzoMq": 1377,
    "affittoMq": 4.6,
    "prezzoMqMin": 900,
    "prezzoMqMax": 2500,
    "affittoMqMin": 3,
    "affittoMqMax": 9,
    "zone": 49,
    "zoneSenzaCanone": 0
  },
  "cagliari": {
    "nome": "Cagliari",
    "regione": "Sardegna",
    "prezzoMq": 2100,
    "affittoMq": 7.9,
    "prezzoMqMin": 850,
    "prezzoMqMax": 2950,
    "affittoMqMin": 3,
    "affittoMqMax": 9.7,
    "zone": 20,
    "zoneSenzaCanone": 0
  },
  "pisa": {
    "nome": "Pisa",
    "regione": "Toscana",
    "prezzoMq": 1960,
    "affittoMq": 7.8,
    "prezzoMqMin": 1525,
    "prezzoMqMax": 2525,
    "affittoMqMin": 5.8,
    "affittoMqMax": 10.9,
    "zone": 15,
    "zoneSenzaCanone": 0
  }
};
