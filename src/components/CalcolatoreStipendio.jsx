import React, { useState, useMemo } from 'react';
import { calcolaStipendio, ADD_REGIONALI, ADD_COMUNALI, INPS } from '../lib/stipendio.js';

// Calcolatore lordo/netto 2026. Il calcolo è in src/lib/stipendio.js, con le fonti di ogni parametro.

const THEME = { primary: '#17150f', soft: '#ece7dd', bg: '#f5f2ec' };

// ============================================================================
// COMPONENTE
// ============================================================================

export function CalcolatoreStipendio({ color = '#2c5a43' }) {
  const [ral, setRal] = useState(28000);
  const [mensilita, setMensilita] = useState(13);
  const [regione, setRegione] = useState('Lombardia');
  const [comune, setComune] = useState('Milano');
  const [nFigliOver21, setNFigliOver21] = useState(0);

  const t = THEME;
  const themeColor = color || t.primary;

  const risultati = useMemo(() => {
    const c = calcolaStipendio({ ral, regione, comune, figli21: nFigliOver21 });
    const aliqMarginale = c.marginaleIrpef
      + (c.addReg > 0 ? (ADD_REGIONALI[regione].scaglioni.find(([f]) => c.imponibile <= f) || [0, 0])[1] / 100 : 0)
      + (c.addCom > 0 ? (ADD_COMUNALI[comune].scaglioni.find(([f]) => c.imponibile <= f) || [0, 0])[1] / 100 : 0)
      + (ral <= INPS.massimale ? INPS.aliquota + (ral > INPS.soglia ? INPS.aggiuntiva : 0) : 0);
    const r = Math.round;
    return {
      inpsAnnuo: r(c.inps), imponibileFiscale: r(c.imponibile), irpefLorda: r(c.irpefLorda),
      detrazioneLavoro: r(c.detrLav), detrazioneFigli: r(c.detrFigli), detrazioneCuneo: r(c.detrCuneo),
      irpefNetta: r(c.irpef), bonusIntegrativo: r(c.integrativo), sommaCuneo: r(c.cuneo),
      extra: r(c.integrativo + c.cuneo), addRegionale: r(c.addReg), addComunale: r(c.addCom),
      totaleTrattenute: r(c.inps + c.irpef + c.addReg + c.addCom),
      nettoAnnuo: r(c.netto), nettoMensile: r(c.netto / mensilita),
      aliqMarginale, aliqMedia: c.mediaEffettiva, ral0: ral,
      quotaCasa: Math.round((c.netto / 12) * 0.3 / 10) * 10,
    };
  }, [ral, mensilita, regione, comune, nFigliOver21]);

  const formatEuro = (v) => `${Math.round(v).toLocaleString('it-IT')} €`;
  const formatPerc = (v) => `${(v * 100).toFixed(1)}%`;

  // --- STILI ---
  const cardBase = {
    background: '#fbfaf7', border: '1px solid #e6e0d4', borderRadius: 24,
    padding: '32px 24px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)'
  };
  const labelStyle = {
    display: 'block', fontSize: 11, fontWeight: 800, color: '#47433a',
    textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10
  };
  const inputStyle = {
    width: '100%', padding: '12px 14px', fontSize: 15, border: '1px solid #d6cfc1',
    borderRadius: 12, boxSizing: 'border-box', color: '#17150f', background: '#fbfaf7', outline: 'none'
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', fontFamily: 'var(--f-ui)' }}>

      {/* ====================================================================
          INPUT PANEL
          ==================================================================== */}
      <div style={{ ...cardBase, marginBottom: 24 }}>
        <h2 style={{
          fontFamily: "var(--f-display)",
          fontSize: 22, fontWeight: 800, color: '#17150f',
          margin: '0 0 6px', letterSpacing: '-0.01em'
        }}>
          Dal lordo al netto 2026
        </h2>
        <p style={{ fontSize: 13, color: '#6f6a5e', margin: '0 0 24px' }}>
          Regole 2026: IRPEF al 33% sul secondo scaglione, addizionali regionali per scaglioni e comunali delle grandi città, taglio del cuneo e trattamento integrativo.
        </p>

        {/* RAL slider */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <label style={labelStyle}>Retribuzione Annua Lorda (RAL)</label>
            <span style={{ fontSize: 22, fontWeight: 900, color: themeColor, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
              {formatEuro(ral)}
            </span>
          </div>
          <input
            type="range" min={10000} max={200000} step={500}
            value={ral} onChange={(e) => setRal(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: themeColor, height: 6 }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#8f897c', marginTop: 4 }}>
            <span>€10k</span><span>€200k</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 16 }}>

          {/* Mensilità */}
          <div>
            <label style={labelStyle}>Mensilità</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {[12, 13, 14].map(m => {
                const active = mensilita === m;
                return (
                  <button
                    key={m}
                    onClick={() => setMensilita(m)}
                    style={{
                      flex: 1, padding: '12px',
                      borderRadius: 12,
                      border: active ? `2px solid ${themeColor}` : '1px solid #d6cfc1',
                      background: active ? t.soft : '#fbfaf7',
                      color: active ? '#17150f' : '#6f6a5e',
                      fontSize: 15, fontWeight: 800, cursor: 'pointer'
                    }}
                  >{m}</button>
                );
              })}
            </div>
          </div>

          {/* Regione */}
          <div>
            <label style={labelStyle}>Regione di residenza</label>
            <select value={regione} onChange={(e) => setRegione(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
              {Object.keys(ADD_REGIONALI).map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Comune */}
          <div>
            <label style={labelStyle}>Comune</label>
            <select value={comune} onChange={(e) => setComune(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
              {Object.keys(ADD_COMUNALI).map(c => (
                <option key={c} value={c}>{c === 'Altro comune' ? 'Altro comune (0,8%)' : c}</option>
              ))}
            </select>
          </div>

          {/* Figli a carico 21+ */}
          <div>
            <label style={labelStyle}>Figli a carico over 21</label>
            <div style={{ display: 'flex', gap: 4 }}>
              {[0, 1, 2, 3].map(n => {
                const active = nFigliOver21 === n;
                return (
                  <button
                    key={n}
                    onClick={() => setNFigliOver21(n)}
                    style={{
                      flex: 1, padding: '12px',
                      borderRadius: 12,
                      border: active ? `2px solid ${themeColor}` : '1px solid #d6cfc1',
                      background: active ? t.soft : '#fbfaf7',
                      color: active ? '#17150f' : '#6f6a5e',
                      fontSize: 15, fontWeight: 800, cursor: 'pointer'
                    }}
                  >{n === 3 ? '3+' : n}</button>
                );
              })}
            </div>
          </div>

        </div>

        <div style={{ fontSize: 11, color: '#6f6a5e', lineHeight: 1.5, fontStyle: 'italic', marginTop: 8 }}>
          ⓘ I figli minori di 21 anni non rientrano più tra le detrazioni IRPEF dal 2022: sono coperti dall'Assegno Unico Universale (vedi tool dedicato).
        </div>
      </div>

      {/* ====================================================================
          NETTO HERO
          ==================================================================== */}
      <div style={{
        background: `linear-gradient(135deg, ${themeColor}12 0%, ${themeColor}04 100%)`,
        border: `2px solid ${themeColor}40`,
        borderRadius: 24, padding: '36px 24px', marginBottom: 24, textAlign: 'center'
      }}>
        <div style={{ fontSize: 11, color: '#6f6a5e', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          Netto mensile stimato ({mensilita} mensilità)
        </div>
        <div style={{
          fontFamily: "var(--f-display)",
          fontSize: 52, fontWeight: 900, color: themeColor,
          lineHeight: 1, marginBottom: 8, fontVariantNumeric: 'tabular-nums'
        }}>
          {formatEuro(risultati.nettoMensile)}
        </div>
        <div style={{ fontSize: 13, color: '#47433a' }}>
          <strong>{formatEuro(risultati.nettoAnnuo)}</strong> netti annui · ti costa a fisco e previdenza il <strong>{formatPerc(risultati.aliqMedia)}</strong> del lordo
        </div>
        {risultati.extra > 0 && (
          <div style={{
            display: 'inline-block',
            marginTop: 14, padding: '6px 14px',
            background: '#e1ebe3', color: '#234a37',
            fontSize: 12, fontWeight: 700, borderRadius: 20
          }}>
            Include {formatEuro(risultati.extra)}/anno tra taglio del cuneo e trattamento integrativo
          </div>
        )}
      </div>

      {/* ====================================================================
          BREAKDOWN DETTAGLIATO
          ==================================================================== */}
      <div style={{ ...cardBase, marginBottom: 24 }}>
        <h3 style={{
          fontSize: 16, fontWeight: 800, color: '#17150f',
          margin: '0 0 20px', letterSpacing: '-0.01em'
        }}>
          Dove finiscono gli altri {formatEuro(risultati.ral0 - risultati.nettoAnnuo)}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
          <BreakdownRow
            label="Contributi INPS (9,19% fino a €56.224, +1% oltre)"
            value={risultati.inpsAnnuo}
            color="#6f6a5e"
          />
          <div style={{ height: 1, background: '#e6e0d4' }} />
          <BreakdownRow
            label="Imponibile fiscale (RAL − INPS)"
            value={risultati.imponibileFiscale}
            color="#17150f"
            strong
          />
          <BreakdownRow
            label="IRPEF lorda (23% / 33% / 43%)"
            value={risultati.irpefLorda}
            color="#6f6a5e"
          />
          {risultati.detrazioneLavoro > 0 && (
            <BreakdownRow
              label="− Detrazione lavoro dipendente"
              value={-risultati.detrazioneLavoro}
              color="#2c5a43"
            />
          )}
          {risultati.detrazioneCuneo > 0 && (
            <BreakdownRow
              label="− Ulteriore detrazione taglio cuneo (20.000–40.000 €)"
              value={-risultati.detrazioneCuneo}
              color="#2c5a43"
            />
          )}
          {risultati.detrazioneFigli > 0 && (
            <BreakdownRow
              label={`− Detrazione ${nFigliOver21} figli over 21 a carico`}
              value={-risultati.detrazioneFigli}
              color="#2c5a43"
            />
          )}
          <BreakdownRow
            label="= IRPEF netta"
            value={risultati.irpefNetta}
            color="#9b4220"
            strong
          />
          <div style={{ height: 1, background: '#e6e0d4' }} />
          <BreakdownRow
            label={`Addizionale regionale (${regione})`}
            value={risultati.addRegionale}
            color="#6f6a5e"
          />
          <BreakdownRow
            label={`Addizionale comunale (${comune})`}
            value={risultati.addComunale}
            color="#6f6a5e"
          />
          {risultati.sommaCuneo > 0 && (
            <>
              <div style={{ height: 1, background: '#e6e0d4' }} />
              <BreakdownRow
                label="+ Taglio cuneo: somma esente (fino a 20.000 €)"
                value={risultati.sommaCuneo}
                color="#2c5a43"
                strong
              />
            </>
          )}
          {risultati.bonusIntegrativo > 0 && (
            <BreakdownRow
              label="+ Trattamento integrativo in busta"
              value={risultati.bonusIntegrativo}
              color="#2c5a43"
              strong
            />
          )}
        </div>

        {/* Aliquote marginale + media */}
        <div style={{
          marginTop: 24, padding: '14px 16px',
          background: '#f5f2ec', borderRadius: 12,
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14
        }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#6f6a5e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
              Aliquota media
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#17150f', fontVariantNumeric: 'tabular-nums' }}>
              {formatPerc(risultati.aliqMedia)}
            </div>
            <div style={{ fontSize: 10, color: '#8f897c', marginTop: 2 }}>% reale di tasse sul totale</div>
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#6f6a5e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
              Aliquota marginale
            </div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#17150f', fontVariantNumeric: 'tabular-nums' }}>
              {formatPerc(risultati.aliqMarginale)}
            </div>
            <div style={{ fontSize: 10, color: '#8f897c', marginTop: 2 }}>che perdi sul prossimo €1 di lordo</div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          CTA VERSO LA TUA CASA (APP)
          ==================================================================== */}
      <div style={{
        background: '#fbfaf7', border: '1px solid #e6e0d4',
        borderRadius: 20, padding: '24px', marginBottom: 24,
        display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap'
      }}>
        <div style={{ flex: '1 1 280px' }}>
          <h4 style={{ fontSize: 16, fontWeight: 800, color: '#17150f', margin: '0 0 4px' }}>
            Quanto di questo stipendio può andare alla casa
          </h4>
          <p style={{ fontSize: 13, color: '#6f6a5e', margin: 0, lineHeight: 1.5 }}>
            Con una regola prudente del 30% del netto mensile, per affitto o rata restano circa <strong>{formatEuro(risultati.quotaCasa)} al mese</strong>. Poi ci sono bollette, condominio e TARI: nell'app SoldiBuoni vedi quanto ti costa davvero la casa, voce per voce. Gratis, senza pubblicità.
          </p>
          <p style={{ fontSize: 13, margin: '8px 0 0' }}>
            <a href="/mutuo" style={{ color: themeColor, fontWeight: 700 }}>Calcola la rata del mutuo</a> · <a href="/#stima" style={{ color: themeColor, fontWeight: 700 }}>Stima i costi della casa nel tuo comune</a>
          </p>
        </div>
        <a href="/casa" style={{
          padding: '12px 20px', borderRadius: 12,
          background: themeColor, color: '#fbfaf7',
          fontSize: 13, fontWeight: 800,
          textDecoration: 'none', whiteSpace: 'nowrap',
          boxShadow: `0 6px 16px -4px ${themeColor}60`
        }}>
          Crea la tua casa →
        </a>
      </div>

      {/* ====================================================================
          DISCLAIMER LEGALE
          ==================================================================== */}
      <div style={{
        padding: '20px 24px', background: '#f5f2ec',
        border: '1px solid #e6e0d4', borderRadius: 16,
        fontSize: 11, color: '#6f6a5e', lineHeight: 1.7
      }}>
        <div style={{ fontWeight: 800, color: '#17150f', marginBottom: 8, fontSize: 12 }}>
          Nota metodologica e disclaimer
        </div>
        <p style={{ margin: '0 0 8px' }}>
          <strong>Parametri 2026, verificati il 30 novembre 2026.</strong> IRPEF 23% fino a 28.000 €, 33% da 28.000 a 50.000 €, 43% oltre (legge 199/2025). Contributi INPS del dipendente 9,19%, più l'1% sulla parte oltre 56.224 €, fino al massimale di 122.295 € (circolare INPS 6/2026). Detrazione per lavoro dipendente secondo l'art. 13 del TUIR. Taglio del cuneo (legge 207/2024): somma esente del 7,1%, 5,3% o 4,8% del reddito fino a 20.000 €; detrazione di 1.000 € tra 20.000 e 32.000 €, che scende a zero a 40.000 €. Trattamento integrativo di 1.200 € fino a 15.000 €; tra 15.000 e 28.000 € solo se le detrazioni superano l'imposta. Addizionali regionali calcolate per scaglioni con le aliquote 2026 pubblicate dal Dipartimento delle Finanze, comprese le regole speciali che valgono per tutti (per esempio Lazio, Umbria, Friuli Venezia Giulia, Trento, Bolzano, Valle d'Aosta). Addizionali comunali delle grandi città con aliquote ed esenzioni del Dipartimento delle Finanze; per gli altri comuni usiamo lo 0,8%, il massimo ordinario.</p>
        <p style={{ margin: '0 0 8px' }}>
          <strong>Elementi NON calcolati</strong>: premi di produttività tassati all'1% nel 2026 e 2027 fino a 5.000 €, welfare aziendale e fringe benefit (auto, buoni pasto, smart working), detrazioni per coniuge a carico, detrazioni 730 (spese mediche, mutuo, ristrutturazioni, fondo pensione), contratti CCNL dirigenti/quadri con trattamenti specifici, apprendistato (aliquota INPS ridotta 5,84%), detrazioni regionali per figli o disabilità, aliquote dei comuni diversi da quelli elencati.
        </p>
        <p style={{ margin: '0 0 8px' }}>
          <strong>Stima educativa, non busta paga reale.</strong> Il calcolo segue le regole generali del sostituto d'imposta, ma la tua busta paga reale può differire per conguagli, ratei, straordinari, mesi di assenza, bonus, premi, ticket restaurant e altre voci specifiche del tuo contratto. Per verifiche ufficiali consulta la busta paga reale fornita dal tuo datore di lavoro o un consulente del lavoro iscritto all'Albo.
        </p>
        <p style={{ margin: 0 }}>
          <strong>Non siamo commercialisti né consulenti del lavoro</strong>: questo strumento è informativo e non costituisce consulenza fiscale personalizzata.
        </p>
      </div>

    </div>
  );
}

// --- Helper component per breakdown rows ---
function BreakdownRow({ label, value, color = '#6f6a5e', strong = false }) {
  const formatEuro = (v) => `${Math.abs(Math.round(v)).toLocaleString('it-IT')} €`;
  const sign = value < 0 ? '−' : value > 0 ? '' : '';
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'baseline', gap: 10
    }}>
      <span style={{
        color,
        fontWeight: strong ? 700 : 500,
        fontSize: 13,
        lineHeight: 1.4,
        flex: 1
      }}>{label}</span>
      <span style={{
        color,
        fontWeight: strong ? 900 : 700,
        fontSize: strong ? 16 : 14,
        fontVariantNumeric: 'tabular-nums',
        whiteSpace: 'nowrap'
      }}>{sign === '−' ? '− ' : ''}{formatEuro(value)}</span>
    </div>
  );
}