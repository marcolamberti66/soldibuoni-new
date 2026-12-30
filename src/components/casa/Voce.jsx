import { prossimaRicorrenza, calcolaAvvisi, calcolaScadenze } from '../../casa/insights.js';
import { scadenzePrezzo } from '../../casa/pacchetti.js';
import { Avviso, RigaScadenza } from './Panoramica.jsx';
import { useMemo, useRef, useState } from 'react';
import { azioni, useEsempio } from '../../casa/store.js';
import {
  CATEGORIE, RIFERIMENTO_ARERA, FREQUENZE, costoMensile, consumoAnnuo, costoUnitarioPieno,
  mesiCoperti, dataDoc, eur, num, dataBreve, meseAnno, quotaInteressi, oggiISO, parseISO,
} from '../../casa/model.js';
import { Barre, Foglio, Icona, IconaCategoria } from './ui.jsx';
import { RigaDocumento, SchedaDocumento, SchedaRicorrente } from './Documento.jsx';
import { datiContratto, passaFile } from '../../casa/contratto.js';
import { Testata } from './Aggiungi.jsx';
import CondividiRisultato from './CondividiRisultato.jsx';

const GUIDE = { luce: '/guida/bolletta-luce', gas: '/guida/bolletta-gas', internet: '/guida/internet-telefono', mobile: '/guida/internet-telefono' };
const CON_CONTRATTO = ['luce', 'gas', 'internet', 'mobile'];

