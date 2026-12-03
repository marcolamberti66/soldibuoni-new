import { useMemo, useState } from 'react';
import { azioni } from '../../casa/store.js';
import { conta } from '../../casa/dispositivo.js';
import { dataBreve, eur, oggiISO } from '../../casa/model.js';
import { TIPI, ORDINE_TIPI, GARANZIA_LEGALE, statoVoce, prossimaData, finestraDisdetta, pacchettoTecnico, linkWhatsApp } from '../../casa/registro.js';
import { Campo, Foglio, Icona } from './ui.jsx';
import { Testata } from './Aggiungi.jsx';
import { Sottonav } from './Oggi.jsx';

// Registro della casa: garanzie, manutenzioni, documenti, contatti.
// Restano sul dispositivo e, con l'account, nella casa condivisa.
const ICONA = { garanzia: 'scudo', manutenzione: 'chiaveinglese', documento: 'documento', contatto: 'telefono' };

function Scheda({ iniziale, onSalva, onElimina, stato }) {
  const [v, setV] = useState(iniziale);
  const t = TIPI[v.tipo];
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value === '' ? null : e.target.value }));
  const prossima = prossimaData(v);
  const contatti = (stato.registro || []).filter((x) => x.tipo === 'contatto');
  const tecnico = contatti.find((c) => c.id === v.contatto_id);
  const disdetta = finestraDisdetta(v);
  const testo = v.tipo === 'garanzia' && v.id ? pacchettoTecnico(v, stato) : null;
  const manda = async () => {
    if (navigator.share) { try { await navigator.share({ title: v.titolo, text: testo }); return; } catch { /* annullato */ } }
    try { await navigator.clipboard.writeText(testo); alert('Scheda copiata: incollala nel messaggio al tecnico.'); } catch { /* niente appunti */ }
  };
  const ok = (v.titolo || '').trim().length > 0;
  return (
    <form className="ca-form ca-reg-form" onSubmit={(e) => { e.preventDefault(); if (ok) onSalva({ ...v, titolo: v.titolo.trim(), ogni_mesi: v.ogni_mesi ? Number(v.ogni_mesi) : null, preavviso_giorni: v.preavviso_giorni != null && v.preavviso_giorni !== '' ? Number(v.preavviso_giorni) : null, importo: v.importo ? Number(String(v.importo).replace(',', '.')) : null }); }}>
      {!v.id && (
        <div className="ca-chips ca-reg-prop">
          {t.proposte.map((p) => <button type="button" key={p} className={'ca-chip' + (v.titolo === p ? ' on' : '')} onClick={() => setV((x) => ({ ...x, titolo: p }))}>{p}</button>)}
        </div>
      )}
      <Campo label={v.tipo === 'contatto' ? 'Chi è' : 'Nome'}><input value={v.titolo || ''} onChange={set('titolo')} maxLength={80} required placeholder={t.proposte[0]} /></Campo>

      {v.tipo === 'contatto' ? (
        <div className="ca-grid2">
          <Campo label="Telefono"><input type="tel" inputMode="tel" value={v.telefono || ''} onChange={set('telefono')} maxLength={30} /></Campo>
          <Campo label="Email"><input type="email" value={v.email || ''} onChange={set('email')} maxLength={120} /></Campo>
        </div>
      ) : (
        <div className="ca-grid2">
          <Campo label={t.data}><input type="date" value={v.data || ''} onChange={set('data')} /></Campo>
          {v.tipo === 'manutenzione'
            ? <Campo label="Ogni quanti mesi"><input inputMode="numeric" value={v.ogni_mesi || ''} onChange={set('ogni_mesi')} placeholder="12" /></Campo>
            : <Campo label={t.scadenza} hint={v.tipo === 'garanzia' ? 'Se la lasci vuota: due anni dalla consegna, la garanzia legale per chi compra come consumatore. Per un bene usato il venditore può averla ridotta a un anno; per gli acquisti dal 31 luglio 2026, dopo una riparazione in garanzia si allunga di un anno: in questi casi indica tu la data.' : null}><input type="date" value={v.scadenza || ''} onChange={set('scadenza')} /></Campo>}
        </div>
      )}
      {v.tipo === 'garanzia' && (
        <div className="ca-grid2">
          <Campo label="Marca e modello"><input value={v.modello || ''} onChange={set('modello')} maxLength={80} /></Campo>
          <Campo label="Numero di serie" hint="Sull'etichetta dell'apparecchio."><input value={v.seriale || ''} onChange={set('seriale')} maxLength={60} /></Campo>
        </div>
      )}
      {v.tipo === 'documento' && <Campo label="Preavviso di disdetta (giorni)" hint="Per polizze e contratti: quanti giorni prima della scadenza va inviata la disdetta. Lo trovi nelle condizioni."><input inputMode="numeric" value={v.preavviso_giorni ?? ''} onChange={set('preavviso_giorni')} placeholder="30" /></Campo>}
      {(v.tipo === 'garanzia' || v.tipo === 'manutenzione') && contatti.length > 0 && (
        <Campo label="Tecnico di riferimento">
          <select value={v.contatto_id || ''} onChange={set('contatto_id')}>
            <option value="">Nessuno</option>
            {contatti.map((c) => <option key={c.id} value={c.id}>{c.titolo}</option>)}
          </select>
        </Campo>
      )}
      {v.tipo === 'manutenzione' && <Campo label={t.scadenza} hint="Se l'hai già prenotata. Altrimenti la calcoliamo dall'ultima volta."><input type="date" value={v.scadenza || ''} onChange={set('scadenza')} /></Campo>}
      {(v.tipo === 'garanzia' || v.tipo === 'manutenzione') && <Campo label={v.tipo === 'garanzia' ? 'Prezzo pagato (facoltativo)' : 'Costo (facoltativo)'}><input inputMode="decimal" value={v.importo ?? ''} onChange={set('importo')} placeholder="€" /></Campo>}
      <Campo label={v.tipo === 'documento' ? 'Dove si trova' : 'Note'} hint={v.tipo === 'documento' ? 'Il cassetto, la cartella sul computer, l\'email in cui è arrivato.' : v.tipo === 'garanzia' ? 'Negozio, dove hai lo scontrino.' : null}>
        <textarea rows={2} value={v.nota || ''} onChange={set('nota')} maxLength={400} />
      </Campo>
      {prossima && v.tipo !== 'contatto' && <p className="ca-muted small">{v.tipo === 'garanzia' ? 'Coperto fino al' : v.tipo === 'manutenzione' ? 'Prossima' : 'Scade il'} {dataBreve(prossima)}: lo trovi nel calendario e in Oggi quando si avvicina.</p>}
      {disdetta && <p className="ca-muted small">Ultimo giorno per la disdetta: <strong>{dataBreve(disdetta)}</strong>. Te lo ricordiamo un mese prima.</p>}
      {testo && (
        <div className="ca-reg-pac">
          <p className="ca-field-l">Scheda per il tecnico</p>
          <pre className="ca-reg-pre">{testo}</pre>
          <div className="ca-reg-act">
            {tecnico?.telefono && <a className="btn btn-line ca-sm" href={linkWhatsApp(tecnico.telefono, testo)} target="_blank" rel="noopener">WhatsApp a {tecnico.titolo}</a>}
            <button type="button" className="btn btn-line ca-sm" onClick={manda}>Condividi o copia</button>
          </div>
        </div>
      )}
      <div className="ca-reg-act">
        <button className="btn btn-ink" type="submit" disabled={!ok}>Salva</button>
        {v.tipo === 'manutenzione' && v.id && <button type="button" className="btn btn-line" onClick={() => onSalva({ ...v, data: oggiISO(), scadenza: null })}>Fatta oggi</button>}
        {onElimina && <button type="button" className="ca-link danger" onClick={() => { if (confirm('Eliminare questa voce?')) onElimina(); }}>Elimina</button>}
      </div>
    </form>
  );
}

