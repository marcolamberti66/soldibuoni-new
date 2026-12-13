import { useMemo } from 'react';
import { addGiorni, dataBreve, oggiISO } from '../../casa/model.js';
import { calcolaAvvisi, calcolaScadenze } from '../../casa/insights.js';
import { consigliDelMese } from '../../casa/stagione.js';
import { scaricaCalendario } from '../../casa/calendario.js';
import { praticheDelMomento } from '../../casa/pacchetti.js';
import { Icona, IconaCategoria } from './ui.jsx';
import { Avviso, RigaScadenza } from './Panoramica.jsx';
import { RiepilogoConti } from './Dividi.jsx';

// Sottosezioni di una scheda della barra (Oggi | Calendario, Spese | L'anno | Dividi).
export function Sottonav({ voci, attiva, vai }) {
  return (
    <nav className="ca-sub" aria-label="Sottosezioni">
      {voci.map(([r, l]) => (
        <button key={r} type="button" className={r === attiva ? 'on' : ''} aria-current={r === attiva ? 'page' : undefined} onClick={() => vai(r)}>{l}</button>
      ))}
    </nav>
  );
}

export const SOTTO_OGGI = [['oggi', 'Oggi'], ['scadenze', 'Calendario']];
export const SOTTO_CONTI = [['archivio', 'Spese'], ['anno', "L'anno"], ['dividi', 'Dividi']];

/** Quanti avvisi chiedono un'azione: lo usano la barra e la schermata della casa. */
export const contaDaFare = (stato) => calcolaAvvisi(stato).filter((a) => a.livello !== 'info').length;

// ── Oggi: cosa fare adesso, in ordine di urgenza ───────────
export default function Oggi({ stato, vai }) {
  const avvisi = useMemo(() => calcolaAvvisi(stato), [stato]);
  const oggi = oggiISO();
  const prossime = useMemo(() => calcolaScadenze(stato, 45).filter((x) => x.data >= oggi).slice(0, 6), [stato, oggi]);
  const pratiche = useMemo(() => praticheDelMomento(stato, oggi), [stato, oggi]);
  const daFare = avvisi.filter((x) => x.livello !== 'info');
  const daSapere = avvisi.filter((x) => x.livello === 'info');
  const consigli = consigliDelMese(stato.casa);
  const tra7 = addGiorni(oggi, 7);
  const settimana = prossime.filter((x) => x.data <= tra7).length;
  const data = new Date(oggi + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <section className="ca-page ca-oggi">
      <Sottonav voci={SOTTO_OGGI} attiva="oggi" vai={vai} />
      <header className="ca-week">
        <p className="eyebrow">{data}</p>
        <h1 className="display ca-week-t">
          {daFare.length
            ? <>{daFare.length === 1 ? 'Una cosa' : `${daFare.length} cose`} <em>da fare.</em></>
            : <>Niente da fare,<br /><em>per ora.</em></>}
        </h1>
        <p className="ca-muted ca-week-s">
          {settimana > 0 ? <>{settimana === 1 ? 'Una scadenza' : `${settimana} scadenze`} nei prossimi 7 giorni.</> : prossime[0] ? <>La prossima scadenza è {prossime[0].titolo}, {dataBreve(prossime[0].data)}.</> : 'Nessuna scadenza nei prossimi 45 giorni.'}
        </p>
      </header>

      <div className="ca-cols">
        <div>
          {daFare.length > 0 && <>
            <h2 className="ca-h2">Da fare <span className="ca-count num">{daFare.length}</span></h2>
            <div className="ca-avs">{daFare.map((a) => <Avviso key={a.id} a={a} vai={vai} />)}</div>
          </>}

          <div className="ca-h2-row">
            <h2 className="ca-h2">Prossime scadenze</h2>
            {prossime.length > 0 && <button className="ca-link" onClick={() => scaricaCalendario(stato)}>Aggiungi al calendario</button>}
          </div>
          {prossime.length ? <div className="ca-card flush ca-list">{prossime.map((x) => <RigaScadenza key={x.id} s={x} onApri={() => vai('scadenze')} />)}</div>
            : <div className="ca-card ca-empty-s">Nessuna scadenza nei prossimi 45 giorni.</div>}
          <button className="ca-link ca-oggi-tutte" onClick={() => vai('scadenze')}>Tutto il calendario →</button>

          {daSapere.length > 0 && <>
            <h2 className="ca-h2">Da sapere</h2>
            <div className="ca-avs">{daSapere.map((a) => <Avviso key={a.id} a={a} vai={vai} />)}</div>
          </>}
        </div>
        <div>
          {pratiche.length > 0 && <>
            <h2 className="ca-h2">In questo periodo</h2>
            <div className="ca-card flush ca-list">
              {pratiche.map((p) => (
                <button key={p.id} className="ca-row" onClick={() => vai(p.href)}>
                  <span className="ca-altro-i"><Icona nome={p.icona} size={20} /></span>
                  <span className="ca-row-main"><span className="ca-row-t">{p.t}</span><span className="ca-row-s">{p.d}</span></span>
                  <Icona nome="freccia" size={18} />
                </button>
              ))}
            </div>
          </>}
          <RiepilogoConti stato={stato} vai={vai} />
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
    </section>
  );
}

