// Lettura del testo di un prospetto IMU (pdftotext -layout). Usato da imu.mjs.
// Nel prospetto ogni riga della tabella ha la percentuale sulla prima riga di testo;
// le righe che seguono, fino alla percentuale successiva, sono le sue condizioni.
const PCT = /(\d+(?:,\d+)?)%\s*$/;
const num = (s) => Number(s.replace(',', '.'));

export function analizza(testo) {
  const out = { abitazionePrincipaleLusso: null, altriFabbricati: null, condizioni: [] };
  const blocchi = [];
  let corrente = null;
  for (const r of testo.split('\n')) {
    if (/Pagina \d+ di \d+/.test(r) || /^\s*Documento generato/.test(r)) continue;
    if (/^\s*(Elenco esenzioni|Precisazioni)/.test(r)) { corrente = null; continue; }
    const m = r.match(PCT);
    if (m) { corrente = { righe: [r], aliquota: num(m[1]) }; blocchi.push(corrente); }
    else if (corrente) corrente.righe.push(r);
  }
  for (const b of blocchi) {
    const prima = b.righe[0];
    const t = b.righe.join(' ').replace(/\s+/g, ' ').trim();
    // Righe base: descrizione tutta nella prima colonna, senza condizioni.
    const condizionato = /Categoria catastale:|Tipo contratto|Abitazione locata|Abitazione a disposizione|Abitazioni non locate|Destinazione d'uso|Tipologia|Requisiti|Condizioni|Collocazione|Immobili di categoria|Fabbricati divenuti|Abitazione utilizzata/i.test(t);
    if (!condizionato && /^\s*Abitazione principale di categoria catastale A\/1, A\/8 e A\/9/.test(prima)) out.abitazionePrincipaleLusso = b.aliquota;
    else if (!condizionato && out.altriFabbricati == null && /^\s*Altri fabbricati \(fabbricati diversi dall'abitazione principale/.test(prima)) out.altriFabbricati = b.aliquota;
    else if (/^\s*Altri fabbricati/.test(prima)) out.condizioni.push({ aliquota: b.aliquota, testo: t.slice(0, 1200) });
  }
  return out;
}

// Seconda casa tenuta a disposizione e casa affittata a canone concordato (art. 2, c. 3, L. 431/1998).
// I frammenti della prima colonna si mescolano con il testo delle condizioni: si tolgono prima di cercare.
const COLONNA = /Altri fabbricati|\(fabbricati diversi|dall'abitazione principale e dai fabbricati|dall'abitazione|principale e dai fabbricati|principale e dai|appartenenti al gruppo catastale D\)|appartenenti al gruppo|appartenenti al|gruppo catastale D\)|catastale D\)|fabbricati appartenenti|al gruppo|fabbricati/g;
export function classifica(c) {
  const t = c.testo.replace(COLONNA, ' ').replace(/\s+/g, ' ');
  const tipi = [];
  if (/ONLUS|terzo settore|enti di edilizia|inagibil|accoglienza|vulnerabilit|calamit|zona specificamente/i.test(t)) tipi.push('particolare');
  if (/Abitazione locata/i.test(t) && /art\. 2, comma 3,/i.test(t)) tipi.push('concordato');
  if (/Abitazione locata/i.test(t) && /canone libero/i.test(t)) tipi.push('libero');
  if (/Abitazione a disposizione|Abitazioni non locate e non concesse in comodato/i.test(t)) tipi.push('disposizione');
  if (/Comodato d'uso gratuito/i.test(t) && !/Locazione/.test(t)) tipi.push('comodato');
  if (/studenti|art\. 5, comma [123]/i.test(t)) tipi.push('transitorio');
  if (/Condizioni locatario|Requisiti del soggetto passivo|Reddito I/i.test(t)) tipi.push('particolare');
  if (/Durata del contratto|Superficie|Fino a mesi/i.test(t)) tipi.push('vincolo');
  return tipi;
}
