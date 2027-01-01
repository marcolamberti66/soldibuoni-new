import { Fragment, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useCasa, azioni, prendiInAttesa, ciSonoInAttesa, useEsempio, entraEsempio, esciEsempio } from '../../casa/store.js';
import { casaEsempio } from '../../casa/esempio.js';
import { conta, prendiPassaggio } from '../../casa/dispositivo.js';
import { avviaSync, useAccount, usaInvito, invitoInAttesa, ricordaInvito, chiudiAvvisoInvito, origineInvito, ricordaOrigineInvito } from '../../casa/sync.js';
import { InvitoCasa } from './Condivisa.jsx';
import { useApertura } from '../../casa/dispositivo.js';
import { calcolaAvvisi } from '../../casa/insights.js';
import { Icona, Sottonav } from './ui.jsx';
import Panoramica from './Panoramica.jsx';
import Aggiungi from './Aggiungi.jsx';
import Voce from './Voce.jsx';
import Dividi from './Dividi.jsx';
import Dichiarazione730 from './Dichiarazione730.jsx';
import { ScadenzePrezzo, Trasloco, AnnoCasa, QuantoCostaCasa } from './Pacchetti.jsx';
import { Archivio, Casa, Benvenuto } from './Altre.jsx';
import Registro from './Registro.jsx';
import Lettere from './Lettere.jsx';
import Scadenze from './Scadenze.jsx';
import Strumenti from './Strumenti.jsx';
import Accesso from './Accesso.jsx';
import { LeTueCase, CasaDaScaricare } from './Case.jsx';
import { Rendimento, Soggiorni, ImportaSoggiorni } from './Rendimento.jsx';
import { rende } from '../../data/affitti.js';