// ── Pratiche: procedure guidate e tutto il resto ───────────
const PRATICHE = [
  { r: '730', i: 'documento', t: 'Il tuo 730', d: 'Interessi del mutuo, affitto, lavori e documenti da avere pronti' },
  { r: 'prezzi', i: 'luce', t: 'Le tue scadenze di prezzo', d: 'Quando cambiano i contratti e quanto paghi rispetto al riferimento ARERA' },
  { r: 'trasloco', i: 'chiave', t: 'Trasloco', d: "Utenze, TARI, residenza e canone nell'ordine giusto" },
  { r: 'lettere', i: 'documento', t: 'Lettere pronte', d: "Disdetta di una polizza, reclamo sulla bolletta, richiesta all'amministratore, garanzia" },
  { r: 'registro/garanzia', i: 'scudo', t: 'Un apparecchio si è rotto', d: 'Modello, seriale e garanzia in una scheda da mandare al tecnico' },
  { r: 'citta', i: 'casa', t: 'La tua città', d: 'IMU, addizionali IRPEF, prezzi delle case e inflazione della casa' },
  { r: 'quanto-costa', i: 'luce', t: 'Quanto costa davvero', d: 'Una doccia, la stufetta, il phon, il forno: il costo di ogni gesto' },
];
const CAPIRE = [
  { href: '/scadenze-casa', i: 'calendario', t: 'Scadenze della casa 2027', d: 'IMU, 730, canone TV e riscaldamento, con le fonti: da aggiungere al telefono' },
  { href: '/guida', i: 'libro', t: 'Guide', d: 'TARI, IMU, bollette, condominio, 730' },
  { href: '/notizie', i: 'documento', t: 'Notizie', d: 'Prezzi, scadenze e nuove regole del periodo' },
  { href: '/strumenti', i: 'strumenti', t: 'Strumenti', d: 'Mutuo, spese per comprare casa, TARI della tua città' },
];

export function Pratiche({ vai }) {
  const Riga = ({ x }) => (<>
    <span className="ca-altro-i"><Icona nome={x.i} size={20} /></span>
    <span className="ca-row-main"><span className="ca-row-t">{x.t}</span><span className="ca-row-s">{x.d}</span></span>
    <Icona nome="freccia" size={18} />
  </>);
  return (
    <section className="ca-page">
      <header className="ca-head"><div className="ca-head-t"><h1 className="display">Pratiche</h1><p className="ca-muted">Le cose da sbrigare per la casa, una alla volta, con i documenti che hai già caricato.</p></div></header>
      <div className="ca-card flush ca-list ca-altro">
        {PRATICHE.map((x) => <button key={x.r} className="ca-row" onClick={() => vai(x.r)}><Riga x={x} /></button>)}
      </div>
      <h2 className="ca-h2">Per capire</h2>
      <div className="ca-card flush ca-list ca-altro">
        {CAPIRE.map((x) => <a key={x.href} className="ca-row" href={x.href}><Riga x={x} /></a>)}
      </div>
      <h2 className="ca-h2">La casa</h2>
      <div className="ca-card flush ca-list ca-altro">
        <button className="ca-row" onClick={() => vai('impostazioni')}><Riga x={{ i: 'chiaveinglese', t: 'Impostazioni', d: 'Account, chi vive qui, telefono, profilo della casa, i tuoi dati' }} /></button>
      </div>
    </section>
  );
}
