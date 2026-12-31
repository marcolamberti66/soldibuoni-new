// Testi e campo del riquadro email. Stanno fuori da Account.jsx perché la home li mostra
// subito, senza caricare la libreria degli account: quella arriva solo quando si invia l'email.

const TESTI = {
  rientro: ['Bentornato', 'Ritrova la tua casa.', 'Scrivi l\'email con cui ti sei registrato: ti mandiamo un link, lo apri e i tuoi dati compaiono qui.'],
  invito: ['Ultimo passo', 'Entra con la tua email.', 'Ti mandiamo un codice di 6 cifre: lo scrivi qui e la casa condivisa compare, con bollette e scadenze. Niente password.'],
  accesso: ['Si parte da qui', 'Crea la tua casa.', 'Scrivi la tua email: ti mandiamo un codice di 6 cifre e parti con le tue spese. Se ti sei già registrato, ritrovi i tuoi dati.'],
  installata: ['App installata', 'Entra con la tua email.', 'Se hai già una casa su SoldiBuoni, scrivi la stessa email e la ritrovi qui. Altrimenti la crei adesso. Ti mandiamo un codice di 6 cifre, lo scrivi una volta sola.'],
  base: ['Account', 'Salva la tua casa nell\'account.', 'Oggi i dati sono solo in questo browser. Con l\'account restano anche se cambi telefono, e ogni lunedì ricevi il riepilogo. Niente password, ti mandiamo un codice.'],
};

export function TestaEmail({ variante }) {
  const [k, t, s] = TESTI[variante] || TESTI.base;
  return <>
    <p className="ca-acc-k">{k}</p>
    <h3 className="ca-acc-t">{t}</h3>
    <p className="ca-muted">{s}</p>
  </>;
}

export function CampoEmail({ variante, email, setEmail, onInvio, occupato }) {
  return (
    <form className="ca-acc-f" onSubmit={(e) => { e.preventDefault(); onInvio(); }}>
      <input type="email" required autoComplete="email" inputMode="email" id={variante === 'accesso' ? 'ca-email' : undefined} placeholder="nome@email.it" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" />
      <button className="btn btn-ink" disabled={occupato}>{occupato ? 'Invio…' : variante === 'accesso' ? 'Continua' : 'Mandami il codice'}</button>
    </form>
  );
}

export const NotaAccesso = () => <p className="ca-acc-in-n">Gratis e senza password. Accedendo accetti i <a href="/termini">termini</a> e hai letto la <a href="/privacy">privacy</a>. Il lunedì, se c'è qualcosa in scadenza, ti mandiamo un riepilogo: lo disattivi quando vuoi.</p>;
