import { useMemo, useState } from 'react';
import { azioni, elencoCase, useEsempio } from '../../casa/store.js';
import { CATEGORIE, ORDINE, GRUPPI, vociAttese, costoMensile, eur, num, dataBreve, giorniTra, oggiISO, addGiorni } from '../../casa/model.js';
import { calcolaAvvisi, calcolaScadenze } from '../../casa/insights.js';
import { Icona, IconaCategoria } from './ui.jsx';
import PrimiPassi, { primiPassiChiusi } from './PrimiPassi.jsx';
import Account from './Account.jsx';
import { useAccount } from '../../casa/sync.js';
import { vociCosto, calendarioAnno, nomeMese } from '../../casa/cruscotto.js';
import { stimaCasa } from '../../data/stima-casa.js';
import CasaDisegno from './CasaDisegno.jsx';
import { riepilogoRegistro } from '../../casa/registro.js';
import { NomeCasa, RiquadroRendimento } from './Case.jsx';

export function Avviso({ a, vai }) {
  const ico = a.livello === 'info' ? 'info' : 'allerta';
  return (
    <article className={'ca-av ' + a.livello}>
      <span className="ca-av-ico"><Icona nome={ico} size={18} /></span>
      <div className="ca-av-b">
        <h3>{a.titolo}</h3>
        <p>{a.testo}</p>
        <div className="ca-av-act">
          {a.azione?.tipo === 'vai' && <button className="ca-link" onClick={() => vai(a.azione.href.replace('#/', ''))}>{a.azione.label}</button>}
          {a.azione?.tipo === 'pagato' && <button className="ca-link" onClick={() => azioni.modificaDocumento(a.azione.docId, { pagato: true })}>{a.azione.label}</button>}
          <button className="ca-link muted" onClick={() => azioni.archiviaAvviso(a.id)}>Ho capito</button>
        </div>
      </div>
    </article>
  );
}

export function RigaScadenza({ s, onApri }) {
  const g = giorniTra(oggiISO(), s.data);
  const quando = g < 0 ? `${-g} gg fa` : g === 0 ? 'oggi' : g === 1 ? 'domani' : `tra ${g} gg`;
  const d = new Date(s.data + 'T00:00:00');
  return (
    <button className="ca-due" onClick={onApri}>
      <span className="ca-due-d"><b className="num">{d.getDate()}</b><small>{d.toLocaleDateString('it-IT', { month: 'short' })}</small></span>
      <span className="ca-row-main">
        <span className="ca-row-t">{s.titolo}</span>
        <span className="ca-row-s">
          {quando}
          {s.tipo === 'pagamento' || s.tipo === 'ricorrente' ? (s.automatico ? ' · addebito automatico' : ' · da pagare') : ''}
        </span>
      </span>
      {s.importo ? <span className="num ca-row-v">{eur(s.importo, 2)}</span> : <Icona nome="freccia" size={18} />}
    </button>
  );
}

