// ─────────────────────────────────────────────────────────────
// Calcolo dello stipendio netto 2026 per un lavoratore dipendente.
// Unico motore usato dal calcolatore (/calcolo-stipendio) e dalle
// pagine per importo (/calcolo-stipendio/<ral>-euro-lordi).
// Ogni parametro ha la sua fonte in FONTI_STIPENDIO; verificati il
// 30 novembre 2026. Da aggiornare a gennaio con la legge di bilancio
// e le delibere regionali dell'anno nuovo.
// ─────────────────────────────────────────────────────────────

export const ANNO_STIPENDIO = 2026;

export const FONTI_STIPENDIO = [
  { t: 'Legge 30 dicembre 2025, n. 199 (Legge di bilancio 2026), art. 1 c. 3: IRPEF 23%, 33%, 43%', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-12-30;199' },
  { t: 'TUIR (DPR 917/1986), art. 13: detrazioni per lavoro dipendente', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1986-12-22;917' },
  { t: 'Legge 30 dicembre 2024, n. 207, art. 1 c. 4 e seguenti: taglio del cuneo fiscale, confermato per il 2026', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2024-12-30;207' },
  { t: 'INPS, circolare n. 6 del 30 gennaio 2026: prima fascia di retribuzione 56.224 € e massimale 122.295 €', url: 'https://www.inps.it/' },
  { t: 'Dipartimento delle Finanze, addizionale regionale all\'IRPEF: aliquote 2026 per regione', url: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/sceltaregione.htm' },
  { t: 'Dipartimento delle Finanze, addizionale comunale all\'IRPEF: aliquote ed esenzioni per comune', url: 'https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/sceltaregione.htm' },
];

// IRPEF 2026 (L. 199/2025): secondo scaglione al 33%.
export const SCAGLIONI_IRPEF = [[28000, 0.23], [50000, 0.33], [Infinity, 0.43]];

// INPS dipendente (circolare INPS 6/2026).
export const INPS = { aliquota: 0.0919, aggiuntiva: 0.01, soglia: 56224, massimale: 122295 };

// ── Addizionale regionale 2026 (Dipartimento delle Finanze, aliquote applicabili) ──
// scaglioni: [limite superiore, aliquota %]. `speciale` applica le disposizioni che valgono
// per tutti i contribuenti; le detrazioni legate a figli o disabilità non sono calcolate.
const R = (...s) => s;
export const ADD_REGIONALI = {
  'Abruzzo': { scaglioni: R([28000, 1.67], [50000, 2.87], [Infinity, 3.33]) },
  'Basilicata': { scaglioni: R([Infinity, 1.23]) },
  'Calabria': { scaglioni: R([Infinity, 1.73]) },
  'Campania': { scaglioni: R([15000, 1.73], [28000, 2.96], [50000, 3.20], [Infinity, 3.33]) },
  'Emilia-Romagna': { scaglioni: R([15000, 1.33], [28000, 1.93], [50000, 2.78], [Infinity, 3.33]) },
  'Friuli Venezia Giulia': { scaglioni: R([Infinity, 1.23]), speciale: (r) => (r <= 15000 ? r * 0.007 : null), nota: 'fino a 15.000 € si applica lo 0,70% su tutto il reddito' },
  'Lazio': { scaglioni: R([15000, 1.73], [Infinity, 3.33]), speciale: (r) => (r <= 28000 ? r * 0.0173 : null), nota: 'fino a 28.000 € si applica l\'1,73% su tutto il reddito' },
  'Liguria': { scaglioni: R([28000, 1.23], [50000, 3.18], [Infinity, 3.23]) },
  'Lombardia': { scaglioni: R([15000, 1.23], [28000, 1.58], [50000, 1.72], [Infinity, 1.73]) },
  'Marche': { scaglioni: R([15000, 1.23], [28000, 1.53], [50000, 1.70], [Infinity, 1.73]) },
  'Molise': { scaglioni: R([15000, 2.03], [28000, 2.23], [Infinity, 3.63]) },
  'Piemonte': { scaglioni: R([15000, 1.62], [28000, 2.68], [50000, 3.31], [Infinity, 3.33]) },
  'Puglia': { scaglioni: R([15000, 1.33], [28000, 2.13], [50000, 3.23], [Infinity, 3.33]) },
  'Sardegna': { scaglioni: R([Infinity, 1.23]) },
  'Sicilia': { scaglioni: R([Infinity, 1.23]) },
  'Toscana': { scaglioni: R([15000, 1.42], [28000, 1.43], [50000, 3.32], [Infinity, 3.33]) },
  'Trentino (Trento)': { scaglioni: R([50000, 1.23], [Infinity, 1.73]), speciale: (r) => (r <= 30000 ? 0 : null), nota: 'fino a 30.000 € una deduzione di 30.000 € azzera l\'addizionale' },
  'Alto Adige (Bolzano)': { scaglioni: R([50000, 1.23], [Infinity, 1.73]), detrazione: (r) => (r <= 90000 ? 430.5 : 0) + (r > 50000 ? Math.min(125, 125 * (r - 50000) / 25000) : 0), nota: 'detrazione di 430,50 € fino a 90.000 € di reddito' },
  'Umbria': { scaglioni: R([15000, 1.73], [28000, 3.02], [50000, 3.12], [Infinity, 3.33]), speciale: (r) => (r <= 28000 ? r * 0.0123 : null), nota: 'fino a 28.000 € si applica l\'1,23% su tutto il reddito' },
  "Valle d'Aosta": { scaglioni: R([Infinity, 1.23]), speciale: (r) => (r <= 15000 ? 0 : null), nota: 'esenzione fino a 15.000 €' },
  'Veneto': { scaglioni: R([Infinity, 1.23]) },
};

// ── Addizionale comunale delle grandi città (Dipartimento delle Finanze; per il 2026
// i comuni senza nuova delibera applicano le aliquote del 2025). Sopra la soglia di
// esenzione l'aliquota vale su tutto il reddito.
export const ADD_COMUNALI = {
  'Milano': { esenzione: 23000, scaglioni: R([Infinity, 0.8]) },
  'Roma': { esenzione: 14000, scaglioni: R([Infinity, 0.9]) },
  'Napoli': { esenzione: 12000, scaglioni: R([Infinity, 1.0]) },
  'Torino': { esenzione: 11790, scaglioni: R([28000, 0.8], [50000, 1.1], [Infinity, 1.2]) },
  'Genova': { esenzione: 14000, scaglioni: R([28000, 1.0], [50000, 1.1], [Infinity, 1.2]) },
  'Bologna': { esenzione: 15000, scaglioni: R([Infinity, 0.8]) },
  'Firenze': { esenzione: 25000, scaglioni: R([Infinity, 0.2]) },
  'Altro comune': { esenzione: 0, scaglioni: R([Infinity, 0.8]), nota: '0,8%, il massimo ordinario: molti comuni applicano meno o prevedono un\'esenzione' },
};

const progressiva = (r, scaglioni) => {
  let t = 0, prec = 0;
  for (const [fino, aliq] of scaglioni) {
    if (r <= prec) break;
    t += (Math.min(r, fino) - prec) * aliq / 100;
    prec = fino;
  }
  return t;
};

export function addizionaleRegionale(regione, r) {
  const d = ADD_REGIONALI[regione];
  if (!d || r <= 0) return 0;
  const s = d.speciale ? d.speciale(r) : null;
  let v = s != null ? s : progressiva(r, d.scaglioni);
  if (d.detrazione) v = Math.max(0, v - d.detrazione(r));
  return v;
}

export function addizionaleComunale(comune, r) {
  const d = ADD_COMUNALI[comune] || ADD_COMUNALI['Altro comune'];
  if (r <= d.esenzione) return 0;
  return progressiva(r, d.scaglioni);
}

const irpefLorda = (r) => progressiva(r, SCAGLIONI_IRPEF.map(([f, a]) => [f, a * 100]));

// Detrazione lavoro dipendente (art. 13 TUIR): 1.955 € fino a 15.000 €; da 15.000 a 28.000 €
// 1.910 € più una quota che scende da 1.190 € a zero; da 28.000 a 50.000 € scende da 1.910 € a zero;
// 65 € in più tra 25.000 e 35.000 €.
export function detrazioneLavoro(r) {
  let d = 0;
  if (r <= 15000) d = 1955;
  else if (r <= 28000) d = 1910 + 1190 * ((28000 - r) / 13000);
  else if (r <= 50000) d = 1910 * ((50000 - r) / 22000);
  if (r > 25000 && r <= 35000) d += 65;
  return d;
}

// Taglio del cuneo (L. 207/2024): fino a 20.000 € somma esente in % del reddito di lavoro;
// tra 20.000 e 40.000 € detrazione di 1.000 €, che scende a zero tra 32.000 e 40.000 €.
export const sommaCuneo = (r) => (r <= 8500 ? r * 0.071 : r <= 15000 ? r * 0.053 : r <= 20000 ? r * 0.048 : 0);
export const detrazioneCuneo = (r) => (r <= 20000 || r > 40000 ? 0 : r <= 32000 ? 1000 : 1000 * ((40000 - r) / 8000));

// Detrazione per figli a carico di 21 anni o più (art. 12 TUIR): 950 € ciascuno, decrescente.
export function detrazioneFigli(n, r) {
  if (n <= 0) return 0;
  const base = 95000 + 15000 * (n - 1);
  return r >= base ? 0 : n * 950 * ((base - r) / base);
}

export function contributiInps(ral) {
  const imp = Math.min(Math.max(ral, 0), INPS.massimale);
  return imp * INPS.aliquota + Math.max(0, imp - INPS.soglia) * INPS.aggiuntiva;
}

/** Stipendio netto annuo per un dipendente con un solo reddito di lavoro. */
export function calcolaStipendio({ ral, regione = 'Lombardia', comune = 'Milano', figli21 = 0 }) {
  const inps = contributiInps(ral);
  const imponibile = Math.max(0, ral - inps);
  const lorda = imponibile <= 8500 ? 0 : irpefLorda(imponibile);
  const detrLav = detrazioneLavoro(imponibile);
  const detrFigli = detrazioneFigli(figli21, imponibile);
  const detrCuneo = detrazioneCuneo(imponibile);
  const irpef = Math.max(0, lorda - detrLav - detrFigli - detrCuneo);
  // Trattamento integrativo (D.L. 3/2020): fino a 15.000 € 1.200 € se l'imposta lorda supera
  // la detrazione da lavoro ridotta di 75 €; tra 15.000 e 28.000 € solo se le detrazioni superano l'imposta.
  let integrativo = 0;
  if (imponibile <= 15000) integrativo = lorda > detrLav - 75 ? 1200 : 0;
  else if (imponibile <= 28000) integrativo = Math.min(1200, Math.max(0, detrLav + detrFigli - lorda));
  const cuneo = sommaCuneo(imponibile);
  const addReg = addizionaleRegionale(regione, imponibile);
  const addCom = addizionaleComunale(comune, imponibile);
  const netto = ral - inps - irpef - addReg - addCom + integrativo + cuneo;
  const marginaleIrpef = imponibile <= 8500 ? 0 : imponibile <= 28000 ? 0.23 : imponibile <= 50000 ? 0.33 : 0.43;
  return {
    ral, inps, imponibile, irpefLorda: lorda, detrLav, detrFigli,
    detrCuneo: Math.min(detrCuneo, Math.max(0, lorda - detrLav - detrFigli)),
    irpef, integrativo, cuneo, addReg, addCom, netto,
    marginaleIrpef, mediaEffettiva: ral > 0 ? (ral - netto) / ral : 0,
  };
}

/**
 * Netto senza regione e comune: per le pagine per importo. Il valore centrale usa la mediana
 * delle 21 addizionali regionali con un'addizionale comunale dello 0,8% (nostra convenzione,
 * dichiarata in pagina); minimo e massimo sono i casi estremi tra regioni e grandi città.
 */
export function stipendioSenzaLuogo(ral) {
  const base = calcolaStipendio({ ral, regione: 'Veneto', comune: 'Altro comune' });
  const imp = base.imponibile;
  const senzaAdd = base.netto + base.addReg + base.addCom;
  const regionali = Object.keys(ADD_REGIONALI).map((r) => addizionaleRegionale(r, imp)).sort((a, b) => a - b);
  const comunali = Object.keys(ADD_COMUNALI).map((c) => addizionaleComunale(c, imp));
  const mediana = regionali[Math.floor(regionali.length / 2)];
  const addCentro = mediana + addizionaleComunale('Altro comune', imp);
  const addMin = regionali[0];
  const addMax = regionali[regionali.length - 1] + Math.max(...comunali);
  return {
    ...base,
    addCentro, addMin, addMax,
    netto: senzaAdd - addCentro,
    nettoMax: senzaAdd - addMin,
    nettoMin: senzaAdd - addMax,
  };
}
