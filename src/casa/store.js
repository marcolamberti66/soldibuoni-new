// ─────────────────────────────────────────────────────────────
// Store "local-first". Oggi salva nel browser (localStorage);
// l'interfaccia (get / set / subscribe) è quella che userà
// l'adapter Supabase quando attiviamo gli account: i componenti
// non dovranno cambiare.
// ─────────────────────────────────────────────────────────────
import { useSyncExternalStore } from 'react';
import { uid } from './model.js';

const KEY = 'sb_casa_v1';
const VERSIONE = 1;

const vuoto = () => ({
  versione: VERSIONE,
  casa: null,          // { id, nome, cap, persone, mq, riscaldamento, creato_il }
  documenti: [],       // bollette e fatture estratte o inserite
  ricorrenti: [],      // spese fisse senza bolletta (TARI, condominio, ...)
  promemoria: [],      // scadenze manuali
  conviventi: [],      // chi divide le spese: { id, nome, account_id?, attivo }
  movimenti: [],       // spese divise e rimborsi
  registro: [],        // garanzie, manutenzioni, documenti della casa, contatti
  soggiorni: [],       // case in affitto breve: prenotazioni con incassi e commissioni
  avvisi_letti: {},    // id avviso → data in cui è stato archiviato
  // Sincronizzazione: id già presenti sul database e cancellazioni da propagare.
  _sync: { noti: { documenti: [], ricorrenti: [], promemoria: [], conviventi: [], movimenti: [], registro: [], soggiorni: [] }, eliminati: { documenti: [], ricorrenti: [], promemoria: [], conviventi: [], movimenti: [], registro: [], soggiorni: [] } },
});

// ── più case ─────────────────────────────────────────────────
// Ogni casa è uno stato completo come quello sopra. La casa aperta vive in KEY,
// come sempre: tutte le schermate continuano a leggere stato.casa, stato.documenti...
// Le altre case stanno ciascuna in KEY + ':' + id, e l'elenco con nome e uso in INDICE.
// Cambiare casa scambia lo stato aperto con quello salvato.
const INDICE = 'sb_case_v1';
const chiaveCasa = (id) => KEY + ':' + id;
const metaDi = (c) => ({ id: c.id, nome: c.nome || null, uso: c.uso || null, citta: c.citta || null });

function leggiIndice() {
  try { const l = JSON.parse(localStorage.getItem(INDICE) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; }
}
function scriviIndice(l) { try { localStorage.setItem(INDICE, JSON.stringify(l)); } catch {} }

/** Tiene l'indice allineato con la casa aperta (nome e uso possono cambiare). */
function indiceConAttiva(l = leggiIndice()) {
  if (!stato.casa) return l;
  const m = metaDi(stato.casa);
  const i = l.findIndex((x) => x.id === m.id);
  if (i < 0) return [...l, m];
  const v = { ...l[i], ...m, remota: false };
  if (JSON.stringify(v) === JSON.stringify(l[i])) return l;
  const c = [...l]; c[i] = v; return c;
}

let stato = vuoto();
let caricato = false;
const ascoltatori = new Set();

function carica() {
  if (caricato || typeof window === 'undefined') return;
  caricato = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) stato = { ...vuoto(), ...JSON.parse(raw) };
  } catch { /* storage non disponibile: si lavora in memoria */ }
}

function salva() {
  if (esempio) return; // la casa di esempio vive solo in memoria
  try { localStorage.setItem(KEY, JSON.stringify(stato)); } catch { /* quota o privato */ }
  const prima = leggiIndice(), dopo = indiceConAttiva(prima);
  if (dopo !== prima) scriviIndice(dopo);
}

// ── casa di esempio ──
// Si apre dalla schermata d'ingresso: tutta l'app con dati inventati, mai salvati sul
// dispositivo né sincronizzati. Uscendo si torna allo stato vero del browser.
let esempio = false;
const ascoltatoriEsempio = new Set();
export const inEsempio = () => esempio;
export function useEsempio() {
  return useSyncExternalStore((f) => { ascoltatoriEsempio.add(f); return () => ascoltatoriEsempio.delete(f); }, () => esempio, () => false);
}
export function entraEsempio(dati) {
  carica();
  esempio = true;
  stato = { ...vuoto(), ...dati };
  ascoltatoriEsempio.forEach((f) => f()); emetti();
}
export function esciEsempio() {
  if (!esempio) return;
  esempio = false;
  caricato = false; stato = vuoto(); carica();
  ascoltatoriEsempio.forEach((f) => f()); emetti();
}

