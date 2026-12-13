import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useCasa, azioni, prendiInAttesa, ciSonoInAttesa, useEsempio, entraEsempio, esciEsempio } from '../../casa/store.js';
import { casaEsempio } from '../../casa/esempio.js';
import { conta } from '../../casa/dispositivo.js';
import { avviaSync, useAccount, usaInvito, invitoInAttesa, ricordaInvito, chiudiAvvisoInvito, origineInvito, ricordaOrigineInvito } from '../../casa/sync.js';
import { InvitoCasa } from './Condivisa.jsx';
import { useApertura } from '../../casa/dispositivo.js';
import { calcolaAvvisi } from '../../casa/insights.js';
import { Icona } from './ui.jsx';
import Panoramica from './Panoramica.jsx';
import Aggiungi from './Aggiungi.jsx';
import Voce from './Voce.jsx';
import Dividi from './Dividi.jsx';
import Dichiarazione730 from './Dichiarazione730.jsx';
import { ScadenzePrezzo, Trasloco, AnnoCasa, QuantoCostaCasa } from './Pacchetti.jsx';
import { Scadenze, Archivio, Casa, Benvenuto } from './Altre.jsx';
import Registro from './Registro.jsx';
import Lettere from './Lettere.jsx';
import Oggi, { Pratiche, Sottonav, SOTTO_OGGI, SOTTO_CONTI } from './Oggi.jsx';
import Accesso from './Accesso.jsx';
import { LeTueCase } from './Case.jsx';
import { Rendimento, Soggiorni, ImportaSoggiorni, SOTTO_AFFITTO } from './Rendimento.jsx';
import { rende } from '../../data/affitti.js';
// I dati dei capoluoghi si caricano solo quando si apre la schermata.
const DatiCitta = lazy(() => import('./DatiCitta.jsx'));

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

// La casa con il disegno resta la schermata iniziale. Oggi raccoglie cosa fare, Conti le spese,
// Pratiche le procedure guidate. I vecchi indirizzi (#/altro, #/casa) portano ancora a destinazione.
const TABS = [
  { r: '', l: 'Casa', i: 'casa' },
  { r: 'oggi', l: 'Oggi', i: 'calendario', anche: ['scadenze'] },
  { r: 'aggiungi', l: 'Aggiungi', i: 'piu', primario: true },
  { r: 'archivio', l: 'Conti', i: 'archivio', anche: ['anno', 'dividi', 'rendimento', 'soggiorni', 'soggiorni/importa', 'case'] },
  { r: 'pratiche', l: 'Pratiche', i: 'documento', anche: ['altro', 'citta', '730', 'prezzi', 'trasloco', 'quanto-costa', 'impostazioni', 'casa', 'lettere'] },
];