function useRotta() {
  const leggi = () => (typeof location === 'undefined' ? '' : location.hash.replace(/^#\/?/, ''));
  const [r, setR] = useState(leggi);
  useEffect(() => {
    const cambia = () => { setR(leggi()); window.scrollTo({ top: 0 }); };
    // Cambio di schermata con dissolvenza dove il browser lo consente e il movimento non è ridotto.
    const f = () => {
      const lento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || lento) return cambia();
      // Una transizione interrotta da un'altra rifiuta le sue promesse: non è un errore.
      const t = document.startViewTransition(() => flushSync(cambia));
      t.ready.catch(() => {}); t.finished.catch(() => {});
    };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return r;
}

// Una voce della barra, una domanda. Casa: quanto costa. Scadenze: cosa pagare o fare, e quando.
// Dividi: chi deve a chi. Strumenti: cosa calcolare o preparare. Per una casa che si affitta, al posto
// di Dividi c'è Affitto, che contiene anche Dividi. `sub` si vede solo nel menu laterale (computer).
const SUB_CASA = [{ r: 'archivio', l: 'Spese' }, { r: 'anno', l: "L'anno" }, { r: 'registro', l: 'Registro' }];
const T_CASA = { r: '', l: 'Casa', i: 'casa', sub: SUB_CASA, anche: ['voce', 'archivio', 'anno', 'registro', 'case', 'nuova-casa', 'impostazioni', 'casa'] };
const T_SCADENZE = { r: 'scadenze', l: 'Scadenze', i: 'calendario', anche: ['oggi'] };
const T_PIU = { r: 'aggiungi', l: 'Aggiungi', i: 'piu', primario: true };
const T_DIVIDI = { r: 'dividi', l: 'Dividi', i: 'dividi' };
const T_AFFITTO = { r: 'rendimento', l: 'Affitto', i: 'chiave', anche: ['soggiorni', 'dividi'] };
const T_STRUMENTI = { r: 'strumenti', l: 'Strumenti', i: 'strumenti', anche: ['pratiche', 'altro', '730', 'prezzi', 'trasloco', 'quanto-costa', 'lettere'] };
const SOTTO_SPESE = [['archivio', 'Spese'], ['anno', "L'anno"]];
const SOTTO_AFFITTO = [['rendimento', 'Rendimento'], ['soggiorni', 'Soggiorni'], ['dividi', 'Dividi']];

export default function CasaApp() {
  const stato = useCasa();
  const rotta = useRotta();
  const [pronto, setPronto] = useState(false);
  useApertura();
  const acc = useAccount();
  const esempio = useEsempio();
  const [invito, setInvito] = useState(null);
  const [emailEsempio, setEmailEsempio] = useState('');
  // Il titolo statico di /casa serve a chi legge la pagina senza JavaScript (motori di ricerca):
  // quando l'app parte ogni schermata ha il suo h1, quindi quello statico si toglie.
  useEffect(() => { document.getElementById('casa-h1')?.remove(); }, []);
  // /casa?esempio apre direttamente la casa di esempio (link da condividere, pagine del sito).
  useEffect(() => {
    if (acc.verificato && !acc.utente && !stato.casa && new URLSearchParams(location.search).has('esempio')) apriEsempio();
  }, [acc.verificato]);
  // Quali schermate si usano: una volta per sessione per ciascuna, senza altri dati.
  useEffect(() => {
    if (esempio) return; // nella casa di esempio contiamo solo l'ingresso
    const nome = rotta.split('?')[0].split('/')[0] || 'casa';
    try {
      const viste = JSON.parse(sessionStorage.getItem('sb_schermate') || '[]');
      if (viste.includes(nome)) return;
      sessionStorage.setItem('sb_schermate', JSON.stringify([...viste, nome]));
    } catch (_) { return; }
    conta('schermata', nome);
  }, [rotta, esempio]);
  useEffect(() => {
    // Link d'invito: /casa?invito=CODICE. Il codice resta in memoria anche se l'accesso
    // passa dal link nell'email, che riporta su /casa senza parametri.
    const q = new URLSearchParams(location.search);
    const codice = q.get('invito');
    if (codice && /^[A-Za-z2-9]{8}$/.test(codice)) {
      q.delete('invito');
      ricordaOrigineInvito(q.get('da') === 'dividi' ? 'dividi' : null);
      q.delete('da');
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
      usaInvito(codice);
    }
    const portato = prendiPassaggio(); // primo avvio dalla Home dell'iPhone
    if (portato && !codice) ricordaInvito(portato);
    setInvito(invitoInAttesa());
    setPronto(true);
    avviaSync();
  }, []);
  useEffect(() => { if (acc.utente) setInvito(invitoInAttesa()); }, [acc.utente?.id, acc.stato]);
  // Chi ha già una casa e controlla una bolletta dalla pagina pubblica: la ritrova qui.
  useEffect(() => {
    if (!stato.casa || !ciSonoInAttesa()) return;
    const l = prendiInAttesa();
    if (l.length) { azioni.aggiungiDocumenti(l); conta('controllo_casa', l.length); }
  }, [!!stato.casa]);
  // Invito arrivato dai conti di Dividi: appena accettato si apre Dividi, dove si sceglie chi si è.
  useEffect(() => {
    if (acc.invito?.ok && origineInvito() === 'dividi') { ricordaOrigineInvito(null); location.hash = '#/dividi'; }
    else if (acc.invito?.errore) ricordaOrigineInvito(null);
  }, [acc.invito]);
  const [percorso, query] = rotta.split('?');
  const parametri = new URLSearchParams(query || '');
  const vai = (r) => { location.hash = '#/' + r; };
  function apriEsempio(rottaIniziale) {
    if (typeof rottaIniziale === 'string') location.hash = '#/' + rottaIniziale;
    entraEsempio(casaEsempio());
    conta('schermata', 'esempio');
    // Tornando indietro da uno strumento del sito si ritrova la schermata da cui si era partiti.
    if (!location.hash) location.hash = '#/';
    window.scrollTo(0, 0);
  }
  const nAvvisi = useMemo(() => calcolaAvvisi(stato).filter((a) => a.livello !== 'info').length, [stato]);

  if (!pronto || !acc.verificato) return <div className="ca-boot" aria-busy="true" />;
  if (invito && !acc.utente) {
    return (
      <div className="ca ca-solo"><div className="ca-main">
        <InvitoCasa codice={invito} conCasa={!!stato.casa} daDividi={origineInvito() === 'dividi'} />
        <button className="ca-link muted ca-invcasa-no" onClick={() => { ricordaInvito(null); ricordaOrigineInvito(null); setInvito(null); }}>Non ora, continua senza invito</button>
      </div></div>
    );
  }
  if (!stato.casa && acc.utente && acc.stato === 'salvataggio') {
    return <div className="ca ca-solo"><div className="ca-main"><p className="ca-sync-wait" aria-busy="true">Recupero la tua casa…</p></div></div>;
  }
  // Si entra con l'account. Chi ha già una casa solo su questo dispositivo (versione
  // precedente) continua a usarla: in panoramica trova l'invito a salvarla.
  if (!stato.casa && !acc.utente) return <div className="ca ca-solo"><div className="ca-main"><Accesso onEsempio={apriEsempio} emailIniziale={emailEsempio} onEmailUsata={() => setEmailEsempio('')} /></div></div>;
  if (!stato.casa) return <div className="ca ca-solo"><div className="ca-main"><Benvenuto /></div></div>;
  const affittata = rende(stato.casa);
  const tabs = [T_CASA, T_SCADENZE, T_PIU, affittata ? T_AFFITTO : T_DIVIDI, T_STRUMENTI];

  let vista;
  // Aggiungi resta aperta: quello che si inserisce si unisce alla casa quando arriva dall'account.
  if (stato.casa._remota && !['case', 'nuova-casa', 'aggiungi'].includes(percorso)) vista = <CasaDaScaricare stato={stato} vai={vai} />;
  else if (percorso.startsWith('voce/')) vista = <Voce cat={percorso.slice(5)} stato={stato} vai={vai} />;
  else if (percorso === 'aggiungi') vista = <Aggiungi key={rotta} parametri={parametri} vai={vai} casa={stato} />;
  else if (percorso === 'registro' || percorso.startsWith('registro/')) vista = <Registro stato={stato} vai={vai} tipo={percorso.split('/')[1]} />;
  else if (percorso === 'lettere' || percorso.startsWith('lettere/')) vista = <Lettere stato={stato} vai={vai} iniziale={percorso.split('/')[1]} key={percorso} />;
  else if (percorso === 'scadenze' || percorso === 'oggi') vista = <Scadenze stato={stato} vai={vai} />;
  else if (percorso === 'nuova-casa') vista = <Benvenuto nuova vai={vai} key="nuova" />;
  else if (percorso === 'case') vista = <LeTueCase stato={stato} vai={vai} />;
  else if (percorso === 'rendimento') vista = <><Sottonav voci={SOTTO_AFFITTO} attiva="rendimento" vai={vai} /><Rendimento stato={stato} vai={vai} parametri={parametri} key={stato.casa.id} /></>;
  else if (percorso === 'soggiorni/importa') vista = <ImportaSoggiorni stato={stato} vai={vai} />;
  else if (percorso === 'soggiorni') vista = <><Sottonav voci={SOTTO_AFFITTO} attiva="soggiorni" vai={vai} /><Soggiorni stato={stato} vai={vai} /></>;
  else if (percorso === 'archivio') vista = <><Sottonav voci={SOTTO_SPESE} attiva="archivio" vai={vai} /><Archivio stato={stato} vai={vai} /></>;
  else if (percorso === 'dividi') vista = <>{affittata && <Sottonav voci={SOTTO_AFFITTO} attiva="dividi" vai={vai} />}<Dividi stato={stato} vai={vai} /></>;
  else if (percorso === '730') vista = <Dichiarazione730 stato={stato} vai={vai} />;
  else if (percorso.startsWith('quanto-costa')) vista = <QuantoCostaCasa stato={stato} vai={vai} />;
  else if (percorso === 'prezzi') vista = <ScadenzePrezzo stato={stato} vai={vai} />;
  else if (percorso === 'trasloco') vista = <Trasloco stato={stato} vai={vai} />;
  else if (percorso === 'anno') vista = <><Sottonav voci={SOTTO_SPESE} attiva="anno" vai={vai} /><AnnoCasa stato={stato} vai={vai} /></>;
  else if (percorso === 'impostazioni' || percorso === 'casa') vista = <Casa stato={stato} vai={vai} />;
  else if (['strumenti', 'pratiche', 'altro'].includes(percorso)) vista = <Strumenti vai={vai} />;
  else vista = <Panoramica stato={stato} vai={vai} />;

  const sezione = percorso.split('/')[0];
  // Ogni schermata riparte da zero quando cambia la casa: un modulo iniziato per una non finisce nell'altra.
  // Fa eccezione Aggiungi, dove cambiare casa serve a scegliere la destinazione del documento già letto.
  const chiave = sezione === 'aggiungi' ? 'aggiungi' : stato.casa.id;
  const attiva = (t) => sezione === t.r || (t.anche || []).includes(sezione);

  return (
    <div className="ca">
      <nav className="ca-tabs" aria-label="Sezioni">
        {tabs.map((t) => (
          <Fragment key={t.r}>
            <a href={'#/' + t.r} className={'ca-tab' + (attiva(t) ? ' on' : '') + (t.primario ? ' prim' : '')} aria-current={sezione === t.r ? 'page' : attiva(t) ? 'true' : undefined}>
              <span className="ca-tab-i">
                <Icona nome={t.i} size={t.primario ? 22 : 21} />
                {t.r === 'scadenze' && nAvvisi > 0 && <b className="ca-dot" role="img" aria-label={`${nAvvisi} da fare`} />}
              </span>
              <span className="ca-tab-l">{t.l}</span>
            </a>
            {t.sub?.map((x) => <a key={x.r} href={'#/' + x.r} className={'ca-tab-sub' + (sezione === x.r ? ' on' : '')} aria-current={sezione === x.r ? 'page' : undefined}>{x.l}</a>)}
          </Fragment>
        ))}
        <a href="#/impostazioni" className={'ca-tab-sub ca-tab-imp' + (['impostazioni', 'casa'].includes(sezione) ? ' on' : '')} aria-current={['impostazioni', 'casa'].includes(sezione) ? 'page' : undefined}><Icona nome="menu" size={17} /> Impostazioni</a>
      </nav>
      <div className="ca-main">
        {acc.invito && (
          <div className={'ca-alert ' + (acc.invito.ok ? 'ok' : 'warn')} role="status" style={{ marginBottom: 18 }}>
            <Icona nome={acc.invito.ok ? 'ok' : 'info'} size={18} />
            <span>{acc.invito.ok ? 'Sei nella casa condivisa: bollette e scadenze sono le stesse per tutti.' : acc.invito.errore}</span>
            <button className="ca-icon-btn" aria-label="Chiudi" onClick={chiudiAvvisoInvito}><Icona nome="chiudi" size={16} /></button>
          </div>
        )}
        <Fragment key={chiave}>{vista}</Fragment>
      </div>
      {esempio && (
        <aside className="ca-esempio" role="status">
          <p><b>Casa di esempio.</b> Per creare la tua scrivi l'email.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            setEmailEsempio(new FormData(e.currentTarget).get('email').trim());
            esciEsempio(); location.hash = '#/';
            setTimeout(() => document.querySelector('.ca-acc-in-form')?.scrollIntoView({ block: 'center' }), 80);
          }}>
            <input type="email" name="email" required autoComplete="email" inputMode="email" placeholder="nome@email.it" aria-label="La tua email" />
            <button className="btn ca-sm">Crea la tua casa</button>
          </form>
        </aside>
      )}
    </div>
  );
}
