import { useEffect, useMemo, useState } from 'react';
import { CATEGORIE, eur } from '../../casa/model.js';
import TavolaCasa from '../TavolaCasa.jsx';
import { Icona } from './ui.jsx';
import '../../styles/casa-stima.css';

// ─────────────────────────────────────────────────────────────
// La casa disegnata dentro l'app: stessi piani della home, ma con le
// spese vere della casa. Ogni piano è una voce, alto quanto pesa sul
// mese; il piano più pesante sta in basso. Le fondamenta sono mutuo o
// affitto. Le voci attese e non ancora inserite stanno in un piano
// tratteggiato in cima. Toccando un piano si apre la scheda con il
// dato, la provenienza e il collegamento alla voce.
// ─────────────────────────────────────────────────────────────

const BREVE = { assicurazione: 'Assicurazione', mobile: 'Cellulari', imu: 'IMU', manutenzione: 'Manutenzione' };
const etichetta = (cat) => BREVE[cat] || CATEGORIE[cat]?.label || cat;
const FOND = new Set(['mutuo', 'affitto']);
const MAX_PIANI = 6;

function provenienza(v) {
  if (v.nota) return v.nota;
  if (v.fonte === 'stima') return 'Stima per una casa come la tua, finché non carichi il documento.';
  if (v.fonte === 'ricorrente') return 'Spesa fissa inserita da te, riportata a un mese.';
  return 'Media mensile delle bollette caricate.';
}

function andamento(v) {
  if (v.andamento) {
    const r = Math.round(v.andamento.var);
    return Math.abs(r) < 3 ? "In linea con l'anno prima." : `${r > 0 ? 'Più' : 'Meno'} ${Math.abs(r)}% rispetto all'anno prima.`;
  }
  if (v.confronto) {
    const r = Math.round(v.confronto.var);
    return Math.abs(r) < 3 ? `In linea con la ${v.confronto.testo}.` : `${Math.abs(r)}% ${r > 0 ? 'sopra' : 'sotto'} la ${v.confronto.testo}.`;
  }
  return null;
}

/**
 * voci: come vociCosto().voci ({ cat, mensile, quota, fonte, andamento?, confronto? })
 * mancanti: categorie attese senza dati; titolo: casa.titolo
 */
