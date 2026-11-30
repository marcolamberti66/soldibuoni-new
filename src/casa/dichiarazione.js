// ─────────────────────────────────────────────────────────────
// "Il tuo 730": raccoglie dalla casa le spese che servono per la
// dichiarazione di un anno. Le cifre sul mutuo sono stime nostre:
// il dato valido è la certificazione della banca.
// ─────────────────────────────────────────────────────────────
import { FREQUENZE, dataDoc } from './model.js';
import { DETRAZIONI } from '../data/detrazioni.js';

const CATEGORIE_730 = ['mutuo', 'affitto', 'condominio', 'manutenzione'];

/** Anno delle spese da preparare: fino a settembre quello passato (stagione del 730), poi quello in corso. */
export function annoPredefinito(oggi = new Date()) {
  return oggi.getMonth() + 1 <= 9 ? oggi.getFullYear() - 1 : oggi.getFullYear();
}



/**
 * Interessi del mutuo pagati in un anno, ricostruiti dal debito residuo di oggi con un
 * ammortamento alla francese a rata costante. Restituisce null se mancano rata, tasso o residuo.
 */
export function interessiAnno(r, anno, oggi = new Date()) {
  const tan = Number(r.tasso), residuo = Number(r.debito_residuo), mesiF = FREQUENZE[r.frequenza]?.mesi || 1;
  const rata = Number(r.importo) * (1 / mesiF); // rata mensile equivalente
  if (!(tan > 0) || !(residuo > 0) || !(rata > 0)) return null;
  const i = tan / 1200;
  if (residuo * i >= rata) return null; // dati incoerenti: la rata non coprirebbe gli interessi
  const rif = new Date(r.aggiornato_il || oggi);
  const k0 = rif.getFullYear() * 12 + rif.getMonth();
  let tot = 0, mesi = 0;
  for (let m = 0; m < 12; m++) {
    const k = anno * 12 + m - k0; // mesi di distanza dal mese del residuo noto
    let R = residuo;
    if (k >= 0) { for (let s = 0; s < k && R > 0; s++) R = R * (1 + i) - rata; }
    else { for (let s = 0; s < -k; s++) R = (R + rata) / (1 + i); }
    if (R <= 0) continue;
    tot += R * i; mesi++;
  }
  return mesi ? { interessi: tot, mesi } : null;
}

/** Riepilogo per l'anno: cosa la casa sa già, per categoria, e la checklist dei documenti. */
export function riepilogo730(stato, anno) {
  const casa = stato.casa || {};
  const doc = (stato.documenti || []).filter((d) => CATEGORIE_730.includes(d.categoria) && (dataDoc(d) || '').startsWith(String(anno)));
  const perCat = (c) => doc.filter((d) => d.categoria === c);
  const somma = (xs) => xs.reduce((t, d) => t + (Number(d.importo) || 0), 0);
  const ric = (stato.ricorrenti || []).filter((r) => r.attiva !== false);

  const mutui = ric.filter((r) => r.categoria === 'mutuo').map((r) => {
    const st = interessiAnno(r, anno);
    const detraibile = st && r.prima_casa ? Math.min(st.interessi, DETRAZIONI.mutuo.tettoInteressi) * DETRAZIONI.mutuo.aliquota : null;
    return { id: r.id, nome: r.nome || 'Mutuo', primaCasa: !!r.prima_casa, stima: st, detraibile, completo: !!(r.tasso && r.debito_residuo) };
  });
  const affitti = ric.filter((r) => r.categoria === 'affitto').map((r) => ({ id: r.id, nome: r.nome || 'Affitto', anno: Number(r.importo) * 12 / (FREQUENZE[r.frequenza]?.mesi || 1) }));

  const sezioni = [];
  if (mutui.length || casa.titolo === 'proprieta_mutuo') sezioni.push({ id: 'mutuo', mutui, documenti: perCat('mutuo') });
  if (affitti.length || casa.titolo === 'affitto') sezioni.push({ id: 'affitto', affitti, documenti: perCat('affitto') });
  sezioni.push({ id: 'lavori', documenti: perCat('manutenzione'), totale: somma(perCat('manutenzione')) });
  if (casa.titolo !== 'affitto' || perCat('condominio').length) sezioni.push({ id: 'condominio', documenti: perCat('condominio'), totale: somma(perCat('condominio')) });

  const checklist = [];
  if (sezioni.some((s) => s.id === 'mutuo')) checklist.push(
    { id: 'mutuo-cert', t: `Certificazione degli interessi pagati nel ${anno}, dalla banca` },
    { id: 'mutuo-contratto', t: 'Contratto di mutuo e atto di acquisto' },
  );
  if (sezioni.some((s) => s.id === 'affitto')) checklist.push(
    { id: 'affitto-contratto', t: 'Contratto di affitto registrato' },
    { id: 'affitto-ricevute', t: `Ricevute o bonifici del canone pagato nel ${anno}` },
  );
  checklist.push({ id: 'lavori-fatture', t: 'Fatture e bonifici parlanti dei lavori, se ne hai fatti' });
  if (sezioni.some((s) => s.id === 'condominio')) checklist.push({ id: 'condominio-cert', t: 'Certificazione dell\'amministratore con la tua quota dei lavori sulle parti comuni' });
  checklist.push({ id: 'precompilato', t: `730 precompilato controllato (disponibile da ${DETRAZIONI.calendario.precompilato})` });

  return { anno, sezioni, checklist };
}
