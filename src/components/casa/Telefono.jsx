import { useEffect, useState } from 'react';
import { useAccount } from '../../casa/sync.js';
import { ambiente, useInstallazione, installa, apriScaricaApp, statoPush, attivaPush, disattivaPush, provaPush, conta } from '../../casa/dispositivo.js';
import { Icona } from './ui.jsx';

/** Scheda nella sezione Casa: app installata e notifiche push. */
export function SchedaTelefono() {
  const a = ambiente();
  const acc = useAccount();
  const inst = useInstallazione();
  const [push, setPush] = useState(null);
  const [occupato, setOccupato] = useState(false);
  const [msg, setMsg] = useState(null);

  const aggiornaStato = () => statoPush().then(setPush).catch(() => setPush('non-supportate'));
  useEffect(() => { aggiornaStato(); }, [acc.utente?.id]);

  const esegui = async (fn, ok) => {
    setMsg(null); setOccupato(true);
    try { await fn(); if (ok) setMsg(ok); }
    catch (e) { setMsg(e.message || 'Operazione non riuscita.'); }
    finally { setOccupato(false); aggiornaStato(); }
  };

  const etichettaStato = a.standalone ? 'Installata' : inst === 'installata' ? 'Installata' : 'Dal browser';

  return (
    <div className="ca-card ca-tel">
      <p className="ca-acc-k">Telefono</p>
      <h3 className="ca-acc-t">L'app, e un avviso quando serve.</h3>

      <div className="ca-tel-riga">
        <span className="ca-tel-ico"><Icona nome="telefono" size={20} /></span>
        <span className="ca-tel-main">
          <strong>App sul telefono</strong>
          <small className="ca-muted">{a.standalone
            ? 'Stai usando l\'app installata. Si aggiorna da sola.'
            : 'Un\'icona sulla Home, si apre a schermo intero e funziona anche senza rete.'}</small>
        </span>
        {a.standalone || inst === 'installata'
          ? <span className="ca-pill ok">{etichettaStato}</span>
          : <button className="btn btn-ink btn-sm" onClick={() => (inst === 'pronta' ? esegui(installa) : apriScaricaApp('telefono'))}>Scarica</button>}
      </div>

      <div className="ca-tel-riga">
        <span className="ca-tel-ico"><Icona nome="campanella" size={20} /></span>
        <span className="ca-tel-main">
          <strong>Notifiche</strong>
          <small className="ca-muted">{
            push === 'serve-app' ? 'Su iPhone arrivano solo dall\'app installata sulla Home.'
            : push === 'non-supportate' ? 'Questo browser non supporta le notifiche. Usa l\'email del lunedì.'
            : push === 'bloccate' ? 'Bloccate nelle impostazioni del telefono: riattivale lì per SoldiBuoni.'
            : !acc.utente ? 'Serve l\'accesso con email: le notifiche partono dai dati salvati nel tuo account.'
            : push === 'attive' ? 'Attive su questo dispositivo. Al massimo una al giorno, alle 8.'
            : 'Il giorno delle scadenze, due giorni prima dei pagamenti da fare a mano, un mese prima della fine delle offerte.'
          }</small>
        </span>
        {push === 'serve-app'
          ? <button className="btn btn-line btn-sm" onClick={() => apriScaricaApp('telefono')}>Installa</button>
          : acc.utente && (push === 'spente' || push === 'attive')
            ? (
              <label className="ca-switch" aria-label="Notifiche su questo dispositivo">
                <input type="checkbox" checked={push === 'attive'} disabled={occupato}
                  onChange={(e) => esegui(e.target.checked ? attivaPush : disattivaPush, e.target.checked ? 'Notifiche attive su questo dispositivo.' : 'Notifiche disattivate su questo dispositivo.')} />
                <span aria-hidden="true" />
              </label>
            ) : null}
      </div>

      {push === 'attive' && acc.utente && (
        <div className="ca-data-act">
          <button className="btn btn-line" disabled={occupato} onClick={() => esegui(provaPush, 'Notifica inviata: dovrebbe arrivare entro pochi secondi.')}>
            {occupato ? 'Invio…' : 'Mandami una notifica di prova'}
          </button>
        </div>
      )}
      {msg && <p className="ca-muted small" style={{ marginTop: 12 }} role="status">{msg}</p>}
    </div>
  );
}
