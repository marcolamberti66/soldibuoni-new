// ─────────────────────────────────────────────────────────────
// Registro della casa: garanzie, manutenzioni, documenti, contatti.
// Logica pura, senza React. Le date che ne derivano entrano nel
// calendario e in Scadenze (vedi calcolaScadenze in insights.js).
// ─────────────────────────────────────────────────────────────
import { addGiorni, oggiISO, parseISO } from './model.js';

// Garanzia legale di conformità: il venditore risponde dei difetti che si manifestano
// entro due anni dalla consegna (Codice del consumo, art. 133, comma 1).
export const GARANZIA_LEGALE = {
  mesi: 24,
  fonte: 'Codice del consumo (d.lgs. 206/2005), art. 133',
  url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2005-09-06;206~art133',
};

export const TIPI = {
  garanzia: {
    l: 'Apparecchi', uno: 'apparecchio', vuoto: "Caldaia, condizionatori, elettrodomestici: modello, seriale e data d'acquisto. Bastano per sapere fino a quando sei in garanzia e per chiamare il tecnico senza cercare nulla.",
    data: "Data d'acquisto o consegna", scadenza: 'Fine garanzia',
    proposte: ['Lavatrice', 'Lavastoviglie', 'Frigorifero', 'Forno', 'Caldaia', 'Condizionatore', 'Televisore', 'Computer'],
  },
  manutenzione: {
    l: 'Manutenzioni', uno: 'manutenzione', vuoto: "Quando l'hai fatta l'ultima volta e ogni quanto va ripetuta: ti ricordiamo la prossima.",
    data: "Ultima volta", scadenza: 'Prossima (se la sai già)',
    proposte: ['Manutenzione caldaia', 'Pulizia filtri condizionatore', 'Spurgo termosifoni', 'Pulizia canna fumaria', 'Cambio filtro acqua', 'Batterie rilevatore fumo'],
  },
  documento: {
    l: 'Documenti e contratti', uno: 'documento', vuoto: "Polizza, affitto, atto, APE, visura: dove si trovano, quando scadono e quanti giorni prima va mandata la disdetta.",
    data: 'Data del documento', scadenza: 'Scadenza o rinnovo',
    proposte: ["Atto d'acquisto", 'APE', 'Visura catastale', 'Contratto di affitto', 'Libretto di impianto', 'Polizza casa', 'Planimetria', 'Regolamento condominiale'],
  },
  contatto: {
    l: 'Contatti', uno: 'contatto', vuoto: "Amministratore, idraulico, caldaista: i numeri che servono quando qualcosa si rompe.",
    proposte: ['Amministratore', 'Idraulico', 'Elettricista', 'Caldaista', 'Proprietario', 'Assicurazione'],
  },
};
export const ORDINE_TIPI = ['garanzia', 'manutenzione', 'documento', 'contatto'];

const addMesi = (iso, n) => {
  const d = parseISO(iso);
  const giorno = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  const fine = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(giorno, fine));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** La data che conta per una voce: fine garanzia, prossima manutenzione, scadenza del documento. */
export function prossimaData(v) {
  if (v.tipo === 'garanzia') return v.scadenza || (v.data ? addMesi(v.data, GARANZIA_LEGALE.mesi) : null);
  if (v.tipo === 'manutenzione') {
    if (v.scadenza && (!v.data || v.scadenza > v.data)) return v.scadenza;
    return v.data && v.ogni_mesi ? addMesi(v.data, Number(v.ogni_mesi)) : null;
  }
  if (v.tipo === 'documento') return v.scadenza || null;
  return null;
}

/** Ultimo giorno utile per la disdetta: scadenza meno il preavviso del contratto. */
export function finestraDisdetta(v) {
  if (v.tipo !== 'documento' || !v.scadenza || !Number(v.preavviso_giorni)) return null;
  return addGiorni(v.scadenza, -Number(v.preavviso_giorni));
}

