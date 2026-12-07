// ─────────────────────────────────────────────────────────────
// Lettura nel browser dei file CSV di prenotazioni e guadagni esportati
// da Airbnb, Booking.com o da un gestionale. Niente parte verso server
// esterni: il file si legge qui e si salvano solo date e importi.
// Le colonne con i nomi degli ospiti non vengono mai lette.
// ─────────────────────────────────────────────────────────────

const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();

// Colonne che contengono dati degli ospiti: non si propongono né si leggono.
const PERSONALI = ['guest', 'ospite', 'guest name', 'nome ospite', 'booked by', 'prenotato da', 'nome', 'name', 'email', 'telefono', 'phone', 'indirizzo', 'address', 'nazionalita'];
export const colonnaPersonale = (h) => { const x = norm(h); return PERSONALI.some((p) => x === p || x.startsWith(p + ' ') || x.endsWith(' ' + p)); };

export const CAMPI = {
  arrivo: { l: 'Arrivo', obbligatorio: true, sinonimi: ['start date', 'data di inizio', 'check in', 'arrivo', 'data arrivo', 'data di arrivo', 'inizio'] },
  partenza: { l: 'Partenza', sinonimi: ['end date', 'data di fine', 'check out', 'partenza', 'data partenza', 'data di partenza', 'fine'] },
  notti: { l: 'Notti', sinonimi: ['nights', 'notti', 'numero notti'] },
  lordo: { l: 'Incasso lordo', sinonimi: ['gross earnings', 'guadagni lordi', 'price', 'prezzo', 'importo totale', 'totale', 'total', 'gross', 'lordo'] },
  netto: { l: 'Netto ricevuto', sinonimi: ['amount', 'importo', 'paid out', 'pagato', 'payout', 'netto', 'guadagni'] },
  commissione: { l: 'Commissione', sinonimi: ['service fee', 'costi del servizio', 'commissione del servizio', 'costo del servizio', 'commission amount', 'importo commissione', 'commissione', 'commission'] },
  pulizie: { l: 'Pulizie incassate', sinonimi: ['cleaning fee', 'costi di pulizia', 'costo delle pulizie', 'tariffa per le pulizie', 'pulizie', 'pulizia'] },
  ritenuta: { l: 'Ritenuta trattenuta', sinonimi: ['withholding', 'withholding tax', 'ritenuta', 'ritenuta d acconto', 'tasse trattenute', 'taxes withheld', 'imposte trattenute'] },
  tassa_soggiorno: { l: 'Tassa di soggiorno', sinonimi: ['occupancy taxes', 'occupancy tax', 'tassa di soggiorno', 'imposta di soggiorno', 'city tax'] },
  codice: { l: 'Codice prenotazione', sinonimi: ['confirmation code', 'codice di conferma', 'book number', 'numero di prenotazione', 'numero prenotazione', 'reservation code', 'codice prenotazione', 'reservation id', 'booking id'] },
  annuncio: { l: 'Annuncio o alloggio', sinonimi: ['listing', 'annuncio', 'property', 'struttura', 'alloggio', 'unit type', 'tipo di unita', 'appartamento', 'apartment'] },
  ospiti: { l: 'Ospiti (numero)', sinonimi: ['guests', 'ospiti', 'persons', 'persone', 'numero ospiti', 'adults', 'adulti'] },
  tipo: { l: 'Tipo di riga', sinonimi: ['type', 'tipo'] },
  stato: { l: 'Stato', sinonimi: ['status', 'stato'] },
};

/** CSV con virgolette, separatore , ; o tab, BOM iniziale. */
export function leggiCSV(testo) {
  const t = String(testo || '').replace(/^﻿/, '');
  const prima = t.split(/\r?\n/, 1)[0] || '';
  const conta = (c) => prima.split(c).length - 1;
  const sep = [',', ';', '\t'].sort((a, b) => conta(b) - conta(a))[0];
  const righe = [];
  let riga = [], campo = '', virg = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (virg) {
      if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') virg = false;
      else campo += c;
    } else if (c === '"') virg = true;
    else if (c === sep) { riga.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      riga.push(campo); campo = '';
      if (riga.some((x) => x.trim() !== '')) righe.push(riga);
      riga = [];
    } else campo += c;
  }
  riga.push(campo);
  if (riga.some((x) => x.trim() !== '')) righe.push(riga);
  return { intestazioni: (righe[0] || []).map((x) => x.trim()), dati: righe.slice(1) };
}

/** Abbina le colonne ai campi: prima il nome esatto, poi il nome che lo contiene. */
export function abbina(intestazioni) {
  const h = intestazioni.map(norm);
  const usate = new Set();
  const mappa = {};
  for (const giro of ['esatto', 'contiene']) {
    for (const [campo, def] of Object.entries(CAMPI)) {
      if (mappa[campo] != null) continue;
      for (const s of def.sinonimi) {
        const i = h.findIndex((x, j) => !usate.has(j) && !colonnaPersonale(intestazioni[j]) && (giro === 'esatto' ? x === s : x.includes(s)));
        if (i >= 0) { mappa[campo] = i; usate.add(i); break; }
      }
    }
  }
  return mappa;
}

