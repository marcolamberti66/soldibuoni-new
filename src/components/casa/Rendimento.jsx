// ─────────────────────────────────────────────────────────────
// Case in affitto: rendimento (#/rendimento), soggiorni (#/soggiorni)
// e caricamento del file della piattaforma (#/soggiorni/importa).
// ─────────────────────────────────────────────────────────────
import { useMemo, useRef, useState } from 'react';
import { azioni, aggiungiSoggiorniA, elencoCase } from '../../casa/store.js';
import { eur, parseNumero, oggiISO, addGiorni } from '../../casa/model.js';
import { rendimentoCasa } from '../../casa/affitti.js';
import { notti } from '../../lib/rendimento.js';
import { leggiCSV, abbina, canaleDa, soggiorniDa, CAMPI, colonnaPersonale } from '../../casa/csv-soggiorni.js';
import { conta } from '../../casa/dispositivo.js';
import { FISCO_AFFITTI, FONTI_AFFITTI, USI, usoDi } from '../../data/affitti.js';
import { PREZZI_CASA, FONTE_OMI } from '../../data/prezzi-casa.js';
import { Campo, Foglio, Icona, Scelta } from './ui.jsx';
import { Testata } from './Aggiungi.jsx';
import { nomeCasa } from './Case.jsx';

const pct = (v, d = 0) => (v == null || !Number.isFinite(v) ? 'n.d.' : (v * 100).toFixed(d).replace('.', ',') + '%');
const CANALI = { airbnb: 'Airbnb', booking: 'Booking.com', vrbo: 'Vrbo', diretto: 'Diretto', altro: 'Altro' };
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const dataIt = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
const num = (v) => { const x = parseNumero(v); return x == null || Number.isNaN(x) ? null : x; };


