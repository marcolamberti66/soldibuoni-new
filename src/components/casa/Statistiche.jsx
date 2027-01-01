import { useEffect, useMemo, useState } from 'react';
import { sb } from '../../casa/sync.js';

// Pagina riservata: legge gli eventi anonimi tramite funzioni del database
// che rispondono solo agli account presenti nella tabella "amministratori".

const FASCE = [['giorno0', 'Primo giorno'], ['g1-7', 'Da 1 a 7 giorni'], ['g8-30', 'Da 8 a 30 giorni'], ['g31-90', 'Da 1 a 3 mesi'], ['g90+', 'Oltre 3 mesi']];
const COLONNE = [
  ['controllo', 'Controlli bolletta'], ['controllo_casa', 'Da controllo a casa'],
  ['apertura', 'Aperture'], ['ritorni', 'Di chi torna'], ['app', 'Da app'], ['onboarding', 'Nuove case'], ['invito_accettato', 'Case condivise'], ['sezione_condivisa', 'Sezioni condivise'], ['dividi_attivato', 'Conti avviati'], ['spesa_divisa', 'Spese divise'],
  ['bolletta_letta', 'Bollette lette'], ['bolletta_errore', 'Letture fallite'], ['account', 'Accessi'], ['push_attivate', 'Notifiche attivate'],
];
const n0 = (n) => (n || 0).toLocaleString('it-IT');
const pct = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—');

function lunedi(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
const dataBreve = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });

