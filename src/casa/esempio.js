// ─────────────────────────────────────────────────────────────
// Casa di esempio per chi arriva su /casa senza account.
// Numeri inventati ma plausibili, costruiti attorno ai riferimenti che il sito già usa:
// consumi del cliente tipo ARERA (2.000 kWh di luce, circa 1.000 Smc di gas l'anno),
// prezzi di riferimento ARERA di src/data/energia.js, TARI vicina alla media
// Cittadinanzattiva (344 € l'anno nel 2026), rata del mutuo della stima in home.
// Le date sono relative a oggi, così Radar, Oggi e calendario hanno sempre qualcosa da mostrare.
// Nessun dato personale: nessun nome di persona, indirizzo, codice o telefono.
// ─────────────────────────────────────────────────────────────
import { LUCE, GAS } from '../data/energia.js';
import { addGiorni, oggiISO } from './model.js';

const mesi = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 10); };
const inizioMese = (iso) => iso.slice(0, 8) + '01';
const fineMese = (iso) => { const d = new Date(iso.slice(0, 8) + '01T00:00:00'); d.setMonth(d.getMonth() + 1); d.setDate(0); return d.toISOString().slice(0, 10); };
const tondo = (n) => Math.round(n * 100) / 100;

// Consumo di gas per mese dell'anno (Smc), riscaldamento autonomo: circa 1.000 Smc l'anno.
const GAS_MESE = [190, 160, 110, 60, 30, 20, 18, 18, 25, 60, 130, 180];
// Luce: circa 2.000 kWh l'anno, un po' di più d'inverno.
const LUCE_MESE = [190, 175, 170, 155, 150, 160, 185, 175, 155, 160, 170, 155];

function bolletteBimestrali(categoria, perMese, prezzo, unita, fornitore, oggi) {
  const out = [];
  // Sei bimestri chiusi fino al mese scorso, più lo stesso bimestre dell'anno prima per il confronto.
  const fine = fineMese(mesi(oggi, -1));
  const periodi = [];
  for (let i = 0; i < 6; i++) periodi.push([inizioMese(mesi(fine, -(2 * i + 1))), fineMese(mesi(fine, -2 * i))]);
  periodi.push([inizioMese(mesi(fine, -13)), fineMese(mesi(fine, -12))]);
  periodi.forEach(([dal, al], i) => {
    const m1 = new Date(dal).getMonth(), m2 = new Date(al).getMonth();
    // L'anno prima si consumava un po' meno: il confronto mostra la crescita.
    const fattore = i === 6 ? 0.82 : 1;
    const consumo = Math.round((perMese[m1] + perMese[m2]) * fattore);
    out.push({
      id: `esempio-${categoria}-${i}`, categoria, fonte: 'esempio', fornitore,
      periodo_dal: dal, periodo_al: al, data_emissione: addGiorni(al, 12),
      scadenza_pagamento: addGiorni(al, 32), pagato: addGiorni(al, 32) < oggi, consumo, unita,
      importo: tondo(consumo * prezzo),
      creato_il: addGiorni(al, 13) + 'T09:00:00Z', aggiornato_il: addGiorni(al, 13) + 'T09:00:00Z',
    });
  });
  return out;
}

export function casaEsempio() {
  const oggi = oggiISO();
  const ora = new Date().toISOString();
  const documenti = [
    ...bolletteBimestrali('luce', LUCE_MESE, LUCE.prezzoKwh, 'kWh', 'Fornitore luce (esempio)', oggi),
    ...bolletteBimestrali('gas', GAS_MESE, GAS.prezzoSmc, 'Smc', 'Fornitore gas (esempio)', oggi),
  ];
  const ricorrenti = [
    { id: 'esempio-mutuo', categoria: 'mutuo', nome: 'Rata del mutuo', importo: 565, frequenza: 'mensile', prossima_scadenza: addGiorni(oggi, 9), tasso: 3.06, tipo_tasso: 'fisso', debito_residuo: 128000, domiciliazione: true, prima_casa: true, attiva: true },
    { id: 'esempio-condominio', categoria: 'condominio', nome: 'Rata del condominio', importo: 310, frequenza: 'trimestrale', prossima_scadenza: addGiorni(oggi, 21), attiva: true },
    { id: 'esempio-tari', categoria: 'tari', nome: 'TARI', importo: 172, frequenza: 'semestrale', prossima_scadenza: addGiorni(oggi, 16), attiva: true },
    { id: 'esempio-internet', categoria: 'internet', nome: 'Fibra di casa', importo: 27.9, frequenza: 'mensile', prossima_scadenza: addGiorni(oggi, 4), domiciliazione: true, attiva: true },
    { id: 'esempio-assicurazione', categoria: 'assicurazione', nome: 'Polizza casa', importo: 186, frequenza: 'annuale', prossima_scadenza: addGiorni(oggi, 52), attiva: true },
  ].map((r) => ({ ...r, creato_il: ora, aggiornato_il: ora }));
  const registro = [
    { id: 'esempio-caldaia', tipo: 'garanzia', titolo: 'Caldaia', modello: 'Caldaia a condensazione 24 kW', data: mesi(oggi, -14), nota: 'Esempio', importo: 1850 },
    { id: 'esempio-lavatrice', tipo: 'garanzia', titolo: 'Lavatrice', modello: 'Lavatrice 8 kg, classe A', data: mesi(oggi, -22), importo: 520 },
    { id: 'esempio-manut-caldaia', tipo: 'manutenzione', titolo: 'Manutenzione caldaia', data: mesi(oggi, -11), ogni_mesi: 12, importo: 90 },
    { id: 'esempio-filtri', tipo: 'manutenzione', titolo: 'Pulizia filtri condizionatore', data: mesi(oggi, -5), ogni_mesi: 6 },
    { id: 'esempio-polizza', tipo: 'documento', titolo: 'Polizza casa', data: mesi(oggi, -11), scadenza: addGiorni(oggi, 52), preavviso_giorni: 30, nota: 'Nella cartella dei documenti di casa' },
    { id: 'esempio-ape', tipo: 'documento', titolo: 'APE', data: mesi(oggi, -40), nota: "Allegato all'atto d'acquisto" },
    { id: 'esempio-tecnico', tipo: 'contatto', titolo: 'Tecnico della caldaia', nota: 'Esempio: qui salvi telefono ed email' },
  ].map((v) => ({ ...v, creato_il: ora, aggiornato_il: ora }));
  return {
    casa: { id: 'esempio', nome: 'Casa di esempio', titolo: 'proprieta_mutuo', persone: 3, mq: 85, riscaldamento: 'gas_autonomo', citta: null, creato_il: ora, aggiornato_il: ora },
    documenti, ricorrenti, registro,
    promemoria: [], conviventi: [], movimenti: [], avvisi_letti: {},
  };
}
