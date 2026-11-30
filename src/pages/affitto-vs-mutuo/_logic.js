import { TASSI } from '../../data/tassi.js';
import { IMPORTI_MUTUO, RAL_PAGINE, ralPerRata, piuVicino } from '../../lib/mutuo.js';
// =====================================================================
// Logica condivisa per /affitto-vs-mutuo/[slug]
// Calcolo break-even basato su confronto PATRIMONIO NETTO dei due scenari
// =====================================================================

// Fonti (verificate il 27/11/2026). Valori = media comunale dei prezzi RICHIESTI negli annunci,
// non prezzi di rogito. Pubblichiamo solo le città per cui abbiamo vendita e affitto
// dalla stessa fonte e dallo stesso mese; le altre sono state ritirate (redirect in netlify.toml).
const IDEALISTA = { nome: 'idealista, report prezzi', periodo: 'settembre 2026', url: 'https://www.idealista.it/sala-stampa/report-prezzo-immobile/' };
const IMMOBILIARE_GE = { nome: 'Immobiliare.it Insights, quotazioni comune di Genova', periodo: 'settembre 2026', url: 'https://www.immobiliare.it/mercato-immobiliare/liguria/genova/' };

const CITTA_DATA = {
  "milano":  { nome: "Milano",  regione: "Lombardia",      prezzoMq: 5659, affittoMq: 22.4, fonte: IDEALISTA, note: "La città più cara d'Italia sia per comprare sia per affittare" },
  "roma":    { nome: "Roma",    regione: "Lazio",          prezzoMq: 3810, affittoMq: 19.2, fonte: IDEALISTA, note: "Mercato molto frammentato tra zone centrali e periferiche: la media comunale nasconde differenze ampie" },
  "firenze": { nome: "Firenze", regione: "Toscana",        prezzoMq: 4800, affittoMq: 21.7, fonte: IDEALISTA, note: "Canoni tra i più alti d'Italia, anche per la pressione degli affitti brevi" },
  "bologna": { nome: "Bologna", regione: "Emilia-Romagna", prezzoMq: 3836, affittoMq: 16.6, fonte: IDEALISTA, note: "Domanda di affitto sostenuta da università e lavoro" },
  "venezia": { nome: "Venezia", regione: "Veneto",         prezzoMq: 4956, affittoMq: 20.5, fonte: IDEALISTA, note: "La media comunale unisce centro storico e terraferma (Mestre), mercati molto diversi" },
  "modena":  { nome: "Modena",  regione: "Emilia-Romagna", prezzoMq: 2449, affittoMq: 12.2, fonte: IDEALISTA, note: "Prezzi contenuti rispetto ai capoluoghi maggiori" },
  "parma":   { nome: "Parma",   regione: "Emilia-Romagna", prezzoMq: 2494, affittoMq: 12.5, fonte: IDEALISTA, note: "Prezzi contenuti rispetto ai capoluoghi maggiori" },
  "genova":  { nome: "Genova",  regione: "Liguria",        prezzoMq: 1879, affittoMq: 11.15, fonte: IMMOBILIARE_GE, note: "Tra i prezzi d'acquisto più bassi delle grandi città" }
};
export const cittaList = Object.keys(CITTA_DATA);
export const cittaRitirate = ["torino","napoli","bari","verona","padova","brescia","bergamo","trieste","catania","palermo","cagliari","pisa"];
// Rendimento lordo da affitto = canone annuo / prezzo, calcolato dai dati sopra.
for (const c of Object.values(CITTA_DATA)) c.yield = Math.round((c.affittoMq * 12 / c.prezzoMq) * 1000) / 10;

export const importiList = [400, 450, 500, 550, 600, 650, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1700, 2000, 2200, 2500, 3000];

export function fmt(n) { return new Intl.NumberFormat('it-IT').format(n); }

