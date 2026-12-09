// ─────────────────────────────────────────────────────────────
// Tassi dei mutui usati da tutte le pagine sul mutuo. Un solo posto da aggiornare.
//
// Fonte: statistiche BCE sui tassi d'interesse bancari (MIR), dati dell'Italia compilati dalla
// Banca d'Italia: tassi sui nuovi contratti di mutuo per l'acquisto della casa stipulati nel mese.
// I valori stanno in tassi-bce.json, generato da `node scripts/tassi/scarica.mjs` (procedura in
// ops/AGENTI.md). Condizioni d'uso della BCE: riuso gratuito anche commerciale, citando la fonte e
// senza modificare i valori. Per questo il JSON tiene i valori come pubblicati e le conversioni in
// TAN qui sotto sono dichiarate come nostro calcolo.
//
// Cosa misurano: il tasso annuo effettivo (TAE, "annualised agreed rate") concordato nei contratti
// nuovi, senza spese; il TAEG include le spese. Sono medie di contratti veri, non offerte.
// ─────────────────────────────────────────────────────────────
import BCE from './tassi-bce.json' with { type: 'json' };

const MESI_IT = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const meseTesto = (m) => { const [a, mm] = m.split('-'); return `${MESI_IT[Number(mm) - 1]} ${a}`; };

/** Da tasso annuo effettivo a TAN con rata mensile: 12 × ((1 + TAE)^(1/12) − 1). Nostro calcolo. */
export const tanDaEffettivo = (tae) => Math.round(1200 * (Math.pow(1 + tae / 100, 1 / 12) - 1) * 100) / 100;

const ULTIMO = BCE.mesi[BCE.mesi.length - 1];
const PRIMO_ANNO_PRIMA = BCE.mesi.find((m) => m.mese === `${Number(ULTIMO.mese.slice(0, 4)) - 1}${ULTIMO.mese.slice(4)}`);

export const TASSI = {
  // Data in cui abbiamo scaricato i dati: muove il lastmod della sitemap.
  aggiornato: BCE.scaricato,
  mese: ULTIMO.mese,
  aggiornatoTesto: meseTesto(ULTIMO.mese),
  provvisorio: ULTIMO.provvisorio,
  fonte: `BCE e Banca d'Italia, tassi sui nuovi mutui per la casa in Italia, ${meseTesto(ULTIMO.mese)}`,
  fonteBreve: "Banca d'Italia (statistiche BCE)",
  fonteUrl: `https://data.ecb.europa.eu/data/datasets/MIR/${BCE.serie.fisso10}`,
  fonteUrlVariabile: `https://data.ecb.europa.eu/data/datasets/MIR/${BCE.serie.variabile}`,
  fonteUrlTaeg: `https://data.ecb.europa.eu/data/datasets/MIR/${BCE.serie.taeg}`,
  licenzaUrl: 'https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.it.html',
  fonteNota: `media dei contratti di mutuo per la casa stipulati in Italia a ${meseTesto(ULTIMO.mese)}${ULTIMO.provvisorio ? ' (dati provvisori)' : ''}, fisso oltre 10 anni ${String(ULTIMO.fisso10).replace('.', ',')}% e variabile ${String(ULTIMO.variabile).replace('.', ',')}% annui effettivi, convertiti in TAN con rata mensile (nostro calcolo)`,
  // Valori pubblicati, tasso annuo effettivo.
  effettivi: ULTIMO,
  annoPrima: PRIMO_ANNO_PRIMA,
  // TAN equivalenti usati nei calcoli della rata (nostro calcolo dai valori pubblicati).
  fisso: tanDaEffettivo(ULTIMO.fisso10),
  variabile: tanDaEffettivo(ULTIMO.variabile),
  taeg: ULTIMO.taeg,
  storico: BCE.mesi,
  serie: BCE.serie,
};

export const fmtPerc = (n) => n.toFixed(2).replace('.', ',') + '%';
