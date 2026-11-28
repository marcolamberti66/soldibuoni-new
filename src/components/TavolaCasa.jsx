// ─────────────────────────────────────────────────────────────
// Il disegno della casa: una sezione in cui ogni piano è una voce di
// spesa, alto quanto pesa, e le fondamenta sono mutuo o affitto.
// Lo usano la home (con la stima per comune) e l'app (con le spese
// vere della casa). Solo disegno e tastiera: i dati e la scheda
// li decide chi lo usa. Gli stili sono in src/styles/casa-stima.css.
// ─────────────────────────────────────────────────────────────

export const SUOLO = 440, ALTEZZA = 292;
const MIN_NOTO = 46, H_IGNOTO = 38;
const eur = (n) => { const x = Math.round(n); try { return x.toLocaleString('it-IT'); } catch { return String(x); } };

/** Altezze dei piani: quelli con importo si dividono lo spazio in proporzione. */
function geometria(piani) {
  const noti = piani.filter((v) => v.noto);
  const somma = noti.reduce((t, v) => t + v.mese, 0) || 1;
  const spazio = ALTEZZA - piani.filter((v) => !v.noto).length * H_IGNOTO;
  let h = piani.map((v) => (v.noto ? Math.max(MIN_NOTO, (v.mese / somma) * spazio) : H_IGNOTO));
  const tot = h.reduce((t, x) => t + x, 0);
  if (tot > ALTEZZA) h = h.map((x) => (x * ALTEZZA) / tot);
  let y = SUOLO - ALTEZZA;
  return piani.map((v, i) => { const g = { ...v, y, h: h[i] }; y += h[i]; return g; });
}

/**
 * piani: dall'alto verso il basso, { id, label, c, mese, noto, vuoto?, testoIgnoto? }
 * fond: { label, sub, mese, pieno?, ignoto? }
 */
