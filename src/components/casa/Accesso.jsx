import Account from './Account.jsx';
import { Icona } from './ui.jsx';

/** Ingresso nell'app per chi non ha ancora una casa: si parte dall'email, senza password.
 *  La casa di esempio viene dopo e in secondo piano. */
export default function Accesso({ onEsempio }) {
  return (
    <section className="ca-acc-in">
      <div className="ca-acc-in-hd">
        <p className="ca-acc-in-k">L'app SoldiBuoni</p>
        <h1 className="display ca-acc-in-t">Tutti i conti della casa,<br /><em>in un posto solo.</em></h1>
      </div>
      <div className="ca-acc-in-form">
        <Account variante="accesso" />
        <p className="ca-acc-in-n">Gratis e senza password. Accedendo accetti i <a href="/termini">termini</a> e hai letto la <a href="/privacy">privacy</a>.</p>
        {onEsempio && (
          <div className="ca-acc-es">
            <p><b>Vuoi vederla prima?</b> C'è una casa di esempio con numeri inventati, da guardare senza iscriverti.</p>
            <button type="button" className="ca-link" onClick={onEsempio}>Guarda la casa di esempio</button>
          </div>
        )}
      </div>
      <div className="ca-acc-in-come">
        <ol className="ca-acc-in-l">
          <li><span>1</span><p><b>Scrivi l'email</b>Ricevi un codice di 6 cifre e lo inserisci.</p></li>
          <li><span>2</span><p><b>Crei la tua casa</b>Rispondi a tre domande: se è di proprietà o in affitto, quante persone ci vivono, come si scalda.</p></li>
          <li><span>3</span><p><b>Carichi una bolletta</b>PDF o foto. L'app legge importo e scadenza e ti avvisa prima del pagamento.</p></li>
        </ol>
        <button type="button" className="btn btn-line ca-acc-scarica" data-app-apri="ingresso"><Icona nome="telefono" size={18} /> Scarica l'app sul telefono</button>
      </div>
    </section>
  );
}