// ── Rendimento ──────────────────────────────────────────────
export function Rendimento({ stato, vai, parametri }) {
  const casa = stato.casa || {};
  const uso = usoDi(casa);
  const [tipo, setTipo] = useState('anno');
  const [modifica, setModifica] = useState(parametri?.get('modifica') === '1');
  const r = useMemo(() => rendimentoCasa(stato, tipo), [stato, tipo]);
  const omi = PREZZI_CASA[String(casa.citta || '').trim().toLowerCase()];
  const canoneOmi = omi && Number(casa.mq) > 0 ? omi.affittoMq * Number(casa.mq) : null;

  if (uso !== 'breve' && uso !== 'lungo') {
    return (
      <section className="ca-page">
        <Testata titolo="Rendimento" sotto="Per le case che affitti." onIndietro={() => vai('')} />
        <div className="ca-card"><p>Questa casa è segnata come «{USI[uso].l}». Se la affitti, cambia l'uso e qui trovi incassi, imposte e quanto rende.</p>
          <button className="btn btn-ink" onClick={() => setModifica(true)}>Cambia l'uso della casa</button></div>
        <ImpostazioniAffitto casa={casa} aperto={modifica} onChiudi={() => setModifica(false)} />
      </section>
    );
  }

  const k = r.k;
  const mesi = k?.mesi || [];
  const quota = (m) => (r.lordo > 0 ? m.lordo / r.lordo : 0);
  return (
    <section className="ca-page ca-rend">
      <Testata titolo="Rendimento" sotto={`${nomeCasa(casa)}, ${USI[uso].l.toLowerCase()}`} onIndietro={() => vai('')}
        destra={<button className="ca-imp-btn" onClick={() => setModifica(true)}><Icona nome="matita" size={16} /> Dati</button>} />

      <nav className="ca-sub ca-rend-per" aria-label="Periodo">
        {[['anno', 'Quest\'anno'], ['12mesi', 'Ultimi 12 mesi'], ['anno_prima', String(+oggiISO().slice(0, 4) - 1)]].map(([v, l]) => (
          <button key={v} type="button" className={tipo === v ? 'on' : ''} aria-pressed={tipo === v} onClick={() => setTipo(v)}>{l}</button>
        ))}
      </nav>

      <div className="ca-rend-kpi">
        <div><span className="ca-kpi-l">Netto in tasca</span><b className="num">{eur(r.conto.netto)}</b><small>dopo spese e imposte</small></div>
        {k && <div><span className="ca-kpi-l">Occupazione</span><b className="num">{pct(k.occupazione)}</b><small>{k.notti} notti su {k.disponibili}{!casa.disponibile_dal && r.dal ? ', dal primo soggiorno' : ''}</small></div>}
        {k && <div><span className="ca-kpi-l">Prezzo medio a notte</span><b className="num">{k.adr ? eur(k.adr) : 'n.d.'}</b><small>pulizie escluse</small></div>}
        {!k && <div><span className="ca-kpi-l">Canone</span><b className="num">{eur(Number(casa.canone || 0))}</b><small>al mese</small></div>}
        <div><span className="ca-kpi-l">Rendimento netto</span><b className="num">{r.conto.rendNetto == null ? 'n.d.' : pct(r.conto.rendNetto, 1)}</b>
          <small>{r.conto.rendNetto == null ? <button className="ca-link" onClick={() => setModifica(true)}>inserisci il valore</button> : 'sul valore della casa, in un anno'}</small></div>
      </div>

      {uso === 'breve' && mesi.some((m) => m.lordo > 0) && (
        <section className="ca-dash-s" aria-labelledby="rend-mesi">
          <h2 className="ca-h2" id="rend-mesi">Mese per mese</h2>
          <div className="ca-card">
            <GraficoMesi mesi={mesi} tasse={(m) => r.tasse.dovute * quota(m)} />
          </div>
        </section>
      )}

      <section className="ca-dash-s" aria-labelledby="rend-conto">
        <h2 className="ca-h2" id="rend-conto">Dal lordo al netto</h2>
        <div className="ca-card">
          <Cascata righe={r.conto.righe} netto={r.conto.netto} />
          {r.spese.mutuo > 0 && <p className="ca-rend-cassa">Dopo le rate del mutuo ({eur(r.spese.mutuo * r.frazione)}) resta <b className="num">{eur(r.conto.cassa)}</b>.</p>}
          <p className="ca-muted small">
            Le spese della casa sono la stima annua dalle tue bollette e spese fisse{r.frazione < 1 ? `, contate per ${Math.round(r.frazione * 365)} giorni` : ''}. Imposte: {r.tasse.regola} su {eur(r.tasse.base)}.
            {r.tasse.giaTrattenute > 0 && ` Le piattaforme hanno già trattenuto ${eur(r.tasse.giaTrattenute)} come acconto: restano da versare circa ${eur(r.tasse.daVersare)}.`}
          </p>
        </div>
      </section>

      {k && (
        <section className="ca-dash-s" aria-labelledby="rend-dett">
          <h2 className="ca-h2" id="rend-dett">Nel dettaglio</h2>
          <div className="ca-card ca-rend-dett">
            <dl>
              <div><dt>Soggiorni</dt><dd className="num">{Math.round(k.soggiorni)}</dd></div>
              <div><dt>Durata media</dt><dd className="num">{k.durataMedia ? k.durataMedia.toFixed(1).replace('.', ',') + ' notti' : 'n.d.'}</dd></div>
              <div><dt>Incasso per notte disponibile (RevPAR)</dt><dd className="num">{k.revpar != null ? eur(k.revpar) : 'n.d.'}</dd></div>
              <div><dt>Commissioni sul lordo</dt><dd className="num">{r.lordo ? pct(r.commissioni / r.lordo, 1) : 'n.d.'}</dd></div>
              <div><dt>Margine netto sul lordo</dt><dd className="num">{pct(r.conto.margine)}</dd></div>
              {r.pareggio != null && r.spese.anno > 0 && <div><dt>Occupazione di pareggio</dt><dd className="num">{pct(r.pareggio)}</dd></div>}
            </dl>
            {k.canali.length > 1 && (
              <div className="ca-rend-canali" role="img" aria-label={k.canali.map((c) => `${CANALI[c.canale] || c.canale}: ${pct(c.lordo / r.lordo)}`).join(', ')}>
                {k.canali.map((c) => <span key={c.canale} style={{ flex: c.lordo }}><b>{CANALI[c.canale] || c.canale}</b> {pct(c.lordo / r.lordo)}</span>)}
              </div>
            )}
            {r.pareggio != null && r.spese.anno > 0 && <p className="ca-muted small">Pareggio: l'occupazione che copre le spese fisse della casa al prezzo medio di oggi, dopo commissioni, gestione e imposte. Nostro calcolo.</p>}
          </div>
        </section>
      )}

      {canoneOmi && uso === 'breve' && (
        <section className="ca-dash-s" aria-labelledby="rend-lungo">
          <h2 className="ca-h2" id="rend-lungo">E con un affitto lungo?</h2>
          <div className="ca-card">
            <p>A {omi.nome} il canone medio stimato dall'OMI è {eur(omi.affittoMq, 1)} al m² al mese: per {casa.mq} m² sono circa <b className="num">{eur(canoneOmi * 12)}</b> l'anno, che con la cedolare al {FISCO_AFFITTI.lungo.libero}% diventano <b className="num">{eur(canoneOmi * 12 * (1 - FISCO_AFFITTI.lungo.libero / 100))}</b>, prima delle spese che restano al proprietario.</p>
            <p className="ca-muted small">Fonte: {FONTE_OMI.nome}, quotazioni {FONTE_OMI.periodo}, licenza <a href={FONTE_OMI.licenzaUrl} target="_blank" rel="noopener">{FONTE_OMI.licenza}</a>. Media comunale e canone per la tua superficie: nostro calcolo, la zona della casa può cambiare molto il valore.</p>
          </div>
        </section>
      )}

      <p className="ca-muted small ca-rend-fonti">Regole fiscali verificate il {FISCO_AFFITTI.verificatoTesto}: {FONTI_AFFITTI.map((f, i) => <span key={f.url}>{i ? '; ' : ''}<a href={f.url} target="_blank" rel="noopener">{f.t}</a></span>)}. Sono stime: la dichiarazione la fai tu o il tuo CAF.</p>

      <ImpostazioniAffitto casa={casa} aperto={modifica} onChiudi={() => setModifica(false)} />
    </section>
  );
}

/** Barre per mese: netto, imposte, commissioni e costi dei soggiorni (impilati, sommano il lordo). */
function GraficoMesi({ mesi, tasse }) {
  const dati = mesi.map((m) => {
    const t = tasse(m);
    const costi = m.commissioni + m.costi;
    return { m, t, costi, netto: Math.max(0, m.lordo - t - costi) };
  });
  const max = Math.max(...dati.map((d) => d.m.lordo), 1);
  return (
    <figure className="ca-rgraf">
      <div className="ca-rgraf-barre" role="img" aria-label={dati.map((d) => `${MESI[+d.m.mese.slice(5) - 1]}: lordo ${eur(d.m.lordo)}, ${d.m.notti} notti`).join('; ')}>
        {dati.map((d) => (
          <div className="ca-rgraf-col" key={d.m.mese} title={`${eur(d.m.lordo)} lordi, ${d.m.notti} notti`}>
            <span className="ca-rgraf-v num">{d.m.lordo > 0 ? eur(d.m.lordo) : "\u00a0"}</span>
            <div className="ca-rgraf-track">
              <div className="ca-rgraf-pila" style={{ height: `${(d.m.lordo / max) * 100}%` }}>
                <i className="s-costi" style={{ flex: d.costi }} />
                <i className="s-tasse" style={{ flex: d.t }} />
                <i className="s-netto" style={{ flex: d.netto }} />
              </div>
            </div>
            <span className="ca-rgraf-l">{MESI[+d.m.mese.slice(5) - 1]}</span>
            <span className="ca-rgraf-n num">{d.m.notti ? d.m.notti + " n." : "\u00a0"}</span>
          </div>
        ))}
      </div>
      <figcaption className="ca-rgraf-leg">
        <span><i className="s-netto" /> Netto (prima delle spese della casa)</span>
        <span><i className="s-tasse" /> Imposte</span>
        <span><i className="s-costi" /> Commissioni e pulizie</span>
      </figcaption>
    </figure>
  );
}

/** Dal lordo al netto: ogni voce come barra proporzionale al lordo. */
function Cascata({ righe, netto }) {
  const lordo = righe.find((x) => x.k === 'lordo')?.v || 0;
  const scala = (v) => (lordo > 0 ? Math.min(100, (Math.abs(v) / lordo) * 100) : 0);
  return (
    <ul className="ca-cascata">
      {righe.map((x) => (
        <li key={x.k} className={x.k === 'lordo' ? 'tot' : 'meno'}>
          <span className="ca-cascata-l">{x.l}</span>
          <span className="ca-cascata-b"><i style={{ width: scala(x.v) + '%' }} /></span>
          <span className="num">{x.k === 'lordo' ? eur(x.v) : '− ' + eur(-x.v)}</span>
        </li>
      ))}
      <li className={'netto' + (netto < 0 ? ' neg' : '')}>
        <span className="ca-cascata-l">Netto</span>
        <span className="ca-cascata-b"><i style={{ width: scala(netto) + '%' }} /></span>
        <span className="num">{eur(netto)}</span>
      </li>
    </ul>
  );
}

/** Uso della casa, valore, regime fiscale, canone: i dati che servono al rendimento. */
export function ImpostazioniAffitto({ casa, aperto, onChiudi }) {
  const [f, setF] = useState(null);
  const v = f || {
    uso: usoDi(casa), valore: casa.valore ?? '', mq: casa.mq ?? '', regime: casa.regime || 'cedolare', cedolare_ridotta: !!casa.cedolare_ridotta,
    canone: casa.canone ?? '', concordato: !!casa.concordato, gestione_pct: casa.gestione_pct ?? '', aliquota_irpef: casa.aliquota_irpef ?? '',
    disponibile_dal: casa.disponibile_dal || '', notti_bloccate: casa.notti_bloccate ?? '',
  };
  const set = (k) => (x) => setF({ ...v, [k]: x && x.target ? x.target.value : x });
  const chiudi = () => { setF(null); onChiudi(); };
  const salva = (e) => {
    e.preventDefault();
    azioni.modificaCasa({
      uso: v.uso, regime: v.regime, cedolare_ridotta: v.uso === 'breve' && v.regime === 'cedolare' ? !!v.cedolare_ridotta : null,
      valore: num(v.valore), mq: num(v.mq), canone: v.uso === 'lungo' ? num(v.canone) : casa.canone ?? null, concordato: v.uso === 'lungo' ? !!v.concordato : null,
      gestione_pct: num(v.gestione_pct), aliquota_irpef: v.regime === 'ordinario' ? num(v.aliquota_irpef) : null,
      disponibile_dal: v.disponibile_dal || null, notti_bloccate: num(v.notti_bloccate),
    });
    chiudi();
  };
  const affittata = v.uso === 'breve' || v.uso === 'lungo';
  return (
    <Foglio aperto={aperto} onChiudi={chiudi} titolo="Dati della casa">
      <form className="ca-doc" onSubmit={salva}>
        <Campo label="Uso della casa">
          <Scelta nome="Uso" valore={v.uso} onChange={set('uso')} colonne={2} opzioni={Object.entries(USI).map(([k2, u]) => ({ v: k2, l: u.l, sub: u.sub }))} />
        </Campo>
        <Campo label="Valore della casa, in euro" hint="Prezzo pagato più spese, o una stima di oggi. Serve per il rendimento."><input inputMode="decimal" className="num" value={v.valore} onChange={set('valore')} placeholder="250000" /></Campo>
        <Campo label="Superficie, m²" hint="Per il confronto con il canone medio OMI della città."><input inputMode="decimal" className="num" value={v.mq} onChange={set('mq')} placeholder="60" /></Campo>
        {affittata && (
          <>
            {v.uso === 'lungo' && <Campo label="Canone mensile, in euro"><input inputMode="decimal" className="num" value={v.canone} onChange={set('canone')} placeholder="900" /></Campo>}
            <Campo label="Regime fiscale">
              <Scelta nome="Regime" valore={v.regime} onChange={set('regime')} colonne={2} opzioni={[{ v: 'cedolare', l: 'Cedolare secca' }, { v: 'ordinario', l: 'IRPEF ordinaria' }]} />
            </Campo>
            {v.regime === 'cedolare' && v.uso === 'breve' && (
              <label className="ca-check"><input type="checkbox" checked={!!v.cedolare_ridotta} onChange={(e) => set('cedolare_ridotta')(e.target.checked)} /> È la casa che scelgo per l'aliquota del {FISCO_AFFITTI.breve.ridotta}% (altrimenti {FISCO_AFFITTI.breve.aliquota}%)</label>
            )}
            {v.regime === 'cedolare' && v.uso === 'lungo' && (
              <label className="ca-check"><input type="checkbox" checked={!!v.concordato} onChange={(e) => set('concordato')(e.target.checked)} /> Canone concordato con i requisiti per l'aliquota del {FISCO_AFFITTI.lungo.concordato}% (altrimenti {FISCO_AFFITTI.lungo.libero}%). Vale per i contratti firmati entro il 2026: per quelli del 2027 l'aliquota è 5% o 1% e qui non è ancora calcolata</label>
            )}
            {v.regime === 'ordinario' && <Campo label="La tua aliquota IRPEF più alta, %" hint="Lo scaglione in cui cade il tuo reddito. Addizionali escluse."><input inputMode="decimal" className="num" value={v.aliquota_irpef} onChange={set('aliquota_irpef')} placeholder="33" /></Campo>}
            {v.uso === 'breve' && (
              <>
                <Campo label="Gestione, % sugli incassi netti di commissioni" hint="Se affidi la casa a un gestore. Lascia vuoto se fai da te."><input inputMode="decimal" className="num" value={v.gestione_pct} onChange={set('gestione_pct')} placeholder="0" /></Campo>
                <Campo label="Affittata dal" hint="Per l'occupazione: i giorni prima non contano."><input type="date" value={v.disponibile_dal} onChange={set('disponibile_dal')} /></Campo>
                <Campo label="Notti tolte dal calendario quest'anno" hint="Quando la usi tu o è chiusa."><input inputMode="numeric" className="num" value={v.notti_bloccate} onChange={set('notti_bloccate')} placeholder="0" /></Campo>
              </>
            )}
          </>
        )}
        <div className="ca-doc-ft"><button className="btn btn-ink">Salva</button></div>
      </form>
    </Foglio>
  );
}

// ── Soggiorni ───────────────────────────────────────────────
export function Soggiorni({ stato, vai }) {
  const [aperto, setAperto] = useState(null);
  const lista = useMemo(() => [...(stato.soggiorni || [])].sort((a, b) => b.arrivo.localeCompare(a.arrivo)), [stato.soggiorni]);
  const perMese = useMemo(() => {
    const m = new Map();
    for (const s of lista) { const k = s.arrivo.slice(0, 7); m.set(k, [...(m.get(k) || []), s]); }
    return [...m];
  }, [lista]);
  return (
    <section className="ca-page">
      <Testata titolo="Soggiorni" sotto="Ogni prenotazione con incasso e commissione. Nessun dato degli ospiti." onIndietro={() => vai('rendimento')} />
      <div className="ca-casa-azioni">
        <button className="btn btn-ink" onClick={() => vai('soggiorni/importa')}><Icona nome="upload" size={18} /> Carica il file della piattaforma</button>
        <button className="btn" onClick={() => setAperto({})}><Icona nome="piu" size={18} /> Aggiungi a mano</button>
      </div>
      {!lista.length && <div className="ca-card"><p className="ca-muted">Ancora nessun soggiorno. Il modo più veloce è caricare il file CSV dei guadagni che Airbnb, Booking.com o il tuo gestionale ti fanno scaricare.</p></div>}
      {perMese.map(([mese, l]) => (
        <section key={mese} className="ca-dash-s">
          <h2 className="ca-h2">{MESI[+mese.slice(5) - 1]} {mese.slice(0, 4)} <span className="ca-month-tot num">{eur(l.filter((x) => x.stato !== 'cancellata').reduce((t, x) => t + Number(x.lordo || 0), 0))}</span></h2>
          <div className="ca-card flush"><div className="ca-list">
            {l.map((s) => (
              <button key={s.id} type="button" className={'ca-row' + (s.stato === 'cancellata' ? ' ca-sogg-canc' : '')} onClick={() => setAperto(s)}>
                <span className="ca-due-d"><b className="num">{new Date(s.arrivo + 'T00:00:00').getDate()}</b><small>{MESI[+s.arrivo.slice(5, 7) - 1]}</small></span>
                <span className="ca-row-main">
                  <span className="ca-row-t">{notti(s.arrivo, s.partenza)} notti · {CANALI[s.canale] || 'Altro'}</span>
                  <span className="ca-row-s">{dataIt(s.arrivo)} → {dataIt(s.partenza)}{s.stato === 'cancellata' ? ' · cancellata' : ''}{s.commissione ? ` · commissione ${eur(s.commissione, 2)}` : ''}</span>
                </span>
                <span className="num ca-row-v">{eur(Number(s.lordo || 0), 2)}</span>
              </button>
            ))}
          </div></div>
        </section>
      ))}
      <Foglio aperto={!!aperto} onChiudi={() => setAperto(null)} titolo={aperto?.id ? 'Soggiorno' : 'Nuovo soggiorno'}>
        {aperto && <SchedaSoggiorno s={aperto} onFatto={() => setAperto(null)} />}
      </Foglio>
    </section>
  );
}

function SchedaSoggiorno({ s, onFatto }) {
  const oggi = oggiISO();
  const [v, setV] = useState({
    canale: s.canale || 'airbnb', arrivo: s.arrivo || oggi, partenza: s.partenza || addGiorni(oggi, 2),
    lordo: s.lordo ?? '', commissione: s.commissione ?? '', pulizie: s.pulizie ?? '', costi: s.costi ?? '', ritenuta: s.ritenuta ?? '',
    ospiti: s.ospiti ?? '', stato: s.stato || 'confermata',
  });
  const set = (k) => (x) => setV({ ...v, [k]: x && x.target ? x.target.value : x });
  const ok = v.arrivo && v.partenza && v.partenza > v.arrivo && num(v.lordo) != null;
  const salva = (e) => {
    e.preventDefault();
    if (!ok) return;
    azioni.salvaSoggiorno({
      ...(s.id ? { id: s.id } : { fonte: 'manuale' }), canale: v.canale, arrivo: v.arrivo, partenza: v.partenza, stato: v.stato,
      lordo: num(v.lordo), commissione: num(v.commissione), pulizie: num(v.pulizie), costi: num(v.costi), ritenuta: num(v.ritenuta), ospiti: num(v.ospiti),
    });
    if (!s.id) conta('soggiorno', v.canale);
    onFatto();
  };
  return (
    <form className="ca-doc" onSubmit={salva}>
      <Campo label="Canale"><select value={v.canale} onChange={set('canale')}>{Object.entries(CANALI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Campo>
      <div className="ca-grid2">
        <Campo label="Arrivo"><input type="date" value={v.arrivo} onChange={set('arrivo')} required /></Campo>
        <Campo label="Partenza"><input type="date" value={v.partenza} onChange={set('partenza')} required /></Campo>
      </div>
      <Campo label="Incasso lordo, €" hint="Quanto paga l'ospite per alloggio e pulizie, prima della commissione. È la base della cedolare. Tassa di soggiorno esclusa."><input inputMode="decimal" className="num" value={v.lordo} onChange={set('lordo')} required /></Campo>
      <div className="ca-grid2">
        <Campo label="Commissione, €"><input inputMode="decimal" className="num" value={v.commissione} onChange={set('commissione')} /></Campo>
        <Campo label="di cui pulizie, €" hint="Incassate dall'ospite"><input inputMode="decimal" className="num" value={v.pulizie} onChange={set('pulizie')} /></Campo>
      </div>
      <div className="ca-grid2">
        <Campo label="Pulizie e lavanderia pagate, €"><input inputMode="decimal" className="num" value={v.costi} onChange={set('costi')} /></Campo>
        <Campo label="Ritenuta trattenuta, €"><input inputMode="decimal" className="num" value={v.ritenuta} onChange={set('ritenuta')} /></Campo>
      </div>
      <Campo label="Stato"><Scelta nome="Stato" valore={v.stato} onChange={set('stato')} colonne={2} opzioni={[{ v: 'confermata', l: 'Confermata' }, { v: 'cancellata', l: 'Cancellata' }]} /></Campo>
      <div className="ca-doc-ft">
        {s.id && <button type="button" className="btn btn-line" onClick={() => { if (confirm('Eliminare il soggiorno?')) { azioni.eliminaSoggiorno(s.id); onFatto(); } }}><Icona nome="cestino" size={16} /> Elimina</button>}
        <button className="btn btn-ink" disabled={!ok}>Salva</button>
      </div>
    </form>
  );
}

// ── Import del file ─────────────────────────────────────────
export function ImportaSoggiorni({ stato, vai }) {
  const [file, setFile] = useState(null); // { nome, intestazioni, dati }
  const [mappa, setMappa] = useState({});
  const [canale, setCanale] = useState('altro');
  const [anteprima, setAnteprima] = useState(null);
  const [destinazioni, setDestinazioni] = useState({});
  const [esito, setEsito] = useState(null);
  const [errore, setErrore] = useState(null);
  const input = useRef(null);
  const case_ = useMemo(() => elencoCase().filter((c) => !c.remota), [stato]);
  const idAttiva = stato.casa?.id;

  const ricalcola = async (f, m, c) => setAnteprima(await soggiorniDa(f, m, c));
  const apri = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setErrore(null); setEsito(null);
    if (f.size > 5e6) { setErrore('Il file è troppo grande: sopra i 5 MB di solito non è un export di prenotazioni.'); return; }
    const testo = await f.text();
    const letto = leggiCSV(testo);
    if (!letto.intestazioni.length || !letto.dati.length) { setErrore('Non trovo righe nel file. Serve il CSV esportato dalla piattaforma, non il PDF.'); return; }
    const m = abbina(letto.intestazioni);
    const c = canaleDa(letto.intestazioni);
    setFile({ nome: f.name, ...letto }); setMappa(m); setCanale(c); setDestinazioni({});
    await ricalcola(letto, m, c);
  };
  const cambiaMappa = (campo, i) => { const m = { ...mappa }; if (i === '') delete m[campo]; else m[campo] = Number(i); setMappa(m); ricalcola(file, m, canale); };
  const cambiaCanale = (c) => { setCanale(c); ricalcola(file, mappa, c); };

  const annunci = useMemo(() => [...new Set((anteprima?.soggiorni || []).map((s) => s.annuncio || ''))], [anteprima]);
  const conferma = () => {
    const perCasa = new Map();
    for (const s of anteprima.soggiorni) {
      const dest = annunci.length > 1 ? destinazioni[s.annuncio || ''] ?? idAttiva : idAttiva;
      if (dest === 'salta') continue;
      perCasa.set(dest, [...(perCasa.get(dest) || []), s]);
    }
    let aggiunti = 0;
    for (const [id, l] of perCasa) aggiunti += aggiungiSoggiorniA(id, l);
    conta('soggiorni_importati', canale);
    setEsito({ aggiunti, doppi: anteprima.soggiorni.length - aggiunti });
    setFile(null); setAnteprima(null);
  };

  const opzioniColonne = file ? file.intestazioni.map((h, i) => ({ h, i })).filter((x) => !colonnaPersonale(x.h)) : [];
  const nCanc = (anteprima?.soggiorni || []).filter((s) => s.stato === 'cancellata').length;
  return (
    <section className="ca-page">
      <Testata titolo="Carica i soggiorni" sotto="Il file CSV dei guadagni o delle prenotazioni, da Airbnb, Booking.com o dal tuo gestionale." onIndietro={() => vai('soggiorni')} />
      <div className="ca-card">
        <ol className="ca-import-passi">
          <li><b>Airbnb</b>: Menu, Guadagni, scheda dei pagamenti ricevuti o in arrivo, Esporta CSV.</li>
          <li><b>Booking.com</b>: Extranet, Prenotazioni, scegli le date, Scarica.</li>
          <li><b>Gestionale</b>: l'esportazione delle prenotazioni in CSV.</li>
        </ol>
        <input ref={input} type="file" accept=".csv,text/csv,text/plain" hidden onChange={apri} />
        <button className="btn btn-ink" onClick={() => input.current?.click()}><Icona nome="upload" size={18} /> Scegli il file</button>
        <p className="ca-privacy"><Icona nome="lucchetto" size={16} /> Il file si legge su questo dispositivo e non viene inviato a nessuno. Salviamo solo date, numero di ospiti e importi: le colonne con i nomi degli ospiti vengono ignorate.</p>
        {errore && <div className="ca-alert warn" role="alert"><Icona nome="allerta" size={18} /><span>{errore}</span></div>}
        {esito && (
          <div className="ca-alert ok" role="status"><Icona nome="ok" size={18} /><span>
            {esito.aggiunti === 1 ? 'Aggiunto 1 soggiorno' : `Aggiunti ${esito.aggiunti} soggiorni`}{esito.doppi ? `; ${esito.doppi} c'erano già` : ''}.
            {' '}<button className="ca-link" onClick={() => vai('rendimento')}>Vedi il rendimento</button>
          </span></div>
        )}
      </div>

      {file && anteprima && (
        <>
          <section className="ca-dash-s">
            <h2 className="ca-h2">Colonne di «{file.nome}»</h2>
            <div className="ca-card">
              <p className="ca-muted small">Le ho abbinate da sole: controlla e correggi se serve. Senza l'incasso lordo il conto delle imposte non è giusto: se il file ha solo il netto, lo ricostruisco sommando la commissione.</p>
              <Campo label="Piattaforma"><select value={canale} onChange={(e) => cambiaCanale(e.target.value)}>{Object.entries(CANALI).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Campo>
              <div className="ca-import-mappa">
                {Object.entries(CAMPI).map(([campo, def]) => (
                  <Campo key={campo} label={def.l + (def.obbligatorio ? '' : '')}>
                    <select value={mappa[campo] ?? ''} onChange={(e) => cambiaMappa(campo, e.target.value)}>
                      <option value="">nessuna</option>
                      {opzioniColonne.map((x) => <option key={x.i} value={x.i}>{x.h}</option>)}
                    </select>
                  </Campo>
                ))}
              </div>
            </div>
          </section>

          {annunci.length > 1 && (
            <section className="ca-dash-s">
              <h2 className="ca-h2">Più alloggi nel file</h2>
              <div className="ca-card">
                {annunci.map((a) => (
                  <Campo key={a} label={a || 'Senza nome'}>
                    <select value={destinazioni[a] ?? idAttiva} onChange={(e) => setDestinazioni({ ...destinazioni, [a]: e.target.value })}>
                      {case_.map((c, i) => <option key={c.id} value={c.id}>{nomeCasa(c, i)}</option>)}
                      <option value="salta">Non importare</option>
                    </select>
                  </Campo>
                ))}
              </div>
            </section>
          )}

          <section className="ca-dash-s">
            <h2 className="ca-h2">Anteprima</h2>
            <div className="ca-card">
              <p><b className="num">{anteprima.soggiorni.length}</b> soggiorni{nCanc ? `, di cui ${nCanc} cancellati` : ''}, incasso lordo <b className="num">{eur(anteprima.soggiorni.filter((s) => s.stato !== 'cancellata').reduce((t, s) => t + s.lordo, 0))}</b>.</p>
              {(anteprima.scartate.tipo + anteprima.scartate.date + anteprima.scartate.importi) > 0 && (
                <p className="ca-muted small">Righe saltate: {anteprima.scartate.tipo} pagamenti o rettifiche, {anteprima.scartate.date} senza date valide, {anteprima.scartate.importi} senza importo. Date lette come {anteprima.formato === 'mga' ? 'mese/giorno/anno' : anteprima.formato === 'gma' ? 'giorno/mese/anno' : 'anno-mese-giorno'}.</p>
              )}
              <div className="ca-list">
                {anteprima.soggiorni.slice(0, 5).map((s, i) => (
                  <div className="ca-row" key={i}>
                    <span className="ca-row-main"><span className="ca-row-t">{dataIt(s.arrivo)} → {dataIt(s.partenza)}, {notti(s.arrivo, s.partenza)} notti</span><span className="ca-row-s">{s.annuncio || CANALI[s.canale]}{s.commissione ? ` · commissione ${eur(s.commissione, 2)}` : ''}</span></span>
                    <span className="num ca-row-v">{eur(s.lordo, 2)}</span>
                  </div>
                ))}
              </div>
              <div className="ca-doc-ft"><button className="btn btn-ink" disabled={!anteprima.soggiorni.length} onClick={conferma}>Importa {anteprima.soggiorni.length} soggiorni</button></div>
            </div>
          </section>
        </>
      )}
    </section>
  );
}
