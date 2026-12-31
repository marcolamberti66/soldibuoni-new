// ─────────────────────────────────────────────────────────────
// Più case: la fila in cima a ogni schermata, la vista
// "Le tue case" con i conti di tutte e il fisco d'insieme, il
// riquadro del rendimento per le case in affitto.
// ─────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from 'react';
import { elencoCase, cambiaCasa, statoCasa, useEsempio } from '../../casa/store.js';
import { useAccount, sincronizzaOra } from '../../casa/sync.js';
import { calcolaAvvisi } from '../../casa/insights.js';
import { eur } from '../../casa/model.js';
import { rendimentoCasa, speseCasa, fiscoPortafoglio } from '../../casa/affitti.js';
import { USI, usoDi, rende, FISCO_AFFITTI, FONTI_AFFITTI } from '../../data/affitti.js';
import { Icona, Foglio } from './ui.jsx';
import { Testata } from './Aggiungi.jsx';
import Account from './Account.jsx';

const pct = (v, d = 0) => (v == null || !Number.isFinite(v) ? 'n.d.' : (v * 100).toFixed(d).replace('.', ',') + '%');
export const nomeCasa = (c, i) => c?.nome || (c?.citta ? `Casa a ${c.citta}` : i ? `Casa ${i + 1}` : 'La tua casa');

/** Dove si arriva cambiando casa: la stessa schermata, se esiste anche nell'altra. */
function schermataPer(casa, rotta) {
  const sezione = rotta.split('?')[0].split('/')[0];
  if (['case', 'nuova-casa'].includes(sezione)) return '';
  if (['rendimento', 'soggiorni'].includes(sezione)) return rende(casa) ? sezione : '';
  return rotta;
}

/** Con due o più case: la fila in cima a ogni schermata. Dice quale casa è aperta, un tocco apre
 *  l'altra sulla stessa schermata. L'ordine non cambia mai, così ogni casa resta al suo posto. */
export function FilaCase({ stato, rotta, vai }) {
  const esempio = useEsempio();
  const fila = useRef(null);
  const case_ = useMemo(() => elencoCase().map((c, i) => {
    const s = c.attiva ? stato : statoCasa(c.id);
    return { ...c, nome: nomeCasa(c, i), daFare: s?.casa ? calcolaAvvisi(s).filter((a) => a.livello !== 'info').length : 0 };
  }), [stato]);
  const id = stato.casa?.id;
  const tutte = rotta === 'case', fuori = tutte || rotta === 'nuova-casa'; // schermate che non parlano della casa aperta
  useEffect(() => {
    const f = fila.current, el = f?.querySelector('.on');
    if (el) f.scrollTo({ left: el.offsetLeft - (f.clientWidth - el.offsetWidth) / 2 });
  }, [id, fuori]);
  if (esempio || case_.length < 2) return null;
  const apri = (c) => {
    const dopo = schermataPer(c, rotta);
    if (!c.attiva) cambiaCasa(c.id);
    if (dopo !== rotta) vai(dopo);
    // Mentre si aggiunge una spesa si cambia solo la destinazione: la pagina resta ferma.
    else if (!c.attiva && !rotta.startsWith('aggiungi')) window.scrollTo(0, 0);
  };
  return (
    <nav className="ca-case" aria-label="Le tue case">
      <div className="ca-case-f" ref={fila}>
        {case_.map((c) => (
          <button key={c.id} type="button" className={'ca-case-b' + (c.attiva && !fuori ? ' on' : '')} aria-current={c.attiva && !fuori ? 'true' : undefined} onClick={() => apri(c)}>
            <span className="ca-case-n">{c.nome}</span>
            {c.daFare > 0 && !c.attiva && <b className="ca-case-p" role="img" aria-label={`${c.daFare} da fare`} />}
          </button>
        ))}
      </div>
      <a href="#/case" className={'ca-case-b ca-case-t' + (tutte ? ' on' : '')} aria-current={tutte ? 'page' : undefined}>Tutte</a>
      <span className="ca-sr" role="status">Casa aperta: {nomeCasa(stato.casa)}</span>
    </nav>
  );
}

/** Con più case: dove finisce la spesa che si sta aggiungendo. */
export function Destinazione({ stato }) {
  if (elencoCase().length < 2) return null;
  return <p className="ca-dest"><Icona nome={USI[usoDi(stato.casa)].icona} size={18} /><span>Si aggiunge a <strong>{nomeCasa(stato.casa)}</strong>. Se è di un'altra casa, toccala qui in alto.</span></p>;
}

