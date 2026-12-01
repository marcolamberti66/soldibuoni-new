import { TASSI } from '../../data/tassi.js';
import { IMPORTI_MUTUO, RAL_PAGINE, ralPerRata, piuVicino } from '../../lib/mutuo.js';
// =====================================================================
// Logica condivisa per /affitto-vs-mutuo/[slug]
// Calcolo break-even basato su confronto PATRIMONIO NETTO dei due scenari
// =====================================================================

import { PREZZI_CASA, FONTE_OMI } from '../../data/prezzi-casa.js';

// Prezzi e canoni per comune: quotazioni OMI dell'Agenzia delle Entrate, media comunale
// calcolata da noi (metodo in src/data/prezzi-casa.js e scripts/omi/converti.mjs).
// Sono valori di mercato stimati, non prezzi chiesti negli annunci.
const CITTA_DATA = {};
for (const [slug, c] of Object.entries(PREZZI_CASA)) CITTA_DATA[slug] = { ...c, fonte: FONTE_OMI };
export const cittaList = Object.keys(CITTA_DATA);
export { FONTE_OMI };
// Rendimento lordo da affitto = canone annuo / prezzo, calcolato dai dati sopra.
for (const c of Object.values(CITTA_DATA)) c.yield = Math.round((c.affittoMq * 12 / c.prezzoMq) * 1000) / 10;
// Posizione per prezzo di acquisto tra le città pubblicate (1 = la più cara).
const perPrezzo = Object.values(CITTA_DATA).sort((x, y) => y.prezzoMq - x.prezzoMq);
perPrezzo.forEach((c, i) => { c.rango = i + 1; });
const perYield = Object.values(CITTA_DATA).sort((x, y) => x.yield - y.yield);
export const YIELD_RANGE = { min: perYield[0], max: perYield[perYield.length - 1] };

export const importiList = [400, 450, 500, 550, 600, 650, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1700, 2000, 2200, 2500, 3000];

// useGrouping 'always': in italiano Intl non separa le migliaia sotto 10.000 (4953 invece di 4.953).
export function fmt(n) { return new Intl.NumberFormat('it-IT', { useGrouping: 'always' }).format(n); }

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
    const nome = d.cittaObj.nome;
    if (d.breakEven === null) {
      d.verdetto = `A ${nome}, con questi valori, comprare non raggiunge il pareggio con l'affitto nei 30 anni della simulazione.`; d.verdettoColor = '#dc2626'; d.verdettoIcon = '🏃';
    } else if (d.breakEven <= 5) {
      d.verdetto = `A ${nome} comprare diventa più conveniente dell'affitto dopo ${d.breakEven} anni.`; d.verdettoColor = '#10b981'; d.verdettoIcon = '🏠';
    } else if (d.breakEven <= 10) {
      d.verdetto = `A ${nome} comprare diventa più conveniente dell'affitto dopo ${d.breakEven} anni.`; d.verdettoColor = '#f59e0b'; d.verdettoIcon = '⚖️';
    } else {
      d.verdetto = `A ${nome} comprare diventa più conveniente dell'affitto solo dopo ${d.breakEven} anni.`; d.verdettoColor = '#dc2626'; d.verdettoIcon = '🏃';
    }

    const c = d.cittaObj;
    const f = `${c.fonte.nome}, ${c.fonte.periodo}, nostro calcolo`;
    const dec = (x) => String(x).replace('.', ',');
    d.titleSeo = `Affitto o mutuo a ${nome}: dopo quanti anni conviene comprare`;
    d.descrSeo = `${nome}: 80 m² valgono circa ${fmt(d.prezzoTotale)} € e si affittano a circa ${fmt(d.affittoMensile)} € al mese (quotazioni OMI, ${c.fonte.periodo}). Dopo quanti anni comprare conviene.`;
    d.nota = `Tra le ${cittaList.length} città che pubblichiamo, ${nome} è ${c.rango === 1 ? 'la più cara' : c.rango === cittaList.length ? 'la meno cara' : `${c.rango}ª`} per valore di acquisto. Nelle ${c.zone} zone OMI usate${c.zoneSenzaCanone ? ` (altre ${c.zoneSenzaCanone} sono escluse perché l'OMI non vi quota il canone o la vendita per lo stato normale)` : ''}, il valore medio va da ${fmt(c.prezzoMqMin)} €/m² nella zona più economica a ${fmt(c.prezzoMqMax)} €/m² nella più cara; il canone da ${dec(c.affittoMqMin)} a ${dec(c.affittoMqMax)} €/m² al mese`;
    d.faqs = [
      { q: `Conviene comprare casa o restare in affitto a ${nome}?`, a: d.breakEven === null ? `Con i valori medi OMI di ${nome} e le nostre ipotesi, comprare non raggiunge il pareggio con l'affitto in 30 anni.` : `Con i valori medi OMI di ${nome} e le nostre ipotesi, comprare diventa più conveniente dopo circa ${d.breakEven} anni di permanenza.` },
      { q: `Quanto costa un appartamento di 80 m² a ${nome}?`, a: `Il valore medio di un'abitazione civile in stato normale è ${fmt(c.prezzoMq)} €/m² (${f}). Per 80 m² di superficie lorda sono circa ${fmt(d.prezzoTotale)} €. Nelle singole zone si va da ${fmt(c.prezzoMqMin)} a ${fmt(c.prezzoMqMax)} €/m².` },
      { q: `Qual è l'affitto medio a ${nome}?`, a: `Il canone medio è ${dec(c.affittoMq)} €/m² al mese (${f}). Per 80 m² sono circa ${fmt(d.affittoMensile)} € al mese.` }
    ];
  }

  d.faqJsonLd = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": d.faqs.map(f => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })) };
  return d;
}