export default function TavolaCasa({ piani, fond, totale, attivo, onScegli, onEsci, titolo }) {
  const geo = geometria(piani);
  const top = SUOLO - ALTEZZA;
  const ordine = [...piani.map((p) => p.id), 'fondamenta'];
  const ultimo = geo.length - 1;
  const tasti = (id) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onScegli(id); }
    if (e.key === 'Escape') onEsci?.();
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const i = ordine.indexOf(id);
      const n = ordine[(i + (e.key === 'ArrowDown' ? 1 : -1) + ordine.length) % ordine.length];
      onScegli(n, true);
      e.currentTarget.ownerSVGElement?.querySelector(`[data-voce="${n}"]`)?.focus();
    }
  };

  return (
    <svg viewBox="0 0 520 640" role="group" aria-labelledby="tav-svg-t">
      <title id="tav-svg-t">{titolo || 'Sezione economica della casa: ogni piano è una voce di spesa. Seleziona un piano per la scheda.'}</title>
      <defs>
        <pattern id="cs-tratt" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--brass)" strokeWidth="1.2" />
        </pattern>
        <pattern id="cs-terreno" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="1" fill="var(--ink-3)" opacity=".5" /><circle cx="10" cy="10" r=".8" fill="var(--ink-3)" opacity=".45" />
        </pattern>
        <radialGradient id="cs-luce" cx="50%" cy="40%" r="70%"><stop offset="0" stopColor="#f3d38c" /><stop offset="1" stopColor="#d9a64a" /></radialGradient>
      </defs>

      <rect x="0" y={SUOLO} width="520" height="160" fill="url(#cs-terreno)" opacity=".55" />
      <line x1="0" y1={SUOLO} x2="520" y2={SUOLO} stroke="var(--ink)" strokeWidth="1.4" />

      {/* fondamenta */}
      <g className={'tav-p tav-f' + (fond.ignoto ? ' ignoto' : '') + (attivo === 'fondamenta' ? ' on' : '')} style={{ '--i': 0 }} data-voce="fondamenta" tabIndex={0} role="button"
        aria-pressed={attivo === 'fondamenta'} aria-label={fond.ignoto ? `${fond.label}: da aggiungere` : `${fond.label}: ${eur(fond.mese)} euro al mese`} onClick={() => onScegli('fondamenta')} onKeyDown={tasti('fondamenta')}>
        <rect className="tav-hit" x="0" y={SUOLO} width="520" height="122" />
        <rect className="tav-f-hatch" x="30" y={SUOLO} width="236" height="120" fill={fond.pieno ? 'var(--paper-2)' : 'url(#cs-tratt)'} stroke="var(--ink)" strokeWidth="1.4" />
        <rect className="tav-f-fill" x="30" y={SUOLO} width="236" height="120" fill="var(--brass)" opacity=".06" />
        <line className="tav-lead" x1="266" y1="500" x2="296" y2="500" />
        <text className="tav-l" x="304" y="494">{fond.label}</text>
        <text className="tav-s" x="304" y="512">{fond.sub}</text>
        {fond.ignoto
          ? <text className="tav-s cs-tua" x="510" y="506" textAnchor="end">da aggiungere</text>
          : <text className="tav-v tav-v-big" x="510" y="508" textAnchor="end"><tspan className="tav-e">€</tspan> {eur(fond.mese)}</text>}
      </g>

      {/* tetto e camino: salgono e scendono con la casa */}
      <g className="cs-tetto" style={{ transform: `translateY(${top - 150}px)` }}>
        <path className="tav-line" d="M18 152 L148 52 L278 152" fill="none" />
        <path className="tav-line" d="M30 150 L148 60 L266 150" fill="none" opacity=".35" />
        <rect className="tav-line" x="196" y="76" width="22" height="40" fill="var(--paper)" />
        <g className="tav-fumo" aria-hidden="true"><circle cx="207" cy="64" r="5" /><circle cx="214" cy="50" r="6.5" /><circle cx="208" cy="34" r="8" /></g>
      </g>

      {geo.map((p, i) => (
        <g key={p.id} className={'tav-p' + (p.noto ? '' : ' ignoto') + (attivo === p.id ? ' on' : '')} style={{ '--i': i + 1 }} data-voce={p.id} tabIndex={0} role="button"
          aria-pressed={attivo === p.id} aria-label={p.noto ? `${p.label}: ${eur(p.mese)} euro al mese` : `${p.label}: ${p.testoIgnoto || 'la cifra è tua'}`}
          onClick={() => onScegli(p.id)} onKeyDown={tasti(p.id)}>
          <rect className="tav-hit" x="0" y={p.y} width="520" height={p.h} style={{ y: p.y, height: p.h }} />
          <rect className="tav-room" x="30" y={p.y} width="236" height={p.h} style={{ y: p.y, height: p.h }} stroke="var(--ink)" strokeWidth="1.4" strokeDasharray={p.noto ? undefined : '5 4'} />
          <rect className="tav-band" x="30" y={p.y} width="6" height={p.h} style={{ y: p.y, height: p.h }} fill={p.noto ? p.c : 'transparent'} />
          <g className="cs-fin" style={{ transform: `translateY(${p.y}px)` }}>
            {i === ultimo && p.h <= 52
              ? <><rect className="tav-win" x="70" y="11" width="30" height={Math.max(8, p.h - 22)} style={{ height: Math.max(8, p.h - 22) }} /><rect className="tav-door" x="133" y="10" width="30" height={p.h - 10} fill="none" stroke="var(--ink)" strokeWidth="1.2" /><rect className="tav-win" x="196" y="11" width="30" height={Math.max(8, p.h - 22)} style={{ height: Math.max(8, p.h - 22) }} /></>
              : p.h > 52 ? <>
                <rect className="tav-win" x="70" y="14" width="30" height={p.h - 28} style={{ height: p.h - 28 }} />
                <rect className="tav-win" x="196" y="14" width="30" height={p.h - 28} style={{ height: p.h - 28 }} />
              </> : <rect className="tav-win" x="132" y="11" width="32" height={Math.max(8, p.h - 22)} style={{ height: Math.max(8, p.h - 22) }} />}
          </g>
          <g className="cs-lab" style={{ transform: `translateY(${p.y + p.h / 2}px)` }}>
            <line className="tav-lead" x1="266" y1="0" x2="296" y2="0" />
            <text className="tav-l" x="304" y="5">{p.label}</text>
            {p.noto
              ? <text className="tav-v" x="510" y="6" textAnchor="end"><tspan className="tav-e">€</tspan> {eur(p.mese)}</text>
              : <text className="tav-s cs-tua" x="510" y="5" textAnchor="end">{p.vuoto ? '—' : (p.testoIgnoto || 'la tua cifra')}</text>}
          </g>
        </g>
      ))}

      <line x1="12" y1={top} x2="12" y2="560" stroke="var(--ink-3)" strokeWidth=".8" />
      <line x1="8" y1={top} x2="16" y2={top} stroke="var(--ink-3)" strokeWidth=".8" />
      <line x1="8" y1="560" x2="16" y2="560" stroke="var(--ink-3)" strokeWidth=".8" />

      <line x1="296" y1="590" x2="510" y2="590" stroke="var(--ink)" strokeWidth="1.4" />
      <text className="tav-l" x="304" y="620">Al mese</text>
      <text className="tav-v tav-v-big" x="510" y="624" textAnchor="end"><tspan className="tav-e">€</tspan> {eur(totale)}</text>
    </svg>
  );
}
