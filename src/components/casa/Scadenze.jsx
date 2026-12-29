import { useMemo, useState } from 'react';
import { azioni } from '../../casa/store.js';
import { CATEGORIE, ORDINE, addGiorni, dataBreve, eur, oggiISO } from '../../casa/model.js';
import { calcolaAvvisi, calendarioScadenze } from '../../casa/insights.js';
import { consigliDelMese } from '../../casa/stagione.js';
import { scaricaCalendario } from '../../casa/calendario.js';
import { praticheDelMomento } from '../../casa/pacchetti.js';
import { Campo, Foglio, Icona, IconaCategoria } from './ui.jsx';
import { Avviso, RigaScadenza } from './Panoramica.jsx';

// Scadenze: cosa pagare o fare, e quando. Una pagina sola: prima quello che chiede un'azione,
// poi le date in ordine (45 giorni, a richiesta dodici mesi), di lato i promemoria del periodo.
export default function Scadenze({ stato, vai }) {
  const [nuovo, setNuovo] = useState(false);
  const [tutto, setTutto] = useState(false);
  const oggi = oggiISO();
  const avvisi = useMemo(() => calcolaAvvisi(stato), [stato]);
  const lista = useMemo(() => calendarioScadenze(stato, 365), [stato]);
  const pratiche = useMemo(() => praticheDelMomento(stato, oggi), [stato, oggi]);
  const consigli = consigliDelMese(stato.casa);
  const daFare = avvisi.filter((x) => x.livello !== 'info');
  const daSapere = avvisi.filter((x) => x.livello === 'info');
  const passate = lista.filter((s) => s.data < oggi);
  const future = lista.filter((s) => s.data >= oggi);
  const vicine = future.filter((s) => s.data <= addGiorni(oggi, 45));
  const mostrate = tutto ? future : vicine;
  const settimana = future.filter((x) => x.data <= addGiorni(oggi, 7)).length;
  const perMese = mostrate.reduce((acc, s) => { const k = s.data.slice(0, 7); (acc[k] = acc[k] || []).push(s); return acc; }, {});
  const data = new Date(oggi + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });

  const apri = (s) => {
    if (s.tipo === 'promemoria') {
      if (confirm(`Segnare «${s.titolo}» come fatto?`)) azioni.salvaPromemoria({ id: s.promId, fatto: true });
    } else if (s.tipo === 'registro') vai('registro');
    else vai('voce/' + s.categoria);
  };

  return (
    <section className="ca-page ca-oggi">
      <header className="ca-week">
        <p className="eyebrow">Scadenze · {data}</p>
        <h1 className="display ca-week-t">
          {daFare.length
            ? <>{daFare.length === 1 ? 'Una cosa' : `${daFare.length} cose`} <em>da fare.</em></>
            : <>Niente da fare,<br /><em>per ora.</em></>}
        </h1>
        <p className="ca-muted ca-week-s">
          {settimana > 0 ? <>{settimana === 1 ? 'Una scadenza' : `${settimana} scadenze`} nei prossimi 7 giorni.</>
            : future[0] ? <>La prossima scadenza è {future[0].titolo}, {dataBreve(future[0].data)}.</> : 'Nessuna scadenza nei prossimi dodici mesi.'}
        </p>
      </header>

      <div className="ca-cols">
        <div>
          {daFare.length > 0 && <>
            <h2 className="ca-h2">Da fare <span className="ca-count num">{daFare.length}</span></h2>
            <div className="ca-avs">{daFare.map((a) => <Avviso key={a.id} a={a} vai={vai} />)}</div>
          </>}

          {passate.length > 0 && <>
            <h2 className="ca-h2">Non ancora segnate come pagate</h2>
            <div className="ca-card flush ca-list">{passate.map((s) => <RigaScadenza key={s.id} s={s} onApri={() => apri(s)} />)}</div>
          </>}

          <div className="ca-scad-hd">
            <h2 className="ca-h2">{tutto ? 'I prossimi 12 mesi' : 'I prossimi 45 giorni'}</h2>
            <div className="ca-scad-act">
              <button className="btn btn-line ca-sm" onClick={() => setNuovo(true)}><Icona nome="piu" size={16} /> Promemoria</button>
              {future.length > 0 && <button className="btn btn-line ca-sm" onClick={() => scaricaCalendario(stato)}><Icona nome="calendario" size={16} /> Metti nel calendario</button>}
            </div>
          </div>
          {Object.keys(perMese).length ? Object.entries(perMese).map(([mese, voci]) => (
            <div key={mese}>
              <h3 className="ca-h2 ca-month">{new Date(mese + '-01T00:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
                {voci.some((s) => Number(s.importo) > 0) && <span className="num ca-month-tot">{eur(voci.reduce((t, s) => t + (Number(s.importo) || 0), 0))}</span>}
              </h3>
              <div className="ca-card flush ca-list">{voci.map((s) => <RigaScadenza key={s.id} s={s} onApri={() => apri(s)} />)}</div>
            </div>
          )) : <div className="ca-card ca-empty-s">Nessuna scadenza in arrivo. Le leggo dalle bollette che carichi, oppure aggiungi un promemoria.</div>}
          {future.length > vicine.length && (
            <button className="ca-link ca-oggi-tutte" aria-expanded={tutto} onClick={() => setTutto(!tutto)}>{tutto ? 'Mostra solo 45 giorni' : 'Mostra i prossimi 12 mesi'}</button>
          )}
          {future.length > 0 && <p className="ca-muted small ca-act-note ca-scad-nota">"Metti nel calendario" scarica un file con tutte le scadenze e un avviso qualche giorno prima. Se aggiungi nuove voci, scaricalo di nuovo.</p>}
        </div>

        <div>
          {daSapere.length > 0 && <>
            <h2 className="ca-h2">Da sapere</h2>
            <div className="ca-avs">{daSapere.map((a) => <Avviso key={a.id} a={a} vai={vai} />)}</div>
          </>}
          <h2 className="ca-h2">In questo periodo</h2>
          <div className="ca-card flush ca-list ca-altro">
            {pratiche.map((p) => (
              <button key={p.id} className="ca-row" onClick={() => vai(p.href)}>
                <span className="ca-altro-i"><Icona nome={p.icona} size={20} /></span>
                <span className="ca-row-main"><span className="ca-row-t">{p.t}</span><span className="ca-row-s">{p.d}</span></span>
                <Icona nome="freccia" size={18} />
              </button>
            ))}
            <a className="ca-row" href="/scadenze-casa">
              <span className="ca-altro-i"><Icona nome="calendario" size={20} /></span>
              <span className="ca-row-main"><span className="ca-row-t">Scadenze fiscali 2027</span><span className="ca-row-s">IMU, 730, canone TV e riscaldamento, con le fonti</span></span>
              <span className="ca-str-sito" aria-label="si apre sul sito">↗</span>
            </a>
          </div>
          {consigli.length > 0 && <>
            <h2 className="ca-h2">Questo mese in casa</h2>
            <div className="ca-tips">
              {consigli.slice(0, 3).map((t) => (
                <article className="ca-tip" key={t.id}>
                  <IconaCategoria cat={t.categoria} size={34} />
                  <div><h3>{t.titolo}</h3><p>{t.testo}</p>{t.link && <a className="ca-link ca-tip-l" href={t.link.href}>{t.link.t}</a>}</div>
                </article>
              ))}
            </div>
          </>}
        </div>
      </div>

      <Foglio aperto={nuovo} onChiudi={() => setNuovo(false)} titolo="Nuovo promemoria">
        <Promemoria onSalva={(p) => { azioni.salvaPromemoria(p); setNuovo(false); }} />
      </Foglio>
    </section>
  );
}

function Promemoria({ onSalva }) {
  const [p, setP] = useState({ titolo: '', data: addGiorni(oggiISO(), 30), categoria: 'altro' });
  return (
    <form className="ca-doc" onSubmit={(e) => { e.preventDefault(); if (p.titolo && p.data) onSalva(p); }}>
      <Campo label="Cosa ricordare"><input value={p.titolo} onChange={(e) => setP({ ...p, titolo: e.target.value })} placeholder="Es. revisione caldaia" /></Campo>
      <div className="ca-grid2">
        <Campo label="Quando"><input type="date" value={p.data} onChange={(e) => setP({ ...p, data: e.target.value })} /></Campo>
        <Campo label="Voce">
          <select value={p.categoria} onChange={(e) => setP({ ...p, categoria: e.target.value })}>
            {ORDINE.map((k) => <option key={k} value={k}>{CATEGORIE[k].label}</option>)}
          </select>
        </Campo>
      </div>
      <div className="ca-doc-ft"><button className="btn btn-ink" disabled={!p.titolo}>Salva</button></div>
    </form>
  );
}
