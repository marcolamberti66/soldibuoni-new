import CasaDisegno from './casa/CasaDisegno.jsx';

// ─────────────────────────────────────────────────────────────
// Il disegno della casa di esempio fuori dall'app (pagina /app-spese-casa).
// Le voci arrivano già calcolate in fase di build, così l'HTML statico e
// quello del browser coincidono. Ogni pulsante della scheda porta alla
// casa di esempio completa dentro l'app.
// ─────────────────────────────────────────────────────────────
export default function CasaEsempioDisegno({ voci, titolo }) {
  const vai = () => { window.location.href = '/casa?esempio'; };
  return <CasaDisegno voci={voci} titolo={titolo} vai={vai} />;
}