export default function Panoramica({ stato, vai }) {
  const acc = useAccount();
  const costi = useMemo(() => vociCosto(stato), [stato]);
  const cal = useMemo(() => calendarioAnno(stato), [stato]);
  const avvisi = useMemo(() => calcolaAvvisi(stato), [stato]);
  const [meseSel, setMeseSel] = useState(null);
  // Con più case il nome sta nella fila in cima: il suo posto lo prende il titolo e il disegno sale.
  const esempio = useEsempio();
  const piuCase = !esempio && elencoCase().length > 1;
  const titolo = <h1 className="ca-h2" id="dash-costo">Quanto costa la casa</h1>;
  const nDoc = stato.documenti.length + stato.ricorrenti.length;
  const mancanti = vociAttese(stato.casa).filter((c) => !costi.voci.find((v) => v.cat === c));
  const salva = !acc.utente && stato.casa?.id !== 'esempio' && <div className="ca-salva"><Account /></div>;

  // Casa ancora vuota: la stima per una casa come questa, finché non arrivano i dati veri.
  if (!nDoc) {
    const st = stimaCasa({ citta: stato.casa?.citta, persone: stato.casa?.persone, riscaldamento: stato.casa?.riscaldamento, mq: stato.casa?.mq });
    return (
      <section className="ca-page">
        <header className="ca-casa-hd">
          {piuCase ? <h1 className="ca-h2">Quanto costa la casa</h1> : <NomeCasa stato={stato} vai={vai} />}
          <button className="ca-imp-btn" onClick={() => vai('impostazioni')}><Icona nome="menu" size={16} /> Impostazioni</button>
        </header>
        <div className="ca-card ca-stima">
          <p className="ca-dash-k">Intanto, una stima</p>
          <p className="ca-stima-n"><span className="num">{eur(st.mese)}</span> al mese di luce, gas e TARI</p>
          <p className="ca-muted">Per una casa come la tua{st.citta ? ` a ${st.citta.citta}` : ''}, ai prezzi ARERA di questo trimestre. Ogni documento che carichi sostituisce la stima con il dato vero.{st.tariComunale && <> La TARI è calcolata con le <a href={`/tari/${st.citta.slug}`}>tariffe del Comune</a>{stato.casa?.mq ? ` per ${stato.casa.mq} m²` : ', per 100 m²: scrivi i metri quadri in Impostazioni per il tuo importo'}.</>}</p>
          <div className="ca-stima-casa">
            <CasaDisegno stima vai={vai} titolo={stato.casa?.titolo}
              voci={st.voci.map((v) => ({ cat: v.cat, mensile: v.anno / 12, fonte: 'stima' }))}
              mancanti={vociAttese(stato.casa).filter((c) => !st.voci.find((v) => v.cat === c))} />
          </div>
        </div>
        <RiquadroRendimento stato={stato} vai={vai} />
        {salva}
        <PrimiPassi stato={stato} vai={vai} vuota />
        <Completa mancanti={vociAttese(stato.casa)} vai={vai} />
      </section>
    );
  }

  const oggi = oggiISO();
  const tutte = calcolaScadenze(stato, 45);
  const tra30 = addGiorni(oggi, 30);
  const conImporto = (x) => (x.tipo === 'pagamento' || x.tipo === 'ricorrente') && Number(x.importo) > 0;
  const mese = tutte.filter((x) => x.data >= oggi && x.data <= tra30 && conImporto(x));
  const totMese = mese.reduce((t, x) => t + Number(x.importo), 0);
  const autoMese = mese.filter((x) => x.automatico).reduce((t, x) => t + Number(x.importo), 0);
  const prossime = tutte.filter((x) => x.data >= oggi).slice(0, 5);
  const daFare = avvisi.filter((x) => x.livello !== 'info');
  const picchi = cal.mesi.filter((m) => m.picco).sort((a, b) => b.totale - a.totale);
  const sel = meseSel ? cal.mesi.find((m) => m.chiave === meseSel) : null;

  return (
    <section className="ca-page ca-dash">
      {/* La casa disegnata è la prima cosa che si vede: tutto il resto viene dopo. */}
      <header className="ca-casa-hd">
        {piuCase ? titolo : <NomeCasa stato={stato} vai={vai} />}
        <button className="ca-imp-btn" onClick={() => vai('impostazioni')}><Icona nome="menu" size={16} /> Impostazioni</button>
      </header>
      <section className="ca-dash-s" aria-labelledby="dash-costo">
        {!piuCase && titolo}
        <div className="ca-card ca-costo">
          <div className="ca-costo-g">
          <CasaDisegno voci={costi.voci} mancanti={mancanti} titolo={stato.casa?.titolo} vai={vai} />
          <div>
          <p className="ca-costo-tot"><span className="num">{eur(costi.totale)}</span> l'anno <span className="ca-costo-m">· <span className="num">{eur(costi.totale / 12)}</span> al mese</span></p>
          <div className="ca-split">
            {costi.gruppi.map((g) => <div key={g.g}><span className="ca-kpi-l">{g.label}</span><span className="num">{eur(g.anno)}</span></div>)}
          </div>
          <div className="ca-list ca-costo-list">
            {costi.voci.map((v) => (
              <button className="ca-row ca-costo-r" key={v.cat} onClick={() => vai('voce/' + v.cat)}>
                <IconaCategoria cat={v.cat} size={34} />
                <span className="ca-row-main">
                  <span className="ca-row-t">{v.label} <span className="ca-quota num">{Math.round(v.quota)}%</span></span>
                  <span className="ca-row-s">
                    {v.andamento ? <Var v={v.andamento.var} testo="sull'anno prima" />
                      : v.confronto ? <Var v={v.confronto.var} testo={'rispetto alla ' + v.confronto.testo} neutro />
                      : v.fonte === 'ricorrente' ? 'spesa fissa' : 'dalle bollette'}
                  </span>
                </span>
                <span className="ca-costo-v"><span className="num">{eur(v.anno)}</span><small className="num">{eur(v.mensile)}/mese</small></span>
              </button>
            ))}
          </div>
          <div className="ca-costo-vai">
            <button className="ca-link" onClick={() => vai('archivio')}>Tutte le spese e i documenti →</button>
            <button className="ca-link" onClick={() => vai('anno')}>La casa nell'anno →</button>
          </div>
          </div>
          </div>
        </div>
      </section>

      <RiquadroRendimento stato={stato} vai={vai} />

      <Radar stato={stato} vai={vai} avvisi={avvisi} totMese={totMese} autoMese={autoMese} prossime={prossime} />

      <RegistroCasa stato={stato} vai={vai} />

      <section className="ca-dash-s" aria-labelledby="dash-anno">
        <div className="ca-h2-row"><h2 className="ca-h2" id="dash-anno">Quando pesa</h2><span className="ca-muted small">prossimi 12 mesi</span></div>
        <div className="ca-card ca-cal">
          <p className="ca-cal-s">
            {picchi.length
              ? <>Il mese più pesante è <b>{nomeMese(picchi[0].chiave, true)}</b>: <span className="num">{eur(picchi[0].totale)}</span>, per {picchi[0].voci.slice(0, 2).map((v) => v.titolo).join(' e ')}.{picchi.length > 1 && <> Poi {picchi.slice(1, 3).map((m) => nomeMese(m.chiave, true)).join(' e ')}.</>}</>
              : <>Nessun mese fuori scala: in media <span className="num">{eur(cal.totale / 12)}</span> al mese.</>}
          </p>
          <div className="ca-cal-g" role="list">
            {cal.mesi.map((m) => (
              <button key={m.chiave} role="listitem" className={'ca-cal-m' + (m.picco ? ' picco' : '') + (meseSel === m.chiave ? ' on' : '')}
                onClick={() => setMeseSel(meseSel === m.chiave ? null : m.chiave)}
                aria-label={`${nomeMese(m.chiave, true)}: ${eur(m.totale)}${m.stimato > 0 ? `, di cui ${eur(m.stimato)} stimati` : ''}`}>
                <span className="ca-cal-b">
                  <i className="st" style={{ height: (cal.max ? (m.stimato / cal.max) * 100 : 0) + '%' }} />
                  <i className="ce" style={{ height: (cal.max ? (m.certo / cal.max) * 100 : 0) + '%' }} />
                </span>
                <span className="ca-cal-l">{nomeMese(m.chiave)}</span>
              </button>
            ))}
          </div>
          <p className="ca-cal-leg"><span><i className="ce" /> rate e scadenze note</span><span><i className="st" /> bollette, in media</span></p>
          {sel && (
            <div className="ca-cal-det">
              <p className="ca-cal-dt">{nomeMese(sel.chiave, true)} · <span className="num">{eur(sel.totale)}</span></p>
              {sel.voci.length ? sel.voci.map((v, i) => (
                <p key={i} className="ca-cal-dr"><IconaCategoria cat={v.cat} size={24} /><span>{v.titolo}{v.tipo === 'certo' && v.data ? ' · ' + dataBreve(v.data) : ''}</span><b className="num">{eur(v.importo)}</b></p>
              )) : <p className="ca-muted">Niente in programma.</p>}
            </div>
          )}
        </div>
      </section>

      {salva}
      <PrimiPassi stato={stato} vai={vai} />
      {mancanti.length > 0 && <Completa mancanti={mancanti} vai={vai} />}
    </section>
  );
}

