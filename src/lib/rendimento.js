// ─────────────────────────────────────────────────────────────
// Motore unico del rendimento di una casa in affitto (breve o lungo).
// Usato dall'app (dati veri) e dal simulatore del sito (ipotesi).
// Funzioni pure: nessuna interfaccia, nessun accesso allo stato.
// Le regole fiscali stanno in src/data/affitti.js.
// ─────────────────────────────────────────────────────────────
import { FISCO_AFFITTI } from '../data/affitti.js';

const G = 86400000;
const n = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const giorno = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const iso = (t) => new Date(t).toISOString().slice(0, 10);

/** Notti tra arrivo e partenza (date ISO). */
export function notti(arrivo, partenza) {
  if (!arrivo || !partenza) return 0;
  return Math.max(0, Math.round((giorno(partenza) - giorno(arrivo)) / G));
}

/** Periodo [da, a) per un anno solare o per gli ultimi 12 mesi. */
export function periodo(tipo, oggi = iso(Date.now())) {
  const y = +oggi.slice(0, 4);
  if (tipo === 'anno_prima') return { da: `${y - 1}-01-01`, a: `${y}-01-01`, etichetta: String(y - 1) };
  if (tipo === '12mesi') {
    const d = new Date(giorno(oggi)); d.setUTCFullYear(d.getUTCFullYear() - 1); d.setUTCDate(d.getUTCDate() + 1);
    return { da: iso(d), a: iso(giorno(oggi) + G), etichetta: 'ultimi 12 mesi' };
  }
  return { da: `${y}-01-01`, a: `${y + 1}-01-01`, etichetta: String(y), finoA: iso(giorno(oggi) + G) };
}

const attivo = (s) => s.stato !== 'cancellata';

/** Tutti i mesi del periodo, anche quelli senza soggiorni: la stagionalità si vede dai vuoti. */
function tuttiIMesi(da, a, mesi) {
  const out = [];
  let y = +da.slice(0, 4), m = +da.slice(5, 7);
  const fine = a.slice(0, 7);
  while (`${y}-${String(m).padStart(2, '0')}` < fine || (a.slice(8, 10) !== '01' && `${y}-${String(m).padStart(2, '0')}` === fine)) {
    const k = `${y}-${String(m).padStart(2, '0')}`;
    out.push(mesi.get(k) || { mese: k, notti: 0, lordo: 0, commissioni: 0, costi: 0 });
    if (++m > 12) { m = 1; y++; }
    if (out.length > 24) break;
  }
  return out;
}

/**
 * Ripartisce un soggiorno sui mesi: ricavi e costi seguono le notti.
 * Restituisce [{ mese: 'YYYY-MM', quota }].
 */
function quoteMensili(s) {
  const tot = notti(s.arrivo, s.partenza);
  if (!tot) return [];
  const out = new Map();
  for (let t = giorno(s.arrivo); t < giorno(s.partenza); t += G) {
    const m = iso(t).slice(0, 7);
    out.set(m, (out.get(m) || 0) + 1 / tot);
  }
  return [...out].map(([mese, quota]) => ({ mese, quota }));
}

/** Notti di un soggiorno che cadono nel periodo [da, a). */
function nottiNel(s, da, a) {
  const i = Math.max(giorno(s.arrivo), giorno(da));
  const f = Math.min(giorno(s.partenza), giorno(a));
  return Math.max(0, Math.round((f - i) / G));
}

/**
 * Numeri dei soggiorni in un periodo. Le notti disponibili sono i giorni del periodo
 * (fino a oggi, se il periodo è in corso) a partire da quando la casa è in affitto,
 * meno le notti che il proprietario ha tolto dal calendario.
 */
