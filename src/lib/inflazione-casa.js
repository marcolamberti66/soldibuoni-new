// ─────────────────────────────────────────────────────────────
// "Inflazione della casa": quanto costano le spese correnti della casa
// rispetto a un anno prima. NOSTRO CALCOLO su dati ISTAT
// (src/data/inflazione-casa.json, generato da scripts/istat/inflazione-casa.mjs).
//
// Metodo: per ogni voce si parte dalla spesa media mensile delle famiglie
// (ISTAT, anno indicato nel file) e la si porta ai prezzi del mese con
// l'indice NIC (base 2025=100). Il mese di un anno prima si ricava dalla
// variazione tendenziale pubblicata da ISTAT. I consumi restano quelli medi:
// cambia solo il prezzo. Due famiglie tipo:
//  - proprietario: spese correnti senza affitto né mutuo;
//  - inquilino: le stesse più l'affitto medio pagato da chi è in affitto.
// ─────────────────────────────────────────────────────────────
import DATI from '../data/inflazione-casa.json' with { type: 'json' };
import { ISTAT } from '../data/energia.js';

export const INFLAZIONE = DATI;
export const VOCI_CASA = DATI.voci.filter((v) => v.spesaMese != null && v.codice !== '041');
export const AFFITTO_INQUILINI = ISTAT.affittoMedio; // € al mese, chi paga un affitto (ISTAT, stesso anno della spesa)

const mesiNomi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const meseTesto = (m) => { const [a, n] = m.split('-'); return `${mesiNomi[Number(n) - 1]} ${a}`; };

function paniere(mese, conAffitto) {
  const voci = VOCI_CASA.map((v) => ({ ...v }));
  if (conAffitto) voci.push({ ...DATI.voci.find((v) => v.codice === '041'), spesaMese: AFFITTO_INQUILINI });
  let ora = 0, prima = 0;
  const dettaglio = voci.map((v) => {
    const i = mese.indici[v.codice], y = mese.suAnnoPrima[v.codice];
    const o = v.spesaMese * i / 100, p = o / (1 + y / 100);
    ora += o; prima += p;
    return { ...v, ora: o, prima: p, diff: o - p, variazione: y };
  });
  return { ora, prima, diff: ora - prima, variazione: (ora / prima - 1) * 100, dettaglio };
}

/** Calcolo per un mese (default: l'ultimo disponibile). */
export function carrelloCasa(m = DATI.mesi.at(-1)) {
  return {
    mese: m.mese, provvisorio: m.provvisorio,
    generale: m.suAnnoPrima['00'], abitazione: m.suAnnoPrima['04'],
    proprietario: paniere(m, false), inquilino: paniere(m, true),
  };
}
export const storicoCarrello = () => DATI.mesi.map((m) => carrelloCasa(m));
