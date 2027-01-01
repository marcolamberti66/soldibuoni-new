// ─────────────────────────────────────────────────────────────
// Account e sincronizzazione (Supabase).
// Il browser resta la fonte primaria: l'app funziona anche senza
// account. Con l'accesso, ogni modifica viene copiata sul database
// (debounce) e al login i dati di dispositivi diversi si uniscono.
// ─────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { getStato, aggiorna, subscribe as subscribeStato, inEsempio, esciEsempio, registraCaseRemote, cambiaCasa, togliCasa, casaVuota, elencoCase, statoCasa, caseDaSalvare, segnaDaSalvare, togliDaSalvare, scriviCasaChiusa, quandoSiChiude } from './store.js';

// Chiave pubblicabile: è fatta per stare nel codice del sito; i dati sono
// protetti dalle regole Row Level Security del database.
const URL = import.meta.env.PUBLIC_SUPABASE_URL || 'https://wudxegrfbjxwzuzadykh.supabase.co';
const KEY = import.meta.env.PUBLIC_SUPABASE_KEY || 'sb_publishable_Bli_DiK4Irtz_ryD7Bi8ig_Wne9-zwi';

let client = null;
export function sb() {
  if (!client && typeof window !== 'undefined') {
    client = createClient(URL, KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' },
    });
  }
  return client;
}

