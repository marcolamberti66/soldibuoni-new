// ─────────────────────────────────────────────────────────────
// Link in sola lettura ai conti di Dividi, per chi non ha un account (migrazione 12).
// Il link apre /conti#<codice>: il frammento dopo # non arriva ai server del sito.
// Il database conserva solo l'impronta del codice, quindi il link intero si può rivedere solo
// sul dispositivo che l'ha creato (localStorage, cancellato all'uscita dall'account).
// ─────────────────────────────────────────────────────────────
import { sb, sincronizzaOra } from './sync.js';
import { conta } from './dispositivo.js';

const CHIAVE = 'sb_conti_link'; // { [casaId]: { codice, creato_il } }
const leggi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { return {}; } };
const scrivi = (v) => { try { localStorage.setItem(CHIAVE, JSON.stringify(v)); } catch {} };
const ricorda = (casaId, v) => { const t = leggi(); if (v) t[casaId] = v; else delete t[casaId]; scrivi(t); };
const url = (codice) => `${window.location.origin}/conti#${codice}`;

// Tabella o funzione non ancora creata: la funzione resta nascosta.
const ASSENTE = /^(42P01|42883|PGRST20[245])$/;

/** null se la funzione non c'è ancora sul database; altrimenti { casaId, attivo, scade_il, creato_il, link } */
export async function statoLinkConti(casaId) {
  const { data, error } = await sb().from('conti_link').select('creato_il, scade_il').eq('casa_id', casaId).maybeSingle();
  if (error) {
    if (ASSENTE.test(error.code || '')) return null;
    throw new Error('Non riesco a controllare il link: riprova tra poco.');
  }
  if (!data || Date.parse(data.scade_il) <= Date.now()) return { casaId, attivo: false };
  const mio = leggi()[casaId];
  // Se la data non coincide, il link è stato sostituito da un altro dispositivo o da un'altra persona.
  const link = mio && Date.parse(mio.creato_il) === Date.parse(data.creato_il) ? url(mio.codice) : null;
  return { casaId, attivo: true, ...data, link };
}

export async function creaLinkConti(casaId) {
  await sincronizzaOra(); // il link mostra quello che c'è sul database
  const { data, error } = await sb().rpc('crea_conti_link', { p_casa: casaId });
  if (error || !data?.codice) throw new Error('Non riesco a creare il link: riprova tra poco.');
  ricorda(casaId, { codice: data.codice, creato_il: data.creato_il });
  conta('conti_link_creato');
  return { casaId, attivo: true, creato_il: data.creato_il, scade_il: data.scade_il, link: url(data.codice) };
}

export async function spegniLinkConti(casaId) {
  const { error } = await sb().from('conti_link').delete().eq('casa_id', casaId);
  if (error) throw new Error('Il link non è stato spento: riprova tra poco.');
  ricorda(casaId, null);
  return { casaId, attivo: false };
}
