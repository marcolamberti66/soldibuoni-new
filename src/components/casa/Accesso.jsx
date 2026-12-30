import { useMemo } from 'react';
import Account from './Account.jsx';
import CasaDisegno from './CasaDisegno.jsx';
import { Icona } from './ui.jsx';
import { casaEsempio } from '../../casa/esempio.js';
import { vociCosto } from '../../casa/cruscotto.js';

/** Ingresso nell'app per chi non ha ancora una casa: la casa di esempio, da toccare,
 *  e accanto il campo email per creare la propria. onEsempio(rotta) apre l'esempio completo. */
export default function Accesso({ onEsempio, emailIniziale, onEmailUsata }) {
  const voci = useMemo(() => vociCosto(casaEsempio()).voci, []);
  return (
    <section className="ca-acc-in">
      <div className="ca-acc-in-hd">
        <p className="ca-acc-in-k">L'app SoldiBuoni</p>
        <h1 className="display ca-acc-in-t">Tutti i conti della casa, <em>in un posto solo.</em></h1>
      </div>
      <div className="ca-acc-in-casa">
        <div className="ca-acc-in-es">
          <p><b>Casa di esempio</b> con numeri inventati</p>
          <button type="button" className="btn btn-ink ca-sm" onClick={() => document.getElementById('ca-email')?.focus()}>Crea la tua</button>
        </div>
        <CasaDisegno voci={voci} titolo="proprieta_mutuo" vai={onEsempio}
          invito={<>Ogni piano è una spesa, alto quanto pesa sul mese. <strong>Toccane uno</strong> per il dettaglio.</>} />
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