const COLONNE = {
  case: ['id', 'nome', 'cap', 'citta', 'persone', 'mq', 'riscaldamento', 'titolo', 'creato_il', 'aggiornato_il',
    // migrazione 10: uso della casa e dati per il rendimento
    'uso', 'valore', 'regime', 'cedolare_ridotta', 'canone', 'concordato', 'gestione_pct', 'aliquota_irpef', 'disponibile_dal', 'notti_bloccate'],
  documenti: ['id', 'categoria', 'fornitore', 'offerta', 'periodo_dal', 'periodo_al', 'data_emissione', 'scadenza_pagamento',
    'fine_condizioni', 'importo', 'consumo', 'unita', 'consumo_annuo_dichiarato', 'prezzo_materia', 'quota_fissa_mese',
    'canone_mensile', 'tipo_prezzo', 'potenza_kw', 'consumi_stimati', 'conguaglio', 'domiciliazione', 'pagato', 'fonte',
    'affidabilita', 'creato_il', 'aggiornato_il'],
  ricorrenti: ['id', 'categoria', 'nome', 'importo', 'frequenza', 'prossima_scadenza', 'data_fine', 'domiciliazione',
    'attiva', 'tasso', 'tipo_tasso', 'debito_residuo', 'prima_casa', 'creato_il', 'aggiornato_il'],
  promemoria: ['id', 'titolo', 'data', 'categoria', 'fatto', 'creato_il', 'aggiornato_il'],
  conviventi: ['id', 'nome', 'account_id', 'attivo', 'creato_il', 'aggiornato_il'],
  registro: ['id', 'tipo', 'titolo', 'categoria', 'data', 'scadenza', 'ogni_mesi', 'importo', 'telefono', 'email',
    'nota', 'modello', 'seriale', 'preavviso_giorni', 'contatto_id', 'creato_il', 'aggiornato_il'],
  soggiorni: ['id', 'canale', 'arrivo', 'partenza', 'ospiti', 'lordo', 'pulizie', 'commissione', 'ritenuta', 'tassa_soggiorno',
    'costi', 'stato', 'fonte', 'rif', 'annuncio', 'creato_il', 'aggiornato_il'],
  movimenti: ['id', 'tipo', 'descrizione', 'importo', 'data', 'pagato_da', 'a_chi', 'quote', 'modo', 'categoria',
    'documento_id', 'ricorrente_id', 'creato_il', 'aggiornato_il'],
};
const VALORI_AMMESSI = {
  tipo_prezzo: ['fisso', 'variabile', 'tutela'],
  fonte: ['ai', 'manuale'],
  riscaldamento: ['gas_autonomo', 'centralizzato', 'pompa_calore', 'altro'],
  titolo: ['proprieta_mutuo', 'proprieta', 'affitto'],
  uso: ['principale', 'seconda', 'breve', 'lungo'],
  regime: ['cedolare', 'ordinario'],
  canale: ['airbnb', 'booking', 'vrbo', 'diretto', 'altro'],
  stato: ['confermata', 'cancellata'],
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function versoDb(obj, tabella, extra = {}) {
  const out = { ...extra };
  for (const k of COLONNE[tabella]) {
    let v = obj[k];
    if (v === '' || v === undefined) v = null;
    if (v != null && VALORI_AMMESSI[k] && !VALORI_AMMESSI[k].includes(v)) v = null;
    if (k === 'cap' && v != null && !/^\d{5}$/.test(String(v))) v = null;
    if (k === 'persone' && v != null) v = Math.min(20, Math.max(1, Number(v)));
    if (tabella === 'soggiorni' && k === 'fonte' && v != null && !['csv', 'manuale'].includes(v)) v = 'manuale';
    out[k] = v;
  }
  return out;
}

function daDb(riga) {
  const o = {};
  for (const [k, v] of Object.entries(riga)) if (v !== null && k !== 'user_id' && k !== 'casa_id') o[k] = v;
  return o;
}

// ── stato della sincronizzazione (per l'interfaccia) ─────────
let info = { utente: null, stato: 'off', errore: null, ultimo: null, verificato: false };
const asc = new Set();
const set = (p) => { info = { ...info, ...p }; asc.forEach((f) => f()); };
export function useAccount() {
  return useSyncExternalStore((f) => { asc.add(f); return () => asc.delete(f); }, () => info, () => info);
}

// ── lettura / scrittura ──────────────────────────────────────
// Ogni casa è di chi ci vive: il proprietario e i membri invitati.
// La sincronizzazione è sempre "scarica, unisci, carica":
//  · tra due versioni dello stesso elemento vince la modifica più recente;
//  · un elemento cancellato qui viene cancellato sul database (lista "eliminati");
//  · un elemento che il database conosceva e ora non ha più è stato
//    cancellato altrove (altro dispositivo o altra persona): sparisce anche qui.
const TABELLE = ['documenti', 'ricorrenti', 'promemoria', 'conviventi', 'movimenti', 'registro', 'soggiorni'];
const vuotoSync = () => ({ noti: Object.fromEntries(TABELLE.map((t) => [t, []])), eliminati: Object.fromEntries(TABELLE.map((t) => [t, []])) });
const TABELLA_ASSENTE = /^(42P01|PGRST20[45])$/;
const assenti = new Set();
// Colonne di "case" non ancora create sul database (migrazioni 5 e 10 da eseguire):
// quei campi restano sul dispositivo finché la migrazione non c'è.
const colonneAssenti = new Set();
const quando = (x) => Date.parse(x?.aggiornato_il || x?.creato_il || '') || 0;

/** Tutte le case che l'account vede: sue e condivise con lui (le regole RLS fanno il filtro). */
async function caseRemote() {
  const { data, error } = await sb().from('case').select('*').order('creato_il');
  if (error) throw error;
  return data || [];
}

/** La casa da aprire su un dispositivo nuovo: quella condivisa in cui vivi, poi la principale, poi la più vecchia. */
function casaPreferita(lista, uid) {
  const principale = (c) => !c.uso || c.uso === 'principale';
  return lista.find((c) => c.user_id !== uid && principale(c))
    || lista.find((c) => c.user_id === uid && principale(c))
    || lista[0] || null;
}

const giaSalvata = (s) => !!s.casa?.proprietario || TABELLE.some((t) => (s._sync?.noti?.[t] || []).length);

async function scaricaCasa(casaRiga) {
  const c = sb();
  const ris = await Promise.all(TABELLE.map((t) => c.from(t).select('*').eq('casa_id', casaRiga.id)));
  ris.forEach((r, i) => {
    // Tabella non ancora creata sul database (migrazione da eseguire): quei dati restano sul dispositivo.
    if (r.error && TABELLA_ASSENTE.test(r.error.code || '') ) { assenti.add(TABELLE[i]); r.error = null; r.data = []; }
  });
  for (const r of ris) if (r.error) throw r.error;
  const casa = daDb(casaRiga);
  casa.proprietario = casaRiga.user_id;
  const out = { casa };
  TABELLE.forEach((t, i) => { out[t] = ris[i].data.map(daDb); });
  return out;
}

function unisciLista(locale, remota, noti, eliminati) {
  const R = new Map(remota.map((x) => [x.id, x]));
  const elim = new Set(eliminati), conosciuti = new Set(noti);
  const out = [];
  for (const x of locale) {
    const r = R.get(x.id);
    if (r) { out.push(quando(r) > quando(x) ? r : x); R.delete(x.id); }
    else if (!conosciuti.has(x.id)) out.push(x); // nuovo, mai salvato: resta e verrà caricato
    // altrimenti: il database lo conosceva e non c'è più → cancellato altrove
  }
  for (const r of R.values()) if (!elim.has(r.id)) out.push(r);
  return out;
}

const uguali = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let applicando = false;

async function idValidi() {
  const s = getStato();
  if (!s.casa) return;
  const tutti = [s.casa, ...TABELLE.flatMap((t) => s[t])];
  if (tutti.every((x) => UUID.test(x.id))) return;
  const { uid: nuovo } = await import('./model.js');
  const fix = (x) => (UUID.test(x.id) ? x : { ...x, id: nuovo() });
  aggiorna((st) => ({ casa: fix(st.casa), documenti: st.documenti.map(fix), ricorrenti: st.ricorrenti.map(fix), promemoria: st.promemoria.map(fix) }));
}

/** Unisce una casa del dispositivo con la stessa casa (o quella dell'account) scaricata dal database. */
function unisciCasa(s, r) {
  const sy = s._sync || vuotoSync();
  // Se la casa locale è un'altra (prima volta), i dati locali non ancora salvati
  // confluiscono nella casa del database.
  const stessa = s.casa && s.casa.id === r.casa.id;
  let casa = stessa && quando(s.casa) > quando(r.casa) ? { ...r.casa, ...s.casa, proprietario: r.casa.proprietario } : r.casa;
  // Campi che il database non ha ancora (migrazione da eseguire): restano quelli del dispositivo.
  if (stessa) for (const k of colonneAssenti) if (casa[k] == null && s.casa[k] != null) casa = { ...casa, [k]: s.casa[k] };
  casa = { ...casa };
  delete casa._remota; delete casa._nuova;
  const unito = { casa };
  for (const t of TABELLE) unito[t] = unisciLista(s[t] || [], r[t], stessa ? sy.noti[t] || [] : [], sy.eliminati[t] || []);
  return unito;
}

/** Una casa mai salvata: si carica così com'è. */
function casaNuova(s, uid) {
  const unito = { casa: { ...s.casa, proprietario: uid } };
  for (const t of TABELLE) unito[t] = s[t] || [];
  return unito;
}

/** Carica casa, elementi e cancellazioni. Restituisce cosa il database ora conosce. */
async function caricaCasa(unito, sy, uid) {
  const c = sb();
  const casaId = unito.casa.id;
  const rigaCasa = versoDb(unito.casa, 'case', { user_id: unito.casa.proprietario || uid });
  const senza = () => Object.fromEntries(Object.entries(rigaCasa).filter(([k]) => !colonneAssenti.has(k)));
  let { error: e1 } = await c.from('case').upsert(senza());
  // Colonna non ancora creata (migrazioni 5 e 10): la si salta e si salva il resto.
  for (let i = 0; e1 && i < 12; i++) {
    const col = /'([a-z_]+)' column/.exec(e1.message || '')?.[1] || (/citta/.test(e1.message || '') ? 'citta' : null);
    if (!col || !(col in rigaCasa) || colonneAssenti.has(col)) break;
    colonneAssenti.add(col);
    ({ error: e1 } = await c.from('case').upsert(senza()));
  }
  if (e1) throw e1;
  for (const t of TABELLE) {
    if (assenti.has(t)) continue;
    const righe = unito[t].map((x) => versoDb(x, t, { user_id: uid, casa_id: casaId }));
    if (righe.length) {
      const { error } = await c.from(t).upsert(righe);
      if (error) throw error;
    }
    const via = (sy.eliminati[t] || []).filter((id) => UUID.test(id));
    if (via.length) {
      const { error } = await c.from(t).delete().in('id', via);
      if (error) throw error;
    }
  }

  return {
    noti: Object.fromEntries(TABELLE.map((t) => [t, assenti.has(t) ? [] : unito[t].map((x) => x.id)])),
    eliminati: { ...vuotoSync().eliminati, ...Object.fromEntries([...assenti].map((t) => [t, sy.eliminati[t] || []])) },
  };
}

/** Case chiuse con modifiche non ancora caricate (spesa aggiunta e subito dopo un'altra casa aperta). */
async function sincronizzaChiuse(uid, lista) {
  for (const id of caseDaSalvare()) {
    const s = statoCasa(id);
    const riga = lista.find((x) => x.id === id);
    // Aperta: ci pensa la sincronizzazione normale. Mai scaricata, con id vecchi o sparita dall'account: si vede quando si apre.
    if (id === getStato().casa?.id || !s?.casa || s.casa._remota || (!riga && giaSalvata(s))
      || ![s.casa, ...TABELLE.flatMap((t) => s[t] || [])].every((x) => UUID.test(x.id))) { togliDaSalvare(id); continue; }
    const unito = riga ? unisciCasa(s, await scaricaCasa(riga)) : casaNuova(s, uid);
    const _sync = await caricaCasa(unito, s._sync || vuotoSync(), uid);
    applicando = true;
    try { if (scriviCasaChiusa(id, s, { ...unito, _sync })) togliDaSalvare(id); } finally { applicando = false; }
  }
}

async function sincronizza(uid) {
  await idValidi();
  const lista = await caseRemote();
  registraCaseRemote(lista);
  const s = getStato();
  let riga = s.casa ? lista.find((x) => x.id === s.casa.id) || null : null;
  if (!riga && lista.length) {
    // Primo accesso da un dispositivo con una casa creata prima di entrare: confluisce nella
    // casa dell'account, come prima. Una casa aggiunta qui con "Aggiungi casa" invece si carica.
    const soloQuesta = elencoCase().filter((x) => !x.remota).length <= 1;
    if (!s.casa || (!s.casa._nuova && !giaSalvata(s) && soloQuesta)) riga = casaPreferita(lista, uid);
  }
  if (s.casa?._remota && !riga) {
    // Casa che non è più sull'account (eliminata o non più condivisa): sparisce da qui.
    togliCasa(s.casa.id);
    return;
  }
  if (!riga && !s.casa) return; // niente da nessuna parte
  const unito = riga ? unisciCasa(s, await scaricaCasa(riga)) : casaNuova(s, uid);
  const nuovoSync = await caricaCasa(unito, s._sync || vuotoSync(), uid);
  const attuale = getStato();
  // Modificato qualcosa mentre caricavamo? Non sovrascriviamo: un nuovo giro unirà tutto.
  if (attuale !== s) { ancora = true; return; }
  const prossimo = { ...unito, _sync: nuovoSync };
  const confronto = { casa: attuale.casa };
  for (const t of TABELLE) confronto[t] = attuale[t];
  confronto._sync = attuale._sync;
  if (!uguali(confronto, prossimo)) {
    applicando = true;
    try { aggiorna(() => prossimo); } finally { applicando = false; }
  }
  // La casa locale è confluita in quella dell'account: il suo posto nell'elenco non serve più.
  if (s.casa && s.casa.id !== unito.casa.id) togliCasa(s.casa.id);
  salvato = getStato();
  await sincronizzaChiuse(uid, lista);
}

// ── ciclo di vita ────────────────────────────────────────────
let salvato = null; // lo stato della casa aperta com'era all'ultima sincronizzazione riuscita
let timer = null, avviato = false, inCorso = null, ancora = false;

async function salva() {
  if (!info.utente || inEsempio()) return;
  if (inCorso) { ancora = true; return inCorso; }
  set({ stato: 'salvataggio' });
  inCorso = (async () => {
    try {
      await sincronizza(info.utente.id);
      set({ stato: 'ok', errore: null, ultimo: new Date() });
    } catch (e) {
      console.error('sync', e);
      set({ stato: 'errore', errore: e.message || String(e) });
    } finally {
      inCorso = null;
      if (ancora) { ancora = false; salva(); }
    }
  })();
  return inCorso;
}

const INVITO = 'sb_invito';
const INVITO_DA = 'sb_invito_da'; // 'dividi' se l'invito arriva dai conti: dopo l'accesso si apre Dividi
export function invitoInAttesa() { try { return localStorage.getItem(INVITO); } catch { return null; } }
export function ricordaInvito(codice) { try { codice ? localStorage.setItem(INVITO, codice.toUpperCase()) : localStorage.removeItem(INVITO); } catch {} }
export function origineInvito() { try { return localStorage.getItem(INVITO_DA); } catch { return null; } }
export function ricordaOrigineInvito(da) { try { da ? localStorage.setItem(INVITO_DA, da) : localStorage.removeItem(INVITO_DA); } catch {} }

async function applicaInvito() {
  const codice = invitoInAttesa();
  if (!codice) return;
  const { data: casaId, error } = await sb().rpc('accetta_invito', { p_codice: codice });
  ricordaInvito(null);
  if (error) {
    const m = error.message || '';
    set({ invito: { errore: m.includes('scaduto') ? 'L\'invito è scaduto: chiedine uno nuovo.' : m.includes('usato') ? 'L\'invito è già stato usato: chiedine uno nuovo.' : 'Invito non valido: chiedine uno nuovo.' } });
    return;
  }
  set({ invito: { ok: true } });
  import('./dispositivo.js').then((m) => m.conta('invito_accettato', origineInvito() || 'casa')).catch(() => {});
  // La casa condivisa si aggiunge alle tue e si apre. Quella aperta prima resta, a meno che
  // fosse vuota (chi arriva da un invito di solito non ha ancora inserito niente).
  const prima = getStato();
  if (typeof casaId === 'string' && casaId !== prima.casa?.id) {
    cambiaCasa(casaId);
    if (prima.casa && casaVuota(prima)) togliCasa(prima.casa.id);
  }
}

/** Da chiamare quando si apre un link d'invito: se sei già dentro, entra subito. */
export async function usaInvito(codice) {
  ricordaInvito(codice);
  if (!info.utente) return false;
  set({ stato: 'salvataggio' });
  await applicaInvito();
  await salva();
  return true;
}

async function accesso(utente) {
  esciEsempio(); // i dati della casa di esempio non devono mai finire nell'account
  set({ utente, stato: 'salvataggio' });
  try {
    await applicaInvito();
    await sb().from('notifiche').upsert({ user_id: utente.id }, { onConflict: 'user_id', ignoreDuplicates: true });
  } catch (e) { console.error('accesso', e); }
  await salva();
  import('./dispositivo.js').then((m) => { m.dimenticaAccesso(); return m.ricollegaPush(); }).catch(() => {});
}

export function avviaSync() {
  if (avviato || typeof window === 'undefined') return;
  avviato = true;
  const c = sb();
  c.auth.getSession()
    .then(({ data }) => { if (data.session?.user) accesso(data.session.user); })
    .catch(() => {})
    .finally(() => set({ verificato: true }));
  c.auth.onAuthStateChange((evento, sessione) => {
    if (evento === 'SIGNED_IN' && sessione?.user && sessione.user.id !== info.utente?.id) {
      accesso(sessione.user);
      import('./dispositivo.js').then((m) => m.conta('account')).catch(() => {});
    }
    // Le modifiche in sospeso sono di chi esce: non vanno caricate con un altro account.
    if (evento === 'SIGNED_OUT') { try { localStorage.removeItem('sb_conti_link'); } catch {} salvato = null; togliDaSalvare(); set({ utente: null, stato: 'off' }); }
  });
  quandoSiChiude((s) => { if (info.utente && s !== salvato && !s.casa._remota) segnaDaSalvare(s.casa.id); });
  let aperta = getStato().casa?.id;
  subscribeStato(() => {
    const id = getStato().casa?.id, cambiata = id !== aperta;
    aperta = id;
    if (!info.utente || applicando) return;
    clearTimeout(timer);
    // Casa appena aperta: si aggiorna subito. Modifiche: si aspetta che chi scrive abbia finito.
    timer = setTimeout(salva, cambiata ? 0 : 1200);
  });
  // Le modifiche di chi vive con te arrivano quando riapri l'app e, ad app aperta, ogni minuto.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') salva(); });
  setInterval(() => { if (document.visibilityState === 'visible') salva(); }, 60000);
}

// ── azioni per l'interfaccia ─────────────────────────────────
export async function inviaLink(email) {
  const { error } = await sb().auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + '/casa' },
  });
  if (error) throw error;
}