export default function CasaApp() {
  const stato = useCasa();
  const rotta = useRotta();
  const [pronto, setPronto] = useState(false);
  useApertura();
  const acc = useAccount();
  const esempio = useEsempio();
  const [invito, setInvito] = useState(null);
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
  function apriEsempio() {
    entraEsempio(casaEsempio());
    conta('schermata', 'esempio');
    location.hash = '#/';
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
  if (!stato.casa && !acc.utente) return <div className="ca ca-solo"><div className="ca-main"><Accesso onEsempio={apriEsempio} /></div></div>;
  if (!stato.casa) return <div className="ca ca-solo"><div className="ca-main"><Benvenuto /></div></div>;
  // Conti di una casa in affitto: rendimento e soggiorni accanto a spese, anno e Dividi.
  const sottoConti = rende(stato.casa) ? [...SOTTO_AFFITTO, ...SOTTO_CONTI] : SOTTO_CONTI;

  let vista;
  if (percorso.startsWith('voce/')) vista = <Voce cat={percorso.slice(5)} stato={stato} vai={vai} />;
  else if (percorso === 'aggiungi') vista = <Aggiungi key={rotta} parametri={parametri} vai={vai} />;
  else if (percorso === 'registro' || percorso.startsWith('registro/')) vista = <Registro stato={stato} vai={vai} tipo={percorso.split('/')[1]} />;
  else if (percorso === 'lettere' || percorso.startsWith('lettere/')) vista = <Lettere stato={stato} vai={vai} iniziale={percorso.split('/')[1]} key={percorso} />;
  else if (percorso === 'oggi') vista = <Oggi stato={stato} vai={vai} />;
  else if (percorso === 'scadenze') vista = <><Sottonav voci={SOTTO_OGGI} attiva="scadenze" vai={vai} /><Scadenze stato={stato} vai={vai} /></>;
  else if (percorso === 'nuova-casa') vista = <Benvenuto nuova vai={vai} key="nuova" />;
  else if (percorso === 'case') vista = <LeTueCase stato={stato} vai={vai} />;
  else if (percorso === 'rendimento') vista = <><Sottonav voci={sottoConti} attiva="rendimento" vai={vai} /><Rendimento stato={stato} vai={vai} parametri={parametri} key={stato.casa.id} /></>;
  else if (percorso === 'soggiorni/importa') vista = <ImportaSoggiorni stato={stato} vai={vai} />;
  else if (percorso === 'soggiorni') vista = <><Sottonav voci={sottoConti} attiva="soggiorni" vai={vai} /><Soggiorni stato={stato} vai={vai} /></>;
  else if (percorso === 'archivio') vista = <><Sottonav voci={sottoConti} attiva="archivio" vai={vai} /><Archivio stato={stato} vai={vai} /></>;
  else if (percorso === 'dividi') vista = <><Sottonav voci={sottoConti} attiva="dividi" vai={vai} /><Dividi stato={stato} vai={vai} /></>;
  else if (percorso === '730') vista = <Dichiarazione730 stato={stato} vai={vai} />;
  else if (percorso.startsWith('quanto-costa')) vista = <QuantoCostaCasa stato={stato} vai={vai} />;
  else if (percorso === 'prezzi') vista = <ScadenzePrezzo stato={stato} vai={vai} />;
  else if (percorso === 'trasloco') vista = <Trasloco stato={stato} vai={vai} />;
  else if (percorso === 'citta') vista = <Suspense fallback={<section className="ca-page"><p className="ca-muted">Carico i dati della città…</p></section>}><DatiCitta stato={stato} vai={vai} /></Suspense>;
  else if (percorso === 'anno') vista = <><Sottonav voci={sottoConti} attiva="anno" vai={vai} /><AnnoCasa stato={stato} vai={vai} /></>;
  else if (percorso === 'impostazioni' || percorso === 'casa') vista = <Casa stato={stato} vai={vai} />;
  else if (percorso === 'pratiche' || percorso === 'altro') vista = <Pratiche vai={vai} />;
  else vista = <Panoramica stato={stato} vai={vai} />;

  const attiva = (t) => (t.r === '' ? percorso === '' || percorso.startsWith('voce/') || percorso.startsWith('registro') : percorso === t.r || (t.anche || []).includes(percorso));

  return (
    <div className="ca">
      <nav className="ca-tabs" aria-label="Sezioni">
        {TABS.map((t) => (
          <a key={t.r} href={'#/' + t.r} className={'ca-tab' + (attiva(t) ? ' on' : '') + (t.primario ? ' prim' : '')} aria-current={attiva(t) ? 'page' : undefined}>
            <span className="ca-tab-i">
              <Icona nome={t.i} size={t.primario ? 22 : 21} />
              {t.r === 'oggi' && nAvvisi > 0 && <b className="ca-dot" aria-label={`${nAvvisi} avvisi`} />}
            </span>
            <span className="ca-tab-l">{t.l}</span>
          </a>
        ))}
      </nav>
      <div className="ca-main">
        {acc.invito && (
          <div className={'ca-alert ' + (acc.invito.ok ? 'ok' : 'warn')} role="status" style={{ marginBottom: 18 }}>
            <Icona nome={acc.invito.ok ? 'ok' : 'info'} size={18} />
            <span>{acc.invito.ok ? 'Sei nella casa condivisa: bollette e scadenze sono le stesse per tutti.' : acc.invito.errore}</span>
            <button className="ca-icon-btn" aria-label="Chiudi" onClick={chiudiAvvisoInvito}><Icona nome="chiudi" size={16} /></button>
          </div>
        )}
        {vista}
      </div>
      {esempio && (
        <aside className="ca-esempio" role="status">
          <p><b>Casa di esempio.</b> Numeri inventati per mostrarti l'app: non salviamo niente.</p>
          <div>
            <button className="btn ca-sm" onClick={() => { esciEsempio(); location.hash = '#/'; window.scrollTo(0, 0); }}>Crea la tua casa</button>
          </div>
        </aside>
      )}
    </div>
  );
}
