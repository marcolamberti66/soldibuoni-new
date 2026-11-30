import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useCasa, azioni, prendiInAttesa, ciSonoInAttesa } from '../../casa/store.js';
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
import Accesso from './Accesso.jsx';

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

const TABS = [
  { r: '', l: 'Casa', i: 'casa' },
  { r: 'scadenze', l: 'Scadenze', i: 'calendario' },
  { r: 'aggiungi', l: 'Aggiungi', i: 'piu', primario: true },
  { r: 'archivio', l: 'Spese', i: 'archivio' },
  { r: 'altro', l: 'Altro', i: 'menu', anche: ['casa', 'dividi', '730', 'prezzi', 'trasloco', 'anno', 'quanto-costa'] },
];

export default function CasaApp() {
  const stato = useCasa();
  const rotta = useRotta();
  const [pronto, setPronto] = useState(false);
  useApertura();
  const acc = useAccount();
  const [invito, setInvito] = useState(null);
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
  if (!stato.casa && !acc.utente) return <div className="ca ca-solo"><div className="ca-main"><Accesso /></div></div>;
  if (!stato.casa) return <div className="ca ca-solo"><div className="ca-main"><Benvenuto /></div></div>;

  let vista;
  if (percorso.startsWith('voce/')) vista = <Voce cat={percorso.slice(5)} stato={stato} vai={vai} />;
  else if (percorso === 'aggiungi') vista = <Aggiungi key={rotta} parametri={parametri} vai={vai} />;
  else if (percorso === 'scadenze') vista = <Scadenze stato={stato} vai={vai} />;
  else if (percorso === 'archivio') vista = <Archivio stato={stato} vai={vai} />;
  else if (percorso === 'dividi') vista = <Dividi stato={stato} vai={vai} />;
  else if (percorso === '730') vista = <Dichiarazione730 stato={stato} vai={vai} />;
  else if (percorso.startsWith('quanto-costa')) vista = <QuantoCostaCasa stato={stato} vai={vai} />;
  else if (percorso === 'prezzi') vista = <ScadenzePrezzo stato={stato} vai={vai} />;
  else if (percorso === 'trasloco') vista = <Trasloco stato={stato} vai={vai} />;
  else if (percorso === 'anno') vista = <AnnoCasa stato={stato} vai={vai} />;
  else if (percorso === 'casa' || percorso === 'altro') vista = <Casa stato={stato} vai={vai} />;
  else vista = <Panoramica stato={stato} vai={vai} />;

  const attiva = (t) => (t.r === '' ? percorso === '' || percorso.startsWith('voce/') : percorso === t.r || (t.anche || []).includes(percorso));

  return (
    <div className="ca">
      <nav className="ca-tabs" aria-label="Sezioni">
        {TABS.map((t) => (
          <a key={t.r} href={'#/' + t.r} className={'ca-tab' + (attiva(t) ? ' on' : '') + (t.primario ? ' prim' : '')} aria-current={attiva(t) ? 'page' : undefined}>
            <span className="ca-tab-i">
              <Icona nome={t.i} size={t.primario ? 22 : 21} />
              {t.r === 'scadenze' && nAvvisi > 0 && <b className="ca-dot" aria-label={`${nAvvisi} avvisi`} />}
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
    </div>
  );
}
