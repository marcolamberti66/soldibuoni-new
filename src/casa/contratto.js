// ─────────────────────────────────────────────────────────────
// Il contratto di luce, gas, internet o cellulare ricavato da tutte le bollette caricate,
// non solo dall'ultima: una bolletta inserita a mano o letta a metà non cancella quello che
// le altre già dicono. Funzioni pure, senza interfaccia.
// ─────────────────────────────────────────────────────────────
import { dataDoc, giorniTra, oggiISO } from './model.js';

const pieno = (v) => v != null && v !== '';

// "ENEL ENERGIA S.p.A." e "Enel Energia" sono lo stesso fornitore; anche "Hera" e "Hera Comm".
const parole = (nome) => String(nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\b(s\.?\s?p\.?\s?a|s\.?\s?r\.?\s?l|societa benefit)\b\.?/g, ' ').split(/[^a-z0-9]+/).filter(Boolean);
export function stessoFornitore(a, b) {
  const x = parole(a), y = parole(b);
  if (!x.length || !y.length) return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
  const [corto, lungo] = x.length <= y.length ? [x, y] : [y, x];
  return corto.every((p) => lungo.includes(p));
}

const perData = (a, b) => (dataDoc(b) || '').localeCompare(dataDoc(a) || '');

/**
 * Bollette del contratto in corso, dalla più recente. Ci si ferma al primo fornitore diverso:
 * le bollette senza fornitore a cavallo del cambio potrebbero essere del vecchio, e restano fuori.
 */
export function bolletteContratto(documenti, cat) {
  const docs = documenti.filter((d) => d.categoria === cat).sort(perData);
  const primo = docs.findIndex((d) => pieno(d.fornitore));
  if (primo < 0) return docs;
  const cambio = docs.findIndex((d) => pieno(d.fornitore) && !stessoFornitore(d.fornitore, docs[primo].fornitore));
  if (cambio < 0) return docs;
  let fine = cambio;
  while (!pieno(docs[fine - 1].fornitore)) fine--;
  return docs.slice(0, fine);
}

/** Bolletta del contratto in corso che riporta la scadenza delle condizioni (la più recente). */
export const bollettaConFine = (documenti, cat) => bolletteContratto(documenti, cat).find((d) => pieno(d.fine_condizioni)) || null;

/**
 * Dati del contratto: ogni campo è { valore, doc, precedente } oppure null.
 * `precedente` è true se il dato non viene dall'ultima bolletta.
 */
export function datiContratto(documenti, cat, oggi = oggiISO()) {
  const docs = bolletteContratto(documenti, cat);
  const ultimo = docs[0] || null;
  const prendi = (k, valido = () => true) => {
    const doc = docs.find((d) => pieno(d[k]) && (d === ultimo || valido(d)));
    return doc ? { valore: doc[k], doc, precedente: doc !== ultimo } : null;
  };
  const fine = prendi('fine_condizioni');
  const scaduta = !!fine && fine.valore < oggi;
  // Prezzi e quote di una bolletta precedente valgono finché le condizioni sono le stesse:
  // non dopo la loro scadenza, né se l'ultima bolletta riporta un'altra offerta.
  const stesse = (d) => !(scaduta && (dataDoc(d) || '') <= fine.valore)
    && !(pieno(ultimo.offerta) && pieno(d.offerta) && !stessoFornitore(d.offerta, ultimo.offerta));
  const tipo = prendi('tipo_prezzo', stesse);
  return {
    ultimo, fine, scaduta, tipo,
    fornitore: prendi('fornitore'),
    // Il prezzo variabile cambia ogni mese: quello di una bolletta vecchia non è il prezzo di oggi.
    prezzo: prendi('prezzo_materia', (d) => stesse(d) && tipo?.valore === 'fisso'),
    quota: prendi('quota_fissa_mese', stesse),
    canone: prendi('canone_mensile', stesse),
    potenza: prendi('potenza_kw'),
    domiciliazione: prendi('domiciliazione'),
  };
}

/**
 * La bolletta già presente che sembra la stessa di `d` (inserita a mano e poi caricata, o caricata due volte):
 * stesso importo e nessuna data in contrasto. Senza date da confrontare devono essere vicine nel tempo.
 */
export function stessaBolletta(documenti, d, oggi = oggiISO()) {
  const importo = Number(d.importo);
  if (!(importo > 0)) return null;
  return documenti.find((x) => {
    if (x.categoria !== d.categoria || Math.abs(Number(x.importo) - importo) > 0.009) return false;
    if (pieno(x.fornitore) && pieno(d.fornitore) && !stessoFornitore(x.fornitore, d.fornitore)) return false;
    const comuni = ['periodo_dal', 'periodo_al', 'data_emissione', 'scadenza_pagamento'].filter((k) => pieno(x[k]) && pieno(d[k]));
    if (comuni.length) return comuni.every((k) => x[k] === d[k]);
    return Math.abs(giorniTra(dataDoc(x) || oggi, dataDoc(d) || oggi)) <= 45;
  }) || null;
}

/** Unisce la bolletta letta a quella già presente: i dati nuovi vincono, quelli che mancano restano. */
export function unisciBolletta(vecchia, nuova) {
  const patch = {};
  for (const [k, v] of Object.entries(nuova)) if (pieno(v) && !['id', 'creato_il', 'pagato'].includes(k)) patch[k] = v;
  return { ...vecchia, ...patch };
}

// ── file scelti dal riquadro del contratto ───────────────────
// Restano in memoria solo per il passaggio alla schermata di lettura.
let scelti = null;
export const passaFile = (files) => { scelti = files; };
export const ritiraFile = () => { const f = scelti; scelti = null; return f; };