export function canaleDa(intestazioni) {
  const h = intestazioni.map(norm).join('|');
  if (/confirmation code|codice di conferma|gross earnings|guadagni lordi|airbnb/.test(h)) return 'airbnb';
  if (/book number|booked on|commission amount|prenotato da|prenotato il|importo commissione|booking/.test(h)) return 'booking';
  if (/vrbo|homeaway/.test(h)) return 'vrbo';
  return 'altro';
}

/** "1.234,56", "1,234.56", "€ 120,00", "-45.3" → numero. */
export function numero(v) {
  if (v == null) return null;
  let s = String(v).replace(/[^\d,.\-]/g, '');
  if (!s || s === '-') return null;
  const ultimaV = s.lastIndexOf(','), ultimoP = s.lastIndexOf('.');
  if (ultimaV > ultimoP) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(/,/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Formato delle date nel file: 'iso', 'gma' (giorno/mese/anno) o 'mga' (mese/giorno/anno, export in inglese). */
export function formatoDate(valori, italiano) {
  let gma = false, mga = false;
  for (const v of valori) {
    const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(String(v).trim());
    if (!m) continue;
    if (+m[1] > 12) gma = true;
    if (+m[2] > 12) mga = true;
  }
  if (gma && !mga) return 'gma';
  if (mga && !gma) return 'mga';
  return italiano ? 'gma' : 'mga';
}

export function data(v, formato) {
  const s = String(v || '').trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/.exec(s);
  if (!m) return null;
  let [, a, b, y] = m;
  if (y.length === 2) y = '20' + y;
  const [g, mm] = formato === 'mga' ? [b, a] : [a, b];
  if (+mm < 1 || +mm > 12 || +g < 1 || +g > 31) return null;
  return `${y}-${String(mm).padStart(2, '0')}-${String(g).padStart(2, '0')}`;
}

const piuGiorni = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

async function impronta(testo) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(testo));
    return Array.from(new Uint8Array(b).slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('');
  } catch { return null; }
}

/**
 * Trasforma le righe del file in soggiorni. Restituisce anche le righe scartate con il motivo.
 * Il lordo è la base della cedolare: se il file ha solo il netto, lordo = netto + commissione.
 */
export async function soggiorniDa({ intestazioni, dati }, mappa, canale) {
  const col = (r, c) => (mappa[c] != null ? r[mappa[c]] : undefined);
  const italiano = /data|arrivo|importo|guadagni|notti/.test(intestazioni.map(norm).join(' '));
  const formato = formatoDate(dati.map((r) => col(r, 'arrivo')).filter(Boolean), italiano);
  const out = [], scartate = { tipo: 0, date: 0, importi: 0 };
  for (const r of dati) {
    const tipo = norm(col(r, 'tipo'));
    if (mappa.tipo != null && tipo && !/reserv|prenot|booking|soggiorn/.test(tipo)) { scartate.tipo++; continue; }
    const arrivo = data(col(r, 'arrivo'), formato);
    let partenza = data(col(r, 'partenza'), formato);
    const nt = numero(col(r, 'notti'));
    if (arrivo && !partenza && nt > 0) partenza = piuGiorni(arrivo, Math.round(nt));
    if (!arrivo || !partenza || partenza <= arrivo) { scartate.date++; continue; }
    const commissione = Math.abs(numero(col(r, 'commissione')) || 0);
    let lordo = numero(col(r, 'lordo'));
    const netto = numero(col(r, 'netto'));
    if (lordo == null && netto != null) lordo = netto + commissione;
    if (lordo == null) { scartate.importi++; continue; }
    const st = norm(col(r, 'stato'));
    const codice = String(col(r, 'codice') || '').trim();
    out.push({
      canale, arrivo, partenza,
      lordo: Math.round(Math.abs(lordo) * 100) / 100,
      commissione: Math.round(commissione * 100) / 100 || null,
      pulizie: Math.abs(numero(col(r, 'pulizie')) || 0) || null,
      ritenuta: Math.abs(numero(col(r, 'ritenuta')) || 0) || null,
      tassa_soggiorno: Math.abs(numero(col(r, 'tassa_soggiorno')) || 0) || null,
      ospiti: numero(col(r, 'ospiti')) || null,
      stato: /cancel|annull/.test(st) ? 'cancellata' : 'confermata',
      annuncio: String(col(r, 'annuncio') || '').trim().slice(0, 80) || null,
      fonte: 'csv',
      rif: await impronta(codice ? `${canale}|${codice}` : `${canale}|${arrivo}|${partenza}|${lordo}`),
    });
  }
  return { soggiorni: out, scartate, formato };
}