export async function verificaCodice(email, codice) {
  const token = String(codice).replace(/\D/g, '');
  const { error } = await sb().auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
}

export async function esci() {
  // Il dispositivo smette di ricevere le notifiche di questo account.
  await import('./dispositivo.js').then((m) => m.disattivaPush()).catch(() => {});
  await sb().auth.signOut();
}

export async function leggiNotifiche() {
  if (!info.utente) return null;
  const { data } = await sb().from('notifiche').select('*').eq('user_id', info.utente.id).maybeSingle();
  return data;
}

export async function impostaNotifiche(attive) {
  if (!info.utente) return;
  const { error } = await sb().from('notifiche').upsert({ user_id: info.utente.id, email_avvisi: attive });
  if (error) throw error;
}

export async function emailDiProva() {
  const { data } = await sb().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Accedi prima di chiedere l\'anteprima.');
  await salva();
  const r = await fetch('/api/casa/email-prova', { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(b.errore || 'Invio non riuscito.');
  return b;
}

/** Cancella l'account e tutto ciò che vi è collegato, poi i dati locali. */
export async function eliminaAccount() {
  const { data } = await sb().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Accedi prima di cancellare l\'account.');
  await import('./dispositivo.js').then((m) => m.disattivaPush()).catch(() => {});
  const r = await fetch('/api/casa/elimina-account', { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(b.errore || 'Cancellazione non riuscita.');
  await sb().auth.signOut({ scope: 'local' }).catch(() => {});
}

// ── casa condivisa ───────────────────────────────────────────
const LETTERE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Crea un invito per la casa attuale e restituisce il link da mandare. */
export async function creaInvito(origine = 'casa') {
  if (!info.utente) throw new Error('Accedi con la tua email per invitare qualcuno.');
  await salva();
  const casa = getStato().casa;
  if (!casa) throw new Error('Prima crea la tua casa.');
  const byte = crypto.getRandomValues(new Uint8Array(8));
  const codice = Array.from(byte, (b) => LETTERE[b % LETTERE.length]).join('');
  const { error } = await sb().from('inviti').insert({ codice, casa_id: casa.id });
  if (error) throw new Error('Non riesco a creare l\'invito: riprova tra poco.');
  import('./dispositivo.js').then((m) => m.conta('invito_creato', origine)).catch(() => {});
  return { codice, link: `${window.location.origin}/casa?invito=${codice}${origine === 'dividi' ? '&da=dividi' : ''}` };
}

export async function invitoValido(codice) {
  const { data, error } = await sb().rpc('invito_valido', { p_codice: codice });
  return !error && data === true;
}

/** Persone che vivono nella casa (email). */
export async function personeCasa() {
  const casa = getStato().casa;
  if (!info.utente || !casa) return [];
  const { data, error } = await sb().rpc('persone_casa', { p_casa: casa.id });
  return error ? [] : data;
}

/** Il proprietario toglie qualcuno, oppure un membro esce dalla casa. */
export async function rimuoviPersona(userId) {
  const casa = getStato().casa;
  const { error } = await sb().from('case_membri').delete().eq('casa_id', casa.id).eq('user_id', userId);
  if (error) throw new Error('Operazione non riuscita.');
  if (userId === info.utente?.id) {
    // Chi esce tiene una copia dei dati sul dispositivo, come casa propria nuova.
    const { uid: nuovo } = await import('./model.js');
    aggiorna((s) => ({
      casa: { ...s.casa, id: nuovo(), proprietario: userId, aggiornato_il: new Date().toISOString() },
      documenti: s.documenti.map((x) => ({ ...x, id: nuovo() })),
      ricorrenti: s.ricorrenti.map((x) => ({ ...x, id: nuovo() })),
      promemoria: s.promemoria.map((x) => ({ ...x, id: nuovo() })),
      _sync: vuotoSync(),
    }));
  }
}

/** Elimina la casa anche dal database (proprietario) o esce dalla casa (membro). */
export async function eliminaCasaRemota() {
  const casa = getStato().casa;
  if (!info.utente || !casa) return;
  if (!casa.proprietario || casa.proprietario === info.utente.id) {
    const { error } = await sb().from('case').delete().eq('id', casa.id);
    if (error) throw new Error('Non riesco a eliminare i dati dall\'account.');
  } else {
    await sb().from('case_membri').delete().eq('casa_id', casa.id).eq('user_id', info.utente.id);
  }
}

export const sincronizzaOra = () => salva();
export const chiudiAvvisoInvito = () => set({ invito: null });
