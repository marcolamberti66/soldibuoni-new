// Simulatore pubblico: un anno di affitto breve contro un affitto lungo.
// Stesso motore dell'app (src/lib/rendimento.js), regole in src/data/affitti.js.
import { useMemo, useState } from 'react';
import { simulaAffitto } from '../lib/rendimento.js';
import { FISCO_AFFITTI } from '../data/affitti.js';
import { PREZZI_CASA } from '../data/prezzi-casa.js';

const eur = (n) => (Number.isFinite(n) ? '€ ' + Math.round(n).toLocaleString('it-IT') : '—');
const n = (v) => { const x = Number(String(v).replace(/\./g, '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const CITTA = Object.entries(PREZZI_CASA).map(([k, v]) => ({ k, nome: v.nome, mq: v.affittoMq })).sort((a, b) => a.nome.localeCompare(b.nome));

// Valori di partenza: esempi da cambiare, non medie di mercato.
const INIZIALE = { citta: 'milano', mq: '50', prezzo: '110', occ: '60', nottiMedie: '3', pulizia: '50', costoPulizia: '45', commissione: '15', gestione: '0', soloBreve: '2000', proprietario: '1200', ridotta: true, concordato: false };

export default function SimulatoreAffitti() {
  const [v, setV] = useState(INIZIALE);
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const citta = PREZZI_CASA[v.citta];
  const canoneLungo = citta ? citta.affittoMq * n(v.mq) : 0;
  const r = useMemo(() => simulaAffitto({
    prezzoNotte: n(v.prezzo), occupazione: Math.min(1, n(v.occ) / 100), nottiMedie: n(v.nottiMedie), puliziaSoggiorno: n(v.pulizia),
    costoPuliziaSoggiorno: n(v.costoPulizia), commissionePct: n(v.commissione), gestionePct: n(v.gestione),
    costiSoloBreve: n(v.soloBreve), costiProprietario: n(v.proprietario), ridotta: v.ridotta, canoneLungoMese: canoneLungo, concordato: v.concordato,
  }), [v, canoneLungo]);
  const diff = r.lungo ? r.breve.netto - r.lungo.netto : null;

  const campo = (k, l, hint, suff) => (
    <label className="sim-f"><span>{l}</span>
      <span className="sim-in"><input inputMode="decimal" value={v[k]} onChange={set(k)} />{suff && <i>{suff}</i>}</span>
      {hint && <small>{hint}</small>}
    </label>
  );
  return (
    <div className="sim">
      <form className="sim-form" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>La casa</legend>
          <label className="sim-f"><span>Città</span>
            <select value={v.citta} onChange={set('citta')}>{CITTA.map((c) => <option key={c.k} value={c.k}>{c.nome}</option>)}</select>
          </label>
          {campo('mq', 'Superficie', null, 'm²')}
        </fieldset>
        <fieldset>
          <legend>Affitto breve</legend>
          {campo('prezzo', 'Prezzo a notte', null, '€')}
          {campo('occ', 'Notti occupate', 'Sul totale dell\'anno.', '%')}
          {campo('nottiMedie', 'Notti per soggiorno', null, 'notti')}
          {campo('pulizia', 'Pulizie addebitate all\'ospite', 'Per soggiorno.', '€')}
          {campo('costoPulizia', 'Pulizie e lavanderia pagate', 'Per soggiorno.', '€')}
          {campo('commissione', 'Commissione della piattaforma', 'Controlla quella del tuo estratto.', '%')}
          {campo('gestione', 'Gestore', 'Zero se fai da te.', '%')}
          {campo('soloBreve', 'Utenze, TARI, condominio ordinario', 'All\'anno: nell\'affitto lungo le paga l\'inquilino.', '€')}
          {campo('proprietario', 'Spese che restano a te in ogni caso', 'All\'anno: IMU, assicurazione, manutenzione.', '€')}
          <label className="sim-c"><input type="checkbox" checked={v.ridotta} onChange={set('ridotta')} /> Cedolare al {FISCO_AFFITTI.breve.ridotta}% (una sola casa); altrimenti {FISCO_AFFITTI.breve.aliquota}%</label>
          <label className="sim-c"><input type="checkbox" checked={v.concordato} onChange={set('concordato')} /> Per l'affitto lungo: canone concordato, cedolare al {FISCO_AFFITTI.lungo.concordato}% (contratti firmati entro il 2026; per quelli del 2027 l'aliquota è 5% o 1% e qui non è ancora calcolata)</label>
        </fieldset>
      </form>

      <div className="sim-out" aria-live="polite">
        <p className="sim-k">Affitto breve, in un anno</p>
        <p className="sim-big num">{eur(r.breve.netto)}</p>
        <p className="sim-sub">netti, dopo commissioni, spese e cedolare. {r.nottiAnno} notti, circa {Math.round(r.soggiorni)} soggiorni.</p>
        <ul className="sim-lista">
          <li><span>Incassi lordi</span><b className="num">{eur(r.lordo)}</b></li>
          <li><span>Commissioni</span><b className="num">− {eur(r.commissioni)}</b></li>
          <li><span>Pulizie e lavanderia</span><b className="num">− {eur(r.costiSoggiorni)}</b></li>
          {r.breve.gestione > 0 && <li><span>Gestore</span><b className="num">− {eur(r.breve.gestione)}</b></li>}
          <li><span>Spese della casa</span><b className="num">− {eur(n(v.soloBreve) + n(v.proprietario))}</b></li>
          <li><span>Cedolare {r.tasse.aliquota}% sul lordo</span><b className="num">− {eur(r.tasse.dovute)}</b></li>
        </ul>
        {r.lungo && (
          <div className="sim-lungo">
            <p className="sim-k">Affitto lungo, stessa casa</p>
            <p className="sim-med num">{eur(r.lungo.netto)}</p>
            <p className="sim-sub">Canone medio OMI a {citta.nome}: {citta.affittoMq.toLocaleString('it-IT')} € al m² al mese, cioè {eur(r.lungo.canone)} l'anno; meno cedolare al {r.lungo.tasse.aliquota}% e spese che restano a te.</p>
            <p className={'sim-diff ' + (diff >= 0 ? 'pos' : 'neg')}>{diff >= 0 ? `L'affitto breve lascia ${eur(diff)} in più all'anno` : `L'affitto lungo lascia ${eur(-diff)} in più all'anno`}, con queste ipotesi.</p>
          </div>
        )}
        <p className="sim-nota">Nostro calcolo con i valori che inserisci; i valori di partenza sono esempi, non medie. Non contiamo il tempo che dedichi agli ospiti, i periodi senza inquilino nell'affitto lungo né le imposte di chi supera due appartamenti.</p>
        <a className="btn btn-ink" href="/casa">Tieni il conto con i tuoi soggiorni</a>
      </div>
    </div>
  );
}
