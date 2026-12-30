import { useEffect, useState } from 'react';
import { TestaEmail, CampoEmail, NotaAccesso } from './casa/RiquadroEmail.jsx';

// Il riquadro email della home, lo stesso di /casa. Il modulo dell'account (con la libreria
// di accesso) si scarica solo all'invio: manda il codice, lo verifica qui e poi apre l'app,
// che ritrova città e persone in `sb_stima`.

/** Chi è già entrato, o ha una casa su questo dispositivo, non deve riscrivere l'email. */
function giaDentro() {
  try {
    if (JSON.parse(localStorage.getItem('sb_casa_v1') || 'null')?.casa) return true;
    return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k));
  } catch { return false; }
}
const apriApp = () => { window.location.href = '/casa'; };

export default function EmailHome() {
  const [email, setEmail] = useState('');
  const [occupato, setOccupato] = useState(false);
  const [Account, setAccount] = useState(null);
  const [errore, setErrore] = useState(false);
  const [dentro, setDentro] = useState(false);
  useEffect(() => { setDentro(giaDentro()); }, []);

  async function invia() {
    setErrore(false); setOccupato(true);
    try { const m = await import('./casa/Account.jsx'); setAccount(() => m.default); }
    catch { setErrore(true); setOccupato(false); }
  }

  return (
    <div className="cs-mail ca-acc-in-form">
      {Account ? <Account variante="accesso" emailIniziale={email.trim()} onEntrato={apriApp} />
        : dentro ? (
          <div className="ca-card ca-acc">
            <p className="ca-acc-k">Bentornato</p>
            <h3 className="ca-acc-t">La tua casa è già qui.</h3>
            <p className="ca-muted">Aprila per vedere spese e scadenze.</p>
            <p className="ca-acc-f"><a className="btn btn-ink" href="/casa">Apri la tua casa</a></p>
          </div>
        ) : (
          <div className="ca-card ca-acc">
            <TestaEmail variante="accesso" />
            <CampoEmail variante="accesso" email={email} setEmail={setEmail} onInvio={invia} occupato={occupato} />
            {errore && <p className="ca-acc-err">Connessione assente: riprova tra poco.</p>}
          </div>
        )}
      {!dentro && <NotaAccesso />}
    </div>
  );
}
