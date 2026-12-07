// ─────────────────────────────────────────────────────────────
// Rendimento di una casa dell'app: unisce i soggiorni (o il canone),
// le spese che l'app conosce già (bollette, condominio, TARI, IMU...)
// e le regole fiscali. Il calcolo vero sta in src/lib/rendimento.js.
// ─────────────────────────────────────────────────────────────
import { vociCosto } from './cruscotto.js';
import { oggiISO } from './model.js';
import { kpiSoggiorni, imposte, contoEconomico, periodo as periodoDi, occupazionePareggio } from '../lib/rendimento.js';
import { FISCO_AFFITTI, usoDi, rende } from '../data/affitti.js';

const G = 86400000;
const giorni = (da, a) => Math.max(0, Math.round((Date.parse(a) - Date.parse(da)) / G));

/** Spese annue della casa, separando la rata del mutuo (conta per la cassa, non per il rendimento). */
export function speseCasa(stato) {
  const v = vociCosto(stato).voci;
  const mutuo = v.filter((x) => x.cat === 'mutuo').reduce((t, x) => t + x.anno, 0);
  // Il canone pagato (casa in affitto) non c'entra con il rendimento di una casa che affitti.
  const altre = v.filter((x) => x.cat !== 'mutuo' && x.cat !== 'affitto');
  return { anno: altre.reduce((t, x) => t + x.anno, 0), mutuo, voci: altre };
}

/**
 * Rendimento della casa nel periodo scelto ('anno', 'anno_prima', '12mesi').
 * Le spese fisse sono una stima annua: per l'anno in corso si contano i giorni trascorsi.
 */
export function rendimentoCasa(stato, tipoPeriodo = 'anno', oggi = oggiISO()) {
  const casa = stato.casa || {};
  const uso = usoDi(casa);
  const p = periodoDi(tipoPeriodo, oggi);
  const fine = p.finoA && p.finoA < p.a ? p.finoA : p.a;
  // Da quando la casa è in affitto: la data indicata, altrimenti il primo soggiorno inserito.
  const primo = (stato.soggiorni || []).reduce((m, x) => (x.arrivo && (!m || x.arrivo < m) ? x.arrivo : m), null);
  const dal = casa.disponibile_dal || (uso === 'breve' ? primo : null);
  const inizio = dal && dal > p.da ? dal : p.da;
  const frazione = Math.min(1, giorni(inizio, fine) / 365);
  const spese = speseCasa(stato);
  const costiCasa = spese.anno * frazione;
  const mutuo = spese.mutuo * frazione;

  let k = null, lordo = 0, commissioni = 0, costiSoggiorni = 0, ritenute = 0;
  if (uso === 'breve') {
    k = kpiSoggiorni(stato.soggiorni || [], p, { disponibileDal: dal, nottiBloccate: tipoPeriodo === 'anno_prima' ? 0 : casa.notti_bloccate });
    ({ lordo, commissioni, ritenute } = k);
    costiSoggiorni = k.costi;
  } else if (uso === 'lungo') {
    lordo = Number(casa.canone || 0) * 12 * frazione;
  }
  const tasse = imposte({
    uso, lordo, regime: casa.regime || 'cedolare', ridotta: !!casa.cedolare_ridotta,
    concordato: !!casa.concordato, aliquotaIrpef: Number(casa.aliquota_irpef || 0), ritenute,
  });
  const conto = contoEconomico({
    lordo, commissioni, costiSoggiorni, gestionePct: Number(casa.gestione_pct || 0),
    costiCasa, mutuoAnno: mutuo, tasse, valore: Number(casa.valore || 0) * frazione,
  });
  let pareggio = null;
  if (k?.adr && k.notti) {
    pareggio = occupazionePareggio({
      adr: k.adr, commissionePct: lordo ? (commissioni / lordo) * 100 : 0, gestionePct: Number(casa.gestione_pct || 0),
      aliquota: tasse.aliquota, costoNotte: costiSoggiorni / k.notti, costiFissiAnno: spese.anno,
    });
  }
  return { uso, periodo: p, dal, frazione, spese, k, lordo, commissioni, costiSoggiorni, tasse, conto, pareggio };
}

/**
 * Controlli fiscali sull'insieme delle case (la soglia e il 21% valgono per contribuente).
 * Attenzione: le case condivise possono essere intestate ad altri; lo dichiariamo nell'interfaccia.
 */
export function fiscoPortafoglio(case_) {
  const brevi = case_.filter((c) => usoDi(c.stato?.casa || c) === 'breve');
  const conCedolare = brevi.filter((c) => (c.stato?.casa?.regime || 'cedolare') === 'cedolare' && c.r);
  const scelte = conCedolare.filter((c) => c.stato.casa.cedolare_ridotta);
  const migliore = [...conCedolare].sort((a, b) => b.r.lordo - a.r.lordo)[0] || null;
  const risparmio = migliore ? (migliore.r.lordo * (FISCO_AFFITTI.breve.aliquota - FISCO_AFFITTI.breve.ridotta)) / 100 : 0;
  return {
    nBrevi: brevi.length,
    oltreSoglia: brevi.length > FISCO_AFFITTI.breve.maxAppartamenti,
    piuRidotte: scelte.length > 1,
    nessunaRidotta: conCedolare.length > 0 && scelte.length === 0,
    migliore, risparmio,
    sceltaDiversa: scelte.length === 1 && migliore && scelte[0] !== migliore && migliore.r.lordo > scelte[0].r.lordo,
  };
}

export { rende, usoDi };