/** Testo da mandare al tecnico: modello, seriale, garanzia, ultima manutenzione. */
export function pacchettoTecnico(v, stato, oggi = oggiISO()) {
  const s = statoVoce(v, oggi);
  const manut = (stato.registro || []).filter((x) => x.tipo === 'manutenzione' && x.data && x.titolo.toLowerCase().includes(v.titolo.toLowerCase().split(' ')[0]))
    .sort((a, b) => b.data.localeCompare(a.data))[0];
  const righe = [
    `${v.titolo}${v.modello ? ' ' + v.modello : ''}`,
    v.seriale && `Numero di serie: ${v.seriale}`,
    v.data && `Acquistato il ${new Date(v.data + 'T00:00:00').toLocaleDateString('it-IT')}`,
    s && (s.scaduta ? 'Garanzia scaduta' : `In garanzia fino al ${new Date(s.d + 'T00:00:00').toLocaleDateString('it-IT')}`),
    manut && `Ultima manutenzione: ${new Date(manut.data + 'T00:00:00').toLocaleDateString('it-IT')}`,
    v.nota && `Note: ${v.nota}`,
  ].filter(Boolean);
  return righe.join('\n');
}

/** Link WhatsApp a un numero italiano (aggiunge il prefisso 39 se manca). */
export function linkWhatsApp(telefono, testo) {
  let n = String(telefono || '').replace(/[^\d+]/g, '');
  if (n.startsWith('+')) n = n.slice(1); else if (n.startsWith('00')) n = n.slice(2); else if (n) n = '39' + n;
  return `https://wa.me/${n}?text=${encodeURIComponent(testo)}`;
}

/** Scadenze del registro per il calendario: fine garanzie e manutenzioni dovute. */
export function scadenzeRegistro(stato, giorni = 365, oggi = oggiISO()) {
  const limite = addGiorni(oggi, giorni);
  const out = [];
  for (const v of stato.registro || []) {
    const d = prossimaData(v);
    if (!d || d > limite) continue;
    if (v.tipo === 'garanzia' && d < addGiorni(oggi, -30)) continue; // garanzia finita da tempo: non è più una scadenza
    const titolo = v.tipo === 'garanzia' ? `Fine garanzia: ${v.titolo}` : v.tipo === 'manutenzione' ? v.titolo : `${v.titolo}: scadenza`;
    out.push({ id: 'reg-' + v.id, data: d, categoria: v.tipo === 'manutenzione' || v.tipo === 'garanzia' ? 'manutenzione' : 'altro', tipo: 'registro', regId: v.id, titolo });
  }
  for (const v of stato.registro || []) {
    const f = finestraDisdetta(v);
    if (f && f <= limite && f >= addGiorni(oggi, -7)) out.push({ id: 'dis-' + v.id, data: f, categoria: 'altro', tipo: 'registro', regId: v.id, titolo: `Ultimo giorno per la disdetta: ${v.titolo}` });
  }
  return out;
}

/** Stato di una voce, per l'elenco. */
export function statoVoce(v, oggi = oggiISO()) {
  const d = prossimaData(v);
  if (!d) return null;
  const g = Math.round((parseISO(d) - parseISO(oggi)) / 86400000);
  if (v.tipo === 'garanzia') return { d, g, testo: g < 0 ? 'garanzia scaduta' : `in garanzia ancora ${g > 60 ? Math.round(g / 30.4) + ' mesi' : g + ' giorni'}`, scaduta: g < 0 };
  if (v.tipo === 'manutenzione') return { d, g, testo: g < 0 ? `da fare da ${-g} giorni` : g === 0 ? 'da fare oggi' : `prossima tra ${g > 60 ? Math.round(g / 30.4) + ' mesi' : g + ' giorni'}`, scaduta: g < 0 };
  return { d, g, testo: g < 0 ? 'scaduto' : `scade tra ${g > 60 ? Math.round(g / 30.4) + ' mesi' : g + ' giorni'}`, scaduta: g < 0 };
}

export function riepilogoRegistro(stato, oggi = oggiISO()) {
  const r = stato.registro || [];
  const conta = Object.fromEntries(ORDINE_TIPI.map((t) => [t, r.filter((x) => x.tipo === t).length]));
  const prossima = scadenzeRegistro(stato, 365, oggi).filter((s) => s.data >= addGiorni(oggi, -60)).sort((a, b) => a.data.localeCompare(b.data))[0] || null;
  return { totale: r.length, conta, prossima };
}