function rataMensile(C, anni, tassoPerc) {
  const i = tassoPerc / 100 / 12;
  const n = anni * 12;
  return C * (i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
}

// =====================================================================
// CALCOLO BREAK-EVEN (CORRETTO)
// =====================================================================
// Confronta il PATRIMONIO NETTO di chi compra vs chi affitta nel tempo.
// Break-even = primo anno in cui chi compra è più ricco di chi affitta.
//
// CHI COMPRA accumula: valore casa - debito residuo del mutuo
// CHI AFFITTA accumula: anticipo+spese investiti al 3% + risparmi sulla
//   rata reinvestiti (il "fondo affitto" che cresce annualmente)
// =====================================================================
function calcolaBreakEven(prezzoTotale, affittoMensile) {
  const ANTICIPO_PERC = 20;
  const TASSO_MUTUO = TASSI.fisso;
  const DURATA_MUTUO = 25;
  const REND_ANTICIPO = 3.0;
  const ISTAT = 1.5;
  const MANUTENZIONE = 1.0;
  const ORIZZONTE = 30;

  const anticipo = prezzoTotale * (ANTICIPO_PERC / 100);
  const importoMutuo = prezzoTotale - anticipo;
  const speseAcq = prezzoTotale * 0.06;
  const rataAnnua = rataMensile(importoMutuo, DURATA_MUTUO, TASSO_MUTUO) * 12;

  let canoneCorrente = affittoMensile;
  let debitoResiduo = importoMutuo;
  // Fondo affitto: chi affitta ha questi soldi liquidi (anticipo + spese non spesi),
  // li investe al rendimento alternativo
  let fondoAffitto = anticipo + speseAcq;

  let breakEven = null;
  let patrimonioCompra = 0;
  let patrimonioAffitta = 0;

  for (let anno = 1; anno <= ORIZZONTE; anno++) {
    // ----- COSTI ANNUALI di chi COMPRA -----
    const rateAnnuali = anno <= DURATA_MUTUO ? rataAnnua : 0;
    const manutenzione = prezzoTotale * (MANUTENZIONE / 100);
    const costoCompraAnno = rateAnnuali + manutenzione;

    // Aggiorno il debito residuo (ammortamento alla francese semplificato)
    if (anno <= DURATA_MUTUO) {
      const interessiAnno = debitoResiduo * (TASSO_MUTUO / 100);
      const capitaleRimborsato = rataAnnua - interessiAnno;
      debitoResiduo = Math.max(0, debitoResiduo - capitaleRimborsato);
    }

    // ----- COSTI ANNUALI di chi AFFITTA -----
    const costoAffittoAnno = canoneCorrente * 12;
    canoneCorrente *= (1 + ISTAT / 100);

    // ----- IL FONDO AFFITTO CRESCE -----
    fondoAffitto *= (1 + REND_ANTICIPO / 100);

    // Se chi affitta paga meno di chi compra, investe la differenza
    const diffCashFlow = costoAffittoAnno - costoCompraAnno;
    if (diffCashFlow < 0) {
      fondoAffitto += -diffCashFlow;
    }

    // ----- PATRIMONIO NETTO A FINE ANNO -----
    // Chi compra: valore casa - debito (assumiamo prezzo immobile costante = onesti)
    patrimonioCompra = prezzoTotale - debitoResiduo;
    // Chi affitta: il fondo investito
    patrimonioAffitta = fondoAffitto;

    if (breakEven === null && patrimonioCompra > patrimonioAffitta) {
      breakEven = anno;
    }
  }

  return {
    rata: Math.round(rataAnnua / 12),
    importoMutuo: Math.round(importoMutuo),
    anticipo: Math.round(anticipo),
    speseAcq: Math.round(speseAcq),
    breakEven,
    patrimonioCompra30: Math.round(patrimonioCompra),
    patrimonioAffitta30: Math.round(patrimonioAffitta)
  };
}

export function elaboraDati(type, val) {
  const YIELD_ITALIA = 5.0; // IPOTESI SoldiBuoni (non un dato di mercato): rendimento lordo da affitto

  let d = { type, val, color: "#10b981" };

  if (type === 'citta') {
    d.cittaObj = CITTA_DATA[val];
    d.prezzoTotale = d.cittaObj.prezzoMq * 80;
    d.affittoMensile = d.cittaObj.affittoMq * 80;
    d.altreCitta = cittaList.filter(c => c !== val).map(c => ({ slug: c, nome: CITTA_DATA[c].nome }));
  } else {
    d.affittoMensile = val;
    d.prezzoTotale = Math.round((val * 12 * 100) / YIELD_ITALIA);
    d.tuttiImporti = importiList;
  }

  // Esegui il calcolo break-even corretto
  const calc = calcolaBreakEven(d.prezzoTotale, d.affittoMensile);
  d.rata = calc.rata;
  d.importoMutuo = calc.importoMutuo;
  d.anticipo = calc.anticipo;
  d.speseAcq = calc.speseAcq;
  d.breakEven = calc.breakEven;
  d.patrimonioCompra30 = calc.patrimonioCompra30;
  d.patrimonioAffitta30 = calc.patrimonioAffitta30;

  if (type === 'importo') {
    // RAL con cui la rata vale il 30% del netto (motore stipendio 2026, nostra convenzione).
    const ralStimata = ralPerRata(d.rata);
    d.ralLink = piuVicino(RAL_PAGINE, ralStimata);
    d.ralStimata = ralStimata;
    d.mutuoLink = piuVicino(IMPORTI_MUTUO, d.importoMutuo);

    if (d.breakEven === null) {
      d.verdetto = `Spendere ${val} €/mese di affitto equivale a non poter raggiungere il pareggio con un acquisto in 30 anni.`; d.verdettoColor = "#dc2626"; d.verdettoIcon = "⚖️";
    } else if (d.breakEven <= 5) {
      d.verdetto = `Se paghi ${val} € di affitto, comprare diventa più conveniente già dopo ${d.breakEven} anni.`; d.verdettoColor = "#10b981"; d.verdettoIcon = "⚖️";
    } else if (d.breakEven <= 10) {
      d.verdetto = `Se paghi ${val} € di affitto, comprare conviene dopo ${d.breakEven} anni: orizzonte ragionevole.`; d.verdettoColor = "#f59e0b"; d.verdettoIcon = "⚖️";
    } else {
      d.verdetto = `Spendere ${val} € di affitto richiede ${d.breakEven} anni perché l'acquisto diventi più conveniente.`; d.verdettoColor = "#dc2626"; d.verdettoIcon = "⚖️";
    }

    d.titleSeo = `Affitto da ${val} euro al mese: meglio comprare casa? Calcolo`;
    d.descrSeo = `Se paghi ${val} €/mese di affitto, potresti comprare una casa da circa ${fmt(d.prezzoTotale)} € con rata di ${fmt(d.rata)} €/mese.`;
    d.faqs = [
      { q: `Se pago ${val} euro di affitto, che mutuo posso permettermi?`, a: `Pagare ${val} €/mese equivale, in media, a una casa da ${fmt(d.prezzoTotale)} €. Avresti un mutuo di ${fmt(d.importoMutuo)} € con rata di ${fmt(d.rata)} € a 25 anni.` },
      { q: `Conviene di più pagare ${val} di affitto o ${fmt(d.rata)} di rata mutuo?`, a: `L'acquisto richiede ${fmt(d.anticipo + d.speseAcq)} € di liquidità iniziale. Comprare conviene dopo circa ${d.breakEven || 'oltre 30'} anni.` },
      { q: `Quale stipendio serve per un mutuo equivalente a ${val} di affitto?`, a: `Per la rata di ${fmt(d.rata)} €/mese serve un netto di almeno ${fmt(Math.round(d.rata / 0.30))} €/mese, equivalente a una RAL di circa ${fmt(ralStimata)} €.` }
    ];
  } else {
    if (d.breakEven === null) {
      d.verdetto = `A ${d.cittaObj.nome} l'acquisto non raggiunge il pareggio nei 30 anni di simulazione: l'affitto resta più conveniente.`; d.verdettoColor = '#dc2626'; d.verdettoIcon = '🏃';
    } else if (d.breakEven <= 5) {
      d.verdetto = `A ${d.cittaObj.nome} comprare conviene già dopo ${d.breakEven} anni: scelta naturale per il medio periodo.`; d.verdettoColor = '#10b981'; d.verdettoIcon = '🏠';
    } else if (d.breakEven <= 10) {
      d.verdetto = `A ${d.cittaObj.nome} comprare diventa più conveniente dell'affitto dopo ${d.breakEven} anni.`; d.verdettoColor = '#f59e0b'; d.verdettoIcon = '⚖️';
    } else {
      d.verdetto = `A ${d.cittaObj.nome} il break-even arriva solo dopo ${d.breakEven} anni: l'affitto è la scelta più razionale a meno di intenzioni di lunghissimo periodo.`; d.verdettoColor = '#dc2626'; d.verdettoIcon = '🏃';
    }

    d.titleSeo = `Affitto vs Mutuo a ${d.cittaObj.nome}: dopo quanti anni conviene comprare`;
    d.descrSeo = `${d.cittaObj.nome}: 80 mq costano circa ${fmt(d.prezzoTotale)} € all'acquisto vs ${fmt(d.affittoMensile)} €/mese di affitto.`;
    d.faqs = [
      { q: `Conviene comprare casa o restare in affitto a ${d.cittaObj.nome}?`, a: d.breakEven === null ? `A ${d.cittaObj.nome} l'acquisto non raggiunge il pareggio rispetto all'affitto in 30 anni.` : `A ${d.cittaObj.nome} comprare diventa più conveniente dopo circa ${d.breakEven} anni di permanenza.` },
      { q: `Quanto costa un appartamento di 80 mq a ${d.cittaObj.nome}?`, a: `Il prezzo medio richiesto negli annunci è ${fmt(d.cittaObj.prezzoMq)} €/mq (${d.cittaObj.fonte.nome}, ${d.cittaObj.fonte.periodo}). Per 80 mq significa circa ${fmt(d.prezzoTotale)} € totali.` },
      { q: `Qual è l'affitto medio a ${d.cittaObj.nome}?`, a: `Il canone medio richiesto è di ${String(d.cittaObj.affittoMq).replace('.', ',')} €/mq al mese (${d.cittaObj.fonte.nome}, ${d.cittaObj.fonte.periodo}). Per 80 mq si arriva a circa ${fmt(d.affittoMensile)} €/mese.` }
    ];
  }

  d.faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": d.faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })) };
  return d;
}