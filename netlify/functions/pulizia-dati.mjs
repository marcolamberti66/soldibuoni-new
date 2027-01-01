// ─────────────────────────────────────────────────────────────
// Una volta al mese applica i tempi di conservazione dichiarati
// nell'informativa privacy (punto 5):
// · eventi anonimi d'uso e pagine viste: cancellati dopo 24 mesi;
// · link ai conti di Dividi scaduti: cancellati.
// Richiede su Netlify SUPABASE_SERVICE_ROLE_KEY; se manca, non fa nulla.
// ─────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js';

export default async () => {
  const URL_SB = process.env.PUBLIC_SUPABASE_URL || 'https://wudxegrfbjxwzuzadykh.supabase.co';
  const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SERVICE) {
    console.log('pulizia-dati: manca SUPABASE_SERVICE_ROLE_KEY, salto.');
    return new Response('non configurato', { status: 200 });
  }
  const db = createClient(URL_SB, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
  const limite = new Date();
  limite.setMonth(limite.getMonth() - 24);
  const giorno = limite.toISOString().slice(0, 10);
  const { error, count } = await db.from('eventi').delete({ count: 'exact' }).lt('giorno', giorno);
  if (error) { console.error('pulizia-dati eventi', error.message); return new Response('errore', { status: 500 }); }
  console.log(`pulizia-dati: eventi anteriori al ${giorno} cancellati: ${count ?? 0}`);
  // Pagine viste (migrazione 9): se la tabella non esiste ancora, l'errore si registra e basta.
  const vis = await db.from('visite').delete({ count: 'exact' }).lt('giorno', giorno);
  if (vis.error) console.error('pulizia-dati visite', vis.error.message);
  else console.log(`pulizia-dati: visite anteriori al ${giorno} cancellate: ${vis.count ?? 0}`);
  // Link ai conti scaduti (migrazione 12): non si aprono già più, qui sparisce anche la riga.
  const lk = await db.from('conti_link').delete({ count: 'exact' }).lt('scade_il', new Date().toISOString());
  if (lk.error) console.error('pulizia-dati link dei conti', lk.error.message);
  else console.log(`pulizia-dati: link dei conti scaduti cancellati: ${lk.count ?? 0}`);
  return new Response('ok', { status: 200 });
};

export const config = {
  schedule: '17 3 1 * *', // il 1° di ogni mese alle 3:17 UTC
};
