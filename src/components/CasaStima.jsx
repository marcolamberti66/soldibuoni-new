import { useEffect, useMemo, useState } from 'react';
import { stimaCasa } from '../data/stima-casa.js';
import { TARI, FONTE_TARI } from '../data/tari.js';
import { ISTAT } from '../data/energia.js';
import TavolaCasa from './TavolaCasa.jsx';
import '../styles/casa-stima.css';

// ─────────────────────────────────────────────────────────────
// La casa della home: una sezione architettonica in cui ogni piano è
// una voce di spesa. I piani con un dato pubblico (luce, gas, TARI)
// prendono altezza e importo dalla stima per comune e famiglia; quelli
// senza un dato affidabile (internet, acqua, condominio) restano
// tratteggiati: la cifra la mette chi crea la sua casa.
// Le fondamenta sono mutuo o affitto medi ISTAT (nazionali).
// ─────────────────────────────────────────────────────────────

const eur = (n) => { const x = Math.round(n); try { return x.toLocaleString('it-IT'); } catch { return String(x); } };
const RISC = [
  { v: 'gas_autonomo', l: 'Caldaia a gas' },
  { v: 'centralizzato', l: 'Centralizzato' },
  { v: 'pompa_calore', l: 'Pompa di calore' },
];
const FOND = {
  mutuo: { label: 'Mutuo', sub: 'rata mensile', eur: ISTAT.rataMutuoMedia, nota: `Rata media delle famiglie con mutuo in Italia (ISTAT, dati ${ISTAT.anno}).`,
    cosa: 'La voce più pesante e più lunga: decenni di rate, con interessi che si possono detrarre al 19% sulla prima casa.',
    noi: 'Ti mostro rate residue, quota interessi e capitale, e la detrazione che recuperi nel 730.',
    guida: '/guida/detrazione-interessi-mutuo', g: 'Detrazione degli interessi del mutuo' },
  affitto: { label: 'Affitto', sub: 'canone mensile', eur: ISTAT.affittoMedio, nota: `Affitto medio delle famiglie in affitto in Italia (ISTAT, dati ${ISTAT.anno}).`,
    cosa: 'Canone fisso, con aggiornamento ISTAT se previsto dal contratto. Le scadenze del contratto contano quanto la rata.',
    noi: 'Ti avviso sei mesi prima della fine del contratto, quando c\'è ancora tempo per la disdetta o per trattare.',
    guida: '/guida/costi-casa', g: 'Quanto costa davvero una casa' },
  proprieta: { label: 'Casa tua', sub: 'senza mutuo', eur: 0, nota: 'Niente rata né canone: restano IMU (se non è prima casa), manutenzione e assicurazione.',
    cosa: 'Senza mutuo le fondamenta non costano, ma la casa sì: manutenzione ordinaria e straordinaria, assicurazione, IMU sulle seconde case.',
    noi: 'Metto in calendario le scadenze di IMU, assicurazione e manutenzioni ricorrenti.',
    guida: '/guida/imu', g: 'IMU: chi la paga e quando' },
};
const TESTI = {
  internet: { label: 'Internet', c: 'var(--c-internet)', cosa: 'Fibra o FWA e, spesso, il telefono di casa. Canone fisso, ma i prezzi promozionali scadono e poi salgono.', noi: 'Segno la fine della promozione e ti avviso prima che il canone aumenti.', guida: '/guida/internet-telefono', g: 'Internet e telefono di casa' },
  luce: { label: 'Luce', c: 'var(--c-luce)', cosa: 'Energia, trasporto, oneri e imposte. Solo la prima parte dipende davvero dal fornitore.', noi: 'Leggo la bolletta da PDF o foto, calcolo il costo pieno per kWh e ti avviso quando scade il prezzo bloccato.', guida: '/guida/bolletta-luce', g: 'Come leggere la bolletta della luce' },
  gas: { label: 'Gas', c: 'var(--c-gas)', cosa: 'Con il riscaldamento autonomo è la voce più stagionale: in inverno può valere tre volte l\'estate.', noi: 'Riconosco i consumi stimati e i conguagli, e d\'inverno ti ricordo l\'autolettura.', guida: '/guida/bolletta-gas', g: 'Come leggere la bolletta del gas' },
  acqua: { label: 'Acqua', c: 'var(--c-acqua)', cosa: 'Bollette rare, spesso divise dal condominio: facile perderle di vista.', noi: 'La divido in quote mensili, così vedi il costo vero della casa mese per mese.', guida: '/guida/costi-casa', g: 'Tutte le spese fisse di una casa' },
  condominio: { label: 'Condominio', c: 'var(--c-condominio)', cosa: 'Rate ordinarie decise dal preventivo, più conguagli e straordinarie. Cambia molto da palazzo a palazzo.', noi: 'Leggo il preventivo o la rateizzazione, metto ogni rata in calendario e ti avviso dei conguagli.', guida: '/guida/spese-condominiali', g: 'Spese condominiali: chi paga cosa' },
  tari: { label: 'TARI', c: 'var(--c-tari)', cosa: 'La tassa rifiuti del comune: una o più rate l\'anno, calcolata su metri quadri e occupanti.', noi: 'Metto le rate in calendario e la divido in quote mensili.', guida: '/guida/tari', g: 'TARI: chi la paga e come si calcola' },
};
const ORDINE = ['internet', 'luce', 'gas', 'acqua', 'condominio', 'tari']; // dall'alto verso il basso

