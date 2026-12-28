// ─────────────────────────────────────────────────────────────
// Ogni lunedì alle 5:30 UTC conta le visite arrivate dai motori di ricerca negli ultimi 7 giorni
// e le confronta con le quattro settimane prima. Se crollano manda un'email agli amministratori.
// Serve a non scoprire un crollo settimane dopo, come a dicembre 2026.
// Legge solo conteggi dalla tabella "visite" (nessun dato personale). Vede le visite, non le
// impressioni: quelle stanno solo in Search Console.
// Richiede su Netlify SUPABASE_SERVICE_ROLE_KEY e BREVO_API_KEY, già usate dall'email del lunedì.
// ─────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js';
import { inviaEmail } from '../../src/casa/invio.js';
import { valutaVisite } from '../../src/lib/allarme-visite.js';

const MOTORI = ['google', 'bing', 'duckduckgo', 'yahoo', 'ecosia'];
const giornoMeno = (n) => new Date(Date.now() - n * 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });

export default async () => {
  const URL_SB = process.env.PUBLIC_SUPABASE_URL || 'https://wudxegrfbjxwzuzadykh.supabase.co';
  const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const BREVO = process.env.BREVO_API_KEY;
  if (!SERVICE || !BREVO) {
    console.log('controllo-visite: manca SUPABASE_SERVICE_ROLE_KEY o BREVO_API_KEY, salto.');
    return new Response('non configurato', { status: 200 });
  }
  const db = createClient(URL_SB, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
  const filtro = MOTORI.map((m) => `fonte.ilike.*${m}.*`).join(',');

  // Settimane complete, da ieri all'indietro: [ultima, -1, -2, -3, -4].
  const settimane = [];
  for (let s = 0; s < 5; s++) {
    const { count, error } = await db.from('visite').select('id', { count: 'exact', head: true })
      .or(filtro).gte('giorno', giornoMeno(7 * s + 7)).lte('giorno', giornoMeno(7 * s + 1));
    if (error) { console.error('controllo-visite', error.message); return new Response('errore', { status: 500 }); }
    settimane.push(count ?? 0);
  }
  const esito = valutaVisite(settimane);
  console.log(`controllo-visite: motori di ricerca per settimana ${settimane.join(', ')}; crollo ${esito.crollo}`);
  if (!esito.crollo) return new Response(JSON.stringify(esito), { status: 200 });

  const media = Math.round(esito.media);
  const testo = `Dai motori di ricerca sono arrivate ${esito.ultima} visite negli ultimi 7 giorni, contro una media di ${media} a settimana nelle quattro prima.\n\nPrima di cambiare qualcosa sul sito controlla in Search Console le impressioni giorno per giorno, le azioni manuali e la pagina Indicizzazione.\nDettaglio delle visite: https://soldibuoni.it/statistiche`;
  const { data: admin, error: errAdmin } = await db.from('amministratori').select('user_id');
  if (errAdmin) { console.error('controllo-visite', errAdmin.message); return new Response('errore', { status: 500 }); }
  for (const a of admin || []) {
    try {
      const { data: u } = await db.auth.admin.getUserById(a.user_id);
      if (!u?.user?.email) continue;
      await inviaEmail({
        apiKey: BREVO, a: u.user.email, mittente: process.env.SENDER_EMAIL, tag: 'controllo-visite',
        oggetto: `SoldiBuoni: visite dai motori di ricerca in calo (${esito.ultima} contro ${media})`,
        testo, html: testo.split('\n').filter(Boolean).map((r) => `<p>${r}</p>`).join(''),
      });
    } catch (e) { console.error('controllo-visite email', e.message); }
  }
  return new Response(JSON.stringify(esito), { status: 200 });
};

export const config = { schedule: '30 5 * * 1' };
