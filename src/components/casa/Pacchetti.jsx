import { useEffect, useMemo, useState } from 'react';
import { eur, num, dataBreve } from '../../casa/model.js';
import { scadenzePrezzo, checklistTrasloco, annoCasa, costoUnitario12 } from '../../casa/pacchetti.js';
import QuantoCosta from '../QuantoCosta.jsx';
import { Testata } from './Aggiungi.jsx';
import { Icona, IconaCategoria } from './ui.jsx';

// Spunte e data del trasloco restano su questo dispositivo: sono promemoria personali.
function usaLocale(chiave, iniziale) {
  const [v, setV] = useState(iniziale);
  useEffect(() => { try { const s = localStorage.getItem(chiave); if (s) setV(JSON.parse(s)); } catch { /* niente storage */ } }, [chiave]);
  const salva = (n) => { setV(n); try { localStorage.setItem(chiave, JSON.stringify(n)); } catch { /* niente storage */ } };
  return [v, salva];
}

// ── Le tue scadenze di prezzo ───────────────────────────────
export function ScadenzePrezzo({ stato, vai }) {
  const voci = useMemo(() => scadenzePrezzo(stato), [stato]);
  return (
    <section className="ca-page ca-pac">
      <Testata titolo="Le tue scadenze di prezzo" sotto="Quando cambiano i tuoi contratti e quanto paghi rispetto al prezzo pubblico di riferimento." onIndietro={() => vai('altro')} />
      {voci.length === 0 && (
        <div className="ca-card"><p>Carica una bolletta di luce, gas o internet: leggiamo la data di fine delle condizioni e il prezzo che paghi.</p>
          <button className="btn btn-ink ca-sm" onClick={() => vai('aggiungi')}><Icona nome="piu" size={16} /> Carica una bolletta</button></div>
      )}
      {voci.map((v) => (
        <article key={v.cat} className="ca-card ca-pac-v">
          <header className="ca-pac-h">
            <IconaCategoria cat={v.cat} size={36} />
            <div><h2>{v.label}{v.fornitore ? `, ${v.fornitore}` : ''}</h2>
              {v.riferimento && <p className="ca-muted small">{v.tipo === 'fisso' ? 'Prezzo fisso' : v.tipo === 'variabile' ? 'Prezzo variabile' : v.tipo === 'tutela' ? 'Servizio di tutela' : 'Tipo di prezzo non indicato'}</p>}</div>
          </header>
          <p className="ca-pac-fine">
            {v.fine
              ? (v.giorni < 0 ? <>Condizioni scadute il <strong>{dataBreve(v.fine)}</strong>: controlla il prezzo che ti applicano ora.</>
                : <>Le condizioni scadono il <strong>{dataBreve(v.fine)}</strong>, tra <span className="num">{v.giorni}</span> giorni.</>)
              : 'La data di fine delle condizioni non è nelle bollette caricate. Di solito è nella prima pagina o nella sezione sull\'offerta.'}
          </p>
          {v.riferimento && (v.tuo != null ? <>
            <dl className="ca-pac-dl">
              <div><dt>Paghi, tutto compreso</dt><dd className="num">{num(v.tuo, 3)} €/{v.unita}</dd></div>
              <div><dt>Riferimento ARERA</dt><dd className="num">{num(v.riferimento.prezzo, 3)} €/{v.unita}</dd></div>
            </dl>
            {v.differenzaAnno != null && Math.abs(v.differenzaAnno) >= 10 && (
              <p>Con il tuo consumo di circa <span className="num">{num(v.consumoAnnuo)}</span> {v.unita} l'anno, sono <strong className="num">{eur(Math.abs(v.differenzaAnno))}</strong> l'anno {v.differenzaAnno > 0 ? 'in più' : 'in meno'} rispetto al prezzo di riferimento (nostro calcolo).</p>
            )}
            <p className="ca-muted small">Il riferimento è il prezzo per i clienti vulnerabili di {v.riferimento.periodo} ({v.riferimento.fonte}): un termine di confronto pubblico, non un'offerta che tutti possono sottoscrivere. Il tuo costo è la media delle bollette degli ultimi 12 mesi, quote fisse e tasse comprese.</p>
          </> : <p className="ca-muted small">Per il confronto servono bollette con il consumo in {v.unita}.</p>)}
          {v.canone != null && !v.riferimento && <p>Paghi circa <strong className="num">{eur(v.canone, 2)}</strong> al mese. A fine promozione il canone passa di solito al prezzo di listino.</p>}
        </article>
      ))}
      <h2 className="ca-h2">Prima della scadenza</h2>
      <div className="ca-card">
        <ol className="ca-pac-ol">
          <li>Il fornitore deve comunicarti per iscritto le nuove condizioni prima che si applichino: cerca la lettera o l'email.</li>
          <li>Confronta le offerte con il tuo consumo annuo sul Portale Offerte di ARERA e Acquirente Unico, <a href="https://www.ilportaleofferte.it/" rel="noopener">ilportaleofferte.it</a>.</li>
          <li>Il cambio di fornitore è gratuito e non interrompe la fornitura. Per la luce, dal 1° dicembre 2026 la parte tecnica si chiude in un giorno per i clienti domestici in regola con i pagamenti.</li>
        </ol>
        <p className="ca-muted small">Il metodo completo è nella guida <a href="/guida/cambiare-fornitore-luce-gas">cambiare fornitore di luce e gas</a>.</p>
      </div>
    </section>
  );
}