/** Casa presente solo sull'account: finché non è scaricata non si mostrano stime al suo posto. */
export function CasaDaScaricare({ stato, vai }) {
  const acc = useAccount();
  const nome = nomeCasa(stato.casa);
  if (!acc.utente) return <section className="ca-page"><Testata titolo={nome} sotto="Questa casa è sul tuo account. Accedi con la tua email per aprirla." /><Account /></section>;
  if (acc.stato !== 'errore') return <p className="ca-sync-wait" aria-busy="true">Apro {nome}…</p>;
  return (
    <section className="ca-page">
      <Testata titolo={nome} sotto="Non riesco a scaricarla. Controlla la connessione e riprova." />
      <div className="ca-casa-azioni">
        <button type="button" className="btn btn-ink" onClick={sincronizzaOra}>Riprova</button>
        <button type="button" className="btn btn-line" onClick={() => vai('case')}>Le tue case</button>
      </div>
    </section>
  );
}

/** Con una casa sola: il suo nome in cima alla schermata Casa, da cui si aggiunge la seconda. */
export function NomeCasa({ stato, vai }) {
  const [aperto, setAperto] = useState(false);
  const esempio = useEsempio();
  const uso = usoDi(stato.casa);
  const nome = nomeCasa(stato.casa);
  if (esempio) return <p className="eyebrow">{nome}</p>;
  return (
    <>
      <button type="button" className="ca-casa-sel" onClick={() => setAperto(true)} aria-haspopup="dialog">
        <span className="eyebrow">{nome}</span>
        {uso !== 'principale' && <span className="ca-uso-chip">{USI[uso].l}</span>}
        <Icona nome="freccia" size={14} className="ca-casa-sel-i" />
      </button>
      <Foglio aperto={aperto} onChiudi={() => setAperto(false)} titolo="Le tue case">
        <p>Puoi aggiungere una seconda casa o una casa che affitti. Ogni casa ha le sue spese, le sue scadenze e le persone che inviti. Quando ne hai più di una, passi dall'una all'altra con un tocco in cima a ogni schermata.</p>
        <div className="ca-casa-azioni">
          <button type="button" className="btn btn-ink" onClick={() => { setAperto(false); vai('nuova-casa'); }}><Icona nome="piu" size={18} /> Aggiungi una casa</button>
        </div>
      </Foglio>
    </>
  );
}

/** Riquadro sotto il disegno, per le case in affitto: quanto rende quest'anno. */
export function RiquadroRendimento({ stato, vai }) {
  const r = useMemo(() => rendimentoCasa(stato, 'anno'), [stato]);
  if (!rende(stato.casa)) return null;
  const vuota = r.uso === 'breve' ? !(stato.soggiorni || []).length : !(Number(stato.casa?.canone) > 0);
  return (
    <section className="ca-dash-s" aria-labelledby="dash-rend">
      <div className="ca-h2-row"><h2 className="ca-h2" id="dash-rend">Quanto rende</h2><span className="ca-muted small">{r.periodo.etichetta}, fino a oggi</span></div>
      <div className="ca-card ca-rend-mini">
        {vuota ? (
          <div className="ca-empty-s">
            <span>{r.uso === 'breve' ? 'Carica il file dei guadagni della piattaforma o inserisci i soggiorni: il conto si fa da solo.' : 'Inserisci il canone mensile per vedere quanto ti resta.'}</span>
            <button className="btn btn-ink ca-sm" onClick={() => vai(r.uso === 'breve' ? 'soggiorni/importa' : 'rendimento?modifica=1')}>{r.uso === 'breve' ? 'Carica i soggiorni' : 'Inserisci il canone'}</button>
          </div>
        ) : (
          <button type="button" className="ca-rend-mini-b" onClick={() => vai('rendimento')}>
            <span><small className="ca-kpi-l">Netto in tasca</small><b className="num">{eur(r.conto.netto)}</b></span>
            {r.k && <span><small className="ca-kpi-l">Occupazione</small><b className="num">{pct(r.k.occupazione)}</b></span>}
            {r.k && <span><small className="ca-kpi-l">Prezzo medio a notte</small><b className="num">{r.k.adr ? eur(r.k.adr) : 'n.d.'}</b></span>}
            <span><small className="ca-kpi-l">Rendimento netto</small><b className="num">{r.conto.rendNetto == null ? 'manca il valore' : pct(r.conto.rendNetto, 1)}</b></span>
            <Icona nome="freccia" size={18} />
          </button>
        )}
      </div>
    </section>
  );
}