function emetti() { ascoltatori.forEach((f) => f()); }

export function getStato() { carica(); return stato; }

export function aggiorna(fn) {
  carica();
  stato = { ...stato, ...fn(stato) };
  salva(); emetti();
}

export function subscribe(f) {
  ascoltatori.add(f);
  const onStorage = (e) => { if ((e.key === KEY || e.key === INDICE) && !esempio) { caricato = false; carica(); emetti(); } };
  window.addEventListener('storage', onStorage);
  return () => { ascoltatori.delete(f); window.removeEventListener('storage', onStorage); };
}

const server = vuoto();
export function useCasa() {
  return useSyncExternalStore(subscribe, getStato, () => server);
}

// ── bollette lette da "Controlla la tua bolletta", in attesa di una casa ──
const ATTESA = 'sb_bollette_in_attesa';
export function mettiInAttesa(documenti) {
  try { localStorage.setItem(ATTESA, JSON.stringify(documenti)); } catch {}
}
/** Restituisce e consuma le bollette in attesa. */
export function prendiInAttesa() {
  try {
    const l = JSON.parse(localStorage.getItem(ATTESA) || '[]');
    localStorage.removeItem(ATTESA);
    return Array.isArray(l) ? l : [];
  } catch { return []; }
}
export function ciSonoInAttesa() {
  try { return !!localStorage.getItem(ATTESA); } catch { return false; }
}

// ── elenco delle case ────────────────────────────────────────
/** Tutte le case: quella aperta per prima, poi le altre nell'ordine in cui sono state aggiunte. */
export function elencoCase() {
  carica();
  if (esempio) return stato.casa ? [{ ...metaDi(stato.casa), attiva: true }] : [];
  const l = indiceConAttiva();
  const id = stato.casa?.id;
  return [...l.filter((x) => x.id === id).map((x) => ({ ...x, attiva: true })), ...l.filter((x) => x.id !== id)];
}

/** Lo stato salvato di una casa non aperta (null se è solo sull'account). */
export function statoCasa(id) {
  carica();
  if (id === stato.casa?.id) return stato;
  try { const raw = localStorage.getItem(chiaveCasa(id)); return raw ? { ...vuoto(), ...JSON.parse(raw) } : null; } catch { return null; }
}

/** Case che l'account vede sul database: entrano nell'elenco, si scaricano quando le apri. */
export function registraCaseRemote(righe) {
  if (esempio) return;
  let l = indiceConAttiva();
  const ids = new Set(righe.map((r) => r.id));
  // Case viste solo sull'account e ora sparite (eliminate o non più condivise): via dall'elenco.
  let cambiato = l.some((x) => x.remota && !ids.has(x.id) && x.id !== stato.casa?.id);
  if (cambiato) l = l.filter((x) => !(x.remota && !ids.has(x.id) && x.id !== stato.casa?.id));
  for (const r of righe) {
    const i = l.findIndex((x) => x.id === r.id);
    const m = { ...metaDi(r), proprietario: r.user_id };
    if (i < 0) { l = [...l, { ...m, remota: true }]; cambiato = true; }
    else if (l[i].remota && (l[i].nome !== m.nome || l[i].uso !== m.uso)) { l = [...l]; l[i] = { ...l[i], ...m }; cambiato = true; }
  }
  if (cambiato) { scriviIndice(l); emetti(); }
}

