import { strumentiApp } from '../../data/strumenti.js';
import { Icona } from './ui.jsx';
import { Testata } from './Aggiungi.jsx';

// Tutto quello che calcola o prepara qualcosa, per argomento. L'elenco è in src/data/strumenti.js,
// lo stesso della pagina /strumenti. Le voci con la freccia obliqua si aprono sul sito.
export default function Strumenti({ vai }) {
  const Riga = ({ x }) => (<>
    <span className="ca-altro-i"><Icona nome={x.i} size={20} /></span>
    <span className="ca-row-main">
      <span className="ca-row-t">{x.t}</span>
      <span className="ca-row-s">{x.d}</span>
    </span>
    {x.app ? <Icona nome="freccia" size={18} /> : <span className="ca-str-sito" aria-label="si apre sul sito">↗</span>}
  </>);
  return (
    <section className="ca-page ca-str">
      <Testata titolo="Strumenti" sotto="Calcoli, lettere e pratiche della casa. Quelli con la freccia ↗ si aprono sul sito, gli altri usano i dati che hai già inserito." />
      <div className="ca-str-g">
        {strumentiApp().map((g) => (
          <section key={g.id} aria-labelledby={'str-' + g.id}>
            <h2 className="ca-h2" id={'str-' + g.id}>{g.t}</h2>
            <div className="ca-card flush ca-list ca-altro">
              {g.voci.map((x) => (x.app
                ? <button key={x.t} className="ca-row" onClick={() => vai(x.app)}><Riga x={x} /></button>
                : <a key={x.t} className="ca-row" href={x.sito}><Riga x={x} /></a>))}
            </div>
          </section>
        ))}
      </div>
      <p className="ca-muted ca-str-leggi">Per leggere come funzionano bollette, tasse e contratti ci sono le <a href="/guida">guide</a> e le <a href="/notizie">notizie</a>.</p>
    </section>
  );
}
