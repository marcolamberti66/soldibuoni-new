import { useMemo, useState } from 'react';
import { dataBreve, dataDoc, oggiISO } from '../../casa/model.js';
import { finestraDisdetta, GARANZIA_LEGALE } from '../../casa/registro.js';
import { Campo, Icona } from './ui.jsx';
import { conta } from '../../casa/dispositivo.js';
import { Testata } from './Aggiungi.jsx';

// Lettere pronte: disdetta, reclamo, amministratore, garanzia. Il testo si compone dai dati
// della casa; l'invio resta a chi scrive (email, PEC o raccomandata), noi non spediamo nulla.

const data = (iso) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '___');
const o = (v) => (v && String(v).trim()) || '___';

const MODELLI = {
  disdetta: {
    t: 'Disdetta di una polizza o di un contratto', d: 'Per non rinnovare alla scadenza. Va inviata entro il preavviso previsto dal contratto.',
    campi: [['destinatario', 'Compagnia o società'], ['numero', 'Numero di polizza o contratto'], ['scadenza', 'Scadenza', 'date']],
    oggetto: (f) => `Disdetta del contratto n. ${o(f.numero)}`,
    testo: (f) => `Spettabile ${o(f.destinatario)},\n\ncon la presente comunico la disdetta del contratto n. ${o(f.numero)}, intestato a ${o(f.nome)}, alla sua scadenza del ${data(f.scadenza)}, nei termini previsti dalle condizioni contrattuali.\n\nVi chiedo di confermare per iscritto la ricezione della disdetta e di non procedere al rinnovo.\n\n${o(f.luogo)}, ${data(oggiISO())}\n\n${o(f.nome)}`,
    guida: null,
  },
  reclamo: {
    t: 'Reclamo sulla bolletta di luce o gas', d: 'Per contestare importi, consumi stimati o conguagli. Il reclamo scritto è il primo passo previsto.',
    campi: [['destinatario', 'Fornitore'], ['codice', 'Codice POD (luce) o PDR (gas)'], ['numero', 'Numero della bolletta'], ['periodo', 'Periodo della bolletta'], ['motivo', 'Cosa contesti', 'area']],
    oggetto: (f) => `Reclamo scritto sulla bolletta n. ${o(f.numero)}`,
    testo: (f) => `Spettabile ${o(f.destinatario)},\n\nil sottoscritto ${o(f.nome)}, titolare della fornitura con codice ${o(f.codice)}, presenta reclamo scritto sulla bolletta n. ${o(f.numero)} relativa al periodo ${o(f.periodo)}.\n\nMotivo del reclamo:\n${o(f.motivo)}\n\nChiedo la verifica degli importi fatturati, la rettifica di quanto non dovuto e una risposta scritta motivata.\n\n${o(f.luogo)}, ${data(oggiISO())}\n\n${o(f.nome)}`,
    guida: { href: '/guida/reclamo-bolletta', t: 'Come funziona il reclamo, passo per passo' },
  },
  amministratore: {
    t: "Richiesta all'amministratore di condominio", d: 'Dettaglio di un addebito, copia del verbale o del rendiconto.',
    campi: [['destinatario', "Nome dell'amministratore"], ['condominio', 'Condominio (indirizzo)'], ['richiesta', 'Cosa chiedi', 'area']],
    oggetto: (f) => `Condominio ${o(f.condominio)}: richiesta di chiarimenti`,
    testo: (f) => `Gentile ${o(f.destinatario)},\n\nsono ${o(f.nome)}, condomino del condominio di ${o(f.condominio)}.\n\n${o(f.richiesta)}\n\nLa ringrazio e resto in attesa di un riscontro scritto.\n\n${o(f.luogo)}, ${data(oggiISO())}\n\n${o(f.nome)}`,
    guida: { href: '/guida/spese-condominiali', t: 'Le spese condominiali spiegate' },
    proposte: ["Le chiedo il dettaglio dell'ultimo addebito, che risulta più alto delle rate precedenti, con l'indicazione della delibera che lo ha approvato.", "Le chiedo copia del verbale dell'ultima assemblea.", 'Le chiedo copia del rendiconto e del riparto dell\'ultimo esercizio.'],
  },
  garanzia: {
    t: 'Richiesta di intervento in garanzia', d: 'Al venditore, per un difetto che si manifesta entro due anni dalla consegna. Per farla valere in giudizio hai 26 mesi dalla consegna (Codice del consumo, art. 133, comma 3).',
    campi: [['destinatario', 'Venditore (negozio o sito)'], ['prodotto', 'Prodotto, marca e modello'], ['seriale', 'Numero di serie'], ['acquisto', 'Data di consegna', 'date'], ['difetto', 'Il difetto', 'area']],
    oggetto: (f) => `Difetto di conformità: ${o(f.prodotto)}`,
    testo: (f) => `Spettabile ${o(f.destinatario)},\n\nil ${data(f.acquisto)} ho ricevuto da voi il prodotto ${o(f.prodotto)}${f.seriale ? `, numero di serie ${f.seriale}` : ''}.\n\nIl prodotto presenta il seguente difetto:\n${o(f.difetto)}\n\nPoiché il difetto si è manifestato entro due anni dalla consegna, vi chiedo di ripristinare la conformità del bene ai sensi del Codice del consumo (art. 133 e seguenti). Allego la prova d'acquisto.\n\n${o(f.luogo)}, ${data(oggiISO())}\n\n${o(f.nome)}`,
    guida: null,
  },
};

