import { useEffect, useMemo, useState } from 'react';
import { eur, dataBreve, dataDoc } from '../../casa/model.js';
import { riepilogo730, annoPredefinito } from '../../casa/dichiarazione.js';
import { DETRAZIONI } from '../../data/detrazioni.js';
import { Testata } from './Aggiungi.jsx';
import { Icona } from './ui.jsx';

// Le spunte della checklist restano su questo dispositivo: sono un promemoria personale.
const chiave = (anno) => 'sb_730_' + anno;
function leggiSpunte(anno) { try { return JSON.parse(localStorage.getItem(chiave(anno)) || '{}'); } catch { return {}; } }

function Documenti({ docs }) {
  if (!docs?.length) return null;
  return (
    <ul className="ca-730-docs">
      {docs.map((d) => <li key={d.id}><span>{d.fornitore || 'Documento'}, {dataBreve(dataDoc(d))}</span><span className="num">{eur(Number(d.importo), 2)}</span></li>)}
    </ul>
  );
}

export default function Dichiarazione730({ stato, vai }) {
  const [anno, setAnno] = useState(annoPredefinito());
  const r = useMemo(() => riepilogo730(stato, anno), [stato, anno]);
  const [spunte, setSpunte] = useState({});
  useEffect(() => { setSpunte(leggiSpunte(anno)); }, [anno]);
  const spunta = (id) => {
    const n = { ...spunte, [id]: !spunte[id] };
    setSpunte(n);
    try { localStorage.setItem(chiave(anno), JSON.stringify(n)); } catch { /* storage non disponibile */ }
  };
  const fatti = r.checklist.filter((c) => spunte[c.id]).length;
  const anni = [new Date().getFullYear() - 1, new Date().getFullYear()];
  const regoleAltroAnno = anno !== DETRAZIONI.annoSpese;

  return (
    <section className="ca-page ca-730">
      <Testata titolo="Il tuo 730" sotto={`Le spese della casa pagate nel ${anno}, da indicare nel 730 del ${anno + 1}.`} onIndietro={() => vai('strumenti')} />

      <div className="ca-730-anni" role="group" aria-label="Anno delle spese">
        {anni.map((a) => <button key={a} type="button" className={'ca-chip' + (a === anno ? ' on' : '')} aria-pressed={a === anno} onClick={() => setAnno(a)}>Spese {a}</button>)}
      </div>
      {regoleAltroAnno && <p className="ca-muted small">Le aliquote qui sotto sono quelle per le spese del {DETRAZIONI.annoSpese}. Per il {anno} controlla le regole nel <a href="/guida/730-casa">730 di chi ha una casa</a>.</p>}

      <h2 className="ca-h2">Documenti da avere pronti <span className="num">{fatti}/{r.checklist.length}</span></h2>
      <div className="ca-card flush ca-730-check">
        {r.checklist.map((c) => (
          <label key={c.id} className="ca-730-ck">
            <input type="checkbox" checked={!!spunte[c.id]} onChange={() => spunta(c.id)} />
            <span>{c.t}</span>
          </label>
        ))}
      </div>

      {r.sezioni.map((s) => (
        <div key={s.id}>
          {s.id === 'mutuo' && <>
            <h2 className="ca-h2">Interessi del mutuo</h2>
            <div className="ca-card">
              {s.mutui.length === 0 && <p>Non hai ancora inserito il mutuo. Aggiungi la rata con tasso e debito residuo per vedere la stima degli interessi.</p>}
              {s.mutui.map((m) => (
                <div key={m.id} className="ca-730-row">
                  <p><strong>{m.nome}</strong>{m.primaCasa ? ', abitazione principale' : ''}</p>
                  {m.stima ? <>
                    <p>Interessi pagati nel {anno}, stima: <span className="num">{eur(m.stima.interessi)}</span>{m.stima.mesi < 12 ? ` (${m.stima.mesi} mesi)` : ''}</p>
                    {m.primaCasa
                      ? <p>Detrazione al 19% su massimo {eur(DETRAZIONI.mutuo.tettoInteressi)} di interessi: circa <strong className="num">{eur(m.detraibile)}</strong></p>
                      : <p className="ca-muted small">La detrazione vale solo per il mutuo sull'abitazione principale. Se lo è, segnalo nella scheda del mutuo.</p>}
                  </> : <p className="ca-muted small">Per la stima servono rata, tasso e debito residuo. <button className="ca-link" onClick={() => vai('voce/mutuo')}>Completa il mutuo</button></p>}
                </div>
              ))}
              <p className="ca-muted small">Stima nostra, ricostruita dal debito residuo con rata costante. Nel 730 vale la cifra della certificazione della banca.</p>
              <Documenti docs={s.documenti} />
            </div>
          </>}

          {s.id === 'affitto' && <>
            <h2 className="ca-h2">Affitto</h2>
            <div className="ca-card">
              {s.affitti.map((a) => <p key={a.id}>{a.nome}: <span className="num">{eur(a.anno)}</span> l'anno di canone.</p>)}
              <p>La detrazione per l'inquilino dipende dal reddito e dal tipo di contratto. Si sceglie la più conveniente:</p>
              <ul className="ca-730-list">{DETRAZIONI.affitto.map((x) => <li key={x.t}><strong>{x.t}:</strong> {x.v}</li>)}</ul>
              <Documenti docs={s.documenti} />
            </div>
          </>}

          {s.id === 'lavori' && <>
            <h2 className="ca-h2">Lavori in casa</h2>
            <div className="ca-card">
              {s.documenti.length
                ? <p>Nel {anno} hai registrato spese di manutenzione per <span className="num">{eur(s.totale)}</span>. Si detraggono solo i lavori agevolati pagati con bonifico parlante.</p>
                : <p>Nessuna spesa di manutenzione registrata nel {anno}.</p>}
              <p className="ca-muted small">{Math.round(DETRAZIONI.lavori.principale * 100)}% sull'abitazione principale e {Math.round(DETRAZIONI.lavori.altre * 100)}% sulle altre, su massimo {eur(DETRAZIONI.lavori.tetto)} di spesa, in {DETRAZIONI.lavori.anni} anni ({DETRAZIONI.lavori.nota}).</p>
              <Documenti docs={s.documenti} />
            </div>
          </>}

          {s.id === 'condominio' && s.documenti.length > 0 && <>
            <h2 className="ca-h2">Condominio</h2>
            <div className="ca-card">
              <p>Le spese ordinarie non si detraggono. Si detrae la tua quota dei lavori agevolati sulle parti comuni, scritta nella certificazione dell'amministratore.</p>
              <Documenti docs={s.documenti} />
            </div>
          </>}
        </div>
      ))}

      <h2 className="ca-h2">Le date</h2>
      <div className="ca-card">
        <p>Il 730 precompilato è disponibile da {DETRAZIONI.calendario.precompilato} e si invia entro il {DETRAZIONI.calendario.invio}. Controlla che interessi del mutuo, spese per i lavori e affitto ci siano e siano giusti.</p>
        <p className="ca-muted small">Informazione generale, non consulenza fiscale. Le regole complete sono nella guida <a href="/guida/730-casa">il 730 di chi ha una casa</a>.</p>
      </div>

      <div className="ca-730-azioni">
        <button className="btn btn-ink" type="button" onClick={() => window.print()}><Icona nome="documento" size={18} /> Stampa o salva in PDF</button>
      </div>
    </section>
  );
}
