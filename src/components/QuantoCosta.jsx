import { useEffect, useMemo, useState } from 'react';
import { CASI, SCALDA, PCS, ACQUA, PREZZI_BASE } from '../data/consumi.js';
import { LUCE, GAS } from '../data/energia.js';
import { conta } from '../casa/dispositivo.js';

// Quali gesti si guardano: ciascuno contato una volta per pagina, senza altri dati.
const contati = new Set();
const contaCaso = (id) => { if (!contati.has(id)) { contati.add(id); conta('quanto_costa', id); } };
// Lo stile si importa anche dalla pagina: nelle isole client:only Vite non lo inserisce da solo.
import '../styles/quanto-costa.css';

// "Quanto costa davvero": costo di un singolo utilizzo, a settimana, al mese e all'anno, per gesti di casa.
// Funziona uguale sul sito e nell'app; nell'app i prezzi possono arrivare dalle bollette dell'utente.

const fmt = (n, d = 2) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const euro = (n) => (n < 0.005 ? 'meno di 1 cent' : n < 1 ? `${Math.round(n * 100)} cent` : `${fmt(n)} €`);
const euroPieno = (n) => (n >= 100 ? `${fmt(n, 0)} €` : `${fmt(n)} €`);
const USI_SETT = { g: 7, s: 1, a: 7 };
const USI_MESE = { g: 365 / 12, s: 52 / 12, a: 365 / 12 };
const USI_ANNO = { g: 365, s: 52, a: 365 };

function leggi(chiave) { try { const s = localStorage.getItem(chiave); return s ? JSON.parse(s) : null; } catch { return null; } }
function scrivi(chiave, v) { try { localStorage.setItem(chiave, JSON.stringify(v)); } catch { /* niente storage */ } }

/** Costo di un uso: energia elettrica, gas e acqua secondo come si scalda l'acqua. */
export function costoUso(caso, p, prezzi, scalda) {
  const r = caso.calc(p);
  let kwh = r.kwh || 0, smc = 0;
  if (r.calore) {
    const s = SCALDA[scalda];
    if (scalda === 'caldaia') smc = r.calore / (PCS.kwhSmc * s.rend);
    else kwh += r.calore / s.rend;
  }
  const litri = caso.acqua ? r.litri || 0 : 0;
  const voci = { luce: kwh * prezzi.luce, gas: smc * prezzi.gas, acqua: (litri / 1000) * prezzi.acqua };
  return { kwh, smc, litri, voci, totale: voci.luce + voci.gas + voci.acqua };
}

function Campo({ c, valore, onChange }) {
  const id = 'qc-' + c.k;
  return (
    <div className="qc-campo">
      <div className="qc-campo-r">
        <label htmlFor={id}>{c.l}</label>
        <input className="num qc-n" type="number" inputMode="decimal" min={c.min} max={c.max} step={c.step} value={valore}
          onChange={(e) => { const v = parseFloat(e.target.value.replace(',', '.')); if (!Number.isNaN(v)) onChange(v); }} aria-label={c.l} />
      </div>
      <input id={id} type="range" min={c.min} max={c.max} step={c.step} value={valore} onChange={(e) => onChange(Number(e.target.value))} />
      {c.aiuto && <p className="qc-aiuto">{c.aiuto}</p>}
    </div>
  );
}

