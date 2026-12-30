import { useEffect, useMemo, useState } from 'react';
import Account from './Account.jsx';
import CasaDisegno from './CasaDisegno.jsx';
import { Icona } from './ui.jsx';
import { casaEsempio } from '../../casa/esempio.js';
import { vociCosto } from '../../casa/cruscotto.js';
import { stimaCasa } from '../../data/stima-casa.js';
import { TARI } from '../../data/tari.js';
import { ISTAT } from '../../data/energia.js';

// Stessa memoria della stima in home: chi arriva da lì ritrova comune e persone,
// e le domande di "Crea la tua casa" partono già compilate.
const CHIAVE = 'sb_stima';
const salvata = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch { return {}; } };
const vaiEmail = () => document.getElementById('ca-email')?.focus();

/** Le voci della casa disegnata con i dati pubblici per comune e persone. */
function vociStima(st, titolo) {
  const voci = st.voci.map((v) => ({ cat: v.cat, mensile: v.anno / 12, fonte: 'stima', nota: `Stima: ${v.nota}. Fonte: ${v.fonte}.` }));
  if (titolo === 'affitto') voci.push({ cat: 'affitto', mensile: ISTAT.affittoMedio, fonte: 'stima', nota: `Affitto medio in Italia, ISTAT, dati ${ISTAT.anno}.` });
  else if (titolo !== 'proprieta') voci.push({ cat: 'mutuo', mensile: ISTAT.rataMutuoMedia, fonte: 'stima', nota: `Rata media delle famiglie con mutuo in Italia, ISTAT, dati ${ISTAT.anno}.` });
  return voci;
}

/** Ingresso nell'app per chi non ha ancora una casa: la casa di esempio, da toccare,
 *  e accanto il campo email per creare la propria. onEsempio(rotta) apre l'esempio completo. */
export default function Accesso({ onEsempio, emailIniziale, onEmailUsata }) {
  const [q, setQ] = useState(() => ({ citta: '', persone: 3, riscaldamento: 'gas_autonomo', titolo: 'proprieta_mutuo', ...salvata() }));
  const [toccata, setToccata] = useState(false);
  const [uscita, setUscita] = useState(true); // il campo comune non è attivo
  const cambia = (x) => { setToccata(true); setQ((p) => ({ ...p, ...x })); };
  useEffect(() => { if (toccata) try { localStorage.setItem(CHIAVE, JSON.stringify(q)); } catch {} }, [q, toccata]);
  const st = useMemo(() => stimaCasa(q), [q]);
  const mia = !!st.citta || q.persone !== 3 || (toccata && !!q.citta && uscita);
  const voci = useMemo(() => (mia ? vociStima(st, q.titolo) : vociCosto(casaEsempio()).voci), [mia, st, q.titolo]);
  return (
    <section className="ca-acc-in">
      <div className="ca-acc-in-hd">
        <p className="ca-acc-in-k">L'app SoldiBuoni</p>
        <h1 className="display ca-acc-in-t">Tutti i conti della casa, <em>in un posto solo.</em></h1>
      </div>
      <div className="ca-acc-in-casa">
        <div className="ca-acc-in-es">
          <p aria-live="polite">{mia ? <><b>Una casa come la tua{st.citta ? ` a ${st.citta.citta}` : ''}</b>, stima</> : <><b>Casa di esempio</b> con numeri inventati</>}</p>
          <button type="button" className="btn btn-ink ca-sm" onClick={vaiEmail}>Crea la tua</button>
        </div>
        <CasaDisegno key={mia ? 'stima' : 'esempio'} voci={voci} titolo={mia ? q.titolo : 'proprieta_mutuo'} stima={mia} mancanti={mia ? ['internet', 'acqua', 'condominio'] : []} vai={mia ? vaiEmail : onEsempio}
          sotto={<>
        <form className="ca-acc-in-q" onSubmit={(e) => { e.preventDefault(); vaiEmail(); }} aria-label="Come è la tua casa">
          <label><span>La tua città</span>
            <input list="ca-acc-comuni" value={q.citta || ''} placeholder="Scrivi il comune" maxLength={60} autoComplete="address-level2"
              onFocus={() => setUscita(false)} onBlur={() => setUscita(true)} onChange={(e) => cambia({ citta: e.target.value })} />
            <datalist id="ca-acc-comuni">{TARI.map((t) => <option key={t.slug} value={t.citta} />)}</datalist>
          </label>
          <div role="group" aria-label="Persone in casa"><span>Persone</span>
            <p>
              <button type="button" aria-label="Una persona in meno" disabled={q.persone <= 1} onClick={() => cambia({ persone: q.persone - 1 })}>−</button>
              <b className="num" aria-live="polite">{q.persone >= 5 ? '5+' : q.persone}</b>
              <button type="button" aria-label="Una persona in più" disabled={q.persone >= 5} onClick={() => cambia({ persone: q.persone + 1 })}>+</button>
            </p>
          </div>
        </form>
        {q.citta && !st.citta && uscita && <p className="ca-acc-in-nota">Per questo comune non abbiamo la TARI: usiamo la media dei capoluoghi.</p>}
          </>}
          invito={mia
            ? <>Luce, gas e TARI sono stime, mutuo e affitto medie nazionali. <strong>Tocca un piano</strong> per la fonte.</>
            : <>Ogni piano è una spesa, alto quanto pesa sul mese. <strong>Toccane uno</strong> per il dettaglio.</>} />
        <button type="button" className="ca-link" onClick={() => onEsempio('')}>Esplora tutta la casa di esempio →</button>
      </div>
      <div className="ca-acc-in-form">
        <Account variante="accesso" emailIniziale={emailIniziale} onEmailUsata={onEmailUsata} />
        <p className="ca-acc-in-n">Gratis e senza password. Accedendo accetti i <a href="/termini">termini</a> e hai letto la <a href="/privacy">privacy</a>.</p>
      </div>
      <div className="ca-acc-in-come">
        <ol className="ca-acc-in-l">
          <li><span>1</span><p><b>Scrivi l'email</b>Ricevi un codice di 6 cifre e lo inserisci.</p></li>
          <li><span>2</span><p><b>Crei la tua casa</b>Bastano tre domande, e al posto dell'esempio c'è la tua.</p></li>
          <li><span>3</span><p><b>Carichi una bolletta</b>L'app legge importo e scadenza e ti avvisa prima del pagamento.</p></li>
        </ol>
        <button type="button" className="btn btn-line ca-acc-scarica" data-app-apri="ingresso"><Icona nome="telefono" size={18} /> Scarica l'app sul telefono</button>
      </div>
    </section>
  );
}