/** "Le tue case": spese, incassi e netto di ogni casa, più il fisco d'insieme. */
export function LeTueCase({ stato, vai }) {
  const acc = useAccount();
  const righe = useMemo(() => elencoCase().map((c, i) => {
    const s = statoCasa(c.id);
    if (!s?.casa) return { meta: c, i, stato: null };
    const r = rende(s.casa) ? rendimentoCasa(s, 'anno') : null;
    return { meta: c, i, stato: s, r, spese: speseCasa(s) };
  }), [stato]);
  const fisco = fiscoPortafoglio(righe.filter((x) => x.stato));
  const tot = righe.reduce((t, x) => ({
    spese: t.spese + (x.spese ? x.spese.anno + x.spese.mutuo : 0),
    incassi: t.incassi + (x.r ? x.r.lordo : 0),
    netto: t.netto + (x.r ? x.r.conto.cassa : 0),
  }), { spese: 0, incassi: 0, netto: 0 });
  const nomeDi = (x) => nomeCasa(x.stato?.casa || x.meta, x.i);

  return (
    <section className="ca-page">
      <Testata titolo="Le tue case" sotto="Spese di ogni casa in un anno, e per le case in affitto quanto è entrato e quanto resta da inizio anno." onIndietro={() => vai('')} />

      <div className="ca-card">
        <div className="ca-split">
          <div><span className="ca-kpi-l">Spese, stima annua</span><span className="num">{eur(tot.spese)}</span></div>
          <div><span className="ca-kpi-l">Incassi da inizio anno</span><span className="num">{eur(tot.incassi)}</span></div>
          <div><span className="ca-kpi-l">Resta dopo mutuo e imposte</span><span className="num">{eur(tot.netto)}</span></div>
        </div>
      </div>

      <div className="ca-card flush">
        <div className="ca-list">
          {righe.map((x) => (
            <button key={x.meta.id} type="button" className="ca-row ca-casa-r" onClick={() => { cambiaCasa(x.meta.id); vai(x.r ? 'rendimento' : ''); }}>
              <span className="ca-casa-ico"><Icona nome={USI[usoDi(x.stato?.casa || x.meta)].icona} size={18} /></span>
              <span className="ca-row-main">
                <span className="ca-row-t">{nomeDi(x)}</span>
                <span className="ca-row-s">
                  {USI[usoDi(x.stato?.casa || x.meta)].l}
                  {!x.stato ? ' · sul tuo account, aprila per scaricarla' : x.r ? ` · incassi ${eur(x.r.lordo)} · netto ${eur(x.r.conto.netto)}` : ''}
                </span>
              </span>
              <span className="ca-costo-v">{x.spese ? <><span className="num">{eur(x.spese.anno + x.spese.mutuo)}</span><small>spese l'anno</small></> : <Icona nome="freccia" size={18} />}</span>
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn btn-line" onClick={() => vai('nuova-casa')}><Icona nome="piu" size={18} /> Aggiungi una casa</button>

      {fisco.nBrevi > 0 && (
        <section className="ca-dash-s" aria-labelledby="fisco-h">
          <h2 className="ca-h2" id="fisco-h">Affitti brevi: le regole su tutte le case</h2>
          {fisco.oltreSoglia && (
            <div className="ca-alert warn" role="status"><Icona nome="allerta" size={18} /><span>
              Hai {fisco.nBrevi} case in affitto breve. Dal 2026 il regime delle locazioni brevi vale fino a {FISCO_AFFITTI.breve.maxAppartamenti} appartamenti per anno: oltre, l'attività si presume d'impresa (legge 199/2025, art. 1, comma 17). Le imposte che vedi qui non valgono per l'attività d'impresa: parlane con un commercialista.
            </span></div>
          )}
          {fisco.piuRidotte && (
            <div className="ca-alert warn" role="status"><Icona nome="allerta" size={18} /><span>Hai segnato più di una casa con la cedolare al {FISCO_AFFITTI.breve.ridotta}%: l'aliquota ridotta vale per una sola casa all'anno, a tua scelta, indicata in dichiarazione.</span></div>
          )}
          {fisco.migliore && (fisco.nessunaRidotta || fisco.sceltaDiversa) && (
            <div className="ca-alert ok" role="status"><Icona nome="info" size={18} /><span>
              Con i soggiorni inseriti finora, l'aliquota del {FISCO_AFFITTI.breve.ridotta}% pesa di più su «{nomeDi(fisco.migliore)}»: con il {FISCO_AFFITTI.breve.aliquota}% pagheresti circa {eur(fisco.risparmio)} in più su quella casa (nostro calcolo sugli incassi lordi da inizio anno). La scelta si fa in dichiarazione.
            </span></div>
          )}
          {acc.utente && <p className="ca-muted small">Le soglie valgono per chi dichiara il reddito. Se una casa condivisa è intestata a un'altra persona, non conta per te.</p>}
          <p className="ca-muted small">Fonti: {FONTI_AFFITTI.slice(0, 2).map((f, i) => <span key={f.url}>{i ? '; ' : ''}<a href={f.url} target="_blank" rel="noopener">{f.t}</a></span>)}. Verificate il {FISCO_AFFITTI.verificatoTesto}.</p>
        </section>
      )}
    </section>
  );
}
