// ─────────────────────────────────────────────────────────────
// Immagine da condividere con il risultato del controllo bolletta.
// Disegnata nel browser su un canvas: nessun dato esce dal dispositivo
// finché non è la persona a condividerla. Nell'immagine non vanno mai
// nome, indirizzo, codici POD/PDR, fornitore o offerta: solo il costo
// pieno per unità, il consumo del periodo e il riferimento ARERA.
// Usata dal sito (/controlla-bolletta) e dall'app (scheda luce e gas).
// ─────────────────────────────────────────────────────────────
import { LUCE, GAS } from '../data/energia.js';
import { costoUnitarioPieno } from './model.js';

const W = 1080, H = 1350;
const C = { paper: '#f5f2ec', card: '#fbfaf7', ink: '#17150f', ink2: '#37332b', ink3: '#575246', line: 'rgba(23,21,15,0.18)', brass: '#7a5a22' };
const SERIF = "'Bodoni Moda Variable', 'Bodoni 72', Didot, Georgia, serif";
const SANS = "'Schibsted Grotesk Variable', system-ui, -apple-system, 'Segoe UI', sans-serif";

// Separatore delle migliaia anche sotto 10.000 (Intl in italiano scrive "2000").
const num = (n, d) => { const [i, f] = Number(n).toFixed(d).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (f ? ',' + f : ''); };
const mese = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });

/** Riferimento ARERA della categoria (prezzo per unità, tasse incluse, per il cliente tipo). */
export function riferimentoArera(categoria) {
  if (categoria === 'luce') return { valore: LUCE.prezzoKwh, unita: 'kWh', periodo: LUCE.periodo, tipo: `${num(LUCE.consumoTipo, 0)} kWh l'anno e ${LUCE.potenzaTipo} kW`, fonte: LUCE.fonte, annuo: LUCE.consumoTipo };
  if (categoria === 'gas') return { valore: GAS.prezzoSmc, unita: 'Smc', periodo: GAS.periodo, tipo: `${num(GAS.consumoTipo, 0)} Smc l'anno`, fonte: GAS.fonte, annuo: GAS.consumoTipo };
  return null;
}

/**
 * Il confronto con ARERA si mostra solo se ha senso: il costo pieno per unità
 * dipende dai consumi (la quota fissa pesa di più su chi consuma poco), quindi
 * lo affianchiamo al riferimento solo quando il consumo annuo dichiarato in
 * bolletta è tra il 70% e il 130% di quello del cliente tipo. Scelta nostra.
 */
export function confrontoArera(d) {
  const rif = riferimentoArera(d.categoria);
  const annuo = Number(d.consumo_annuo_dichiarato);
  if (!rif || !(annuo > 0)) return null;
  const r = annuo / rif.annuo;
  if (r < 0.7 || r > 1.3) return null;
  return rif;
}

/** Si può fare l'immagine solo per luce e gas con importo e consumo letti. */
export const immagineDisponibile = (d) => (d?.categoria === 'luce' || d?.categoria === 'gas') && !!costoUnitarioPieno(d);

async function caratteri() {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load(`400 120px ${SERIF}`), document.fonts.load(`italic 400 120px ${SERIF}`),
    document.fonts.load(`600 40px ${SANS}`), document.fonts.load(`400 40px ${SANS}`),
  ]).catch(() => {});
}

// Testo su più righe dentro una larghezza massima; restituisce la y dopo l'ultima riga.
function righe(ctx, testo, x, y, max, alt) {
  const parole = testo.split(' ');
  let riga = '';
  for (const p of parole) {
    const prova = riga ? riga + ' ' + p : p;
    if (ctx.measureText(prova).width > max && riga) { ctx.fillText(riga, x, y); y += alt; riga = p; }
    else riga = prova;
  }
  if (riga) { ctx.fillText(riga, x, y); y += alt; }
  return y;
}

