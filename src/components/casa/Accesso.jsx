import { useEffect, useMemo, useState } from 'react';
import Account from './Account.jsx';
import { NotaAccesso } from './RiquadroEmail.jsx';
import CasaDisegno from './CasaDisegno.jsx';
import ComeLaTua from './ComeLaTua.jsx';
import { Icona } from './ui.jsx';
import { ambiente } from '../../casa/dispositivo.js';
import { casaEsempio } from '../../casa/esempio.js';
import { vociCosto } from '../../casa/cruscotto.js';
import { stimaCasa } from '../../data/stima-casa.js';
import { ISTAT } from '../../data/energia.js';
import { DESCRITTORE } from '../../data/marchio.js';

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
  // Dall'app installata si arriva per entrare: il campo email viene prima della casa di esempio.
  const installata = ambiente().standalone;
  const modulo = (
      <div className="ca-acc-in-form">
        <Account variante="accesso" emailIniziale={emailIniziale} onEmailUsata={onEmailUsata} />
        <NotaAccesso />
      </div>
  );
  return (
    <section className="ca-acc-in">
      <div className="ca-acc-in-hd">
        <p className="ca-acc-in-k">{installata ? `SoldiBuoni, ${DESCRITTORE.toLowerCase()}` : 'L\'app SoldiBuoni'}</p>
        <h1 className="display ca-acc-in-t">Tutti i conti della casa, <em>in un posto solo.</em></h1>
      </div>
      {installata && modulo}
      <div className="ca-acc-in-casa">
        <div className="ca-acc-in-es">
          <p aria-live="polite">{mia ? <><b>Una casa come la tua{st.citta ? ` a ${st.citta.citta}` : ''}</b>, stima</> : <><b>Casa di esempio</b> con numeri inventati</>}</p>
          <button type="button" className="btn btn-ink ca-sm" onClick={vaiEmail}>Crea la tua</button>
        </div>
        <CasaDisegno key={mia ? 'stima' : 'esempio'} voci={voci} titolo={mia ? q.titolo : 'proprieta_mutuo'} stima={mia} mancanti={mia ? ['internet', 'acqua', 'condominio'] : []} vai={mia ? vaiEmail : onEsempio}
          sotto={<>
        <ComeLaTua q={q} cambia={cambia} onInvio={vaiEmail} onDentro={(x) => setUscita(!x)} />
        {q.citta && !st.citta && uscita && <p className="ca-acc-in-nota">Per questo comune non abbiamo la TARI: usiamo la media dei capoluoghi.</p>}
          </>}
          invito={mia
            ? <>Luce, gas e TARI sono stime, mutuo e affitto medie nazionali. <strong>Tocca un piano</strong> per la fonte.</>
            : <>Ogni piano è una spesa, alto quanto pesa sul mese. <strong>Toccane uno</strong> per il dettaglio.</>} />
        <button type="button" className="ca-link" onClick={() => onEsempio('')}>Esplora tutta la casa di esempio →</button>
      </div>
      {!installata && modulo}
      <div className="ca-acc-in-come">
        <ol className="ca-acc-in-l">
          <li><span>1</span><p><b>Scrivi l'email</b>Ricevi un codice di 6 cifre e lo inserisci.</p></li>
          <li><span>2</span><p><b>Crei la tua casa</b>Bastano tre domande, e al posto dell'esempio c'è la tua.</p></li>
          <li><span>3</span><p><b>Carichi una bolletta</b>L'app legge importo e scadenza e ti avvisa prima del pagamento.</p></li>
        </ol>
        {!installata && <button type="button" className="btn btn-line ca-acc-scarica" data-app-apri="ingresso"><Icona nome="telefono" size={18} /> Scarica l'app sul telefono</button>}
      </div>
    </section>
  );
}
