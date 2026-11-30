import { useEffect, useState } from 'react';
import { immagineBolletta, immagineDisponibile, testoBolletta, condividiFile, confrontoArera } from '../../casa/immagine.js';
import { conta } from '../../casa/dispositivo.js';
import { Foglio, Icona } from './ui.jsx';

/**
 * Pulsante "Condividi il risultato": prepara l'immagine, la mostra in anteprima
 * (così si vede cosa esce dal telefono) e la passa al menu di condivisione.
 * Stesso componente nel sito (controllo bolletta) e nell'app (scheda luce e gas).
 */
export default function CondividiRisultato({ d, origine = 'sito', className = 'btn btn-line' }) {
  const [aperto, setAperto] = useState(false);
  const [img, setImg] = useState(null); // { blob, url }
  const [msg, setMsg] = useState(null);
  useEffect(() => () => { if (img?.url) URL.revokeObjectURL(img.url); }, [img]);
  if (!immagineDisponibile(d)) return null;

  async function apri() {
    setMsg(null); setAperto(true);
    if (img) return;
    try {
      const blob = await immagineBolletta(d);
      setImg({ blob, url: URL.createObjectURL(blob) });
    } catch { setMsg('Non riesco a preparare l\'immagine su questo browser.'); }
  }
  async function condividi() {
    if (!img) return;
    const esito = await condividiFile(img.blob, `soldibuoni-${d.categoria}.png`, testoBolletta(d));
    conta('immagine_condivisa', `${origine}·${d.categoria}·${esito}`);
    if (esito === 'scaricato') setMsg('Immagine scaricata: la trovi tra i download.');
    if (esito === 'condiviso') setAperto(false);
  }

  return (
    <>
      <button type="button" className={className} onClick={apri}><Icona nome="condividi" size={17} /> Condividi il risultato</button>
      <Foglio aperto={aperto} onChiudi={() => setAperto(false)} titolo="Condividi il risultato"
        piede={<div className="cr-piede"><button className="btn btn-ink" disabled={!img} onClick={condividi}><Icona nome="condividi" size={17} /> Condividi l'immagine</button></div>}>
        <div className="cr">
          {img ? <img className="cr-img" src={img.url} width="1080" height="1350" alt={`Immagine da condividere: costo pieno della bolletta ${d.categoria === 'gas' ? 'del gas' : 'della luce'} per unità`} />
            : !msg && <div className="cr-img cr-wait" aria-busy="true" />}
          <p className="ca-muted small">Nell'immagine ci sono solo il costo per {d.unita || (d.categoria === 'gas' ? 'Smc' : 'kWh')}, il consumo e il periodo della bolletta. Niente nome, indirizzo, fornitore o codici.{confrontoArera(d) ? ' Il riferimento ARERA compare perché i tuoi consumi annui sono vicini a quelli del cliente tipo.' : ''}</p>
          {msg && <p className="ca-muted small" role="status">{msg}</p>}
        </div>
      </Foglio>
    </>
  );
}