/** Disegna l'immagine e restituisce un Blob PNG. */
export async function immagineBolletta(d) {
  await caratteri();
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const u = d.unita || (d.categoria === 'gas' ? 'Smc' : 'kWh');
  const pieno = costoUnitarioPieno(d);
  const rif = confrontoArera(d);
  const M = 96;

  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'alphabetic';

  // testata
  ctx.fillStyle = C.ink; ctx.font = `600 34px ${SANS}`;
  ctx.fillText('SoldiBuoni', M, 132);
  ctx.fillStyle = C.ink3; ctx.font = `500 26px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(d.categoria === 'gas' ? 'BOLLETTA DEL GAS' : 'BOLLETTA DELLA LUCE', W - M, 132);
  ctx.textAlign = 'left';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, 168); ctx.lineTo(W - M, 168); ctx.stroke();

  // titolo
  ctx.fillStyle = C.ink; ctx.font = `400 84px ${SERIF}`;
  ctx.fillText('Quanto pago', M, 296);
  ctx.font = `italic 400 84px ${SERIF}`; ctx.fillStyle = C.brass;
  ctx.fillText(d.categoria === 'gas' ? 'davvero il gas.' : 'davvero la luce.', M, 384);

  // numero
  ctx.fillStyle = C.ink; ctx.font = `700 196px ${SANS}`;
  const valore = num(pieno, 3);
  ctx.fillText('€ ' + valore, M - 6, 620);
  ctx.fillStyle = C.ink2; ctx.font = `500 40px ${SANS}`;
  ctx.fillText(`al ${u}, tutto compreso`, M, 690);

  ctx.fillStyle = C.ink3; ctx.font = `400 30px ${SANS}`;
  let y = righe(ctx, `Totale della bolletta diviso i ${u} consumati: energia, trasporto, oneri, imposte e quota fissa.`, M, 760, W - 2 * M, 42);
  if (Number(d.consumo) > 0 && d.periodo_al) {
    const al = mese(d.periodo_al), dal = d.periodo_dal ? mese(d.periodo_dal) : null;
    const anno = al.slice(-4);
    const periodo = !dal || dal === al ? `a ${al}` : dal.endsWith(anno) ? `da ${dal.slice(0, -5)} a ${al}` : `da ${dal} a ${al}`;
    y = righe(ctx, `${num(d.consumo, 0)} ${u} consumati ${periodo}.`, M, y, W - 2 * M, 42);
  }

  // riferimento ARERA, solo se confrontabile
  const yBox = 960;
  if (rif) {
    ctx.fillStyle = C.card; ctx.strokeStyle = C.line; ctx.lineWidth = 2;
    const r = 22, bx = M, bw = W - 2 * M, bh = 214;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(bx, yBox, bw, bh, r) : ctx.rect(bx, yBox, bw, bh);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink3; ctx.font = `500 24px ${SANS}`;
    ctx.fillText('RIFERIMENTO ARERA', bx + 36, yBox + 54);
    ctx.fillStyle = C.ink; ctx.font = `700 56px ${SANS}`;
    ctx.fillText(`€ ${num(rif.valore, 3)} al ${rif.unita}`, bx + 36, yBox + 122);
    ctx.fillStyle = C.ink3; ctx.font = `400 24px ${SANS}`;
    righe(ctx, `Cliente tipo vulnerabile con ${rif.tipo}, prezzo di ${rif.periodo}. Confronto indicativo.`, bx + 36, yBox + 160, bw - 72, 32);
  }

  // piede
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(M, H - 150); ctx.lineTo(W - M, H - 150); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = `600 34px ${SANS}`;
  ctx.fillText('Controlla la tua, gratis:', M, H - 92);
  ctx.fillStyle = C.brass;
  ctx.fillText('soldibuoni.it/controlla-bolletta', M, H - 46);

  return new Promise((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('Immagine non creata'))), 'image/png'));
}

/** Testo che accompagna l'immagine quando la si condivide. */
export function testoBolletta(d) {
  const u = d.unita || (d.categoria === 'gas' ? 'Smc' : 'kWh');
  return `Pago la ${d.categoria === 'gas' ? 'bolletta del gas' : 'luce'} ${num(costoUnitarioPieno(d), 3)} € al ${u}, tutto compreso. Controlla la tua su https://soldibuoni.it/controlla-bolletta`;
}

/** Condivide il file con il menu di sistema; se non si può, lo scarica. Restituisce 'condiviso' | 'scaricato' | 'annullato'. */
export async function condividiFile(blob, nome, testo) {
  const file = new File([blob], nome, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text: testo }); return 'condiviso'; }
    catch (e) { if (e?.name === 'AbortError') return 'annullato'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'scaricato';
}
