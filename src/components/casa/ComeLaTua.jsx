import { TARI } from '../../data/tari.js';

/** "La tua città" e "Persone", sotto la casa disegnata. Lo usano la home e l'ingresso di /casa.
 *  cambia({ citta } | { persone }); onDentro(true|false) quando il campo città è attivo o no. */
export default function ComeLaTua({ q, cambia, onInvio, onDentro }) {
  return (
    <form className="ca-acc-in-q" onSubmit={(e) => { e.preventDefault(); onInvio?.(); }} aria-label="Come è la tua casa">
      <label><span>La tua città</span>
        <input list="ca-acc-comuni" value={q.citta || ''} placeholder="Scrivi il comune" maxLength={60} autoComplete="address-level2"
          onFocus={() => onDentro?.(true)} onBlur={() => onDentro?.(false)} onChange={(e) => cambia({ citta: e.target.value })} />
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
  );
}