export default function Lettere({ stato, vai, iniziale }) {
  const [tipo, setTipo] = useState(MODELLI[iniziale] ? iniziale : null);
  const [f, setF] = useState({});
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const [copiato, setCopiato] = useState(false);

  // Dati già noti, da proporre: contratti con preavviso, ultimo fornitore, apparecchi.
  const contratti = (stato.registro || []).filter((x) => x.tipo === 'documento' && x.scadenza);
  const apparecchi = (stato.registro || []).filter((x) => x.tipo === 'garanzia');
  const ultima = useMemo(() => stato.documenti.filter((d) => d.categoria === 'luce' || d.categoria === 'gas').sort((a, b) => (dataDoc(b) || '').localeCompare(dataDoc(a) || ''))[0], [stato]);

  const apri = (k) => {
    const base = { luogo: stato.casa?.citta || '' };
    if (k === 'reclamo' && ultima) Object.assign(base, { destinatario: ultima.fornitore || '', periodo: ultima.periodo_dal && ultima.periodo_al ? `${dataBreve(ultima.periodo_dal)} - ${dataBreve(ultima.periodo_al)}` : '' });
    setF((x) => ({ nome: x.nome || '', ...base }));
    setTipo(k); setCopiato(false);
  };

  if (!tipo) {
    return (
      <section className="ca-page">
        <Testata titolo="Lettere pronte" sotto="Disdette, reclami, richieste all'amministratore e al venditore: il testo si compone con i dati che hai già. Lo mandi tu, per email, PEC o raccomandata." onIndietro={() => vai('strumenti')} />
        <div className="ca-card flush ca-list ca-altro">
          {Object.entries(MODELLI).map(([k, m]) => (
            <button key={k} className="ca-row" onClick={() => apri(k)}>
              <span className="ca-altro-i"><Icona nome="documento" size={20} /></span>
              <span className="ca-row-main"><span className="ca-row-t">{m.t}</span><span className="ca-row-s">{m.d}</span></span>
              <Icona nome="freccia" size={18} />
            </button>
          ))}
        </div>
        <p className="ca-muted small ca-reg-nota">I modelli aiutano a scrivere in modo chiaro e completo. Le regole che contano sono quelle del tuo contratto: modalità di invio e preavviso sono scritti lì.</p>
      </section>
    );
  }

  const m = MODELLI[tipo];
  const testo = m.testo(f);
  const oggetto = m.oggetto(f);
  const copia = async () => { try { await navigator.clipboard.writeText(`Oggetto: ${oggetto}\n\n${testo}`); setCopiato(true); conta('lettera', tipo); } catch { /* niente appunti */ } };

  return (
    <section className="ca-page ca-lettera">
      <Testata titolo={m.t} sotto={m.d} onIndietro={() => setTipo(null)} />
      <div className="ca-lett-g">
        <div className="ca-card ca-form ca-reg-form">
          {tipo === 'disdetta' && contratti.length > 0 && (
            <div className="ca-chips">{contratti.map((c) => <button type="button" key={c.id} className="ca-chip" onClick={() => setF((x) => ({ ...x, scadenza: c.scadenza }))}>{c.titolo}{finestraDisdetta(c) ? ` · entro ${dataBreve(finestraDisdetta(c))}` : ''}</button>)}</div>
          )}
          {tipo === 'garanzia' && apparecchi.length > 0 && (
            <div className="ca-chips">{apparecchi.map((a) => <button type="button" key={a.id} className="ca-chip" onClick={() => setF((x) => ({ ...x, prodotto: [a.titolo, a.modello].filter(Boolean).join(' '), seriale: a.seriale || '', acquisto: a.data || '' }))}>{a.titolo}</button>)}</div>
          )}
          <Campo label="Il tuo nome e cognome"><input value={f.nome || ''} onChange={set('nome')} autoComplete="name" /></Campo>
          {m.campi.map(([k, l, tipoCampo]) => (
            <Campo key={k} label={l}>
              {tipoCampo === 'area' ? <textarea rows={3} value={f[k] || ''} onChange={set(k)} /> : <input type={tipoCampo === 'date' ? 'date' : 'text'} value={f[k] || ''} onChange={set(k)} />}
            </Campo>
          ))}
          {m.proposte && <div className="ca-chips">{m.proposte.map((p, i) => <button type="button" key={i} className="ca-chip" onClick={() => setF((x) => ({ ...x, richiesta: p }))}>{['Dettaglio addebito', 'Copia del verbale', 'Rendiconto'][i]}</button>)}</div>}
          <Campo label="Luogo"><input value={f.luogo || ''} onChange={set('luogo')} /></Campo>
        </div>
        <div className="ca-card ca-lett-out">
          <p className="ca-field-l">Oggetto</p>
          <p className="ca-lett-ogg">{oggetto}</p>
          <pre className="ca-reg-pre ca-lett-pre">{testo}</pre>
          <div className="ca-reg-act">
            <button className="btn btn-ink ca-sm" onClick={copia}>{copiato ? 'Copiato' : 'Copia il testo'}</button>
            <a className="btn btn-line ca-sm" onClick={() => conta('lettera', tipo)} href={`mailto:?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(testo)}`}>Apri nell'email</a>
          </div>
          <p className="ca-muted small">Per una disdetta conta la prova dell'invio: usa PEC o raccomandata con ricevuta di ritorno se il contratto lo chiede. I tuoi dati restano su questo dispositivo e non vengono salvati.</p>
          {m.guida && <a className="ca-link" href={m.guida.href}>{m.guida.t} →</a>}
          {tipo === 'garanzia' && <p className="ca-muted small">Fonte: <a href={GARANZIA_LEGALE.url} target="_blank" rel="noopener">{GARANZIA_LEGALE.fonte}</a>.</p>}
        </div>
      </div>
    </section>
  );
}