export default function QuantoCosta({ prezziUtente = null, iniziale = 'doccia' }) {
  const [id, setId] = useState(iniziale);
  const [valori, setValori] = useState({});
  const [modo, setModo] = useState({});
  const [scalda, setScalda] = useState('caldaia');
  const [freq, setFreq] = useState({});
  const [prezzi, setPrezzi] = useState(() => ({ ...PREZZI_BASE, ...(prezziUtente || {}) }));
  const [aperti, setAperti] = useState(false);

  // Prezzi e sistema dell'acqua calda restano su questo dispositivo.
  useEffect(() => {
    const s = leggi('sb_quanto');
    if (s?.prezzi && !prezziUtente) setPrezzi((p) => ({ ...p, ...s.prezzi }));
    if (s?.scalda && SCALDA[s.scalda]) setScalda(s.scalda);
    const h = location.hash.match(/caso=([a-z]+)/);
    if (h && CASI.some((c) => c.id === h[1])) setId(h[1]);
  }, []);
  // Le bollette possono arrivare dopo il primo disegno (sincronizzazione): i loro prezzi prevalgono.
  useEffect(() => { if (prezziUtente) setPrezzi((p) => ({ ...p, ...prezziUtente })); }, [prezziUtente?.luce, prezziUtente?.gas]);
  useEffect(() => { scrivi('sb_quanto', { prezzi: prezziUtente ? undefined : prezzi, scalda }); }, [prezzi, scalda, prezziUtente]);

  const caso = CASI.find((c) => c.id === id) || CASI[0];
  const m = caso.modi ? caso.modi.find((x) => x.k === modo[caso.id]) || caso.modi[0] : null;
  const p = useMemo(() => {
    const o = {};
    for (const c of caso.campi) o[c.k] = valori[caso.id]?.[c.k] ?? (c.k === 'quota' && m ? Math.round(m.quota * 100) : c.v);
    return o;
  }, [caso, valori, m]);
  const f = freq[caso.id] ?? caso.f.n;
  const sempre = caso.f.u === 'a';
  const r = costoUso(caso, p, prezzi, scalda);
  const sett = r.totale * (sempre ? USI_SETT.a : f * USI_SETT[caso.f.u]);
  const mese = r.totale * (sempre ? USI_MESE.a : f * USI_MESE[caso.f.u]);
  const anno = r.totale * (sempre ? USI_ANNO.a : f * USI_ANNO[caso.f.u]);
  const caldo = Boolean(caso.calc(p).calore);

  const imposta = (k, v) => setValori((s) => ({ ...s, [caso.id]: { ...(s[caso.id] || {}), [k]: v } }));
  const scegliModo = (k) => {
    setModo((s) => ({ ...s, [caso.id]: k }));
    setValori((s) => { const n = { ...(s[caso.id] || {}) }; delete n.quota; return { ...s, [caso.id]: n }; });
  };
  const gruppi = [...new Set(CASI.map((c) => c.g))];

  return (
    <div className="qc">
      <nav className="qc-casi" aria-label="Scegli cosa calcolare">
        {gruppi.map((g) => (
          <div key={g} className="qc-gr">
            <p className="eyebrow">{g}</p>
            <div className="qc-chips">
              {CASI.filter((c) => c.g === g).map((c) => (
                <button key={c.id} type="button" className={'qc-chip' + (c.id === caso.id ? ' on' : '')} aria-pressed={c.id === caso.id} onClick={(e) => { setId(c.id); contaCaso(c.id); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }}>{c.l}</button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <section className="qc-pan" aria-live="polite">
        <header className="qc-ris">
          <p className="eyebrow">{caso.l}</p>
          <p className="display qc-big"><span className="num">{euro(r.totale)}</span></p>
          <p className="qc-unit">{sempre ? 'al giorno, sempre acceso' : 'un singolo utilizzo'}</p>
          <dl className="qc-tot">
            <div><dt>A settimana</dt><dd className="num">{euroPieno(sett)}</dd></div>
            <div><dt>Al mese</dt><dd className="num">{euroPieno(mese)}</dd></div>
            <div><dt>All'anno</dt><dd className="num">{euroPieno(anno)}</dd></div>
          </dl>
          <p className="qc-cosa num">
            {[r.kwh > 0 && `${fmt(r.kwh, r.kwh < 0.1 ? 3 : 2)} kWh di luce`, r.smc > 0 && `${fmt(r.smc, 3)} Smc di gas`, r.litri > 0 && `${fmt(r.litri, 0)} litri d'acqua`].filter(Boolean).join(' · ')}
          </p>
        </header>

        {!sempre && (
          <div className="qc-freq">
            <span>Quante volte {caso.f.u === 'g' ? 'al giorno' : 'a settimana'}</span>
            <div className="qc-step">
              <button type="button" onClick={() => setFreq((s) => ({ ...s, [caso.id]: Math.max(0, f - 1) }))} aria-label="Una volta in meno">−</button>
              <output className="num">{f}</output>
              <button type="button" onClick={() => setFreq((s) => ({ ...s, [caso.id]: Math.min(caso.f.u === 'g' ? 20 : 50, f + 1) }))} aria-label="Una volta in più">+</button>
            </div>
          </div>
        )}

        {caso.modi && (
          <div className="qc-seg" role="group" aria-label="Modalità">
            {caso.modi.map((x) => <button key={x.k} type="button" className={x.k === m.k ? 'on' : ''} aria-pressed={x.k === m.k} onClick={() => scegliModo(x.k)}>{x.l}</button>)}
          </div>
        )}

        {caldo && (
          <div className="qc-scalda">
            <p className="qc-lab">Come si scalda l'acqua</p>
            <div className="qc-seg" role="group" aria-label="Come si scalda l'acqua">
              {Object.entries(SCALDA).map(([k, s]) => <button key={k} type="button" className={k === scalda ? 'on' : ''} aria-pressed={k === scalda} onClick={() => setScalda(k)}>{s.l}</button>)}
            </div>
            <ul className="qc-conf">
              {Object.entries(SCALDA).map(([k, s]) => {
                const c = costoUso(caso, p, prezzi, k);
                return <li key={k} className={k === scalda ? 'on' : ''}><span>{s.l}</span><span className="num">{euro(c.totale)}</span><span className="qc-nota">{s.nota}</span></li>;
              })}
            </ul>
          </div>
        )}

        <div className="qc-campi">
          {caso.campi.map((c) => <Campo key={caso.id + c.k} c={c} valore={p[c.k]} onChange={(v) => imposta(c.k, v)} />)}
        </div>
        {caso.nota && <p className="qc-aiuto">{caso.nota}</p>}
        <p className="qc-aiuto">Tutti i campi partono da valori standard che puoi cambiare. Potenze, consumi, tempi, temperature e volte a settimana sono stime SoldiBuoni per un apparecchio e un uso comuni, non medie statistiche: metti quelli della targhetta o dell'etichetta energetica del tuo apparecchio e le tue abitudini. Settimana, mese e anno moltiplicano il costo di un utilizzo per le volte che indichi.</p>

        <details className="qc-prezzi" open={aperti} onToggle={(e) => setAperti(e.currentTarget.open)}>
          <summary>Prezzi usati: luce {fmt(prezzi.luce, 3)} €/kWh, gas {fmt(prezzi.gas, 3)} €/Smc, acqua {fmt(prezzi.acqua)} €/m³</summary>
          <div className="qc-pz">
            {[['luce', '€ al kWh', 0.001], ['gas', '€ allo Smc', 0.001], ['acqua', '€ al m³', 0.01]].map(([k, u, st]) => (
              <label key={k} className="qc-pz-r"><span>{k[0].toUpperCase() + k.slice(1)} <small>{u}</small></span>
                <input className="num qc-n" type="number" inputMode="decimal" step={st} min="0" value={prezzi[k]} onChange={(e) => { const v = parseFloat(e.target.value.replace(',', '.')); if (!Number.isNaN(v)) setPrezzi((s) => ({ ...s, [k]: v })); }} />
              </label>
            ))}
            {prezziUtente && <p className="qc-aiuto">I prezzi di partenza sono il tuo costo pieno degli ultimi 12 mesi, dalle bollette che hai caricato.</p>}
            <p className="qc-aiuto">
              Se non li cambi: luce e gas sono i prezzi di riferimento ARERA per i clienti vulnerabili (<a href={LUCE.url} target="_blank" rel="noopener">luce, {LUCE.periodo}</a>; <a href={GAS.url} target="_blank" rel="noopener">gas, {GAS.periodo}</a>), tasse comprese. Sono prezzi medi che comprendono anche le quote fisse, che non crescono con l'uso: il costo vero di un uso in più è più basso, quindi il risultato è un valore massimo.
              L'acqua è la spesa media nazionale {ACQUA.anno} di <a href={ACQUA.url} target="_blank" rel="noopener">Cittadinanzattiva</a>, {ACQUA.spesaAnno} € per {ACQUA.mc} m³, divisa per i metri cubi: un nostro calcolo che comprende le quote fisse.
              Il prezzo che paghi tu è in bolletta: totale diviso consumo.
            </p>
            <button type="button" className="qc-reset" onClick={() => setPrezzi({ ...PREZZI_BASE, ...(prezziUtente || {}) })}>Torna ai prezzi di partenza</button>
          </div>
        </details>
      </section>
    </div>
  );
}