export default function Statistiche() {
  const [stato, setStato] = useState('carico');
  const [righe, setRighe] = useState([]);
  const [totali, setTotali] = useState({});
  const [visite, setVisite] = useState(null);

  useEffect(() => {
    (async () => {
      const { data: s } = await sb().auth.getSession();
      if (!s.session) return setStato('anonimo');
      const [ev, tot, vis] = await Promise.all([sb().rpc('statistiche', { giorni: 120 }), sb().rpc('statistiche_totali'), sb().rpc('statistiche_visite', { giorni: 120 })]);
      if (ev.error || tot.error) return setStato('errore');
      // Le visite arrivano con la migrazione 9: se non è ancora eseguita, il resto della pagina funziona.
      setVisite(vis.error ? false : vis.data || []);
      if (!tot.data?.length) return setStato('negato');
      setRighe(ev.data || []);
      setTotali(Object.fromEntries(tot.data.map((r) => [r.voce, Number(r.n)])));
      setStato('ok');
    })().catch(() => setStato('errore'));
  }, []);

  const calcolo = useMemo(() => {
    const oggi = new Date().toISOString().slice(0, 10);
    const da = (g) => new Date(Date.now() - g * 86400000).toISOString().slice(0, 10);
    const somma = (filtro) => righe.filter(filtro).reduce((t, r) => t + Number(r.n), 0);
    const ultimi = (g, nome, extra = () => true) => somma((r) => r.giorno > da(g) && r.nome === nome && extra(r));

    const settimane = new Map();
    for (const r of righe) {
      const k = lunedi(r.giorno);
      const s = settimane.get(k) || {};
      const n = Number(r.n);
      s[r.nome] = (s[r.nome] || 0) + n;
      if (r.nome === 'apertura') {
        if (r.dettaglio && !r.dettaglio.startsWith('giorno0')) s.ritorni = (s.ritorni || 0) + n;
        if (r.dettaglio?.includes('·app')) s.app = (s.app || 0) + n;
      }
      settimane.set(k, s);
    }
    const fasce = FASCE.map(([k, l]) => [l, ultimi(30, 'apertura', (r) => r.dettaglio?.startsWith(k))]);
    const maxFascia = Math.max(1, ...fasce.map((f) => f[1]));
    const imbuto = [
      ['Controlli bolletta', ultimi(30, 'controllo')],
      ['Nuove case', ultimi(30, 'onboarding')],
      ['Bollette lette', ultimi(30, 'bolletta_letta')],
      ['Accessi con email', ultimi(30, 'account')],
      ['Notifiche attivate', ultimi(30, 'push_attivate')],
    ];
    // Diffusione (strategia, mese 1): quanto il prodotto porta nuove persone.
    const host = new Map();
    for (const r of righe) if (r.nome === 'widget_tari' && r.giorno > da(30)) { const h = (r.dettaglio || '').split('·')[1] || '?'; host.set(h, (host.get(h) || 0) + Number(r.n)); }
    const diffusione = [
      ['Inviti mandati dai conti di Dividi', ultimi(30, 'invito_creato', (r) => r.dettaglio === 'dividi')],
      ['Inviti accettati dai conti di Dividi', ultimi(30, 'invito_accettato', (r) => r.dettaglio === 'dividi')],
      ['Inviti alla casa, tutti', ultimi(30, 'invito_creato')],
      ['Conti di Dividi mandati con il link', ultimi(30, 'dividi_link', (r) => r.dettaglio !== 'senza_link')],
      ['Conti di Dividi aperti dal link', ultimi(30, 'dividi_link_aperto')],
      ['Link in sola lettura creati dall\'app', ultimi(30, 'conti_link_creato')],
      ['Immagini del controllo bolletta condivise', ultimi(30, 'immagine_condivisa', (r) => !r.dettaglio?.endsWith('annullato'))],
      ['Visualizzazioni del widget TARI', ultimi(30, 'widget_tari')],
    ];
    // Funzioni: quante volte si apre ogni schermata (una per sessione) e quanto si usano gli strumenti nuovi.
    const schermate = new Map();
    for (const r of righe) if (r.nome === 'schermata' && r.giorno > da(30)) schermate.set(r.dettaglio || '?', (schermate.get(r.dettaglio || '?') || 0) + Number(r.n));
    const funzioni = [
      ['Documenti diversi dalle bollette letti e confermati', ultimi(30, 'spesa_letta')],
      ['Voci aggiunte al registro della casa', ultimi(30, 'registro_voce')],
      ['Lettere copiate o aperte nell\'email', ultimi(30, 'lettera')],
      ['Gesti guardati in Quanto costa davvero', ultimi(30, 'quanto_costa')],
      ...[...schermate.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => [`Schermata ${k}`, n]),
    ];
    const siti = [...host.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    return {
      diffusione, siti, funzioni,
      oggi,
      aperture7: ultimi(7, 'apertura'),
      ritorni7: ultimi(7, 'apertura', (r) => r.dettaglio && !r.dettaglio.startsWith('giorno0')),
      app30: ultimi(30, 'apertura', (r) => r.dettaglio?.includes('·app')),
      aperture30: ultimi(30, 'apertura'),
      bollette30: ultimi(30, 'bolletta_letta'),
      errori30: ultimi(30, 'bolletta_errore'),
      settimane: [...settimane.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12),
      fasce, maxFascia, imbuto,
    };
  }, [righe]);

  const pv = useMemo(() => {
    if (!visite) return null;
    const oggi = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
    const da = (g) => new Date(Date.now() - g * 86400000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
    const somma = (filtro) => visite.filter(filtro).reduce((t, r) => t + Number(r.n), 0);
    const classifica = (campo, g, quante) => {
      const m = new Map();
      for (const r of visite) if (r.giorno > da(g)) m.set(r[campo], (m.get(r[campo]) || 0) + Number(r.n));
      return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, quante);
    };
    const giorni = [];
    for (let i = 0; i < 14; i++) { const g = da(i); giorni.push([g, somma((r) => r.giorno === g)]); }
    return {
      oggi: somma((r) => r.giorno === oggi),
      g7: somma((r) => r.giorno > da(7)),
      g30: somma((r) => r.giorno > da(30)),
      esterne30: somma((r) => r.giorno > da(30) && r.fonte !== 'interno'),
      giorni, maxGiorno: Math.max(1, ...giorni.map((g) => g[1])),
      pagine: classifica('pagina', 30, 15),
      fonti: classifica('fonte', 30, 10),
    };
  }, [visite]);

  if (stato === 'carico') return <div className="st-vuoto" aria-busy="true">Carico…</div>;
  if (stato === 'anonimo') return <div className="st-vuoto"><p>Accedi prima da <a href="/casa#/casa">SoldiBuoni</a> con l'account del proprietario, poi torna qui.</p></div>;
  if (stato === 'negato') return <div className="st-vuoto"><p>Questo account non è abilitato a vedere le statistiche.</p></div>;
  if (stato === 'errore') return <div className="st-vuoto"><p>Lettura non riuscita. Controlla che la migrazione 2 sia stata eseguita su Supabase.</p></div>;

  const c = calcolo;
  return (
    <div className="st">
      <div className="st-kpi">
        <div><span>Aperture, 7 giorni</span><b className="num">{n0(c.aperture7)}</b><small>{pct(c.ritorni7, c.aperture7)} da chi torna</small></div>
        <div><span>Da app installata, 30 giorni</span><b className="num">{pct(c.app30, c.aperture30)}</b><small>{n0(c.app30)} su {n0(c.aperture30)}</small></div>
        <div><span>Bollette lette, 30 giorni</span><b className="num">{n0(c.bollette30)}</b><small>{c.errori30 ? (c.errori30 === 1 ? '1 lettura fallita' : `${n0(c.errori30)} letture fallite`) : 'nessuna lettura fallita'}</small></div>
        <div><span>Account in totale</span><b className="num">{n0(totali.account)}</b><small>{n0(totali.case)} case sincronizzate</small></div>
      </div>

      <section className="st-vis">
        <h2 className="st-h">Pagine viste <small>sito e app, tutte le visite, senza cookie</small></h2>
        {pv ? (
          <>
            <div className="st-kpi">
              <div><span>Oggi</span><b className="num">{n0(pv.oggi)}</b><small>dalla mezzanotte, ora italiana</small></div>
              <div><span>7 giorni</span><b className="num">{n0(pv.g7)}</b><small>pagine viste</small></div>
              <div><span>30 giorni</span><b className="num">{n0(pv.g30)}</b><small>pagine viste</small></div>
              <div><span>Ingressi, 30 giorni</span><b className="num">{n0(pv.esterne30)}</b><small>arrivi da fuori o diretti, non da un'altra pagina del sito</small></div>
            </div>
            <div className="st-due">
              <section>
                <h3 className="st-h">Ultimi 14 giorni</h3>
                <ul className="st-barre">
                  {pv.giorni.map(([g, v]) => (
                    <li key={g}><span>{dataBreve(g)}</span><i><em style={{ width: (v / pv.maxGiorno) * 100 + '%' }} /></i><b className="num">{n0(v)}</b></li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="st-h">Da dove arrivano <small>ultimi 30 giorni</small></h3>
                <ul className="st-barre st-diff-l">
                  {pv.fonti.length ? pv.fonti.map(([f, v]) => <li key={f}><span>{f}</span><b className="num">{n0(v)}</b></li>) : <li><span>Ancora nessuna visita registrata.</span></li>}
                </ul>
                <h3 className="st-h st-h-sotto">Pagine più viste <small>ultimi 30 giorni</small></h3>
                <ul className="st-barre st-diff-l">
                  {pv.pagine.map(([p, v]) => <li key={p}><span><a href={p}>{p}</a></span><b className="num">{n0(v)}</b></li>)}
                </ul>
              </section>
            </div>
            <p className="st-nota">Ogni riga è una pagina aperta, non una persona: chi apre tre pagine conta tre volte. "Diretto" vuol dire senza sito di provenienza (link digitato, preferiti, app, alcune app di messaggistica); "interno" è il passaggio da una pagina all'altra di SoldiBuoni. Crawler, test automatici e deploy di prova non sono contati.</p>
          </>
        ) : (
          <p className="st-nota">Il conteggio delle pagine viste parte dopo la migrazione 9 su Supabase (supabase/migrazione-9-visite.sql).</p>
        )}
      </section>

      <div className="st-due">
        <section>
          <h2 className="st-h">Chi apre l'app, per anzianità <small>ultimi 30 giorni</small></h2>
          <ul className="st-barre">
            {c.fasce.map(([l, v]) => (
              <li key={l}><span>{l}</span><i><em style={{ width: (v / c.maxFascia) * 100 + '%' }} /></i><b className="num">{n0(v)}</b></li>
            ))}
          </ul>
          <p className="st-nota">Le aperture oltre il primo giorno sono il segnale che conta: vuol dire che l'app viene ripresa in mano.</p>
        </section>
        <section>
          <h2 className="st-h">Dal primo uso all'abitudine <small>ultimi 30 giorni</small></h2>
          <ol className="st-imbuto">
            {c.imbuto.map(([l, v], i) => (
              <li key={l}><span className="st-imbuto-n">{['I', 'II', 'III', 'IV', 'V'][i]}</span><span>{l}</span><b className="num">{n0(v)}</b></li>
            ))}
          </ol>
          <p className="st-nota">Totali: {n0(totali.documenti)} documenti, {n0(totali.spese_fisse)} spese fisse, {n0(totali.email_lunedi)} iscritti all'email del lunedì, {n0(totali.dispositivi_push)} dispositivi con notifiche.</p>
        </section>
      </div>

      <section className="st-diff">
        <h2 className="st-h">Diffusione <small>ultimi 30 giorni</small></h2>
        <ul className="st-barre st-diff-l">
          {c.diffusione.map(([l, v]) => <li key={l}><span>{l}</span><b className="num">{n0(v)}</b></li>)}
        </ul>
        <p className="st-nota">{c.siti.length ? 'Siti che mostrano il widget: ' + c.siti.map(([h, n]) => `${h} (${n0(n)})`).join(', ') + '.' : 'Nessun sito mostra ancora il widget TARI.'} Questi conteggi partono dopo la migrazione 6 su Supabase.</p>
      </section>

      <section className="st-diff">
        <h2 className="st-h">Funzioni <small>ultimi 30 giorni</small></h2>
        <ul className="st-barre st-diff-l">
          {c.funzioni.map(([l, v]) => <li key={l}><span>{l}</span><b className="num">{n0(v)}</b></li>)}
        </ul>
        <p className="st-nota">Questi conteggi partono dopo la migrazione 8 su Supabase.</p>
      </section>

      <h2 className="st-h">Settimana per settimana</h2>
      <div className="st-tab-wrap">
        <table className="st-tab">
          <thead><tr><th>Settimana</th>{COLONNE.map(([k, l]) => <th key={k}>{l}</th>)}</tr></thead>
          <tbody>
            {c.settimane.length ? c.settimane.map(([k, s]) => (
              <tr key={k}><td>dal {dataBreve(k)}</td>{COLONNE.map(([kk]) => <td key={kk} className="num">{s[kk] ? n0(s[kk]) : '·'}</td>)}</tr>
            )) : <tr><td colSpan={COLONNE.length + 1} className="st-nota">Ancora nessun evento registrato.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="st-nota">Conteggi anonimi senza cookie né identificativi: ogni riga è un evento, non una persona. Le visite da computer di sviluppo e dai test automatici non sono contate.</p>
    </div>
  );
}
