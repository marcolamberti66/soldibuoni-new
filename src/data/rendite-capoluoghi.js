// ─────────────────────────────────────────────────────────────
// Rendita catastale media al m² delle abitazioni (A/2 a A/7) nei comuni capoluogo.
// GENERATO da scripts/catasto/rendite.mjs il 2026-12-13: non modificare a mano.
// Fonte: Agenzia delle Entrate, Statistiche catastali 2025 (dati al 31 dicembre 2025,
// pubblicate il 9 luglio 2026), tabelle per capoluogo. Rendita al m²: nostro calcolo.
// ─────────────────────────────────────────────────────────────
export const FONTE_RENDITE = {
  nome: 'Agenzia delle Entrate, Statistiche catastali 2025',
  anno: 2025,
  pubblicato: '9 luglio 2026',
  url: 'https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/pubblicazioni/statistiche-catastali',
};

export const RENDITE_CAPOLUOGHI = {
 "torino": {
  "renditaMq": 8.57,
  "superficieMedia": 90,
  "abitazioni": 504393
 },
 "vercelli": {
  "renditaMq": 4.71,
  "superficieMedia": 107,
  "abitazioni": 26232
 },
 "novara": {
  "renditaMq": 4.73,
  "superficieMedia": 109,
  "abitazioni": 55013
 },
 "cuneo": {
  "renditaMq": 3.39,
  "superficieMedia": 120,
  "abitazioni": 32618
 },
 "asti": {
  "renditaMq": 3.04,
  "superficieMedia": 116,
  "abitazioni": 42734
 },
 "alessandria": {
  "renditaMq": 4.5,
  "superficieMedia": 116,
  "abitazioni": 52872
 },
 "biella": {
  "renditaMq": 4.65,
  "superficieMedia": 115,
  "abitazioni": 28034
 },
 "verbania": {
  "renditaMq": 4.22,
  "superficieMedia": 105,
  "abitazioni": 19129
 },
 "aosta": {
  "renditaMq": 6.54,
  "superficieMedia": 98,
  "abitazioni": 21034
 },
 "varese": {
  "renditaMq": 5.31,
  "superficieMedia": 116,
  "abitazioni": 45392
 },
 "como": {
  "renditaMq": 7.44,
  "superficieMedia": 104,
  "abitazioni": 48550
 },
 "sondrio": {
  "renditaMq": 4.09,
  "superficieMedia": 103,
  "abitazioni": 14290
 },
 "milano": {
  "renditaMq": 8.4,
  "superficieMedia": 86,
  "abitazioni": 836193
 },
 "bergamo": {
  "renditaMq": 5.66,
  "superficieMedia": 109,
  "abitazioni": 69732
 },
 "brescia": {
  "renditaMq": 5.56,
  "superficieMedia": 107,
  "abitazioni": 105681
 },
 "pavia": {
  "renditaMq": 5.43,
  "superficieMedia": 96,
  "abitazioni": 46621
 },
 "cremona": {
  "renditaMq": 4.6,
  "superficieMedia": 108,
  "abitazioni": 41322
 },
 "mantova": {
  "renditaMq": 5.43,
  "superficieMedia": 115,
  "abitazioni": 30100
 },
 "lecco": {
  "renditaMq": 6.71,
  "superficieMedia": 108,
  "abitazioni": 27089
 },
 "lodi": {
  "renditaMq": 5.23,
  "superficieMedia": 103,
  "abitazioni": 24993
 },
 "bolzano": {
  "renditaMq": 6,
  "superficieMedia": 112,
  "abitazioni": 54488
 },
 "trento": {
  "renditaMq": 4.65,
  "superficieMedia": 116,
  "abitazioni": 65628
 },
 "verona": {
  "renditaMq": 6.67,
  "superficieMedia": 113,
  "abitazioni": 141423
 },
 "vicenza": {
  "renditaMq": 4.82,
  "superficieMedia": 120,
  "abitazioni": 61545
 },
 "belluno": {
  "renditaMq": 3.63,
  "superficieMedia": 126,
  "abitazioni": 22719
 },
 "treviso": {
  "renditaMq": 4.82,
  "superficieMedia": 125,
  "abitazioni": 45582
 },
 "venezia": {
  "renditaMq": 6.03,
  "superficieMedia": 111,
  "abitazioni": 149340
 },
 "padova": {
  "renditaMq": 8.19,
  "superficieMedia": 120,
  "abitazioni": 117471
 },
 "rovigo": {
  "renditaMq": 3.54,
  "superficieMedia": 124,
  "abitazioni": 27757
 },
 "udine": {
  "renditaMq": 4.6,
  "superficieMedia": 122,
  "abitazioni": 58439
 },
 "gorizia": {
  "renditaMq": 4.12,
  "superficieMedia": 121,
  "abitazioni": 20756
 },
 "trieste": {
  "renditaMq": 6.86,
  "superficieMedia": 95,
  "abitazioni": 125834
 },
 "pordenone": {
  "renditaMq": 6.32,
  "superficieMedia": 122,
  "abitazioni": 28233
 },
 "imperia": {
  "renditaMq": 4.29,
  "superficieMedia": 100,
  "abitazioni": 29231
 },
 "savona": {
  "renditaMq": 5.64,
  "superficieMedia": 100,
  "abitazioni": 35993
 },
 "genova": {
  "renditaMq": 7.59,
  "superficieMedia": 97,
  "abitazioni": 325475
 },
 "la-spezia": {
  "renditaMq": 6.34,
  "superficieMedia": 96,
  "abitazioni": 53699
 },
 "piacenza": {
  "renditaMq": 4.59,
  "superficieMedia": 110,
  "abitazioni": 57914
 },
 "parma": {
  "renditaMq": 4.9,
  "superficieMedia": 106,
  "abitazioni": 109150
 },
 "reggio-emilia": {
  "renditaMq": 4.56,
  "superficieMedia": 114,
  "abitazioni": 85539
 },
 "modena": {
  "renditaMq": 5.62,
  "superficieMedia": 112,
  "abitazioni": 96655
 },
 "bologna": {
  "renditaMq": 8.53,
  "superficieMedia": 95,
  "abitazioni": 231438
 },
 "ferrara": {
  "renditaMq": 5.92,
  "superficieMedia": 115,
  "abitazioni": 78202
 },
 "ravenna": {
  "renditaMq": 4.94,
  "superficieMedia": 109,
  "abitazioni": 103148
 },
 "forli": {
  "renditaMq": 4.67,
  "superficieMedia": 120,
  "abitazioni": 60905
 },
 "rimini": {
  "renditaMq": 5.22,
  "superficieMedia": 104,
  "abitazioni": 82197
 },
 "massa": {
  "renditaMq": 5.68,
  "superficieMedia": 110,
  "abitazioni": 41052
 },
 "lucca": {
  "renditaMq": 3.97,
  "superficieMedia": 140,
  "abitazioni": 48581
 },
 "pistoia": {
  "renditaMq": 3.58,
  "superficieMedia": 128,
  "abitazioni": 47421
 },
 "firenze": {
  "renditaMq": 7.43,
  "superficieMedia": 105,
  "abitazioni": 204435
 },
 "livorno": {
  "renditaMq": 7.27,
  "superficieMedia": 105,
  "abitazioni": 77936
 },
 "pisa": {
  "renditaMq": 7.05,
  "superficieMedia": 109,
  "abitazioni": 56274
 },
 "arezzo": {
  "renditaMq": 3.87,
  "superficieMedia": 130,
  "abitazioni": 49942
 },
 "siena": {
  "renditaMq": 7.99,
  "superficieMedia": 118,
  "abitazioni": 32418
 },
 "grosseto": {
  "renditaMq": 5.26,
  "superficieMedia": 104,
  "abitazioni": 47498
 },
 "prato": {
  "renditaMq": 5.61,
  "superficieMedia": 120,
  "abitazioni": 83776
 },
 "perugia": {
  "renditaMq": 4.03,
  "superficieMedia": 129,
  "abitazioni": 90502
 },
 "terni": {
  "renditaMq": 4.02,
  "superficieMedia": 117,
  "abitazioni": 60647
 },
 "pesaro": {
  "renditaMq": 3.8,
  "superficieMedia": 124,
  "abitazioni": 49801
 },
 "ancona": {
  "renditaMq": 4.9,
  "superficieMedia": 119,
  "abitazioni": 53703
 },
 "macerata": {
  "renditaMq": 3.97,
  "superficieMedia": 123,
  "abitazioni": 23033
 },
 "ascoli-piceno": {
  "renditaMq": 3.4,
  "superficieMedia": 122,
  "abitazioni": 26317
 },
 "viterbo": {
  "renditaMq": 4.97,
  "superficieMedia": 123,
  "abitazioni": 38578
 },
 "rieti": {
  "renditaMq": 3.87,
  "superficieMedia": 121,
  "abitazioni": 27683
 },
 "roma": {
  "renditaMq": 10.23,
  "superficieMedia": 101,
  "abitazioni": 1460602
 },
 "latina": {
  "renditaMq": 3.29,
  "superficieMedia": 126,
  "abitazioni": 63118
 },
 "frosinone": {
  "renditaMq": 3.8,
  "superficieMedia": 136,
  "abitazioni": 23664
 },
 "l-aquila": {
  "renditaMq": 4.01,
  "superficieMedia": 121,
  "abitazioni": 56565
 },
 "teramo": {
  "renditaMq": 3.75,
  "superficieMedia": 134,
  "abitazioni": 28785
 },
 "pescara": {
  "renditaMq": 5.89,
  "superficieMedia": 118,
  "abitazioni": 67072
 },
 "chieti": {
  "renditaMq": 4.58,
  "superficieMedia": 120,
  "abitazioni": 28596
 },
 "campobasso": {
  "renditaMq": 4.21,
  "superficieMedia": 129,
  "abitazioni": 27144
 },
 "isernia": {
  "renditaMq": 3.82,
  "superficieMedia": 136,
  "abitazioni": 11793
 },
 "caserta": {
  "renditaMq": 4.31,
  "superficieMedia": 139,
  "abitazioni": 42087
 },
 "benevento": {
  "renditaMq": 4.37,
  "superficieMedia": 135,
  "abitazioni": 29208
 },
 "napoli": {
  "renditaMq": 5.72,
  "superficieMedia": 101,
  "abitazioni": 439460
 },
 "avellino": {
  "renditaMq": 3.87,
  "superficieMedia": 136,
  "abitazioni": 27768
 },
 "salerno": {
  "renditaMq": 5.99,
  "superficieMedia": 120,
  "abitazioni": 64229
 },
 "foggia": {
  "renditaMq": 5.05,
  "superficieMedia": 114,
  "abitazioni": 70248
 },
 "bari": {
  "renditaMq": 7.46,
  "superficieMedia": 108,
  "abitazioni": 167618
 },
 "taranto": {
  "renditaMq": 5.02,
  "superficieMedia": 114,
  "abitazioni": 100279
 },
 "brindisi": {
  "renditaMq": 4.73,
  "superficieMedia": 116,
  "abitazioni": 41679
 },
 "lecce": {
  "renditaMq": 4.55,
  "superficieMedia": 135,
  "abitazioni": 57373
 },
 "potenza": {
  "renditaMq": 3.57,
  "superficieMedia": 115,
  "abitazioni": 34062
 },
 "matera": {
  "renditaMq": 4.1,
  "superficieMedia": 116,
  "abitazioni": 30459
 },
 "cosenza": {
  "renditaMq": 3.65,
  "superficieMedia": 124,
  "abitazioni": 37171
 },
 "catanzaro": {
  "renditaMq": 2.42,
  "superficieMedia": 119,
  "abitazioni": 47685
 },
 "reggio-calabria": {
  "renditaMq": 3.41,
  "superficieMedia": 121,
  "abitazioni": 101194
 },
 "crotone": {
  "renditaMq": 2.62,
  "superficieMedia": 117,
  "abitazioni": 28902
 },
 "vibo-valentia": {
  "renditaMq": 2.74,
  "superficieMedia": 126,
  "abitazioni": 19006
 },
 "trapani": {
  "renditaMq": 3.35,
  "superficieMedia": 115,
  "abitazioni": 34909
 },
 "palermo": {
  "renditaMq": 3.14,
  "superficieMedia": 116,
  "abitazioni": 328116
 },
 "messina": {
  "renditaMq": 2.61,
  "superficieMedia": 109,
  "abitazioni": 133708
 },
 "agrigento": {
  "renditaMq": 3.62,
  "superficieMedia": 119,
  "abitazioni": 41053
 },
 "caltanissetta": {
  "renditaMq": 2.65,
  "superficieMedia": 112,
  "abitazioni": 39203
 },
 "enna": {
  "renditaMq": 2.79,
  "superficieMedia": 119,
  "abitazioni": 18398
 },
 "catania": {
  "renditaMq": 4.83,
  "superficieMedia": 110,
  "abitazioni": 169953
 },
 "ragusa": {
  "renditaMq": 3.58,
  "superficieMedia": 118,
  "abitazioni": 51523
 },
 "siracusa": {
  "renditaMq": 4.42,
  "superficieMedia": 119,
  "abitazioni": 68055
 },
 "sassari": {
  "renditaMq": 4.43,
  "superficieMedia": 117,
  "abitazioni": 65785
 },
 "nuoro": {
  "renditaMq": 4,
  "superficieMedia": 129,
  "abitazioni": 18092
 },
 "cagliari": {
  "renditaMq": 6.23,
  "superficieMedia": 121,
  "abitazioni": 82837
 },
 "oristano": {
  "renditaMq": 3.9,
  "superficieMedia": 133,
  "abitazioni": 17764
 }
};
