// ─────────────────────────────────────────────────────────────
// Ogni lunedì alle 5:45 UTC prova a leggere ogni tabella del database vero come farebbe un estraneo
// senza accesso. Se una risponde, o se il controllo non riesce, manda un'email agli amministratori.
// Non legge né scrive dati degli utenti: chiede zero righe e guarda solo se la richiesta viene rifiutata.
// Non prova cosa vede un utente registrato nella casa di un altro: quello lo fa, su una copia vuota,
// scripts/sicurezza-db/prova.sh.
// Richiede su Netlify SUPABASE_SERVICE_ROLE_KEY e BREVO_API_KEY, già usate dall'email del lunedì.
// ─────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js';
import { inviaEmail } from '../../src/casa/invio.js';
import { TABELLE_ATTESE, giudica, tabelleDa } from '../../src/lib/controllo-accessi.js';

export default async () => {
  const URL_SB = process.env.PUBLIC_SUPABASE_URL || 'https://wudxegrfbjxwzuzadykh.supabase.co';
  const PUBBLICA = process.env.PUBLIC_SUPABASE_KEY || 'sb_publishable_Bli_DiK4Irtz_ryD7Bi8ig_Wne9-zwi';
  const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const BREVO = process.env.BREVO_API_KEY;
  if (!SERVICE || !BREVO) {
    console.log('controllo-sicurezza: manca SUPABASE_SERVICE_ROLE_KEY o BREVO_API_KEY, salto.');
    return new Response('non configurato', { status: 200 });
  }
  const chiedi = (percorso, chiave) => fetch(`${URL_SB}/rest/v1/${percorso}`, { headers: { apikey: chiave }, signal: AbortSignal.timeout(8000) });

  // Elenco delle tabelle esposte: se non arriva si controllano quelle note.
  let tabelle = TABELLE_ATTESE, elencoLetto = false;
  try {
    const r = await chiedi('', SERVICE);
    if (r.ok) { tabelle = tabelleDa(await r.json()); elencoLetto = true; }
  } catch (e) { console.error('controllo-sicurezza elenco', e.message); }

  const esiti = await Promise.all(tabelle.map(async (t) => {
    try { return [t, giudica((await chiedi(`${encodeURIComponent(t)}?select=*&limit=0`, PUBBLICA)).status)]; }
    catch { return [t, 'non verificata']; }
  }));
  // Controprova: una funzione pubblica (l'altra è conti_da_link) deve rispondere. Se non lo fa la chiave non è valida e i rifiuti qui sopra non provano nulla.
  try { if (!(await chiedi('rpc/invito_valido?p_codice=AAAAAAAA', PUBBLICA)).ok) esiti.push(['chiave pubblica', 'non verificata']); }
  catch { esiti.push(['chiave pubblica', 'non verificata']); }
  const aperte = esiti.filter(([, e]) => e === 'aperta').map(([t]) => t);
  const dubbie = esiti.filter(([, e]) => e === 'non verificata').map(([t]) => t);
  const riassunto = { controllate: tabelle.length, elencoLetto, aperte, dubbie };
  console.log('controllo-sicurezza', JSON.stringify(riassunto));
  if (!aperte.length && !dubbie.length) return new Response(JSON.stringify(riassunto), { status: 200 });

  const testo = aperte.length
    ? `Il controllo settimanale ha trovato tabelle del database che rispondono a chi non ha fatto l'accesso: ${aperte.join(', ')}.\n\nPuò essere un permesso aperto per errore. Segna l'ora in cui leggi questa email, non cancellare nulla e apri subito una chat del progetto con questo testo. La procedura è in ops/VIOLAZIONI.md.`
    : `Il controllo settimanale sugli accessi al database non è riuscito per: ${dubbie.join(', ')}.\n\nNon vuol dire che ci sia un problema: il database poteva essere spento o lento. Se ricevi questa email due settimane di fila, segnalalo in una chat del progetto.`;
  const db = createClient(URL_SB, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: admin, error } = await db.from('amministratori').select('user_id');
  if (error) { console.error('controllo-sicurezza', error.message); return new Response('errore', { status: 500 }); }
  for (const a of admin || []) {
    try {
      const { data: u } = await db.auth.admin.getUserById(a.user_id);
      if (!u?.user?.email) continue;
      await inviaEmail({
        apiKey: BREVO, a: u.user.email, mittente: process.env.SENDER_EMAIL, tag: 'controllo-sicurezza',
        oggetto: aperte.length ? 'SoldiBuoni: URGENTE, dati del database accessibili senza accesso' : 'SoldiBuoni: controllo di sicurezza non riuscito',
        testo, html: testo.split('\n').filter(Boolean).map((r) => `<p>${r}</p>`).join(''),
      });
    } catch (e) { console.error('controllo-sicurezza email', e.message); }
  }
  return new Response(JSON.stringify(riassunto), { status: 200 });
};

export const config = { schedule: '45 5 * * 1' };
