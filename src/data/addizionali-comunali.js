// ─────────────────────────────────────────────────────────────
// Addizionale comunale all'IRPEF 2026 nei capoluoghi di provincia.
// GENERATO da scripts/finanze/addizionali.mjs il 2026-12-13: non modificare a mano,
// rigenerare con lo script (istruzioni in ops/AGENTI.md).
//
// Fonte: Dipartimento delle Finanze, elenco generale delle aliquote 2026
// (CSV aggiornato ogni giorno). Dove il comune non ha ancora una delibera per
// il 2026 valgono aliquota ed esenzione del 2025 (campo anno).
// scaglioni: [reddito imponibile fino a, aliquota %]; sopra la soglia di
// esenzione l'addizionale si paga su tutto il reddito.
// ─────────────────────────────────────────────────────────────
export const FONTE_ADDIZIONALI = {
  nome: 'Dipartimento delle Finanze, addizionale comunale all\'IRPEF: elenco generale delle aliquote',
  anno: 2026,
  scaricato: '2026-12-13',
  url: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/download/tabella.htm',
};

export const ADDIZIONALI_COMUNALI = [
 {
  "slug": "torino",
  "nome": "Torino",
  "sigla": "TO",
  "regione": "Piemonte",
  "codcat": "L219",
  "anno": 2025,
  "delibera": {
   "numero": "195",
   "data": "29/03/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 11790,
  "scaglioni": [
   [
    15000,
    0.8
   ],
   [
    28000,
    0.8
   ],
   [
    50000,
    1.1
   ],
   [
    Infinity,
    1.2
   ]
  ],
  "note": []
 },
 {
  "slug": "vercelli",
  "nome": "Vercelli",
  "sigla": "VC",
  "regione": "Piemonte",
  "codcat": "L750",
  "anno": 2026,
  "delibera": {
   "numero": "93",
   "data": "27/11/2025",
   "pubblicata": "16/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "novara",
  "nome": "Novara",
  "sigla": "NO",
  "regione": "Piemonte",
  "codcat": "F952",
  "anno": 2025,
  "delibera": {
   "numero": "12",
   "data": "26/02/2018",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "cuneo",
  "nome": "Cuneo",
  "sigla": "CN",
  "regione": "Piemonte",
  "codcat": "D205",
  "anno": 2025,
  "delibera": {
   "numero": "36",
   "data": "28/04/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    15000,
    0.7
   ],
   [
    28000,
    0.73
   ],
   [
    50000,
    0.76
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "asti",
  "nome": "Asti",
  "sigla": "AT",
  "regione": "Piemonte",
  "codcat": "A479",
  "anno": 2025,
  "delibera": {
   "numero": "4",
   "data": "03/04/2025",
   "pubblicata": "14/05/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 7500,
  "scaglioni": [
   [
    28000,
    0.54
   ],
   [
    50000,
    0.78
   ],
   [
    Infinity,
    0.79
   ]
  ],
  "note": []
 },
 {
  "slug": "alessandria",
  "nome": "Alessandria",
  "sigla": "AL",
  "regione": "Piemonte",
  "codcat": "A182",
  "anno": 2026,
  "delibera": {
   "numero": "166",
   "data": "27/11/2025",
   "pubblicata": "07/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    28000,
    0.8
   ],
   [
    50000,
    1.1
   ],
   [
    Infinity,
    1.2
   ]
  ],
  "note": []
 },
 {
  "slug": "biella",
  "nome": "Biella",
  "sigla": "BI",
  "regione": "Piemonte",
  "codcat": "A859",
  "anno": 2026,
  "delibera": {
   "numero": "65",
   "data": "19/12/2025",
   "pubblicata": "24/02/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "verbania",
  "nome": "Verbania",
  "sigla": "VB",
  "regione": "Piemonte",
  "codcat": "L746",
  "anno": 2025,
  "delibera": {
   "numero": "16",
   "data": "07/03/2025",
   "pubblicata": "31/03/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    28000,
    0.55
   ],
   [
    50000,
    0.64
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "aosta",
  "nome": "Aosta",
  "sigla": "AO",
  "regione": "Valle d'Aosta",
  "codcat": "A326",
  "anno": 2025,
  "delibera": {
   "numero": "32",
   "data": "17/03/2021",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 9999.99,
  "scaglioni": [
   [
    Infinity,
    0.5
   ]
  ],
  "note": []
 },
 {
  "slug": "varese",
  "nome": "Varese",
  "sigla": "VA",
  "regione": "Lombardia",
  "codcat": "L682",
  "anno": 2025,
  "delibera": {
   "numero": "30",
   "data": "25/06/2012",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 8000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "como",
  "nome": "Como",
  "sigla": "CO",
  "regione": "Lombardia",
  "codcat": "C933",
  "anno": 2026,
  "delibera": {
   "numero": "98",
   "data": "03/11/2025",
   "pubblicata": "22/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.7
   ]
  ],
  "note": []
 },
 {
  "slug": "sondrio",
  "nome": "Sondrio",
  "sigla": "SO",
  "regione": "Lombardia",
  "codcat": "I829",
  "anno": 2026,
  "delibera": {
   "numero": "78",
   "data": "22/12/2025",
   "pubblicata": "06/08/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 9999.99,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "milano",
  "nome": "Milano",
  "sigla": "MI",
  "regione": "Lombardia",
  "codcat": "F205",
  "anno": 2025,
  "delibera": {
   "numero": "46",
   "data": "28/09/2020",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 23000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "bergamo",
  "nome": "Bergamo",
  "sigla": "BG",
  "regione": "Lombardia",
  "codcat": "A794",
  "anno": 2025,
  "delibera": {
   "numero": "37",
   "data": "06/04/2022",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "brescia",
  "nome": "Brescia",
  "sigla": "BS",
  "regione": "Lombardia",
  "codcat": "B157",
  "anno": 2025,
  "delibera": {
   "numero": "22",
   "data": "26/02/2019",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 13000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "pavia",
  "nome": "Pavia",
  "sigla": "PV",
  "regione": "Lombardia",
  "codcat": "G388",
  "anno": 2026,
  "delibera": {
   "numero": "39",
   "data": "04/12/2025",
   "pubblicata": "08/10/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 16000,
  "scaglioni": [
   [
    15000,
    0.7
   ],
   [
    28000,
    0.77
   ],
   [
    50000,
    0.78
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "cremona",
  "nome": "Cremona",
  "sigla": "CR",
  "regione": "Lombardia",
  "codcat": "D150",
  "anno": 2026,
  "delibera": {
   "numero": "49",
   "data": "18/12/2025",
   "pubblicata": "08/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "mantova",
  "nome": "Mantova",
  "sigla": "MN",
  "regione": "Lombardia",
  "codcat": "E897",
  "anno": 2025,
  "delibera": {
   "numero": "35",
   "data": "23/05/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 22000,
  "scaglioni": [
   [
    15000,
    0.38
   ],
   [
    28000,
    0.39
   ],
   [
    50000,
    0.62
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "lecco",
  "nome": "Lecco",
  "sigla": "LC",
  "regione": "Lombardia",
  "codcat": "E507",
  "anno": 2026,
  "delibera": {
   "numero": "42",
   "data": "27/10/2025",
   "pubblicata": "17/09/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 17000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "lodi",
  "nome": "Lodi",
  "sigla": "LO",
  "regione": "Lombardia",
  "codcat": "E648",
  "anno": 2026,
  "delibera": {
   "numero": "106",
   "data": "18/12/2025",
   "pubblicata": "19/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 17000,
  "scaglioni": [
   [
    28000,
    0.73
   ],
   [
    50000,
    0.78
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "monza",
  "nome": "Monza",
  "sigla": "MB",
  "regione": "Lombardia",
  "codcat": "F704",
  "anno": 2025,
  "delibera": {
   "numero": "6",
   "data": "10/02/2025",
   "pubblicata": "13/10/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "bolzano",
  "nome": "Bolzano",
  "sigla": "BZ",
  "regione": "Trentino-Alto Adige",
  "codcat": "A952",
  "anno": 2025,
  "delibera": null,
  "nonApplica": true,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0
   ]
  ],
  "note": []
 },
 {
  "slug": "trento",
  "nome": "Trento",
  "sigla": "TN",
  "regione": "Trentino-Alto Adige",
  "codcat": "L378",
  "anno": 2025,
  "delibera": null,
  "nonApplica": true,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0
   ]
  ],
  "note": []
 },
 {
  "slug": "verona",
  "nome": "Verona",
  "sigla": "VR",
  "regione": "Veneto",
  "codcat": "L781",
  "anno": 2025,
  "delibera": {
   "numero": "9",
   "data": "02/02/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "vicenza",
  "nome": "Vicenza",
  "sigla": "VI",
  "regione": "Veneto",
  "codcat": "L840",
  "anno": 2026,
  "delibera": {
   "numero": "134",
   "data": "22/12/2025",
   "pubblicata": "19/01/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "belluno",
  "nome": "Belluno",
  "sigla": "BL",
  "regione": "Veneto",
  "codcat": "A757",
  "anno": 2025,
  "delibera": {
   "numero": "73",
   "data": "29/11/2024",
   "pubblicata": "26/03/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 12000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "treviso",
  "nome": "Treviso",
  "sigla": "TV",
  "regione": "Veneto",
  "codcat": "L407",
  "anno": 2026,
  "delibera": {
   "numero": "105",
   "data": "19/12/2024",
   "pubblicata": "16/03/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 16000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "venezia",
  "nome": "Venezia",
  "sigla": "VE",
  "regione": "Veneto",
  "codcat": "L736",
  "anno": 2025,
  "delibera": {
   "numero": "67",
   "data": "20/12/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "padova",
  "nome": "Padova",
  "sigla": "PD",
  "regione": "Veneto",
  "codcat": "G224",
  "anno": 2026,
  "delibera": {
   "numero": "91",
   "data": "20/10/2025",
   "pubblicata": "02/02/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    28000,
    0.78
   ],
   [
    50000,
    0.79
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "rovigo",
  "nome": "Rovigo",
  "sigla": "RO",
  "regione": "Veneto",
  "codcat": "H620",
  "anno": 2026,
  "delibera": {
   "numero": "106",
   "data": "22/12/2025",
   "pubblicata": "23/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "udine",
  "nome": "Udine",
  "sigla": "UD",
  "regione": "Friuli-Venezia Giulia",
  "codcat": "L483",
  "anno": 2025,
  "delibera": {
   "numero": "87",
   "data": "11/12/2023",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    15000,
    0.6
   ],
   [
    28000,
    0.6
   ],
   [
    50000,
    0.7
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "gorizia",
  "nome": "Gorizia",
  "sigla": "GO",
  "regione": "Friuli-Venezia Giulia",
  "codcat": "E098",
  "anno": 2026,
  "delibera": {
   "numero": "37",
   "data": "15/12/2025",
   "pubblicata": "21/01/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.7
   ]
  ],
  "note": []
 },
 {
  "slug": "trieste",
  "nome": "Trieste",
  "sigla": "TS",
  "regione": "Friuli-Venezia Giulia",
  "codcat": "L424",
  "anno": 2025,
  "delibera": {
   "numero": "33",
   "data": "03/08/2015",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "pordenone",
  "nome": "Pordenone",
  "sigla": "PN",
  "regione": "Friuli-Venezia Giulia",
  "codcat": "G888",
  "anno": 2026,
  "delibera": {
   "numero": "78",
   "data": "22/12/2025",
   "pubblicata": "14/01/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 20000,
  "scaglioni": [
   [
    Infinity,
    0.6
   ]
  ],
  "note": []
 },
 {
  "slug": "imperia",
  "nome": "Imperia",
  "sigla": "IM",
  "regione": "Liguria",
  "codcat": "E290",
  "anno": 2025,
  "delibera": {
   "numero": "97",
   "data": "17/12/2024",
   "pubblicata": "21/01/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "savona",
  "nome": "Savona",
  "sigla": "SV",
  "regione": "Liguria",
  "codcat": "I480",
  "anno": 2025,
  "delibera": {
   "numero": "2",
   "data": "23/01/2025",
   "pubblicata": "12/05/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "genova",
  "nome": "Genova",
  "sigla": "GE",
  "regione": "Liguria",
  "codcat": "D969",
  "anno": 2025,
  "delibera": {
   "numero": "55",
   "data": "19/12/2024",
   "pubblicata": "28/10/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 14000,
  "scaglioni": [
   [
    28000,
    1
   ],
   [
    50000,
    1.1
   ],
   [
    Infinity,
    1.2
   ]
  ],
  "note": []
 },
 {
  "slug": "la-spezia",
  "nome": "La Spezia",
  "sigla": "SP",
  "regione": "Liguria",
  "codcat": "E463",
  "anno": 2026,
  "delibera": {
   "numero": "37",
   "data": "15/12/2025",
   "pubblicata": "08/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "piacenza",
  "nome": "Piacenza",
  "sigla": "PC",
  "regione": "Emilia-Romagna",
  "codcat": "G535",
  "anno": 2025,
  "delibera": {
   "numero": "8",
   "data": "27/02/2023",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    15000,
    0.69
   ],
   [
    28000,
    0.7
   ],
   [
    50000,
    0.79
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": [
   "Esenzione per soggetti facenti parte di un nucleo familiare che da attestazione ISEE risulta composto da almeno 5 componenti e risulta avere un reddito ISEE non superiore a 15.000,00 euro"
  ]
 },
 {
  "slug": "parma",
  "nome": "Parma",
  "sigla": "PR",
  "regione": "Emilia-Romagna",
  "codcat": "G337",
  "anno": 2025,
  "delibera": {
   "numero": "86",
   "data": "19/12/2022",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "reggio-emilia",
  "nome": "Reggio Emilia",
  "sigla": "RE",
  "regione": "Emilia-Romagna",
  "codcat": "H223",
  "anno": 2026,
  "delibera": {
   "numero": "10",
   "data": "19/01/2026",
   "pubblicata": "02/02/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "modena",
  "nome": "Modena",
  "sigla": "MO",
  "regione": "Emilia-Romagna",
  "codcat": "F257",
  "anno": 2025,
  "delibera": {
   "numero": "13",
   "data": "28/02/2025",
   "pubblicata": "27/03/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "bologna",
  "nome": "Bologna",
  "sigla": "BO",
  "regione": "Emilia-Romagna",
  "codcat": "A944",
  "anno": 2025,
  "delibera": {
   "numero": "354/2016",
   "data": "22/12/2016",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "ferrara",
  "nome": "Ferrara",
  "sigla": "FE",
  "regione": "Emilia-Romagna",
  "codcat": "D548",
  "anno": 2025,
  "delibera": {
   "numero": "15",
   "data": "24/02/2025",
   "pubblicata": "27/03/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "ravenna",
  "nome": "Ravenna",
  "sigla": "RA",
  "regione": "Emilia-Romagna",
  "codcat": "H199",
  "anno": 2025,
  "delibera": {
   "numero": "47",
   "data": "30/03/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 13000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "forli",
  "nome": "Forlì",
  "sigla": "FC",
  "regione": "Emilia-Romagna",
  "codcat": "D704",
  "anno": 2025,
  "delibera": {
   "numero": "22",
   "data": "25/03/2025",
   "pubblicata": "09/04/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    28000,
    0.55
   ],
   [
    50000,
    0.78
   ],
   [
    Infinity,
    0.79
   ]
  ],
  "note": []
 },
 {
  "slug": "rimini",
  "nome": "Rimini",
  "sigla": "RN",
  "regione": "Emilia-Romagna",
  "codcat": "H294",
  "anno": 2025,
  "delibera": {
   "numero": "26",
   "data": "04/04/2024",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 16000,
  "scaglioni": [
   [
    15000,
    0.5
   ],
   [
    28000,
    0.6
   ],
   [
    50000,
    0.7
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "massa",
  "nome": "Massa",
  "sigla": "MS",
  "regione": "Toscana",
  "codcat": "F023",
  "anno": 2025,
  "delibera": {
   "numero": "33",
   "data": "31/03/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 11999.99,
  "scaglioni": [
   [
    15000,
    0.63
   ],
   [
    28000,
    0.68
   ],
   [
    50000,
    0.71
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "lucca",
  "nome": "Lucca",
  "sigla": "LU",
  "regione": "Toscana",
  "codcat": "E715",
  "anno": 2025,
  "delibera": {
   "numero": "30",
   "data": "29/03/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 14500,
  "scaglioni": [
   [
    15000,
    0.58
   ],
   [
    28000,
    0.6
   ],
   [
    50000,
    0.74
   ],
   [
    Infinity,
    0.79
   ]
  ],
  "note": []
 },
 {
  "slug": "pistoia",
  "nome": "Pistoia",
  "sigla": "PT",
  "regione": "Toscana",
  "codcat": "G713",
  "anno": 2026,
  "delibera": {
   "numero": "74",
   "data": "10/12/2025",
   "pubblicata": "27/05/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "firenze",
  "nome": "Firenze",
  "sigla": "FI",
  "regione": "Toscana",
  "codcat": "D612",
  "anno": 2025,
  "delibera": {
   "numero": "47",
   "data": "28/07/2014",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 25000,
  "scaglioni": [
   [
    Infinity,
    0.2
   ]
  ],
  "note": []
 },
 {
  "slug": "livorno",
  "nome": "Livorno",
  "sigla": "LI",
  "regione": "Toscana",
  "codcat": "E625",
  "anno": 2025,
  "delibera": {
   "numero": "45",
   "data": "05/03/2015",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "pisa",
  "nome": "Pisa",
  "sigla": "PI",
  "regione": "Toscana",
  "codcat": "G702",
  "anno": 2026,
  "delibera": {
   "numero": "47",
   "data": "18/12/2025",
   "pubblicata": "07/01/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    28000,
    0.65
   ],
   [
    50000,
    0.75
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "arezzo",
  "nome": "Arezzo",
  "sigla": "AR",
  "regione": "Toscana",
  "codcat": "A390",
  "anno": 2025,
  "delibera": {
   "numero": "36",
   "data": "24/02/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 13500,
  "scaglioni": [
   [
    15000,
    0.48
   ],
   [
    28000,
    0.49
   ],
   [
    50000,
    0.78
   ],
   [
    Infinity,
    0.79
   ]
  ],
  "note": []
 },
 {
  "slug": "siena",
  "nome": "Siena",
  "sigla": "SI",
  "regione": "Toscana",
  "codcat": "I726",
  "anno": 2025,
  "delibera": {
   "numero": "66",
   "data": "26/05/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 11999.99,
  "scaglioni": [
   [
    15000,
    0.735
   ],
   [
    28000,
    0.78
   ],
   [
    50000,
    0.79
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "grosseto",
  "nome": "Grosseto",
  "sigla": "GR",
  "regione": "Toscana",
  "codcat": "E202",
  "anno": 2025,
  "delibera": {
   "numero": "78",
   "data": "14/10/2013",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "prato",
  "nome": "Prato",
  "sigla": "PO",
  "regione": "Toscana",
  "codcat": "G999",
  "anno": 2026,
  "delibera": {
   "numero": "17",
   "data": "11/12/2025",
   "pubblicata": "09/04/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.5
   ]
  ],
  "note": []
 },
 {
  "slug": "perugia",
  "nome": "Perugia",
  "sigla": "PG",
  "regione": "Umbria",
  "codcat": "G478",
  "anno": 2025,
  "delibera": {
   "numero": "110",
   "data": "25/11/2013",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "terni",
  "nome": "Terni",
  "sigla": "TR",
  "regione": "Umbria",
  "codcat": "L117",
  "anno": 2026,
  "delibera": {
   "numero": "236",
   "data": "10/12/2025",
   "pubblicata": "03/06/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "pesaro",
  "nome": "Pesaro",
  "sigla": "PU",
  "regione": "Marche",
  "codcat": "G479",
  "anno": 2025,
  "delibera": {
   "numero": "112",
   "data": "23/12/2024",
   "pubblicata": "20/01/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 9000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "ancona",
  "nome": "Ancona",
  "sigla": "AN",
  "regione": "Marche",
  "codcat": "A271",
  "anno": 2025,
  "delibera": {
   "numero": "176",
   "data": "21/12/2007",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "macerata",
  "nome": "Macerata",
  "sigla": "MC",
  "regione": "Marche",
  "codcat": "E783",
  "anno": 2026,
  "delibera": {
   "numero": "97",
   "data": "16/12/2025",
   "pubblicata": "22/10/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 8499.99,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "ascoli-piceno",
  "nome": "Ascoli Piceno",
  "sigla": "AP",
  "regione": "Marche",
  "codcat": "A462",
  "anno": 2025,
  "delibera": {
   "numero": "109",
   "data": "07/06/2013",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 8500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "fermo",
  "nome": "Fermo",
  "sigla": "FM",
  "regione": "Marche",
  "codcat": "D542",
  "anno": 2026,
  "delibera": {
   "numero": "74",
   "data": "18/12/2025",
   "pubblicata": "03/02/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 9000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "viterbo",
  "nome": "Viterbo",
  "sigla": "VT",
  "regione": "Lazio",
  "codcat": "M082",
  "anno": 2025,
  "delibera": {
   "numero": "129",
   "data": "23/11/2023",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    15000,
    0.75
   ],
   [
    28000,
    0.76
   ],
   [
    50000,
    0.76
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "rieti",
  "nome": "Rieti",
  "sigla": "RI",
  "regione": "Lazio",
  "codcat": "H282",
  "anno": 2026,
  "delibera": {
   "numero": "95",
   "data": "23/12/2025",
   "pubblicata": "04/02/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "roma",
  "nome": "Roma",
  "sigla": "RM",
  "regione": "Lazio",
  "codcat": "H501",
  "anno": 2025,
  "delibera": {
   "numero": "186",
   "data": "19/12/2024",
   "pubblicata": "24/01/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 14000,
  "scaglioni": [
   [
    Infinity,
    0.9
   ]
  ],
  "note": []
 },
 {
  "slug": "latina",
  "nome": "Latina",
  "sigla": "LT",
  "regione": "Lazio",
  "codcat": "E472",
  "anno": 2025,
  "delibera": {
   "numero": "25",
   "data": "29/04/2016",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 7999.99,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "frosinone",
  "nome": "Frosinone",
  "sigla": "FR",
  "regione": "Lazio",
  "codcat": "D810",
  "anno": 2026,
  "delibera": {
   "numero": "3",
   "data": "15/01/2026",
   "pubblicata": "11/02/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "l-aquila",
  "nome": "L'Aquila",
  "sigla": "AQ",
  "regione": "Abruzzo",
  "codcat": "A345",
  "anno": 2025,
  "delibera": {
   "numero": "17",
   "data": "03/03/2008",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.6
   ]
  ],
  "note": []
 },
 {
  "slug": "teramo",
  "nome": "Teramo",
  "sigla": "TE",
  "regione": "Abruzzo",
  "codcat": "L103",
  "anno": 2025,
  "delibera": {
   "numero": "79",
   "data": "20/12/2011",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "pescara",
  "nome": "Pescara",
  "sigla": "PE",
  "regione": "Abruzzo",
  "codcat": "G482",
  "anno": 2025,
  "delibera": {
   "numero": "71",
   "data": "01/06/2015",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "chieti",
  "nome": "Chieti",
  "sigla": "CH",
  "regione": "Abruzzo",
  "codcat": "C632",
  "anno": 2025,
  "delibera": {
   "numero": "460",
   "data": "19/12/2012",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "campobasso",
  "nome": "Campobasso",
  "sigla": "CB",
  "regione": "Molise",
  "codcat": "B519",
  "anno": 2025,
  "delibera": {
   "numero": "42",
   "data": "29/12/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "isernia",
  "nome": "Isernia",
  "sigla": "IS",
  "regione": "Molise",
  "codcat": "E335",
  "anno": 2025,
  "delibera": {
   "numero": "62",
   "data": "30/09/2014",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "caserta",
  "nome": "Caserta",
  "sigla": "CE",
  "regione": "Campania",
  "codcat": "B963",
  "anno": 2025,
  "delibera": {
   "numero": "79",
   "data": "28/07/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "benevento",
  "nome": "Benevento",
  "sigla": "BN",
  "regione": "Campania",
  "codcat": "A783",
  "anno": 2025,
  "delibera": {
   "numero": "22",
   "data": "14/07/2011",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "napoli",
  "nome": "Napoli",
  "sigla": "NA",
  "regione": "Campania",
  "codcat": "F839",
  "anno": 2025,
  "delibera": {
   "numero": "143",
   "data": "29/12/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 12000,
  "scaglioni": [
   [
    Infinity,
    1
   ]
  ],
  "note": []
 },
 {
  "slug": "avellino",
  "nome": "Avellino",
  "sigla": "AV",
  "regione": "Campania",
  "codcat": "A509",
  "anno": 2026,
  "delibera": {
   "numero": "140",
   "data": "17/12/2025",
   "pubblicata": "17/11/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 20000,
  "scaglioni": [
   [
    Infinity,
    1
   ]
  ],
  "note": []
 },
 {
  "slug": "salerno",
  "nome": "Salerno",
  "sigla": "SA",
  "regione": "Campania",
  "codcat": "H703",
  "anno": 2026,
  "delibera": {
   "numero": "54",
   "data": "22/12/2025",
   "pubblicata": "14/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    1.1
   ]
  ],
  "note": []
 },
 {
  "slug": "foggia",
  "nome": "Foggia",
  "sigla": "FG",
  "regione": "Puglia",
  "codcat": "D643",
  "anno": 2025,
  "delibera": {
   "numero": "65",
   "data": "26/04/2007",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "bari",
  "nome": "Bari",
  "sigla": "BA",
  "regione": "Puglia",
  "codcat": "A662",
  "anno": 2025,
  "delibera": {
   "numero": "42",
   "data": "31/07/2012",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "taranto",
  "nome": "Taranto",
  "sigla": "TA",
  "regione": "Puglia",
  "codcat": "L049",
  "anno": 2026,
  "delibera": {
   "numero": "7",
   "data": "28/01/2026",
   "pubblicata": "12/03/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "brindisi",
  "nome": "Brindisi",
  "sigla": "BR",
  "regione": "Puglia",
  "codcat": "B180",
  "anno": 2026,
  "delibera": {
   "numero": "107",
   "data": "22/12/2025",
   "pubblicata": "25/02/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    1.2
   ]
  ],
  "note": []
 },
 {
  "slug": "lecce",
  "nome": "Lecce",
  "sigla": "LE",
  "regione": "Puglia",
  "codcat": "E506",
  "anno": 2025,
  "delibera": {
   "numero": "184",
   "data": "20/12/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 12500,
  "scaglioni": [
   [
    15000,
    0.8
   ],
   [
    28000,
    0.8
   ],
   [
    50000,
    1.2
   ],
   [
    Infinity,
    1.2
   ]
  ],
  "note": [
   "Esenzione per le famiglie nel cui nucleo familiare vi è persona portatore di handicap con assegno di accompagnamento fino a un reddito complessivo di euro 28.000,00. Si intende per reddito complessivo familiare escluso assegno di accompagnamento"
  ]
 },
 {
  "slug": "andria",
  "nome": "Andria",
  "sigla": "BT",
  "regione": "Puglia",
  "codcat": "A285",
  "anno": 2025,
  "delibera": {
   "numero": "96",
   "data": "12/12/2023",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 7500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "barletta",
  "nome": "Barletta",
  "sigla": "BT",
  "regione": "Puglia",
  "codcat": "A669",
  "anno": 2025,
  "delibera": {
   "numero": "13",
   "data": "27/02/2025",
   "pubblicata": "14/10/2025",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 9000,
  "scaglioni": [
   [
    28000,
    0.5
   ],
   [
    50000,
    0.79
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "trani",
  "nome": "Trani",
  "sigla": "BT",
  "regione": "Puglia",
  "codcat": "L328",
  "anno": 2025,
  "delibera": {
   "numero": "10",
   "data": "10/03/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 7999.99,
  "scaglioni": [
   [
    15000,
    0.7
   ],
   [
    28000,
    0.75
   ],
   [
    50000,
    0.8
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "potenza",
  "nome": "Potenza",
  "sigla": "PZ",
  "regione": "Basilicata",
  "codcat": "G942",
  "anno": 2025,
  "delibera": {
   "numero": "12",
   "data": "11/03/2025",
   "pubblicata": "24/03/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    28000,
    0.8
   ],
   [
    50000,
    0.8
   ],
   [
    Infinity,
    1
   ]
  ],
  "note": []
 },
 {
  "slug": "matera",
  "nome": "Matera",
  "sigla": "MT",
  "regione": "Basilicata",
  "codcat": "F052",
  "anno": 2026,
  "delibera": {
   "numero": "56",
   "data": "23/12/2025",
   "pubblicata": "04/02/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "cosenza",
  "nome": "Cosenza",
  "sigla": "CS",
  "regione": "Calabria",
  "codcat": "D086",
  "anno": 2026,
  "delibera": {
   "numero": "55",
   "data": "30/12/2025",
   "pubblicata": "30/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "catanzaro",
  "nome": "Catanzaro",
  "sigla": "CZ",
  "regione": "Calabria",
  "codcat": "C352",
  "anno": 2025,
  "delibera": {
   "numero": "51",
   "data": "30/07/2015",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "reggio-calabria",
  "nome": "Reggio Calabria",
  "sigla": "RC",
  "regione": "Calabria",
  "codcat": "H224",
  "anno": 2025,
  "delibera": {
   "numero": "130",
   "data": "08/07/2019",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "crotone",
  "nome": "Crotone",
  "sigla": "KR",
  "regione": "Calabria",
  "codcat": "D122",
  "anno": 2026,
  "delibera": {
   "numero": "12",
   "data": "19/03/2026",
   "pubblicata": "11/08/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "vibo-valentia",
  "nome": "Vibo Valentia",
  "sigla": "VV",
  "regione": "Calabria",
  "codcat": "F537",
  "anno": 2026,
  "delibera": {
   "numero": "67",
   "data": "22/12/2025",
   "pubblicata": "22/01/2026",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 7000,
  "scaglioni": [
   [
    Infinity,
    1.2
   ]
  ],
  "note": []
 },
 {
  "slug": "trapani",
  "nome": "Trapani",
  "sigla": "TP",
  "regione": "Sicilia",
  "codcat": "L331",
  "anno": 2025,
  "delibera": {
   "numero": "30",
   "data": "28/03/2019",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "palermo",
  "nome": "Palermo",
  "sigla": "PA",
  "regione": "Sicilia",
  "codcat": "G273",
  "anno": 2026,
  "delibera": {
   "numero": "137",
   "data": "15/04/2026",
   "pubblicata": "22/07/2026",
   "nota": "MODIFICA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    1.03
   ]
  ],
  "note": []
 },
 {
  "slug": "messina",
  "nome": "Messina",
  "sigla": "ME",
  "regione": "Sicilia",
  "codcat": "F158",
  "anno": 2025,
  "delibera": {
   "numero": "63",
   "data": "23/01/2013",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "agrigento",
  "nome": "Agrigento",
  "sigla": "AG",
  "regione": "Sicilia",
  "codcat": "A089",
  "anno": 2025,
  "delibera": {
   "numero": "126",
   "data": "27/09/2012",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 7499.99,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "caltanissetta",
  "nome": "Caltanissetta",
  "sigla": "CL",
  "regione": "Sicilia",
  "codcat": "B429",
  "anno": 2025,
  "delibera": {
   "numero": "23",
   "data": "11/05/2022",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "enna",
  "nome": "Enna",
  "sigla": "EN",
  "regione": "Sicilia",
  "codcat": "C342",
  "anno": 2025,
  "delibera": {
   "numero": "12",
   "data": "29/03/2018",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 22999.99,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "catania",
  "nome": "Catania",
  "sigla": "CT",
  "regione": "Sicilia",
  "codcat": "C351",
  "anno": 2025,
  "delibera": {
   "numero": "3",
   "data": "22/01/2019",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 7500,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "ragusa",
  "nome": "Ragusa",
  "sigla": "RG",
  "regione": "Sicilia",
  "codcat": "H163",
  "anno": 2025,
  "delibera": {
   "numero": "325",
   "data": "23/09/2024",
   "pubblicata": "15/10/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    15000,
    0.6
   ],
   [
    28000,
    0.7
   ],
   [
    50000,
    0.75
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "siracusa",
  "nome": "Siracusa",
  "sigla": "SR",
  "regione": "Sicilia",
  "codcat": "I754",
  "anno": 2025,
  "delibera": {
   "numero": "10",
   "data": "29/01/2013",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "sassari",
  "nome": "Sassari",
  "sigla": "SS",
  "regione": "Sardegna",
  "codcat": "I452",
  "anno": 2025,
  "delibera": {
   "numero": "13",
   "data": "09/04/2014",
   "pubblicata": "20/12/2025",
   "nota": "CONFERMA"
  },
  "nonApplica": false,
  "esenzione": 15000,
  "scaglioni": [
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "nuoro",
  "nome": "Nuoro",
  "sigla": "NU",
  "regione": "Sardegna",
  "codcat": "F979",
  "anno": 2025,
  "delibera": {
   "numero": "23",
   "data": "31/07/2023",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 7999.99,
  "scaglioni": [
   [
    15000,
    0.45
   ],
   [
    28000,
    0.55
   ],
   [
    50000,
    0.65
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "cagliari",
  "nome": "Cagliari",
  "sigla": "CA",
  "regione": "Sardegna",
  "codcat": "B354",
  "anno": 2025,
  "delibera": {
   "numero": "69",
   "data": "30/05/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    15000,
    0.66
   ],
   [
    28000,
    0.72
   ],
   [
    50000,
    0.78
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "oristano",
  "nome": "Oristano",
  "sigla": "OR",
  "regione": "Sardegna",
  "codcat": "G113",
  "anno": 2025,
  "delibera": {
   "numero": "19",
   "data": "05/05/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 10000,
  "scaglioni": [
   [
    15000,
    0.69
   ],
   [
    28000,
    0.72
   ],
   [
    50000,
    0.76
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 },
 {
  "slug": "carbonia",
  "nome": "Carbonia",
  "sigla": "SU",
  "regione": "Sardegna",
  "codcat": "B745",
  "anno": 2025,
  "delibera": {
   "numero": "18",
   "data": "28/03/2022",
   "pubblicata": "20/12/2025",
   "nota": "DELIBERA ADOTTATA EX ART. 1, COMMA 751, L. 207/2024"
  },
  "nonApplica": false,
  "esenzione": 0,
  "scaglioni": [
   [
    15000,
    0.59
   ],
   [
    28000,
    0.6
   ],
   [
    50000,
    0.79
   ],
   [
    Infinity,
    0.8
   ]
  ],
  "note": []
 }
];