export function kpiSoggiorni(soggiorni = [], { da, a, finoA }, { disponibileDal, nottiBloccate = 0 } = {}) {
  const fine = finoA && finoA < a ? finoA : a;
  const inizio = disponibileDal && disponibileDal > da ? disponibileDal : da;
  const disponibili = Math.max(0, Math.round((giorno(fine) - giorno(inizio)) / G) - n(nottiBloccate));
  const tot = { notti: 0, soggiorni: 0, lordo: 0, pulizie: 0, commissioni: 0, ritenute: 0, costi: 0, ospiti: 0 };
  const mesi = new Map();
  const canali = new Map();
  for (const s of soggiorni.filter(attivo)) {
    const nt = notti(s.arrivo, s.partenza);
    const dentro = nottiNel(s, da, a);
    if (!nt || !dentro) continue;
    const q = dentro / nt; // quota del soggiorno nel periodo
    tot.notti += dentro;
    tot.soggiorni += q;
    tot.lordo += n(s.lordo) * q;
    tot.pulizie += n(s.pulizie) * q;
    tot.commissioni += n(s.commissione) * q;
    tot.ritenute += n(s.ritenuta) * q;
    tot.costi += n(s.costi) * q;
    tot.ospiti += n(s.ospiti) * q;
    for (const { mese, quota } of quoteMensili(s)) {
      if (mese < da.slice(0, 7) || mese >= a.slice(0, 7)) continue;
      const m = mesi.get(mese) || { mese, notti: 0, lordo: 0, commissioni: 0, costi: 0 };
      m.notti += Math.round(nt * quota);
      m.lordo += n(s.lordo) * quota;
      m.commissioni += n(s.commissione) * quota;
      m.costi += n(s.costi) * quota;
      mesi.set(mese, m);
    }
    const c = s.canale || 'altro';
    canali.set(c, (canali.get(c) || 0) + n(s.lordo) * q);
  }
  const alloggio = tot.lordo - tot.pulizie;
  return {
    ...tot,
    disponibili,
    occupazione: disponibili ? Math.min(1, tot.notti / disponibili) : null,
    adr: tot.notti ? alloggio / tot.notti : null,
    revpar: disponibili ? alloggio / disponibili : null,
    durataMedia: tot.soggiorni ? tot.notti / tot.soggiorni : null,
    mesi: tuttiIMesi(da, fine, mesi),
    canali: [...canali].map(([canale, lordo]) => ({ canale, lordo })).sort((x, y) => y.lordo - x.lordo),
  };
}

/**
 * Imposte sui ricavi d'affitto.
 *  breve: cedolare 26% o 21% (una sola casa) sul lordo, oppure IRPEF marginale sul lordo.
 *  lungo: cedolare 21% o 10% (concordato) sul canone, oppure IRPEF marginale sul 95%.
 * La ritenuta già trattenuta dalle piattaforme è un acconto: si sottrae da quanto resta da versare.
 */
export function imposte({ uso, lordo, regime = 'cedolare', ridotta = false, concordato = false, aliquotaIrpef = 0, ritenute = 0 }) {
  let aliquota, base = n(lordo), regola;
  if (regime === 'ordinario') {
    aliquota = n(aliquotaIrpef);
    if (uso === 'lungo') base = base * (1 - FISCO_AFFITTI.abbattimentoOrdinario / 100);
    regola = uso === 'lungo' ? `IRPEF al ${aliquota}% sul 95% del canone` : `IRPEF al ${aliquota}% sul lordo`;
  } else if (uso === 'lungo') {
    aliquota = concordato ? FISCO_AFFITTI.lungo.concordato : FISCO_AFFITTI.lungo.libero;
    regola = `cedolare ${aliquota}%${concordato ? ', canone concordato' : ''}`;
  } else {
    aliquota = ridotta ? FISCO_AFFITTI.breve.ridotta : FISCO_AFFITTI.breve.aliquota;
    regola = `cedolare ${aliquota}%${ridotta ? ', la casa scelta per l\'aliquota ridotta' : ''}`;
  }
  const dovute = (base * aliquota) / 100;
  return { aliquota, base, dovute, giaTrattenute: n(ritenute), daVersare: Math.max(0, dovute - n(ritenute)), regola };
}