// ── Trasloco ────────────────────────────────────────────────
export function Trasloco({ stato, vai }) {
  const lista = useMemo(() => checklistTrasloco(stato), [stato]);
  const [dati, setDati] = usaLocale('sb_trasloco', { data: '', fatti: {} });
  const fatti = lista.filter((x) => dati.fatti?.[x.id]).length;
  const fasi = [...new Set(lista.map((x) => x.fase))];
  const spunta = (id) => setDati({ ...dati, fatti: { ...dati.fatti, [id]: !dati.fatti?.[id] } });
  return (
    <section className="ca-page ca-pac">
      <Testata titolo="Trasloco" sotto="Utenze, TARI, residenza e canone: cosa fare, nell'ordine giusto." onIndietro={() => vai('altro')} />
      <div className="ca-card">
        <label className="ca-pac-data">Data del trasloco
          <input type="date" value={dati.data || ''} onChange={(e) => setDati({ ...dati, data: e.target.value })} />
        </label>
        <p className="ca-muted small"><span className="num">{fatti}/{lista.length}</span> fatte. Le spunte restano su questo dispositivo.</p>
      </div>
      {fasi.map((f) => (
        <div key={f}>
          <h2 className="ca-h2">{f}{f === 'Il giorno del trasloco' && dati.data ? `, ${dataBreve(dati.data)}` : ''}</h2>
          <div className="ca-card flush">
            {lista.filter((x) => x.fase === f).map((x) => (
              <div key={x.id} className="ca-730-ck ca-pac-ck">
                <input type="checkbox" id={'tr-' + x.id} checked={!!dati.fatti?.[x.id]} onChange={() => spunta(x.id)} />
                <div>
                  <label htmlFor={'tr-' + x.id}><strong>{x.t}</strong></label>
                  <p className="small">{x.d}</p>
                  {x.link && <a className="ca-link small" href={x.link}>Approfondisci</a>}
                  {x.id === 'app' && <button className="ca-link small" onClick={() => vai('casa')}>Apri il profilo della casa</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p className="ca-muted small">Informazione generale. Tempi di voltura e subentro da ARERA, Atlante per il consumatore; termini della TARI dalla legge 147/2013. Le fonti sono nelle guide collegate.</p>
    </section>
  );
}

// ── La tua casa nell'anno ───────────────────────────────────
export function AnnoCasa({ stato, vai }) {
  const oggi = new Date();
  const [anno, setAnno] = useState(oggi.getMonth() >= 10 ? oggi.getFullYear() : oggi.getFullYear() - 1);
  const r = useMemo(() => annoCasa(stato, anno), [stato, anno]);
  const max = r.voci[0]?.valore || 1;
  const varTot = r.variazione;
  const condividi = async () => {
    const testo = `La mia casa nel ${anno}: ${eur(r.totale)} di spese, ${eur(r.mese)} al mese. La voce più pesante: ${r.voci[0]?.label || ''}. Calcolato con SoldiBuoni.`;
    try { if (navigator.share) await navigator.share({ text: testo, url: 'https://soldibuoni.it/casa' }); else await navigator.clipboard.writeText(testo + ' https://soldibuoni.it/casa'); } catch { /* annullato */ }
  };
  return (
    <section className="ca-page ca-pac ca-anno">
      <Testata titolo={`La tua casa nel ${anno}`} sotto="Quanto è costata, voce per voce, con le bollette e le spese fisse che hai registrato." onIndietro={() => vai('altro')} />
      <div className="ca-730-anni" role="group" aria-label="Anno">
        {[oggi.getFullYear() - 1, oggi.getFullYear()].map((a) => <button key={a} type="button" className={'ca-chip' + (a === anno ? ' on' : '')} aria-pressed={a === anno} onClick={() => setAnno(a)}>{a}</button>)}
      </div>
      {r.totale === 0 ? (
        <div className="ca-card"><p>Nessuna spesa registrata nel {anno}. Carica le bollette dell'anno, anche vecchie: il riepilogo si costruisce da lì.</p></div>
      ) : <>
        <div className="ca-anno-hero">
          <p className="eyebrow">Spese della casa nel {anno}</p>
          <p className="display ca-anno-n">{eur(r.totale)}</p>
          <p className="ca-muted">{eur(r.mese)} al mese in media{varTot != null ? <>; le bollette registrate sono <span className="num">{varTot > 0 ? '+' : ''}{num(varTot)}%</span> rispetto al {anno - 1}</> : ''}.{r.meseCaro ? <> Il mese più pesante è stato {r.meseCaro.nome}, con {eur(r.meseCaro.valore)}.</> : ''}</p>
        </div>
        <h2 className="ca-h2">Voce per voce</h2>
        <div className="ca-card">
          {r.voci.map((v) => (
            <div key={v.cat} className="ca-anno-r">
              <div className="ca-anno-l"><span>{v.label}</span><span className="num">{eur(v.valore)}</span></div>
              <div className="ca-anno-b"><span style={{ width: `${(v.valore / max) * 100}%` }} /></div>
              {v.prima ? <p className="ca-muted small">Bollette nel {anno - 1}: {eur(v.prima)}</p> : null}
            </div>
          ))}
          <p className="ca-muted small">Somma delle bollette e dei documenti registrati nell'anno; per le spese fisse senza documenti, stima dalla rata e dalla frequenza (nostro calcolo). {r.documenti} documenti nel {anno}.</p>
        </div>
        <div className="ca-730-azioni">
          <button className="btn btn-ink" type="button" onClick={condividi}><Icona nome="freccia" size={18} /> Condividi il riepilogo</button>
        </div>
      </>}
    </section>
  );
}

// ── Quanto costa davvero ────────────────────────────────────
// Lo stesso calcolatore del sito; i prezzi di luce e gas partono dalle bollette caricate, se ci sono.
export function QuantoCostaCasa({ stato, vai }) {
  const prezzi = useMemo(() => {
    const o = {};
    const l = costoUnitario12(stato, 'luce'); if (l) o.luce = Math.round(l.valore * 1000) / 1000;
    const g = costoUnitario12(stato, 'gas'); if (g) o.gas = Math.round(g.valore * 1000) / 1000;
    return Object.keys(o).length ? o : null;
  }, [stato]);
  return (
    <section className="ca-page ca-pac">
      <Testata titolo="Quanto costa davvero" sotto="Una doccia, la stufetta, il forno, il bucato: quanto costa ogni volta, al mese e all'anno." onIndietro={() => vai('altro')} />
      <QuantoCosta prezziUtente={prezzi} />
    </section>
  );
}