export default function CasaStima() {
  const [q, setQ] = useState({ citta: '', persone: 3, riscaldamento: 'gas_autonomo', modo: 'mutuo' });
  const [attivo, setAttivo] = useState(null);
  const [sera, setSera] = useState(false);
  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem('sb_stima')); if (s) setQ((x) => ({ ...x, ...s, modo: s.modo || (s.titolo === 'affitto' ? 'affitto' : s.titolo === 'proprieta' ? 'proprieta' : x.modo) })); } catch {}
    const h = new Date().getHours(); setSera(h >= 18 || h < 7);
  }, []);
  useEffect(() => {
    const titolo = q.modo === 'mutuo' ? 'proprieta_mutuo' : q.modo;
    try { localStorage.setItem('sb_stima', JSON.stringify({ ...q, titolo })); } catch {}
  }, [q]);

  const st = useMemo(() => stimaCasa(q), [q]);
  const fond = FOND[q.modo];

  // Voci: con importo (dalla stima) o tratteggiate (la cifra la mette l'utente).
  const voci = useMemo(() => {
    const da = Object.fromEntries(st.voci.map((v) => [v.cat, v]));
    return ORDINE.map((id) => {
      const v = da[id];
      if (v) return { id, ...TESTI[id], mese: v.anno / 12, nota: v.nota, fonte: v.fonte, url: v.url, noto: true };
      if (id === 'gas') {
        const nel = q.riscaldamento === 'centralizzato';
        return { id, ...TESTI.gas, label: nel ? 'Gas, nel condominio' : 'Niente gas', noto: false, vuoto: true,
          nota: nel ? 'Con il riscaldamento centralizzato il gas lo paghi nelle rate del condominio.' : 'Con la pompa di calore il riscaldamento pesa sulla luce.' };
      }
      return { id, ...TESTI[id], noto: false, nota: 'Non c\'è un dato pubblico affidabile per la tua città: la cifra la metti tu, o la leggo dal tuo documento, nell\'app.' };
    });
  }, [st, q.riscaldamento]);

  const totale = st.mese + fond.eur;
  const scelto = attivo === 'fondamenta' ? { ...fond, c: 'var(--brass)', mese: fond.eur, noto: true } : voci.find((v) => v.id === attivo);
  const scegli = (id) => setAttivo((a) => (a === id ? null : id));
  return (
    <div className="cs">
      <div className="cs-l">
        <p className="cs-kick"><span>N° 01</span> La tua casa, in un numero</p>
        <h1 className="display cs-t">Quanto costa<br />una casa <em>come la tua?</em></h1>
        <div className="cs-tot" aria-live="polite">
          <p className="cs-n"><span className="cs-eur">€</span>{eur(totale)}<small>al mese</small></p>
          <p className="cs-det">
            Luce, gas e TARI{st.citta ? ` a ${st.citta.citta}` : ''}: <b>{eur(st.mese)} €</b>
            {fond.eur > 0 && <> · {q.modo === 'mutuo' ? 'rata media del mutuo' : 'affitto medio'}: <b>{eur(fond.eur)} €</b></>}
          </p>
          <p className="cs-det2">Più internet, acqua e condominio, tratteggiati nella casa: quelli sono solo tuoi.</p>
        </div>
        <div className="cs-azioni">
          <a href="/casa" className="btn btn-ink btn-lg">Crea la tua casa <span aria-hidden="true">→</span></a>
          <button type="button" className="btn btn-line btn-lg cs-scarica" data-app-apri="home">
            <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
            Scarica l'app
          </button>
          <p>Si parte dall'email. L'app è gratuita, per iPhone, Android e computer.</p>
        </div>
        <form className="cs-q" onSubmit={(e) => e.preventDefault()} aria-label="La tua casa">
          <label className="cs-f cs-f-c">
            <span>Comune</span>
            <input list="cs-comuni" value={q.citta} onChange={(e) => setQ({ ...q, citta: e.target.value })} placeholder="Scrivi la tua città" autoComplete="address-level2" maxLength={60} />
            <datalist id="cs-comuni">{TARI.map((t) => <option key={t.slug} value={t.citta} />)}</datalist>
          </label>
          <fieldset className="cs-f">
            <legend>Persone</legend>
            <div className="cs-seg">
              {[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-pressed={q.persone === n} className={q.persone === n ? 'on' : ''} onClick={() => setQ({ ...q, persone: n })}>{n === 5 ? '5+' : n}</button>)}
            </div>
          </fieldset>
          <fieldset className="cs-f">
            <legend>Riscaldamento</legend>
            <div className="cs-seg">
              {RISC.map((o) => <button type="button" key={o.v} aria-pressed={q.riscaldamento === o.v} className={q.riscaldamento === o.v ? 'on' : ''} onClick={() => setQ({ ...q, riscaldamento: o.v })}>{o.l}</button>)}
            </div>
          </fieldset>
        </form>
              </div>

      <figure className={'tav' + (attivo ? ' scelto' : '') + (sera ? ' sera' : '')} data-modo={q.modo}>
        <div className="tav-top">
          <div className="tav-seg" role="radiogroup" aria-label="La casa è">
            {[['mutuo', 'Mutuo'], ['affitto', 'Affitto'], ['proprieta', 'Senza mutuo']].map(([m, l]) => (
              <button type="button" role="radio" key={m} aria-checked={q.modo === m} onClick={() => { setQ({ ...q, modo: m }); setAttivo('fondamenta'); }}>{l}</button>
            ))}
          </div>
          <p className="tav-hint" aria-hidden="true"><span className="tav-dot" /><span>Scegli un piano</span></p>
        </div>

        <TavolaCasa piani={voci} fond={{ label: fond.label, sub: fond.sub, mese: fond.eur, pieno: q.modo === 'proprieta' }} totale={totale}
          attivo={attivo} onScegli={(id, tastiera) => (tastiera ? setAttivo(id) : scegli(id))} onEsci={() => setAttivo(null)} />

        <div className="tav-scheda" aria-live="polite">
          {!scelto ? (
            <div>
              <p className="tav-k"><span>Tav. 01</span> Sezione economica della tua casa</p>
              <p className="tav-vt">Ogni piano è una voce di spesa, alto quanto pesa. <strong>Toccane uno</strong> per vedere da dove viene il numero e cosa fa SoldiBuoni per tenerlo sotto controllo.</p>
            </div>
          ) : (
            <div className="tav-piena" key={attivo}>
              <div className="tav-sh">
                <p className="tav-k"><i className="tav-sw" style={{ background: scelto.c }} /><b>{scelto.label}</b></p>
                <button type="button" className="tav-x" onClick={() => setAttivo(null)} aria-label="Chiudi la scheda">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
                </button>
              </div>
              {scelto.noto ? <>
                <p className="tav-num"><span className="num">€ {eur(scelto.mese)}</span><small>al mese · {totale ? Math.round((scelto.mese / totale) * 100) : 0}% del totale</small></p>
                <i className="tav-bar"><em style={{ width: (totale ? (scelto.mese / totale) * 100 : 0) + '%' }} /></i>
              </> : <p className="tav-num"><span className="num cs-tua-n">la tua cifra</span></p>}
              <p className="tav-nota">{scelto.nota}{scelto.fonte && <>{/[.!?]$/.test(scelto.nota || '') ? '' : '.'} Fonte: {scelto.url ? <a href={scelto.url} rel={scelto.url.startsWith('http') ? 'noopener' : undefined}>{scelto.fonte}</a> : scelto.fonte}.</>}</p>
              {attivo === 'tari' && st.citta && <p className="tav-nota">A {st.citta.citta} la TARI per 3 persone in 100 m² è {st.citta.t} €, {st.citta.t > FONTE_TARI.media ? 'sopra' : st.citta.t < FONTE_TARI.media ? 'sotto' : 'in linea con'} la media dei capoluoghi ({FONTE_TARI.media} €).</p>}
              <p className="tav-cosa">{scelto.cosa}</p>
              <p className="tav-noi"><span>In SoldiBuoni</span><span>{scelto.noi}</span></p>
              {scelto.noto || scelto.vuoto
                ? <a className="tav-link" href={scelto.guida}>Guida: {scelto.g}</a>
                : <a className="tav-link" href="/casa">Crea la tua casa con la tua cifra →</a>}
            </div>
          )}
        </div>
        <figcaption>Luce e gas: prezzi ARERA di questo trimestre, consumi per numero di persone secondo nostre ipotesi. TARI: {st.tariComunale ? `tariffe del Comune di ${st.citta.citta}, 100 m²` : `Cittadinanzattiva ${FONTE_TARI.anno}`}. Mutuo e affitto: medie ISTAT nazionali. <a href="/metodo#stima-casa">Come lo calcoliamo</a></figcaption>
      </figure>
    </div>
  );
}
