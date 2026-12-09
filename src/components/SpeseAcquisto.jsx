import { useMemo, useState } from 'react';
import { ACQUISTO, speseAcquisto } from '../data/acquisto-casa.js';

// Calcolo delle spese per comprare casa: imposte (con le aliquote di legge) e voci senza tariffa
// pubblica (agenzia, notaio, banca) che inserisce l'utente. Nessun valore inventato di default.
const eur = (n) => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' }) + ' €';
// Accetta "200000", "200.000", "1,5" e "1.5": il punto è separatore delle migliaia solo se seguito da tre cifre.
const num = (s) => {
  let t = String(s).trim().replace(/\s|€|%/g, '');
  t = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, '') : t;
  const n = parseFloat(t);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

function Campo({ id, label, value, onChange, aiuto, suffisso = '€' }) {
  return (
    <div className="sa-campo">
      <label htmlFor={id}>{label}</label>
      <div className="sa-in">
        <input id={id} inputMode="decimal" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={aiuto ? `${id}-h` : undefined} />
        <span aria-hidden="true">{suffisso}</span>
      </div>
      {aiuto && <p id={`${id}-h`} className="sa-h">{aiuto}</p>}
    </div>
  );
}

export default function SpeseAcquisto() {
  const [prezzo, setPrezzo] = useState('200000');
  const [venditore, setVenditore] = useState('privato');
  const [primaCasa, setPrimaCasa] = useState(true);
  const [lusso, setLusso] = useState(false);
  const [rendita, setRendita] = useState('900');
  const [mutuo, setMutuo] = useState('160000');
  const [provv, setProvv] = useState('');
  const [notaio, setNotaio] = useState('');
  const [notaioMutuo, setNotaioMutuo] = useState('');
  const [istruttoria, setIstruttoria] = useState('');

  const r = useMemo(() => speseAcquisto({
    prezzo: num(prezzo), venditore, primaCasa, lusso, rendita: venditore === 'iva' ? 0 : num(rendita), mutuo: num(mutuo),
    provvigionePerc: num(provv), notaio: num(notaio), notaioMutuo: num(notaioMutuo), istruttoria: num(istruttoria),
  }), [prezzo, venditore, primaCasa, lusso, rendita, mutuo, provv, notaio, notaioMutuo, istruttoria]);

  const mancano = [!num(notaio) && 'notaio', !num(provv) && 'agenzia', num(mutuo) > 0 && !num(istruttoria) && 'banca'].filter(Boolean);

  return (
    <div className="sa">
      <form className="sa-form" onSubmit={(e) => e.preventDefault()} aria-label="Dati dell'acquisto">
        <Campo id="sa-prezzo" label="Prezzo della casa" value={prezzo} onChange={setPrezzo} />
        <fieldset className="sa-fs">
          <legend>Chi vende</legend>
          {[['privato', 'Un privato'], ['esente', 'Un\'impresa, senza IVA'], ['iva', 'Un\'impresa con IVA (di solito il costruttore entro 5 anni)']].map(([v, t]) => (
            <label key={v} className="sa-radio"><input type="radio" name="sa-vend" value={v} checked={venditore === v} onChange={() => setVenditore(v)} /> {t}</label>
          ))}
        </fieldset>
        <fieldset className="sa-fs">
          <legend>La casa</legend>
          <label className="sa-radio"><input type="checkbox" checked={primaCasa} onChange={(e) => setPrimaCasa(e.target.checked)} disabled={lusso} /> Compro con le agevolazioni prima casa</label>
          <label className="sa-radio"><input type="checkbox" checked={lusso} onChange={(e) => setLusso(e.target.checked)} /> Categoria catastale A/1, A/8 o A/9</label>
        </fieldset>
        {venditore !== 'iva' && <Campo id="sa-rendita" label="Rendita catastale" value={rendita} onChange={setRendita} aiuto="È nella visura catastale. Con la rendita le imposte si calcolano sul valore catastale (prezzo-valore), di solito molto più basso del prezzo. Lascia vuoto per calcolarle sul prezzo." />}
        <Campo id="sa-mutuo" label="Importo del mutuo" value={mutuo} onChange={setMutuo} aiuto="Lascia vuoto se compri senza mutuo." />
        <details className="sa-det">
          <summary>Agenzia, notaio e banca: inserisci i tuoi preventivi</summary>
          <p className="sa-h">Queste voci non hanno una tariffa pubblica: dipendono dall'accordo con l'agenzia, dal notaio e dalla banca. Non mettiamo valori di partenza per non darti un numero inventato.</p>
          <Campo id="sa-provv" label="Provvigione dell'agenzia" value={provv} onChange={setProvv} suffisso="% del prezzo" aiuto="Senza IVA: la aggiungiamo noi al 22%." />
          <Campo id="sa-notaio" label="Notaio per la compravendita" value={notaio} onChange={setNotaio} aiuto="Onorario dal preventivo, senza le imposte che calcoliamo qui." />
          {num(mutuo) > 0 && <Campo id="sa-notaio-m" label="Notaio per il mutuo" value={notaioMutuo} onChange={setNotaioMutuo} />}
          {num(mutuo) > 0 && <Campo id="sa-istr" label="Istruttoria e perizia" value={istruttoria} onChange={setIstruttoria} aiuto="Le trovi nel PIES, il prospetto che la banca deve consegnarti." />}
        </details>
      </form>

      <div className="sa-out" aria-live="polite">
        <p className="sa-k">Imposte da pagare</p>
        <p className="sa-tot num">{eur(r.imposte)}</p>
        {r.base != null && num(rendita) > 0 && <p className="sa-s">Valore catastale: {eur(r.base)} (rendita × 1,05 × {r.prima ? ACQUISTO.prezzoValore.primaCasa : ACQUISTO.prezzoValore.altre})</p>}
        <table className="sa-tab">
          <caption className="sa-cap">Voci di spesa</caption>
          <tbody>
            {r.voci.map((v) => (<tr key={v.k}><th scope="row">{v.t}</th><td className="num">{eur(v.v)}</td></tr>))}
          </tbody>
          {r.totale !== r.imposte && <tfoot><tr><th scope="row">Totale con i tuoi preventivi</th><td className="num">{eur(r.totale)}</td></tr></tfoot>}
        </table>
        {r.detrAgenzia > 0 && <p className="sa-s">Nel 730 recuperi il 19% della provvigione fino a 1.000 €: {eur(r.detrAgenzia)}.</p>}
        {mancano.length > 0 && <p className="sa-s">Mancano {mancano.join(', ')}: aggiungi i preventivi per avere il totale.</p>}
        {lusso && primaCasa && <p className="sa-s">Le case in categoria A/1, A/8 e A/9 non hanno le agevolazioni prima casa.</p>}
      </div>
    </div>
  );
}
