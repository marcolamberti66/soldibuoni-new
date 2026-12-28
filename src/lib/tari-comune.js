// TARI di un'abitazione con le tariffe deliberate dal Comune (src/data/tari-comuni.js).
// Totale = (quota fissa × m² + quota variabile) × (1 + tributo provinciale) + componenti nazionali.
// Vale per una casa di residenza occupata tutto l'anno, senza riduzioni. Usato dalle pagine
// /tari/<città> e, tramite stimaCasa, dalla home e dall'app.
import { TARI_COMUNI, PEREQUATIVE } from '../data/tari-comuni.js';

const riga = (tariffe, persone) => tariffe.find((r) => r[0] === persone);

/** @returns {{fissa:number, variabile:number, tefa:number, perequative:number, totale:number, tariffaMq:number}|null} */
export function calcolaTari(comune, mq, persone) {
  const c = typeof comune === 'string' ? TARI_COMUNI[comune] : comune;
  const m = Number(mq);
  if (!c?.tariffe || !(m > 0) || !(Number(persone) >= 1)) return null;
  const p = Math.min(6, Math.floor(Number(persone)));
  const agevolata = c.piccole && m <= c.piccole.maxMq ? riga(c.piccole.tariffe, p) : null;
  const [, tariffaMq, variabile] = agevolata || riga(c.tariffe, p);
  const fissa = tariffaMq * m;
  const tefa = (fissa + variabile) * c.tefa;
  return { fissa, variabile, tefa, perequative: PEREQUATIVE, totale: fissa + variabile + tefa + PEREQUATIVE, tariffaMq };
}