/**
 * Conto economico annuo di una casa in affitto.
 * costiCasa: spese annue della casa SENZA rata del mutuo (condominio, utenze, TARI, IMU...).
 * mutuoAnno: rate annue del mutuo (solo per il flusso di cassa).
 */
export function contoEconomico({ lordo = 0, commissioni = 0, costiSoggiorni = 0, gestionePct = 0, costiCasa = 0, mutuoAnno = 0, tasse, valore = 0 }) {
  const gestione = (n(lordo) - n(commissioni)) * n(gestionePct) / 100;
  const operativo = n(lordo) - n(commissioni) - n(costiSoggiorni) - gestione - n(costiCasa);
  const netto = operativo - n(tasse?.dovute);
  const cassa = netto - n(mutuoAnno);
  return {
    righe: [
      { k: 'lordo', l: 'Incassi lordi', v: n(lordo) },
      { k: 'commissioni', l: 'Commissioni delle piattaforme', v: -n(commissioni) },
      { k: 'costiSoggiorni', l: 'Pulizie e lavanderia', v: -n(costiSoggiorni) },
      { k: 'gestione', l: 'Gestione', v: -gestione },
      { k: 'costiCasa', l: 'Spese della casa', v: -n(costiCasa) },
      { k: 'tasse', l: 'Imposte', v: -n(tasse?.dovute) },
    ].filter((r) => r.k === 'lordo' || r.v !== 0),
    gestione, operativo, netto, cassa,
    rendLordo: valore > 0 ? n(lordo) / valore : null,
    rendNetto: valore > 0 ? netto / valore : null,
    margine: lordo > 0 ? netto / lordo : null,
  };
}

/**
 * Occupazione minima per coprire le spese fisse della casa al prezzo medio attuale.
 * Ogni notte venduta lascia: ADR × (1 − commissione − gestione − imposte) − costo variabile a notte.
 */
export function occupazionePareggio({ adr, commissionePct = 0, gestionePct = 0, aliquota = 0, costoNotte = 0, costiFissiAnno, nottiAnno = 365 }) {
  const quota = 1 - commissionePct / 100;
  const margine = adr * quota * (1 - gestionePct / 100) - adr * (aliquota / 100) - costoNotte;
  if (!(margine > 0) || !(nottiAnno > 0)) return null;
  return Math.min(1.5, costiFissiAnno / margine / nottiAnno);
}

/** Simulatore del sito: un anno di affitto breve contro l'affitto lungo. */
export function simulaAffitto({
  prezzoNotte, occupazione, nottiMedie = 3, puliziaSoggiorno = 0, costoPuliziaSoggiorno = 0, commissionePct = 15,
  gestionePct = 0, costiSoloBreve = 0, costiProprietario = 0, ridotta = true, canoneLungoMese = 0, concordato = false,
}) {
  const nottiAnno = Math.round(365 * occupazione);
  const soggiorni = nottiMedie > 0 ? nottiAnno / nottiMedie : 0;
  const lordo = prezzoNotte * nottiAnno + puliziaSoggiorno * soggiorni;
  const commissioni = (lordo * commissionePct) / 100;
  const costiSoggiorni = costoPuliziaSoggiorno * soggiorni;
  const tasse = imposte({ uso: 'breve', lordo, ridotta });
  // Spese della casa: quelle che restano al proprietario in ogni caso (IMU, assicurazione, condominio
  // straordinario) più quelle che nell'affitto lungo paga l'inquilino (utenze, TARI, condominio ordinario).
  const breve = contoEconomico({ lordo, commissioni, costiSoggiorni, gestionePct, costiCasa: costiSoloBreve + costiProprietario, tasse });
  let lungo = null;
  if (canoneLungoMese > 0) {
    const canone = canoneLungoMese * 12;
    const t = imposte({ uso: 'lungo', lordo: canone, concordato });
    lungo = { canone, tasse: t, netto: canone - t.dovute - costiProprietario };
  }
  return { nottiAnno, soggiorni, lordo, commissioni, costiSoggiorni, tasse, breve, lungo };
}