export default function CasaDisegno({ voci, mancanti = [], titolo, vai, stima = false, invito, sotto }) {
  const [attivo, setAttivo] = useState(null);
  const [sera, setSera] = useState(false);
  useEffect(() => { const h = new Date().getHours(); setSera(h >= 18 || h < 7); }, []);

  const d = useMemo(() => {
    const base = voci.find((v) => FOND.has(v.cat));
    const sopra = voci.filter((v) => !FOND.has(v.cat)).sort((a, b) => b.mensile - a.mensile);
    const resto = mancanti.filter((c) => !FOND.has(c));
    const spazio = MAX_PIANI - (resto.length ? 1 : 0);
    let tenuti = sopra, altre = [];
    if (sopra.length > spazio) { tenuti = sopra.slice(0, spazio - 1); altre = sopra.slice(spazio - 1); }
    // dall'alto verso il basso: il piano più leggero in cima, il più pesante a terra
    const piani = [];
    if (resto.length) piani.push({ id: 'mancanti', label: 'Da aggiungere', noto: false, testoIgnoto: resto.length === 1 ? '1 voce' : `${resto.length} voci` });
    if (altre.length) piani.push({ id: 'altre', label: 'Altre voci', c: 'var(--c-altro)', noto: true, mese: altre.reduce((t, v) => t + v.mensile, 0) });
    [...tenuti].reverse().forEach((v) => piani.push({ id: v.cat, label: etichetta(v.cat), c: CATEGORIE[v.cat]?.colore, noto: true, mese: v.mensile }));

    let fond;
    if (base) fond = { label: CATEGORIE[base.cat].label, sub: base.cat === 'mutuo' ? 'rata mensile' : 'canone mensile', mese: base.mensile, modo: base.cat };
    else if (titolo === 'proprieta') fond = { label: 'Casa tua', sub: 'senza mutuo', mese: 0, pieno: true, modo: 'proprieta' };
    else fond = { label: titolo === 'affitto' ? 'Affitto' : titolo === 'proprieta_mutuo' ? 'Mutuo' : 'Mutuo o affitto', sub: 'non ancora inserito', mese: 0, ignoto: true, modo: 'mutuo',
      cat: titolo === 'affitto' ? 'affitto' : 'mutuo' };

    const totale = voci.reduce((t, v) => t + v.mensile, 0);
    return { piani, fond, base, altre, resto, totale };
  }, [voci, mancanti, titolo]);

  const scegli = (id, tastiera) => setAttivo((a) => (tastiera ? id : a === id ? null : id));
  const quota = (m) => (d.totale ? Math.round((m / d.totale) * 100) : 0);
  const voceDi = (id) => voci.find((v) => v.cat === id);

  let scheda = null;
  if (attivo === 'mancanti') {
    scheda = (
      <>
        <p className="tav-k"><b>Da aggiungere</b></p>
        <p className="tav-cosa">Queste voci di solito ci sono in una casa come la tua. Aggiungile e il totale diventa completo.</p>
        <div className="ca-chips">
          {d.resto.map((c) => (
            <button key={c} type="button" className="ca-chip" onClick={() => vai('aggiungi?cat=' + c)}>
              <Icona nome={CATEGORIE[c].icona} size={16} /> {CATEGORIE[c].label} <Icona nome="piu" size={14} />
            </button>
          ))}
        </div>
      </>
    );
  } else if (attivo === 'altre') {
    const m = d.altre.reduce((t, v) => t + v.mensile, 0);
    scheda = (
      <>
        <p className="tav-k"><i className="tav-sw" style={{ background: 'var(--c-altro)' }} /><b>Altre voci</b></p>
        <p className="tav-num"><span className="num">{eur(m)}</span><small>al mese · {quota(m)}% del totale</small></p>
        <div className="ca-list">
          {d.altre.map((v) => (
            <button key={v.cat} type="button" className="ca-row" onClick={() => vai('voce/' + v.cat)}>
              <span className="ca-row-main"><span className="ca-row-t">{CATEGORIE[v.cat].label}</span></span>
              <span className="num ca-row-v">{eur(v.mensile)} al mese</span>
            </button>
          ))}
        </div>
      </>
    );
  } else if (attivo === 'fondamenta') {
    const f = d.fond;
    scheda = (
      <>
        <p className="tav-k"><i className="tav-sw" style={{ background: 'var(--c-mutuo)' }} /><b>{f.label}</b></p>
        {f.ignoto ? <>
          <p className="tav-cosa">Le fondamenta sono la rata del mutuo o il canone d'affitto: di solito la voce più pesante della casa, e qui non c'è ancora.</p>
          <button type="button" className="btn btn-ink" onClick={() => vai('aggiungi?cat=' + f.cat)}>Aggiungi {f.cat === 'affitto' ? "l'affitto" : 'il mutuo'}</button>
        </> : f.pieno ? <>
          <p className="tav-num"><span className="num">€ 0</span><small>niente rata né canone</small></p>
          <p className="tav-cosa">Senza mutuo restano IMU (se non è prima casa), assicurazione e manutenzione: se le aggiungi, compaiono come piani della casa.</p>
        </> : <>
          <p className="tav-num"><span className="num">{eur(f.mese)}</span><small>al mese · {quota(f.mese)}% del totale</small></p>
          <i className="tav-bar"><em style={{ width: quota(f.mese) + '%' }} /></i>
          <p className="tav-nota">{provenienza(d.base)}</p>
          <button type="button" className="tav-link tav-btn" onClick={() => vai(stima ? 'aggiungi?cat=' + d.base.cat : 'voce/' + d.base.cat)}>{stima ? `Metti ${d.base.cat === 'mutuo' ? 'la tua rata' : 'il tuo canone'}` : `Apri ${CATEGORIE[d.base.cat].label.toLowerCase()}`} →</button>
        </>}
      </>
    );
  } else if (attivo && voceDi(attivo)) {
    const v = voceDi(attivo);
    const a = andamento(v);
    scheda = (
      <>
        <p className="tav-k"><i className="tav-sw" style={{ background: CATEGORIE[v.cat].colore }} /><b>{CATEGORIE[v.cat].label}</b></p>
        <p className="tav-num"><span className="num">{eur(v.mensile)}</span><small>al mese · {quota(v.mensile)}% del totale</small></p>
        <i className="tav-bar"><em style={{ width: quota(v.mensile) + '%' }} /></i>
        <p className="tav-nota">{provenienza(v)}{a ? ' ' + a : ''}</p>
        <button type="button" className="tav-link tav-btn" onClick={() => vai(stima ? 'aggiungi?cat=' + v.cat : 'voce/' + v.cat)}>
          {stima ? `Carica la bolletta ${v.cat === 'tari' ? 'della TARI' : v.cat === 'luce' ? 'della luce' : 'del gas'} →` : 'Apri la voce →'}
        </button>
      </>
    );
  }

  return (
    <figure className={'tav ca-tav' + (attivo ? ' scelto' : '') + (sera ? ' sera' : '')} data-modo={d.fond.modo}>
      <TavolaCasa piani={d.piani} fond={d.fond} totale={d.totale} attivo={attivo} onScegli={scegli} onEsci={() => setAttivo(null)}
        titolo="La tua casa disegnata: ogni piano è una voce di spesa, alto quanto pesa sul mese. Seleziona un piano per la scheda." />
      {sotto}
      <div className="tav-scheda" aria-live="polite">
        {!scheda ? (
          <p className="tav-vt">{invito || <>Ogni piano è una delle tue spese, alto quanto pesa sul mese. <strong>Toccane uno</strong> per il dettaglio.</>}</p>
        ) : (
          <div className="tav-piena" key={attivo}>
            <button type="button" className="tav-x ca-tav-x" onClick={() => setAttivo(null)} aria-label="Chiudi la scheda">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
            </button>
            {scheda}
          </div>
        )}
      </div>
    </figure>
  );
}
