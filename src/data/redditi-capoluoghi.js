// ─────────────────────────────────────────────────────────────
// Redditi dichiarati nei capoluoghi, anno d'imposta 2024.
// GENERATO da scripts/finanze/redditi.mjs il 2026-12-13: non modificare a mano.
// Fonte: Dipartimento delle Finanze, Open Data Dichiarazioni, redditi e principali
// variabili IRPEF su base comunale (licenza CC-BY 3.0 IT). Medie: nostro calcolo,
// ammontare diviso numero di dichiaranti con quel reddito. Il reddito da lavoro
// dipendente è al netto dei contributi a carico del lavoratore e prima delle imposte;
// comprende part-time e chi ha lavorato solo una parte dell'anno.
// ─────────────────────────────────────────────────────────────
export const FONTE_REDDITI = {
  nome: 'Dipartimento delle Finanze, Open Data Dichiarazioni: redditi e principali variabili IRPEF su base comunale',
  annoImposta: 2024,
  url: 'https://www1.finanze.gov.it/finanze/analisi_stat/public/index.php?opendata=yes',
  licenza: 'CC-BY 3.0 IT',
  licenzaUrl: 'https://creativecommons.org/licenses/by/3.0/it/',
};

export const REDDITI_CAPOLUOGHI = {
 "torino": {
  "contribuenti": 643012,
  "dipendenti": 359767,
  "redditoDipendenteMedio": 27601,
  "redditoComplessivoMedio": 30059,
  "addizionaleComunaleMedia": 327,
  "paganoAddizionale": 456224
 },
 "vercelli": {
  "contribuenti": 34874,
  "dipendenti": 19814,
  "redditoDipendenteMedio": 24604,
  "redditoComplessivoMedio": 27468,
  "addizionaleComunaleMedia": 255,
  "paganoAddizionale": 23581
 },
 "novara": {
  "contribuenti": 77340,
  "dipendenti": 45857,
  "redditoDipendenteMedio": 26706,
  "redditoComplessivoMedio": 29562,
  "addizionaleComunaleMedia": 275,
  "paganoAddizionale": 57544
 },
 "cuneo": {
  "contribuenti": 43952,
  "dipendenti": 24066,
  "redditoDipendenteMedio": 25381,
  "redditoComplessivoMedio": 29161,
  "addizionaleComunaleMedia": 231,
  "paganoAddizionale": 35083
 },
 "asti": {
  "contribuenti": 54547,
  "dipendenti": 29744,
  "redditoDipendenteMedio": 23871,
  "redditoComplessivoMedio": 26752,
  "addizionaleComunaleMedia": 191,
  "paganoAddizionale": 42627
 },
 "alessandria": {
  "contribuenti": 68460,
  "dipendenti": 39298,
  "redditoDipendenteMedio": 24434,
  "redditoComplessivoMedio": 26698,
  "addizionaleComunaleMedia": 254,
  "paganoAddizionale": 55771
 },
 "biella": {
  "contribuenti": 33693,
  "dipendenti": 17505,
  "redditoDipendenteMedio": 26218,
  "redditoComplessivoMedio": 28275,
  "addizionaleComunaleMedia": 246,
  "paganoAddizionale": 27162
 },
 "verbania": {
  "contribuenti": 22587,
  "dipendenti": 11403,
  "redditoDipendenteMedio": 22896,
  "redditoComplessivoMedio": 25289,
  "addizionaleComunaleMedia": 186,
  "paganoAddizionale": 13966
 },
 "aosta": {
  "contribuenti": 26789,
  "dipendenti": 14898,
  "redditoDipendenteMedio": 24494,
  "redditoComplessivoMedio": 28815,
  "addizionaleComunaleMedia": 164,
  "paganoAddizionale": 19858
 },
 "varese": {
  "contribuenti": 59057,
  "dipendenti": 30596,
  "redditoDipendenteMedio": 27788,
  "redditoComplessivoMedio": 30648,
  "addizionaleComunaleMedia": 283,
  "paganoAddizionale": 43502
 },
 "como": {
  "contribuenti": 61996,
  "dipendenti": 32118,
  "redditoDipendenteMedio": 27699,
  "redditoComplessivoMedio": 30274,
  "addizionaleComunaleMedia": 287,
  "paganoAddizionale": 38698
 },
 "sondrio": {
  "contribuenti": 16968,
  "dipendenti": 9171,
  "redditoDipendenteMedio": 25236,
  "redditoComplessivoMedio": 29272,
  "addizionaleComunaleMedia": 266,
  "paganoAddizionale": 12801
 },
 "milano": {
  "contribuenti": 1052520,
  "dipendenti": 627248,
  "redditoDipendenteMedio": 38766,
  "redditoComplessivoMedio": 41865,
  "addizionaleComunaleMedia": 489,
  "paganoAddizionale": 564440
 },
 "bergamo": {
  "contribuenti": 93131,
  "dipendenti": 52707,
  "redditoDipendenteMedio": 32039,
  "redditoComplessivoMedio": 35322,
  "addizionaleComunaleMedia": 311,
  "paganoAddizionale": 73135
 },
 "brescia": {
  "contribuenti": 151690,
  "dipendenti": 89211,
  "redditoDipendenteMedio": 26933,
  "redditoComplessivoMedio": 30431,
  "addizionaleComunaleMedia": 296,
  "paganoAddizionale": 103921
 },
 "pavia": {
  "contribuenti": 54852,
  "dipendenti": 30354,
  "redditoDipendenteMedio": 30162,
  "redditoComplessivoMedio": 33820,
  "addizionaleComunaleMedia": 312,
  "paganoAddizionale": 37444
 },
 "cremona": {
  "contribuenti": 55484,
  "dipendenti": 31457,
  "redditoDipendenteMedio": 26517,
  "redditoComplessivoMedio": 29499,
  "addizionaleComunaleMedia": 271,
  "paganoAddizionale": 41623
 },
 "mantova": {
  "contribuenti": 38625,
  "dipendenti": 22156,
  "redditoDipendenteMedio": 25860,
  "redditoComplessivoMedio": 29773,
  "addizionaleComunaleMedia": 211,
  "paganoAddizionale": 21253
 },
 "lecco": {
  "contribuenti": 36762,
  "dipendenti": 19981,
  "redditoDipendenteMedio": 29909,
  "redditoComplessivoMedio": 32445,
  "addizionaleComunaleMedia": 318,
  "paganoAddizionale": 24466
 },
 "lodi": {
  "contribuenti": 34704,
  "dipendenti": 20265,
  "redditoDipendenteMedio": 29728,
  "redditoComplessivoMedio": 31815,
  "addizionaleComunaleMedia": 258,
  "paganoAddizionale": 25023
 },
 "monza": {
  "contribuenti": 94782,
  "dipendenti": 54121,
  "redditoDipendenteMedio": 35808,
  "redditoComplessivoMedio": 36630,
  "addizionaleComunaleMedia": 344,
  "paganoAddizionale": 70114
 },
 "bolzano": {
  "contribuenti": 85868,
  "dipendenti": 53022,
  "redditoDipendenteMedio": 27704,
  "redditoComplessivoMedio": 31855,
  "addizionaleComunaleMedia": 183,
  "paganoAddizionale": 1766
 },
 "trento": {
  "contribuenti": 94772,
  "dipendenti": 57721,
  "redditoDipendenteMedio": 26287,
  "redditoComplessivoMedio": 30544,
  "addizionaleComunaleMedia": 218,
  "paganoAddizionale": 1593
 },
 "verona": {
  "contribuenti": 203073,
  "dipendenti": 117393,
  "redditoDipendenteMedio": 26412,
  "redditoComplessivoMedio": 30263,
  "addizionaleComunaleMedia": 285,
  "paganoAddizionale": 144148
 },
 "vicenza": {
  "contribuenti": 86122,
  "dipendenti": 50249,
  "redditoDipendenteMedio": 26319,
  "redditoComplessivoMedio": 29589,
  "addizionaleComunaleMedia": 241,
  "paganoAddizionale": 57718
 },
 "belluno": {
  "contribuenti": 29301,
  "dipendenti": 16931,
  "redditoDipendenteMedio": 26971,
  "redditoComplessivoMedio": 29804,
  "addizionaleComunaleMedia": 247,
  "paganoAddizionale": 23162
 },
 "treviso": {
  "contribuenti": 66850,
  "dipendenti": 37409,
  "redditoDipendenteMedio": 28846,
  "redditoComplessivoMedio": 33134,
  "addizionaleComunaleMedia": 334,
  "paganoAddizionale": 43638
 },
 "venezia": {
  "contribuenti": 200207,
  "dipendenti": 111775,
  "redditoDipendenteMedio": 24505,
  "redditoComplessivoMedio": 28502,
  "addizionaleComunaleMedia": 261,
  "paganoAddizionale": 148579
 },
 "padova": {
  "contribuenti": 162532,
  "dipendenti": 91083,
  "redditoDipendenteMedio": 28080,
  "redditoComplessivoMedio": 32759,
  "addizionaleComunaleMedia": 303,
  "paganoAddizionale": 106142
 },
 "rovigo": {
  "contribuenti": 39969,
  "dipendenti": 22748,
  "redditoDipendenteMedio": 24525,
  "redditoComplessivoMedio": 27354,
  "addizionaleComunaleMedia": 250,
  "paganoAddizionale": 30731
 },
 "udine": {
  "contribuenti": 78537,
  "dipendenti": 45311,
  "redditoDipendenteMedio": 26366,
  "redditoComplessivoMedio": 30010,
  "addizionaleComunaleMedia": 240,
  "paganoAddizionale": 53342
 },
 "gorizia": {
  "contribuenti": 28038,
  "dipendenti": 15273,
  "redditoDipendenteMedio": 23320,
  "redditoComplessivoMedio": 25561,
  "addizionaleComunaleMedia": 235,
  "paganoAddizionale": 16989
 },
 "trieste": {
  "contribuenti": 160697,
  "dipendenti": 89898,
  "redditoDipendenteMedio": 26212,
  "redditoComplessivoMedio": 28421,
  "addizionaleComunaleMedia": 272,
  "paganoAddizionale": 114796
 },
 "pordenone": {
  "contribuenti": 41536,
  "dipendenti": 24131,
  "redditoDipendenteMedio": 25956,
  "redditoComplessivoMedio": 29815,
  "addizionaleComunaleMedia": 218,
  "paganoAddizionale": 28565
 },
 "imperia": {
  "contribuenti": 32185,
  "dipendenti": 16879,
  "redditoDipendenteMedio": 21098,
  "redditoComplessivoMedio": 25515,
  "addizionaleComunaleMedia": 224,
  "paganoAddizionale": 24695
 },
 "savona": {
  "contribuenti": 45646,
  "dipendenti": 24103,
  "redditoDipendenteMedio": 24136,
  "redditoComplessivoMedio": 27305,
  "addizionaleComunaleMedia": 239,
  "paganoAddizionale": 36171
 },
 "genova": {
  "contribuenti": 469207,
  "dipendenti": 268612,
  "redditoDipendenteMedio": 24801,
  "redditoComplessivoMedio": 27902,
  "addizionaleComunaleMedia": 366,
  "paganoAddizionale": 309160
 },
 "la-spezia": {
  "contribuenti": 70938,
  "dipendenti": 41237,
  "redditoDipendenteMedio": 24151,
  "redditoComplessivoMedio": 27195,
  "addizionaleComunaleMedia": 269,
  "paganoAddizionale": 46790
 },
 "piacenza": {
  "contribuenti": 79935,
  "dipendenti": 48028,
  "redditoDipendenteMedio": 26891,
  "redditoComplessivoMedio": 30083,
  "addizionaleComunaleMedia": 265,
  "paganoAddizionale": 55661
 },
 "parma": {
  "contribuenti": 152724,
  "dipendenti": 94274,
  "redditoDipendenteMedio": 29296,
  "redditoComplessivoMedio": 32399,
  "addizionaleComunaleMedia": 299,
  "paganoAddizionale": 113984
 },
 "reggio-emilia": {
  "contribuenti": 130256,
  "dipendenti": 80855,
  "redditoDipendenteMedio": 26341,
  "redditoComplessivoMedio": 29271,
  "addizionaleComunaleMedia": 258,
  "paganoAddizionale": 90379
 },
 "modena": {
  "contribuenti": 143706,
  "dipendenti": 85152,
  "redditoDipendenteMedio": 29150,
  "redditoComplessivoMedio": 32216,
  "addizionaleComunaleMedia": 208,
  "paganoAddizionale": 117313
 },
 "bologna": {
  "contribuenti": 310489,
  "dipendenti": 182587,
  "redditoDipendenteMedio": 28936,
  "redditoComplessivoMedio": 33307,
  "addizionaleComunaleMedia": 318,
  "paganoAddizionale": 214064
 },
 "ferrara": {
  "contribuenti": 104334,
  "dipendenti": 56510,
  "redditoDipendenteMedio": 26043,
  "redditoComplessivoMedio": 28688,
  "addizionaleComunaleMedia": 210,
  "paganoAddizionale": 84565
 },
 "ravenna": {
  "contribuenti": 126595,
  "dipendenti": 74265,
  "redditoDipendenteMedio": 24827,
  "redditoComplessivoMedio": 27031,
  "addizionaleComunaleMedia": 254,
  "paganoAddizionale": 91093
 },
 "forli": {
  "contribuenti": 94352,
  "dipendenti": 54727,
  "redditoDipendenteMedio": 24183,
  "redditoComplessivoMedio": 27007,
  "addizionaleComunaleMedia": 200,
  "paganoAddizionale": 64361
 },
 "rimini": {
  "contribuenti": 121512,
  "dipendenti": 70301,
  "redditoDipendenteMedio": 21487,
  "redditoComplessivoMedio": 24560,
  "addizionaleComunaleMedia": 200,
  "paganoAddizionale": 67838
 },
 "massa": {
  "contribuenti": 49406,
  "dipendenti": 27189,
  "redditoDipendenteMedio": 22221,
  "redditoComplessivoMedio": 24305,
  "addizionaleComunaleMedia": 199,
  "paganoAddizionale": 33941
 },
 "lucca": {
  "contribuenti": 68343,
  "dipendenti": 37937,
  "redditoDipendenteMedio": 25794,
  "redditoComplessivoMedio": 28542,
  "addizionaleComunaleMedia": 225,
  "paganoAddizionale": 46105
 },
 "pistoia": {
  "contribuenti": 67739,
  "dipendenti": 36539,
  "redditoDipendenteMedio": 24273,
  "redditoComplessivoMedio": 26206,
  "addizionaleComunaleMedia": 256,
  "paganoAddizionale": 45072
 },
 "firenze": {
  "contribuenti": 284300,
  "dipendenti": 158000,
  "redditoDipendenteMedio": 27250,
  "redditoComplessivoMedio": 31941,
  "addizionaleComunaleMedia": 108,
  "paganoAddizionale": 132899
 },
 "livorno": {
  "contribuenti": 114563,
  "dipendenti": 64946,
  "redditoDipendenteMedio": 24934,
  "redditoComplessivoMedio": 27402,
  "addizionaleComunaleMedia": 241,
  "paganoAddizionale": 91958
 },
 "pisa": {
  "contribuenti": 68451,
  "dipendenti": 38841,
  "redditoDipendenteMedio": 26743,
  "redditoComplessivoMedio": 30918,
  "addizionaleComunaleMedia": 238,
  "paganoAddizionale": 47529
 },
 "arezzo": {
  "contribuenti": 74966,
  "dipendenti": 41591,
  "redditoDipendenteMedio": 24399,
  "redditoComplessivoMedio": 27422,
  "addizionaleComunaleMedia": 188,
  "paganoAddizionale": 52612
 },
 "siena": {
  "contribuenti": 42782,
  "dipendenti": 23940,
  "redditoDipendenteMedio": 27165,
  "redditoComplessivoMedio": 32535,
  "addizionaleComunaleMedia": 282,
  "paganoAddizionale": 31799
 },
 "grosseto": {
  "contribuenti": 63037,
  "dipendenti": 35326,
  "redditoDipendenteMedio": 22196,
  "redditoComplessivoMedio": 25323,
  "addizionaleComunaleMedia": 222,
  "paganoAddizionale": 49869
 },
 "prato": {
  "contribuenti": 156393,
  "dipendenti": 98593,
  "redditoDipendenteMedio": 21131,
  "redditoComplessivoMedio": 24611,
  "addizionaleComunaleMedia": 133,
  "paganoAddizionale": 127673
 },
 "perugia": {
  "contribuenti": 123262,
  "dipendenti": 70060,
  "redditoDipendenteMedio": 23946,
  "redditoComplessivoMedio": 27498,
  "addizionaleComunaleMedia": 263,
  "paganoAddizionale": 87676
 },
 "terni": {
  "contribuenti": 78486,
  "dipendenti": 42812,
  "redditoDipendenteMedio": 23017,
  "redditoComplessivoMedio": 25200,
  "addizionaleComunaleMedia": 248,
  "paganoAddizionale": 54036
 },
 "pesaro": {
  "contribuenti": 75874,
  "dipendenti": 42243,
  "redditoDipendenteMedio": 24121,
  "redditoComplessivoMedio": 27173,
  "addizionaleComunaleMedia": 205,
  "paganoAddizionale": 56487
 },
 "ancona": {
  "contribuenti": 77569,
  "dipendenti": 45086,
  "redditoDipendenteMedio": 23799,
  "redditoComplessivoMedio": 27855,
  "addizionaleComunaleMedia": 246,
  "paganoAddizionale": 61303
 },
 "macerata": {
  "contribuenti": 31160,
  "dipendenti": 16829,
  "redditoDipendenteMedio": 22758,
  "redditoComplessivoMedio": 26957,
  "addizionaleComunaleMedia": 245,
  "paganoAddizionale": 23601
 },
 "ascoli-piceno": {
  "contribuenti": 35610,
  "dipendenti": 18909,
  "redditoDipendenteMedio": 23441,
  "redditoComplessivoMedio": 25933,
  "addizionaleComunaleMedia": 240,
  "paganoAddizionale": 26978
 },
 "fermo": {
  "contribuenti": 27572,
  "dipendenti": 14869,
  "redditoDipendenteMedio": 20929,
  "redditoComplessivoMedio": 23538,
  "addizionaleComunaleMedia": 222,
  "paganoAddizionale": 19923
 },
 "viterbo": {
  "contribuenti": 48622,
  "dipendenti": 27591,
  "redditoDipendenteMedio": 22519,
  "redditoComplessivoMedio": 25348,
  "addizionaleComunaleMedia": 219,
  "paganoAddizionale": 37180
 },
 "rieti": {
  "contribuenti": 33562,
  "dipendenti": 18986,
  "redditoDipendenteMedio": 24004,
  "redditoComplessivoMedio": 26336,
  "addizionaleComunaleMedia": 234,
  "paganoAddizionale": 26908
 },
 "roma": {
  "contribuenti": 1994045,
  "dipendenti": 1152004,
  "redditoDipendenteMedio": 29490,
  "redditoComplessivoMedio": 32501,
  "addizionaleComunaleMedia": 361,
  "paganoAddizionale": 1359899
 },
 "latina": {
  "contribuenti": 91963,
  "dipendenti": 53968,
  "redditoDipendenteMedio": 23376,
  "redditoComplessivoMedio": 25122,
  "addizionaleComunaleMedia": 242,
  "paganoAddizionale": 66327
 },
 "frosinone": {
  "contribuenti": 29869,
  "dipendenti": 16289,
  "redditoDipendenteMedio": 23895,
  "redditoComplessivoMedio": 26050,
  "addizionaleComunaleMedia": 235,
  "paganoAddizionale": 23226
 },
 "l-aquila": {
  "contribuenti": 53474,
  "dipendenti": 30700,
  "redditoDipendenteMedio": 24020,
  "redditoComplessivoMedio": 27226,
  "addizionaleComunaleMedia": 205,
  "paganoAddizionale": 35610
 },
 "teramo": {
  "contribuenti": 39119,
  "dipendenti": 22365,
  "redditoDipendenteMedio": 22822,
  "redditoComplessivoMedio": 25424,
  "addizionaleComunaleMedia": 241,
  "paganoAddizionale": 28825
 },
 "pescara": {
  "contribuenti": 86907,
  "dipendenti": 45821,
  "redditoDipendenteMedio": 24677,
  "redditoComplessivoMedio": 27171,
  "addizionaleComunaleMedia": 267,
  "paganoAddizionale": 59520
 },
 "chieti": {
  "contribuenti": 36435,
  "dipendenti": 18941,
  "redditoDipendenteMedio": 22807,
  "redditoComplessivoMedio": 24945,
  "addizionaleComunaleMedia": 227,
  "paganoAddizionale": 27737
 },
 "campobasso": {
  "contribuenti": 34607,
  "dipendenti": 18425,
  "redditoDipendenteMedio": 22604,
  "redditoComplessivoMedio": 25007,
  "addizionaleComunaleMedia": 231,
  "paganoAddizionale": 26045
 },
 "isernia": {
  "contribuenti": 15033,
  "dipendenti": 7764,
  "redditoDipendenteMedio": 21392,
  "redditoComplessivoMedio": 23881,
  "addizionaleComunaleMedia": 227,
  "paganoAddizionale": 10956
 },
 "caserta": {
  "contribuenti": 48905,
  "dipendenti": 26999,
  "redditoDipendenteMedio": 25181,
  "redditoComplessivoMedio": 28660,
  "addizionaleComunaleMedia": 265,
  "paganoAddizionale": 36641
 },
 "benevento": {
  "contribuenti": 37897,
  "dipendenti": 20522,
  "redditoDipendenteMedio": 21931,
  "redditoComplessivoMedio": 24203,
  "addizionaleComunaleMedia": 230,
  "paganoAddizionale": 27638
 },
 "napoli": {
  "contribuenti": 511662,
  "dipendenti": 285789,
  "redditoDipendenteMedio": 22164,
  "redditoComplessivoMedio": 25360,
  "addizionaleComunaleMedia": 340,
  "paganoAddizionale": 305679
 },
 "avellino": {
  "contribuenti": 36096,
  "dipendenti": 19829,
  "redditoDipendenteMedio": 24385,
  "redditoComplessivoMedio": 27296,
  "addizionaleComunaleMedia": 383,
  "paganoAddizionale": 19948
 },
 "salerno": {
  "contribuenti": 87008,
  "dipendenti": 45852,
  "redditoDipendenteMedio": 24666,
  "redditoComplessivoMedio": 28029,
  "addizionaleComunaleMedia": 376,
  "paganoAddizionale": 59730
 },
 "foggia": {
  "contribuenti": 96668,
  "dipendenti": 54112,
  "redditoDipendenteMedio": 20164,
  "redditoComplessivoMedio": 22154,
  "addizionaleComunaleMedia": 214,
  "paganoAddizionale": 69391
 },
 "bari": {
  "contribuenti": 220041,
  "dipendenti": 121856,
  "redditoDipendenteMedio": 23740,
  "redditoComplessivoMedio": 26850,
  "addizionaleComunaleMedia": 287,
  "paganoAddizionale": 133173
 },
 "taranto": {
  "contribuenti": 120303,
  "dipendenti": 65475,
  "redditoDipendenteMedio": 21097,
  "redditoComplessivoMedio": 23406,
  "addizionaleComunaleMedia": 222,
  "paganoAddizionale": 89700
 },
 "brindisi": {
  "contribuenti": 53667,
  "dipendenti": 30141,
  "redditoDipendenteMedio": 21398,
  "redditoComplessivoMedio": 23011,
  "addizionaleComunaleMedia": 350,
  "paganoAddizionale": 36389
 },
 "lecce": {
  "contribuenti": 66513,
  "dipendenti": 35937,
  "redditoDipendenteMedio": 23656,
  "redditoComplessivoMedio": 27182,
  "addizionaleComunaleMedia": 332,
  "paganoAddizionale": 41949
 },
 "andria": {
  "contribuenti": 61865,
  "dipendenti": 33635,
  "redditoDipendenteMedio": 17566,
  "redditoComplessivoMedio": 17927,
  "addizionaleComunaleMedia": 190,
  "paganoAddizionale": 38510
 },
 "barletta": {
  "contribuenti": 60133,
  "dipendenti": 32729,
  "redditoDipendenteMedio": 18532,
  "redditoComplessivoMedio": 19166,
  "addizionaleComunaleMedia": 148,
  "paganoAddizionale": 35721
 },
 "trani": {
  "contribuenti": 35479,
  "dipendenti": 19056,
  "redditoDipendenteMedio": 19572,
  "redditoComplessivoMedio": 21039,
  "addizionaleComunaleMedia": 205,
  "paganoAddizionale": 22261
 },
 "potenza": {
  "contribuenti": 45862,
  "dipendenti": 25114,
  "redditoDipendenteMedio": 23773,
  "redditoComplessivoMedio": 26176,
  "addizionaleComunaleMedia": 245,
  "paganoAddizionale": 35545
 },
 "matera": {
  "contribuenti": 43192,
  "dipendenti": 24499,
  "redditoDipendenteMedio": 21867,
  "redditoComplessivoMedio": 24574,
  "addizionaleComunaleMedia": 239,
  "paganoAddizionale": 30521
 },
 "cosenza": {
  "contribuenti": 41316,
  "dipendenti": 22323,
  "redditoDipendenteMedio": 21817,
  "redditoComplessivoMedio": 24718,
  "addizionaleComunaleMedia": 241,
  "paganoAddizionale": 29327
 },
 "catanzaro": {
  "contribuenti": 53897,
  "dipendenti": 29379,
  "redditoDipendenteMedio": 21766,
  "redditoComplessivoMedio": 24649,
  "addizionaleComunaleMedia": 232,
  "paganoAddizionale": 40218
 },
 "reggio-calabria": {
  "contribuenti": 106580,
  "dipendenti": 57110,
  "redditoDipendenteMedio": 21686,
  "redditoComplessivoMedio": 23858,
  "addizionaleComunaleMedia": 223,
  "paganoAddizionale": 79989
 },
 "crotone": {
  "contribuenti": 34413,
  "dipendenti": 20268,
  "redditoDipendenteMedio": 18989,
  "redditoComplessivoMedio": 21089,
  "addizionaleComunaleMedia": 208,
  "paganoAddizionale": 24167
 },
 "vibo-valentia": {
  "contribuenti": 20270,
  "dipendenti": 11059,
  "redditoDipendenteMedio": 20215,
  "redditoComplessivoMedio": 23337,
  "addizionaleComunaleMedia": 340,
  "paganoAddizionale": 14277
 },
 "trapani": {
  "contribuenti": 35184,
  "dipendenti": 18718,
  "redditoDipendenteMedio": 19675,
  "redditoComplessivoMedio": 21542,
  "addizionaleComunaleMedia": 227,
  "paganoAddizionale": 22363
 },
 "palermo": {
  "contribuenti": 369913,
  "dipendenti": 203552,
  "redditoDipendenteMedio": 21677,
  "redditoComplessivoMedio": 24846,
  "addizionaleComunaleMedia": 293,
  "paganoAddizionale": 265705
 },
 "messina": {
  "contribuenti": 134747,
  "dipendenti": 72815,
  "redditoDipendenteMedio": 21984,
  "redditoComplessivoMedio": 24492,
  "addizionaleComunaleMedia": 232,
  "paganoAddizionale": 99996
 },
 "agrigento": {
  "contribuenti": 35885,
  "dipendenti": 19397,
  "redditoDipendenteMedio": 21529,
  "redditoComplessivoMedio": 24034,
  "addizionaleComunaleMedia": 239,
  "paganoAddizionale": 25037
 },
 "caltanissetta": {
  "contribuenti": 37915,
  "dipendenti": 20362,
  "redditoDipendenteMedio": 20199,
  "redditoComplessivoMedio": 22076,
  "addizionaleComunaleMedia": 217,
  "paganoAddizionale": 26757
 },
 "enna": {
  "contribuenti": 17608,
  "dipendenti": 9122,
  "redditoDipendenteMedio": 22056,
  "redditoComplessivoMedio": 23805,
  "addizionaleComunaleMedia": 300,
  "paganoAddizionale": 7672
 },
 "catania": {
  "contribuenti": 168211,
  "dipendenti": 92864,
  "redditoDipendenteMedio": 21020,
  "redditoComplessivoMedio": 23698,
  "addizionaleComunaleMedia": 238,
  "paganoAddizionale": 113108
 },
 "ragusa": {
  "contribuenti": 52825,
  "dipendenti": 29534,
  "redditoDipendenteMedio": 19716,
  "redditoComplessivoMedio": 21515,
  "addizionaleComunaleMedia": 188,
  "paganoAddizionale": 33841
 },
 "siracusa": {
  "contribuenti": 74087,
  "dipendenti": 41108,
  "redditoDipendenteMedio": 21609,
  "redditoComplessivoMedio": 23711,
  "addizionaleComunaleMedia": 223,
  "paganoAddizionale": 54627
 },
 "sassari": {
  "contribuenti": 85699,
  "dipendenti": 47702,
  "redditoDipendenteMedio": 22342,
  "redditoComplessivoMedio": 25191,
  "addizionaleComunaleMedia": 269,
  "paganoAddizionale": 51646
 },
 "nuoro": {
  "contribuenti": 24479,
  "dipendenti": 12886,
  "redditoDipendenteMedio": 21604,
  "redditoComplessivoMedio": 24546,
  "addizionaleComunaleMedia": 157,
  "paganoAddizionale": 17848
 },
 "cagliari": {
  "contribuenti": 107978,
  "dipendenti": 55837,
  "redditoDipendenteMedio": 26119,
  "redditoComplessivoMedio": 30253,
  "addizionaleComunaleMedia": 259,
  "paganoAddizionale": 76753
 },
 "oristano": {
  "contribuenti": 22419,
  "dipendenti": 11575,
  "redditoDipendenteMedio": 22241,
  "redditoComplessivoMedio": 25309,
  "addizionaleComunaleMedia": 220,
  "paganoAddizionale": 15527
 },
 "carbonia": {
  "contribuenti": 17770,
  "dipendenti": 8859,
  "redditoDipendenteMedio": 19905,
  "redditoComplessivoMedio": 21454,
  "addizionaleComunaleMedia": 155,
  "paganoAddizionale": 13639
 }
};