export default function Registro({ stato, vai, tipo = 'garanzia' }) {
  const t = TIPI[tipo] ? tipo : 'garanzia';
  const [aperta, setAperta] = useState(null);
  const voci = useMemo(() => (stato.registro || []).filter((x) => x.tipo === t)
    .sort((a, b) => (prossimaData(a) || '9999').localeCompare(prossimaData(b) || '9999') || a.titolo.localeCompare(b.titolo)), [stato, t]);

  return (
    <section className="ca-page ca-reg">
      <Testata titolo="Registro della casa" sotto="Apparecchi, manutenzioni, contratti e contatti: quello che serve quando qualcosa si rompe o scade." onIndietro={() => vai('')} />
      <Sottonav voci={ORDINE_TIPI.map((k) => ['registro/' + k, TIPI[k].l])} attiva={'registro/' + t} vai={vai} />

      {voci.length ? (
        <div className="ca-card flush ca-list">
          {voci.map((v) => {
            const s = statoVoce(v);
            return (
              <div className="ca-reg-r" key={v.id}>
                <button className="ca-row" onClick={() => setAperta(v)}>
                  <span className={'ca-altro-i' + (s?.scaduta && v.tipo !== 'garanzia' ? ' warn' : '')}><Icona nome={ICONA[v.tipo]} size={20} /></span>
                  <span className="ca-row-main">
                    <span className="ca-row-t">{v.titolo}</span>
                    <span className="ca-row-s">
                      {v.tipo === 'contatto' ? [v.telefono, v.email].filter(Boolean).join(' · ') || v.nota || 'Aggiungi telefono o email'
                        : [v.tipo === 'garanzia' && v.modello, s?.testo, v.tipo === 'documento' && finestraDisdetta(v) && 'disdetta entro ' + dataBreve(finestraDisdetta(v)), v.tipo === 'documento' && v.nota].filter(Boolean).join(' · ') || (v.tipo === 'documento' ? 'Aggiungi dove si trova' : 'Aggiungi la data')}
                    </span>
                  </span>
                  {v.importo ? <span className="num ca-row-v">{eur(v.importo)}</span> : <Icona nome="freccia" size={18} />}
                </button>
                {v.tipo === 'contatto' && v.telefono && <a className="ca-reg-tel" href={'tel:' + v.telefono.replace(/[^\d+]/g, '')} aria-label={'Chiama ' + v.titolo}><Icona nome="telefono" size={18} /></a>}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="ca-card ca-empty-s">{TIPI[t].vuoto}</div>
      )}
      <button className="btn btn-ink ca-sm ca-reg-add" onClick={() => setAperta({ tipo: t })}><Icona nome="piu" size={16} /> Aggiungi {TIPI[t].uno === 'garanzia' || TIPI[t].uno === 'manutenzione' ? 'una' : 'un'} {TIPI[t].uno}</button>

      {t === 'garanzia' && <p className="ca-muted small ca-reg-nota">Apri un apparecchio per avere la scheda da mandare al tecnico: modello, seriale, garanzia e ultima manutenzione, già pronti per WhatsApp. Per i beni comprati da un consumatore il venditore risponde dei difetti che si manifestano entro due anni dalla consegna (<a href={GARANZIA_LEGALE.url} target="_blank" rel="noopener">{GARANZIA_LEGALE.fonte}</a>). Le garanzie commerciali del produttore si aggiungono a questa: se ne hai una più lunga, indica la data di fine.</p>}
      {t === 'manutenzione' && <p className="ca-muted small ca-reg-nota">Ogni quanto fare la manutenzione lo dicono il libretto dell'apparecchio e, per la caldaia, il libretto di impianto. Per l'accensione del riscaldamento c'è la <a href="/guida/riscaldamento-accensione">guida</a>.</p>}

      <Foglio aperto={!!aperta} onChiudi={() => setAperta(null)} titolo={aperta?.id ? aperta.titolo : 'Nuova voce: ' + (aperta ? TIPI[aperta.tipo].uno : '')}>
        {aperta && <Scheda key={aperta.id || 'nuova-' + aperta.tipo} iniziale={aperta} stato={stato}
          onSalva={(v) => { if (!v.id) conta('registro_voce', v.tipo); azioni.salvaRegistro(v); setAperta(null); }}
          onElimina={aperta.id ? () => { azioni.eliminaRegistro(aperta.id); setAperta(null); } : null} />}
      </Foglio>
    </section>
  );
}