function Var({ v, testo, neutro }) {
  const r = Math.round(v);
  if (Math.abs(r) < 3) return <span className="ca-var">in linea {testo.replace(/^rispetto alla /, 'con la ').replace(/^sull'anno prima$/, "con l'anno prima")}</span>;
  return <span className={'ca-var ' + (neutro ? 'n' : r > 0 ? 'su' : 'giu')}>{r > 0 ? '▲' : '▼'} {Math.abs(r)}% {testo}</span>;
}

function Completa({ mancanti, vai }) {
  const gruppi = Object.keys(GRUPPI).map((g) => [g, mancanti.filter((c) => CATEGORIE[c].gruppo === g)]).filter(([, l]) => l.length);
  return (
    <div className="ca-complete">
      <h2 className="ca-h2">Completa il quadro</h2>
      <p className="ca-muted">Più voci aggiungi, più il costo della casa è reale.</p>
      {gruppi.map(([g, lista]) => (
        <div key={g} className="ca-complete-g">
          <p className="ca-complete-l">{GRUPPI[g]}</p>
          <div className="ca-chips">
            {lista.map((c) => (
              <button key={c} className="ca-chip" onClick={() => vai('aggiungi?cat=' + c)}>
                <Icona nome={CATEGORIE[c].icona} size={16} /> {CATEGORIE[c].label} <Icona nome="piu" size={14} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Il registro della casa in una riga per tipo: garanzie, manutenzioni, documenti, contatti.
function RegistroCasa({ stato, vai }) {
  const r = riepilogoRegistro(stato);
  const voci = [['garanzia', 'Apparecchi', 'scudo'], ['manutenzione', 'Manutenzioni', 'chiaveinglese'], ['documento', 'Contratti e documenti', 'documento'], ['contatto', 'Contatti', 'telefono']];
  return (
    <section className="ca-dash-s" aria-labelledby="dash-reg">
      <div className="ca-h2-row"><h2 className="ca-h2" id="dash-reg">Registro della casa</h2>{r.prossima && <span className="ca-muted small">{r.prossima.titolo}, {dataBreve(r.prossima.data)}</span>}</div>
      <div className="ca-reg-g">
        {voci.map(([k, l, i]) => (
          <button key={k} className="ca-card ca-reg-c" onClick={() => vai('registro/' + k)}>
            <Icona nome={i} size={20} />
            <span className="ca-reg-cl">{l}</span>
            <span className="ca-reg-cn num">{r.conta[k] || <span className="ca-muted">aggiungi</span>}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

// Radar: i prossimi 30 giorni, al massimo tre azioni critiche e il semaforo delle anomalie.
const ANOMALIE = /^(storico|prezzo|unit|cong|stima|cons)-/;
function Radar({ stato, vai, avvisi, totMese, autoMese, prossime }) {
  const critiche = avvisi.filter((a) => a.livello !== 'info').slice(0, 3);
  const altre = avvisi.filter((a) => a.livello !== 'info').length - critiche.length;
  const anomalie = avvisi.filter((a) => ANOMALIE.test(a.id));
  return (
    <section className="ca-dash-s ca-radar" aria-labelledby="dash-radar">
      <div className="ca-h2-row"><h2 className="ca-h2" id="dash-radar">Prossimi 30 giorni</h2><button className="ca-link" onClick={() => vai('scadenze')}>Tutte le scadenze →</button></div>
      <p className="display ca-radar-t">
        {totMese > 0 ? <>Escono <span className="num">{eur(totMese)}</span>{autoMese > 0 && <small> · {eur(autoMese)} con addebito automatico</small>}</> : <>Nessun pagamento in arrivo.</>}
      </p>
      {prossime[0] && <p className="ca-muted">Il prossimo: {prossime[0].titolo}, {dataBreve(prossime[0].data)}.</p>}
      <div className="ca-radar-g">
        <div>
          <p className="ca-radar-k">Da fare {critiche.length > 0 && <span className="ca-count num">{critiche.length + altre}</span>}</p>
          {critiche.length ? <div className="ca-avs">{critiche.map((a) => <Avviso key={a.id} a={a} vai={vai} />)}</div>
            : <div className="ca-card ca-empty-s"><Icona nome="ok" size={20} /> Niente da fare per ora.</div>}
          {altre > 0 && <button className="ca-link" onClick={() => vai('scadenze')}>Altre {altre} in Scadenze</button>}
        </div>
        <div>
          <p className="ca-radar-k">Semaforo</p>
          <div className={'ca-card ca-sem ' + (anomalie.length ? 'giallo' : 'verde')}>
            <span className="ca-sem-l" aria-hidden="true" />
            <div>
              <p className="ca-sem-t">{anomalie.length ? (anomalie.length === 1 ? "Un'anomalia rispetto al solito" : `${anomalie.length} anomalie rispetto al solito`) : 'Tutto in linea con lo storico'}</p>
              {anomalie.length ? <ul className="ca-sem-ul">{anomalie.slice(0, 3).map((a) => <li key={a.id}><button className="ca-link" onClick={() => a.azione?.href ? vai(a.azione.href.replace('#/', '')) : vai('scadenze')}>{a.titolo}</button></li>)}</ul>
                : <p className="ca-muted small">Confrontiamo consumi e addebiti con le tue bollette precedenti e con lo stesso periodo dell'anno prima.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