export default function Voce({ cat, stato, vai }) {
  const c = CATEGORIE[cat] || CATEGORIE.altro;
  const [aperto, setAperto] = useState(null);
  const [conDettagli, setConDettagli] = useState(false); // il foglio si apre già sui dati del contratto
  const [ricAperta, setRicAperta] = useState(null);
  const docs = useMemo(() => stato.documenti.filter((d) => d.categoria === cat).sort((a, b) => (dataDoc(b) || '').localeCompare(dataDoc(a) || '')), [stato, cat]);
  const ric = stato.ricorrenti.filter((r) => r.categoria === cat);
  const costo = costoMensile(stato, cat);
  const consumo = consumoAnnuo(stato, cat);
  const rif = RIFERIMENTO_ARERA[cat];
  const ultimo = docs[0];
  const unitPieno = ultimo && costoUnitarioPieno(ultimo);

  const barre = docs.filter((d) => d.periodo_al).slice(0, 8).reverse().map((d, i, arr) => ({
    etichetta: meseAnno(d.periodo_al), valore: d.importo / mesiCoperti(d), evidenzia: i === arr.length - 1,
  }));

  const doc = aperto && stato.documenti.find((d) => d.id === aperto);
  // Tutto quello che riguarda questa voce, in un posto: avvisi, prossime scadenze, prezzo.
  const avvisi = useMemo(() => calcolaAvvisi(stato).filter((a) => a.categoria === cat), [stato, cat]);
  const scad = useMemo(() => calcolaScadenze(stato, 120).filter((s) => s.categoria === cat && s.data >= oggiISO()).slice(0, 3), [stato, cat]);
  const prezzo = useMemo(() => (cat === 'luce' || cat === 'gas' ? scadenzePrezzo(stato).find((v) => v.cat === cat) : null), [stato, cat]);

  return (
    <section className="ca-page">
      <Testata
        titolo={c.label}
        sotto={ultimo?.fornitore ? `${ultimo.fornitore}${ultimo.offerta ? ' · ' + ultimo.offerta : ''}` : null}
        onIndietro={() => vai('')}
        destra={<IconaCategoria cat={cat} size={48} />}
      />

      <div className="ca-kpis">
        <div className="ca-kpi"><span className="ca-kpi-l">Al mese</span><span className="ca-kpi-v num">{eur(costo?.mensile)}</span></div>
        <div className="ca-kpi"><span className="ca-kpi-l">All'anno</span><span className="ca-kpi-v num">{eur(costo ? costo.mensile * 12 : null)}</span></div>
        {c.unita && consumo && <div className="ca-kpi"><span className="ca-kpi-l">{consumo.affidabile ? 'Consumo annuo' : 'Ritmo annuo'}</span><span className="ca-kpi-v num">{consumo ? num(consumo.annuo) : '—'}<small> {c.unita}</small></span>{consumo && <span className="ca-kpi-s">{consumo.fonte}</span>}</div>}
        {unitPieno && <div className="ca-kpi"><span className="ca-kpi-l">Costo pieno per {c.unita}</span><span className="ca-kpi-v num">{num(unitPieno, 3)} €</span><span className="ca-kpi-s">tutto incluso, ultima bolletta</span></div>}
      </div>

      {avvisi.length > 0 && <div className="ca-avs ca-voce-avs">{avvisi.map((a) => <Avviso key={a.id} a={a} vai={vai} />)}</div>}

      {scad.length > 0 && (<>
        <h2 className="ca-h2">Prossime scadenze</h2>
        <div className="ca-card flush ca-list">{scad.map((x) => <RigaScadenza key={x.id} s={x} onApri={() => vai('scadenze')} />)}</div>
      </>)}

      {prezzo?.tuo != null && (
        <div className="ca-card">
          <h2 className="ca-h3">Quanto paghi rispetto al riferimento</h2>
          <dl className="ca-dl">
            <div><dt>Paghi, tutto compreso</dt><dd className="num">{num(prezzo.tuo, 3)} €/{prezzo.unita}</dd></div>
            <div><dt>Riferimento ARERA</dt><dd className="num">{num(prezzo.riferimento.prezzo, 3)} €/{prezzo.unita}</dd></div>
          </dl>
          {prezzo.differenzaAnno != null && Math.abs(prezzo.differenzaAnno) >= 10 && <p>Con il tuo consumo sono circa <strong className="num">{eur(Math.abs(prezzo.differenzaAnno))}</strong> l'anno {prezzo.differenzaAnno > 0 ? 'in più' : 'in meno'} (nostro calcolo).</p>}
          <p className="ca-muted small">Il riferimento è il prezzo per i clienti vulnerabili di {prezzo.riferimento.periodo}: un termine di confronto pubblico, non un'offerta per tutti.</p>
          <div className="ca-av-act"><button className="ca-link" onClick={() => vai('prezzi')}>Prezzo dei tuoi contratti</button><button className="ca-link muted" onClick={() => vai('quanto-costa')}>Quanto costa ogni gesto</button></div>
        </div>
      )}
      {cat === 'acqua' && <p className="ca-muted small ca-voce-qc"><button className="ca-link" onClick={() => vai('quanto-costa')}>Quanto costa una doccia, un bucato, un bagno →</button></p>}

      {cat === 'mutuo' && ric[0] && <PannelloMutuo r={ric[0]} onModifica={() => setRicAperta(ric[0])}  vai={vai} />}
      {cat === 'affitto' && ric[0] && (
        <div className="ca-card">
          <h2 className="ca-h3">Il tuo contratto di affitto</h2>
          <dl className="ca-dl">
            <div><dt>Canone</dt><dd className="num">{eur(ric[0].importo, 2)}</dd></div>
            <div><dt>Fine contratto</dt><dd>{ric[0].data_fine ? dataBreve(ric[0].data_fine) : 'non indicata'}</dd></div>
          </dl>
          <a className="ca-link" href="/affitto-vs-mutuo">Ti conviene comprare? Simula affitto contro mutuo →</a>
        </div>
      )}

      {barre.length >= 2 && (
        <div className="ca-card">
          <h2 className="ca-h3">Costo mensile per bolletta</h2>
          <Barre dati={barre} formato={(v) => eur(v)} colore={c.colore} />
        </div>
      )}

      {rif && consumo?.affidabile && (
        <div className="ca-card">
          <h2 className="ca-h3">I tuoi consumi rispetto al riferimento</h2>
          <div className="ca-meter">
            <div className="ca-meter-track">
              <span className="ca-meter-fill" style={{ width: Math.min(100, (consumo.annuo / (rif.annuo * 2)) * 100) + '%', background: c.colore }} />
              <span className="ca-meter-ref" style={{ left: '50%' }}><i>{num(rif.annuo)} {rif.unita}</i></span>
            </div>
            <p className="ca-muted small">{rif.nota}. È un riferimento di regolazione, non una media per numero di persone: usalo come ordine di grandezza.</p>
          </div>
        </div>
      )}

      {CON_CONTRATTO.includes(cat) && <PannelloContratto cat={cat} stato={stato} ric={ric} vai={vai} onModifica={(d) => { setAperto(d.id); setConDettagli(true); }} />}

      {ric.length > 0 && (
        <>
          <h2 className="ca-h2">Spese fisse</h2>
          <div className="ca-card flush ca-list">
            {ric.map((r) => (
              <button className="ca-row" key={r.id} onClick={() => setRicAperta(r)}>
                <IconaCategoria cat={r.categoria} size={36} />
                <span className="ca-row-main"><span className="ca-row-t">{r.nome || c.label}</span><span className="ca-row-s">{FREQUENZE[r.frequenza]?.label}{prossimaRicorrenza(r) ? ' · prossima ' + dataBreve(prossimaRicorrenza(r)) : ''}</span></span>
                <span className="num ca-row-v">{eur(r.importo, 2)}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {(c.bolletta || docs.length > 0) && (<>
      <div className="ca-h2-row">
        <h2 className="ca-h2">Documenti</h2>
        <button className="ca-link" onClick={() => vai('aggiungi?cat=' + cat)}>+ Aggiungi</button>
      </div>
      {docs.length ? (
        <div className="ca-card flush ca-list">{docs.map((d) => <RigaDocumento key={d.id} d={d} onApri={() => { setAperto(d.id); setConDettagli(false); }} />)}</div>
      ) : (
        <div className="ca-card ca-empty-s">Nessuna bolletta {c.label.toLowerCase()} ancora.</div>
      )}

      </>)}

      <Foglio aperto={!!doc} onChiudi={() => setAperto(null)} titolo="Modifica documento">
        {doc && <>
          <SchedaDocumento key={doc.id} iniziale={doc} conDettagli={conDettagli} onSalva={(x) => { azioni.modificaDocumento(doc.id, x); setAperto(null); }} />
          <div className="ca-sheet-extra">
            <label className="ca-check"><input type="checkbox" checked={!!doc.pagato} onChange={(e) => azioni.modificaDocumento(doc.id, { pagato: e.target.checked })} /><span>Già pagata</span></label>
            <button className="ca-link danger" onClick={() => { if (confirm('Eliminare questo documento?')) { azioni.eliminaDocumento(doc.id); setAperto(null); } }}>Elimina documento</button>
          </div>
        </>}
      </Foglio>
      <Foglio aperto={!!ricAperta} onChiudi={() => setRicAperta(null)} titolo="Spesa fissa">
        {ricAperta && <SchedaRicorrente iniziale={ricAperta} onSalva={(r) => { azioni.salvaRicorrente(r); setRicAperta(null); }} onElimina={() => { azioni.eliminaRicorrente(ricAperta.id); setRicAperta(null); }} />}
      </Foglio>
    </section>
  );
}

function mesiTra(a, b) {
  const x = parseISO(a), y = parseISO(b);
  return (y.getFullYear() - x.getFullYear()) * 12 + (y.getMonth() - x.getMonth());
}

/** Il contratto ricavato da tutte le bollette; se manca qualcosa, si carica una bolletta da qui. */
function PannelloContratto({ cat, stato, ric, vai, onModifica }) {
  const c = CATEGORIE[cat];
  const esempio = useEsempio();
  const inFile = useRef(null);
  const k = useMemo(() => datiContratto(stato.documenti, cat), [stato, cat]);
  const tlc = cat === 'internet' || cat === 'mobile';
  const fissa = ric.find((r) => r.attiva !== false && r.domiciliazione);
  const addebito = k.domiciliazione ? k.domiciliazione.valore : fissa ? true : null;
  const da = (campo) => campo?.precedente && <small className="ca-dl-da">dalla bolletta del {dataBreve(dataDoc(campo.doc))}</small>;

  const nomeFine = tlc ? 'la fine della promozione' : 'la scadenza delle condizioni';
  const mancano = [!k.fornitore && 'il fornitore', !k.fine && nomeFine].filter(Boolean);
  const letta = k.ultimo?.fonte === 'ai';
  const invito = !k.ultimo ? 'Carica una bolletta e questo riquadro si compila da solo.'
    : mancano.length && letta ? `Nell'ultima bolletta non abbiamo trovato ${mancano.join(' e ')}. Puoi caricarne un'altra o scrivere i dati a mano, copiandoli dal contratto.`
    : mancano.length ? `${mancano.length > 1 ? 'Mancano' : 'Manca'} ${mancano.join(' e ')}. Carica una bolletta recente: se il dato c'è, lo aggiungiamo qui.`
    : k.scaduta ? `${tlc ? 'La promozione è finita' : 'Le condizioni sono scadute'} il ${dataBreve(k.fine.valore)}. ${(dataDoc(k.ultimo) || '') > k.fine.valore ? "L'ultima bolletta non riporta la nuova data: la trovi nella comunicazione di rinnovo del fornitore." : 'Carica una bolletta successiva per aggiornare i dati.'}`
    : null;
  const scegli = () => (esempio ? vai('aggiungi?cat=' + cat) : inFile.current.click());
  const caricati = (e) => {
    if (!e.target.files.length) return;
    passaFile([...e.target.files]);
    vai('aggiungi?cat=' + cat + '&da=voce');
  };

  return (
    <div className="ca-card">
      <h2 className="ca-h3">Il tuo contratto</h2>
      {(k.ultimo || fissa) && (
        <dl className="ca-dl">
          <div><dt>Fornitore</dt><dd>{k.fornitore?.valore || 'non indicato'}{da(k.fornitore)}</dd></div>
          {k.tipo && <div><dt>Prezzo</dt><dd>{k.tipo.valore}{da(k.tipo)}</dd></div>}
          {k.prezzo && <div><dt>Componente energia</dt><dd className="num">{num(k.prezzo.valore, 4)} €/{c.unita}{da(k.prezzo)}</dd></div>}
          {k.quota && <div><dt>Quota fissa</dt><dd className="num">{eur(k.quota.valore, 2)}/mese{da(k.quota)}</dd></div>}
          {k.potenza && <div><dt>Potenza impegnata</dt><dd className="num">{num(k.potenza.valore, 1)} kW{da(k.potenza)}</dd></div>}
          {k.canone && <div><dt>Canone</dt><dd className="num">{eur(k.canone.valore, 2)}/mese{da(k.canone)}</dd></div>}
          <div><dt>{tlc ? 'Fine promozione' : 'Condizioni valide fino al'}</dt><dd>{k.fine ? dataBreve(k.fine.valore) + (k.scaduta ? (tlc ? ' (finita)' : ' (scadute)') : '') : 'non indicato'}{da(k.fine)}</dd></div>
          <div><dt>Pagamento</dt><dd>{addebito == null ? 'non indicato' : addebito ? 'addebito automatico' : 'manuale'}{da(k.domiciliazione)}</dd></div>
        </dl>
      )}
      {invito && (
        <div className="ca-contratto-carica">
          <p>{invito}</p>
          <div className="ca-contratto-btns">
            <button className="btn btn-ink btn-sm" onClick={scegli}><Icona nome="upload" size={16} /> Carica una bolletta</button>
            {k.ultimo && <button className="ca-link" onClick={() => onModifica(k.ultimo)}>Scrivi i dati a mano</button>}
          </div>
          <input ref={inFile} type="file" accept="application/pdf,image/*" multiple hidden aria-label="Carica una bolletta" onChange={caricati} />
          {!esempio && <p className="ca-muted small">Non salviamo il file: lo legge un servizio di AI (Anthropic), che di norma lo cancella entro 30 giorni. Prima di caricarlo puoi coprire nome, indirizzo e {cat === 'luce' ? 'codice POD' : cat === 'gas' ? 'codice PDR' : 'codice cliente'}.</p>}
        </div>
      )}
      {GUIDE[cat] && <a className="ca-link" href={GUIDE[cat]}>Come leggere questa bolletta →</a>}
      {k.ultimo && !tlc && <div className="cr-voce"><CondividiRisultato d={k.ultimo} origine="app" className="btn btn-line btn-sm" /></div>}
    </div>
  );
}

function PannelloMutuo({ r, onModifica, vai }) {
  const interessi = quotaInteressi(r);
  const rateResidue = r.data_fine ? Math.max(0, mesiTra(oggiISO(), r.data_fine) + 1) : null;
  const rata = Number(r.importo) || 0;
  const mancano = !r.tasso || !r.debito_residuo || !r.data_fine;
  return (
    <div className="ca-card">
      <h2 className="ca-h3">Il tuo mutuo</h2>
      <dl className="ca-dl">
        <div><dt>Rata</dt><dd className="num">{eur(rata, 2)}</dd></div>
        <div><dt>Tasso</dt><dd>{r.tasso ? <span className="num">{num(r.tasso, 2)}%</span> : '—'}{r.tipo_tasso ? ' ' + r.tipo_tasso : ''}</dd></div>
        <div><dt>Debito residuo</dt><dd className="num">{r.debito_residuo ? eur(r.debito_residuo) : '—'}</dd></div>
        <div><dt>Rate residue</dt><dd>{rateResidue != null ? <><span className="num">{rateResidue}</span> · fino a {dataBreve(r.data_fine)}</> : '—'}</dd></div>
        {interessi != null && rata > 0 && (
          <div className="ca-dl-wide"><dt>Composizione della prossima rata (stima)</dt>
            <dd>
              <div className="ca-split-bar"><span style={{ flexGrow: interessi }} /><span style={{ flexGrow: Math.max(0, rata - interessi) }} /></div>
              <span className="num">{eur(interessi)}</span> di interessi · <span className="num">{eur(Math.max(0, rata - interessi))}</span> di capitale
            </dd>
          </div>
        )}
      </dl>
      {r.prima_casa && <p className="ca-muted small">Mutuo sull'abitazione principale: gli interessi passivi sono detraibili al 19% nel 730, fino a 4.000 € di interessi l'anno. Conserva la certificazione annuale della banca. <button className="ca-link" onClick={() => vai('730')}>Stima degli interessi per il 730</button></p>}
      <div className="ca-av-act">
        {mancano && <button className="ca-link" onClick={onModifica}>Completa tasso, residuo e scadenza</button>}
        <a className="ca-link muted" href="/mutuo">Simulatore mutuo</a>
        <a className="ca-link muted" href="/tassi-mutui">Tassi medi del mese</a>
      </div>
    </div>
  );
}
