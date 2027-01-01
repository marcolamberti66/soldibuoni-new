import { useEffect, useMemo, useState } from 'react';
import { pareggio, euro } from '../casa/conti.js';

// Conti di Dividi aperti da un link, senza account (/conti#<codice>).
// Il codice resta nell'indirizzo, così la pagina si può ricaricare o passare dal browser di WhatsApp a
// quello del telefono: la parte dopo # non arriva al sito, e qui Google Analytics non si carica.
// Si chiama il database con fetch per non scaricare tutta la libreria di Supabase.
const URL_SB = import.meta.env.PUBLIC_SUPABASE_URL || 'https://wudxegrfbjxwzuzadykh.supabase.co';
const KEY = import.meta.env.PUBLIC_SUPABASE_KEY || 'sb_publishable_Bli_DiK4Irtz_ryD7Bi8ig_Wne9-zwi';
const codiceQui = () => (/^#([0-9a-f]{32})$/.exec(location.hash) || [])[1] || null;
const fmt = (c) => euro(c).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

async function leggi(codice) {
  const r = await fetch(`${URL_SB}/rest/v1/rpc/conti_da_link`, {
    method: 'POST', cache: 'no-store', referrerPolicy: 'no-referrer',
    headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_codice: codice }),
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export default function ContiLink() {
  const [codice, setCodice] = useState(codiceQui);
  const [st, setSt] = useState({ fase: codice ? 'carica' : 'senza' });

  const carica = (c) => leggi(c)
    .then((d) => setSt(d ? { fase: 'ok', d } : { fase: 'chiuso' }))
    // Se i conti sono già a schermo, una rete che cade non li toglie.
    .catch(() => setSt((x) => (x.fase === 'ok' ? { ...x, vecchio: true } : { fase: 'errore' })));

  useEffect(() => {
    // Il collegamento "Vai al contenuto" cambia il frammento: conta solo un codice valido.
    const suHash = () => { const c = codiceQui(); if (c) { setSt({ fase: 'carica' }); setCodice(c); } };
    window.addEventListener('hashchange', suHash);
    return () => window.removeEventListener('hashchange', suHash);
  }, []);
  useEffect(() => {
    if (!codice) return;
    carica(codice);
    const torna = () => { if (document.visibilityState === 'visible') carica(codice); };
    document.addEventListener('visibilitychange', torna);
    return () => document.removeEventListener('visibilitychange', torna);
  }, [codice]);

  // Le persone arrivano in ordine di id: con chiavi nello stesso ordine i passaggi sono quelli dell'app.
  const persone = useMemo(() => (st.d?.persone || []).map((p, i) => ({ ...p, id: String(i).padStart(3, '0') })), [st.d]);
  const passaggi = useMemo(() => pareggio(Object.fromEntries(persone.map((p) => [p.id, p.saldo]))), [persone]);
  const nome = (id) => persone.find((p) => p.id === id)?.nome || '';

  if (st.fase === 'carica') return <div className="cl-box cl-attesa" aria-busy="true"><p role="status">Leggo i conti…</p></div>;
  if (st.fase !== 'ok') {
    const [t, s] = {
      senza: ['Qui manca il codice dei conti.', 'Apri il link dal messaggio che hai ricevuto: l\'indirizzo deve essere completo.'],
      chiuso: ['Questo link non è attivo.', 'È scaduto, è stato spento o l\'indirizzo non è completo. Chiedine uno nuovo a chi te l\'ha mandato.'],
      errore: ['Non riesco a leggere i conti.', 'Controlla la connessione e riprova.'],
    }[st.fase];
    return (
      <div className="cl-box" role="alert">
        <h2 className="cl-t">{t}</h2>
        <p>{s}</p>
        {st.fase === 'errore' && <button type="button" className="btn btn-ink" onClick={() => { setSt({ fase: 'carica' }); carica(codice); }}>Riprova</button>}
      </div>
    );
  }
  return (
    <div className="cl">
      <section className="cl-box cl-scuro" aria-labelledby="cl-p">
        <h2 id="cl-p" className="cl-k">Per mettersi in pari</h2>
        {passaggi.length ? (
          <ul className="cl-pass">
            {passaggi.map((p, i) => <li key={i}><span><b>{nome(p.da)}</b> dà a <b>{nome(p.a)}</b></span><b className="num">{fmt(Math.round(p.importo * 100))}</b></li>)}
          </ul>
        ) : <p className="cl-pari">Siete in pari.</p>}
      </section>
      <section className="cl-box" aria-labelledby="cl-s">
        <h2 id="cl-s" className="cl-k">Saldi</h2>
        <ul className="cl-saldi">
          {persone.map((p) => (
            <li key={p.id}><span>{p.nome}</span><span className={'num' + (p.saldo > 0 ? ' pos' : p.saldo < 0 ? ' neg' : '')}>{p.saldo === 0 ? 'in pari' : (p.saldo > 0 ? 'riceve ' : 'deve ') + fmt(Math.abs(p.saldo))}</span></li>
          ))}
        </ul>
      </section>
      {st.vecchio && <p className="cl-nota" role="status">Connessione assente: questi sono i conti dell'ultima lettura.</p>}
      <p className="cl-nota">Il link vale fino al {new Date(st.d.scade_il).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}, salvo che venga spento prima. Per il dettaglio di una spesa chiedi a chi te l'ha mandato.</p>
    </div>
  );
}