// Case chiuse con modifiche che l'account non ha ancora: la sincronizzazione le carica anche da chiuse.
const DA_SALVARE = 'sb_case_da_salvare';
export function caseDaSalvare() {
  try { const l = JSON.parse(localStorage.getItem(DA_SALVARE) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; }
}
const scriviDaSalvare = (l) => { try { l.length ? localStorage.setItem(DA_SALVARE, JSON.stringify(l)) : localStorage.removeItem(DA_SALVARE); } catch {} };
export function segnaDaSalvare(id) { const l = caseDaSalvare(); if (!l.includes(id)) scriviDaSalvare([...l, id]); }
export function togliDaSalvare(id) { scriviDaSalvare(id ? caseDaSalvare().filter((x) => x !== id) : []); }

/** Riscrive una casa chiusa dopo la sincronizzazione, solo se nel frattempo nessuno l'ha aperta o modificata. */
export function scriviCasaChiusa(id, prima, dopo) {
  if (id === stato.casa?.id || JSON.stringify(statoCasa(id)) !== JSON.stringify(prima)) return false;
  try { localStorage.setItem(chiaveCasa(id), JSON.stringify({ ...prima, ...dopo })); } catch { return false; }
  scriviIndice(leggiIndice().map((x) => (x.id === id ? { ...x, ...metaDi(dopo.casa), remota: false } : x)));
  emetti();
  return true;
}

let suChiusura = null;
/** La sincronizzazione guarda lo stato di una casa nel momento in cui si chiude. */
export const quandoSiChiude = (f) => { suChiusura = f; };

function archiviaAttiva() {
  if (!stato.casa || esempio) return;
  suChiusura?.(stato);
  scriviIndice(indiceConAttiva());
  try { localStorage.setItem(chiaveCasa(stato.casa.id), JSON.stringify(stato)); } catch {}
}

/** Apre un'altra casa. Se c'è solo sull'account parte vuota e la sincronizzazione la scarica. */
export function cambiaCasa(id) {
  carica();
  if (esempio || !id || id === stato.casa?.id) return;
  archiviaAttiva();
  let nuovo = statoCasa(id);
  if (!nuovo?.casa) {
    const m = leggiIndice().find((x) => x.id === id) || { id };
    nuovo = { ...vuoto(), casa: { id, nome: m.nome, uso: m.uso, citta: m.citta, proprietario: m.proprietario, _remota: true } };
  }
  try { localStorage.removeItem(chiaveCasa(id)); } catch {}
  stato = { ...vuoto(), ...nuovo };
  salva(); emetti();
}

/** Una casa senza nessun dato inserito: si può togliere senza perdere niente. */
export const casaVuota = (s) => !!s && ['documenti', 'ricorrenti', 'promemoria', 'movimenti', 'registro', 'soggiorni'].every((t) => !(s[t] || []).length);

/** Toglie una casa da questo dispositivo (non dall'account). Se era aperta, apre la prossima. */
export function togliCasa(id) {
  carica();
  if (esempio) return;
  scriviIndice(leggiIndice().filter((x) => x.id !== id));
  try { localStorage.removeItem(chiaveCasa(id)); } catch {}
  if (id !== stato.casa?.id) { emetti(); return; }
  const prossima = leggiIndice()[0];
  stato = vuoto();
  if (prossima) {
    const s2 = statoCasa(prossima.id);
    stato = s2?.casa ? s2 : { ...vuoto(), casa: { id: prossima.id, nome: prossima.nome, uso: prossima.uso, _remota: true } };
    try { localStorage.removeItem(chiaveCasa(prossima.id)); } catch {}
  }
  salva(); emetti();
}

/** Aggiunge soggiorni a una casa, anche non aperta (import di un file con più annunci). */
export function aggiungiSoggiorniA(id, lista) {
  carica();
  const ora_ = new Date().toISOString();
  const unisci = (attuali) => {
    const rif = new Set(attuali.map((x) => x.rif).filter(Boolean));
    const nuovi = lista.filter((x) => { if (!x.rif) return true; if (rif.has(x.rif)) return false; rif.add(x.rif); return true; }).map((x) => ({ id: uid(), creato_il: ora_, aggiornato_il: ora_, ...x }));
    return { tutti: [...attuali, ...nuovi], aggiunti: nuovi.length };
  };
  if (id === stato.casa?.id) {
    const r = unisci(stato.soggiorni || []);
    aggiorna(() => ({ soggiorni: r.tutti }));
    return r.aggiunti;
  }
  const s2 = statoCasa(id);
  if (!s2?.casa) return 0;
  const r = unisci(s2.soggiorni || []);
  try { localStorage.setItem(chiaveCasa(id), JSON.stringify({ ...s2, soggiorni: r.tutti })); } catch {}
  if (r.aggiunti) segnaDaSalvare(id);
  emetti();
  return r.aggiunti;
}

// ── azioni ───────────────────────────────────────────────────
const ora = () => new Date().toISOString();

// Una cancellazione va propagata al database solo se l'elemento c'era già.
function segnaEliminato(s, tab, id) {
  const sy = s._sync || vuoto()._sync;
  if (!sy.noti?.[tab]?.includes(id)) return sy;
  return { ...sy, eliminati: { ...sy.eliminati, [tab]: [...(sy.eliminati?.[tab] || []), id] } };
}

export const azioni = {
  creaCasa(dati) {
    aggiorna(() => ({ casa: { id: uid(), creato_il: ora(), aggiornato_il: ora(), ...dati } }));
  },
  /** Una casa in più: quella aperta va in archivio, la nuova parte vuota. */
  nuovaCasa(dati) {
    carica();
    archiviaAttiva();
    stato = { ...vuoto(), casa: { id: uid(), creato_il: ora(), aggiornato_il: ora(), _nuova: true, ...dati } };
    salva(); emetti();
  },
  salvaSoggiorno(v) {
    aggiorna((s) => {
      const lista = s.soggiorni || [];
      if (v.id && lista.some((x) => x.id === v.id)) return { soggiorni: lista.map((x) => (x.id === v.id ? { ...x, ...v, aggiornato_il: ora() } : x)) };
      return { soggiorni: [...lista, { id: uid(), creato_il: ora(), aggiornato_il: ora(), ...v }] };
    });
  },
  eliminaSoggiorno(id) {
    aggiorna((s) => ({ soggiorni: (s.soggiorni || []).filter((x) => x.id !== id), _sync: segnaEliminato(s, 'soggiorni', id) }));
  },
  modificaCasa(patch) {
    aggiorna((s) => ({ casa: { ...s.casa, ...patch, aggiornato_il: ora() } }));
  },
  aggiungiDocumenti(lista) {
    const nuovi = lista.map((d) => ({ id: uid(), creato_il: ora(), aggiornato_il: ora(), ...d }));
    aggiorna((s) => ({ documenti: [...s.documenti, ...nuovi] }));
    return nuovi;
  },
  modificaDocumento(id, patch) {
    aggiorna((s) => ({ documenti: s.documenti.map((d) => (d.id === id ? { ...d, ...patch, aggiornato_il: ora() } : d)) }));
  },
  eliminaDocumento(id) {
    aggiorna((s) => ({ documenti: s.documenti.filter((d) => d.id !== id), _sync: segnaEliminato(s, 'documenti', id) }));
  },
  salvaRicorrente(r) {
    aggiorna((s) => {
      if (r.id) return { ricorrenti: s.ricorrenti.map((x) => (x.id === r.id ? { ...x, ...r, aggiornato_il: ora() } : x)) };
      return { ricorrenti: [...s.ricorrenti, { id: uid(), creato_il: ora(), aggiornato_il: ora(), attiva: true, ...r }] };
    });
  },
  eliminaRicorrente(id) {
    aggiorna((s) => ({ ricorrenti: s.ricorrenti.filter((x) => x.id !== id), _sync: segnaEliminato(s, 'ricorrenti', id) }));
  },
  salvaPromemoria(p) {
    aggiorna((s) => {
      if (p.id) return { promemoria: s.promemoria.map((x) => (x.id === p.id ? { ...x, ...p, aggiornato_il: ora() } : x)) };
      return { promemoria: [...s.promemoria, { id: uid(), creato_il: ora(), aggiornato_il: ora(), fatto: false, ...p }] };
    });
  },
  eliminaPromemoria(id) {
    aggiorna((s) => ({ promemoria: s.promemoria.filter((x) => x.id !== id), _sync: segnaEliminato(s, 'promemoria', id) }));
  },
  salvaConvivente(c) {
    aggiorna((s) => {
      if (c.id && s.conviventi.some((x) => x.id === c.id)) return { conviventi: s.conviventi.map((x) => (x.id === c.id ? { ...x, ...c, aggiornato_il: ora() } : x)) };
      return { conviventi: [...s.conviventi, { id: c.id || uid(), creato_il: ora(), aggiornato_il: ora(), attivo: true, ...c }] };
    });
  },
  eliminaConvivente(id) {
    aggiorna((s) => {
      // Chi compare in qualche conto non si cancella: si mette da parte, i conti restano giusti.
      const usato = s.movimenti.some((m) => m.pagato_da === id || m.a_chi === id || (m.quote && id in m.quote));
      if (usato) return { conviventi: s.conviventi.map((x) => (x.id === id ? { ...x, attivo: false, aggiornato_il: ora() } : x)) };
      return { conviventi: s.conviventi.filter((x) => x.id !== id), _sync: segnaEliminato(s, 'conviventi', id) };
    });
  },
  salvaMovimento(m) {
    aggiorna((s) => {
      if (m.id && s.movimenti.some((x) => x.id === m.id)) return { movimenti: s.movimenti.map((x) => (x.id === m.id ? { ...x, ...m, aggiornato_il: ora() } : x)) };
      return { movimenti: [...s.movimenti, { id: uid(), creato_il: ora(), aggiornato_il: ora(), ...m }] };
    });
  },
  eliminaMovimento(id) {
    aggiorna((s) => ({ movimenti: s.movimenti.filter((x) => x.id !== id), _sync: segnaEliminato(s, 'movimenti', id) }));
  },
  salvaRegistro(v) {
    aggiorna((s) => {
      const lista = s.registro || [];
      if (v.id && lista.some((x) => x.id === v.id)) return { registro: lista.map((x) => (x.id === v.id ? { ...x, ...v, aggiornato_il: ora() } : x)) };
      return { registro: [...lista, { id: uid(), creato_il: ora(), aggiornato_il: ora(), ...v }] };
    });
  },
  eliminaRegistro(id) {
    aggiorna((s) => ({ registro: (s.registro || []).filter((x) => x.id !== id), _sync: segnaEliminato(s, 'registro', id) }));
  },
  archiviaAvviso(id) {
    aggiorna((s) => ({ avvisi_letti: { ...s.avvisi_letti, [id]: ora() } }));
  },
  esporta() {
    // Tutte le case del dispositivo: quella aperta come sempre, le altre in "altre_case".
    const altre = elencoCase().filter((c) => !c.attiva).map((c) => statoCasa(c.id)).filter((x) => x?.casa);
    const dati = altre.length ? { ...getStato(), altre_case: altre } : getStato();
    const blob = new Blob([JSON.stringify(dati, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'soldibuoni-casa-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  async importa(file) {
    const dati = JSON.parse(await file.text());
    if (!dati || typeof dati !== 'object' || !Array.isArray(dati.documenti)) throw new Error('File non valido');
    const { altre_case: altre, ...attiva } = dati;
    for (const a of Array.isArray(altre) ? altre : []) {
      if (!a?.casa?.id || a.casa.id === attiva.casa?.id) continue;
      try { localStorage.setItem(chiaveCasa(a.casa.id), JSON.stringify({ ...vuoto(), ...a, versione: VERSIONE })); } catch {}
      scriviIndice([...leggiIndice().filter((x) => x.id !== a.casa.id), metaDi(a.casa)]);
    }
    aggiorna(() => ({ ...vuoto(), ...attiva, versione: VERSIONE }));
  },
  /** Cancella tutte le case da questo dispositivo (account cancellato). */
  azzeraTutto() {
    for (const c of leggiIndice()) { try { localStorage.removeItem(chiaveCasa(c.id)); } catch {} }
    scriviIndice([]);
    aggiorna(() => vuoto());
  },
  /** Elimina la casa aperta da questo dispositivo; se ce ne sono altre, apre la prossima. */
  azzera() {
    if (stato.casa && !esempio) return togliCasa(stato.casa.id);
    aggiorna(() => vuoto());
  },
};
