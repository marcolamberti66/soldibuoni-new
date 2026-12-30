// ─────────────────────────────────────────────────────────────
// Pacchetti per i momenti dell'anno (oltre al 730): scadenze di
// prezzo, trasloco, la casa nell'anno. Logica pura, senza React.
// I confronti in euro sono calcoli nostri e lo dicono.
// ─────────────────────────────────────────────────────────────
import { CATEGORIE, FREQUENZE, dataDoc, documentiRecenti, consumoAnnuo, giorniTra, oggiISO, mesiCoperti } from './model.js';
import { datiContratto } from './contratto.js';
import { LUCE, GAS } from '../data/energia.js';

// ── 1. Le tue scadenze di prezzo ─────────────────────────────
const RIF = {
  luce: { prezzo: LUCE.prezzoKwh, unita: 'kWh', periodo: LUCE.periodo, fonte: LUCE.fonte, url: LUCE.url },
  gas: { prezzo: GAS.prezzoSmc, unita: 'Smc', periodo: GAS.periodo, fonte: GAS.fonte, url: GAS.url },
};

/** Costo pieno per unità negli ultimi 12 mesi: totale pagato diviso consumo, tasse e quote fisse comprese. */
export function costoUnitario12(stato, cat) {
  const docs = documentiRecenti(stato.documenti || [], cat).filter((d) => Number(d.consumo) > 0 && Number(d.importo) > 0);
  if (!docs.length) return null;
  const importo = docs.reduce((t, d) => t + Number(d.importo), 0);
  const consumo = docs.reduce((t, d) => t + Number(d.consumo), 0);
  return { valore: importo / consumo, bollette: docs.length };
}

export function scadenzePrezzo(stato, oggi = oggiISO()) {
  const out = [];
  for (const cat of ['luce', 'gas', 'internet', 'mobile']) {
    const docs = (stato.documenti || []).filter((d) => d.categoria === cat).sort((a, b) => (dataDoc(b) || '').localeCompare(dataDoc(a) || ''));
    if (!docs.length) continue;
    const ultimo = docs[0];
    const contratto = datiContratto(docs, cat, oggi);
    const fine = contratto.fine?.valore || null;
    const voce = { cat, label: CATEGORIE[cat].label, fornitore: contratto.fornitore?.valore || null, tipo: contratto.tipo?.valore || null, fine, giorni: fine ? giorniTra(oggi, fine) : null };
    if (RIF[cat]) {
      const tuo = costoUnitario12(stato, cat);
      const ca = consumoAnnuo(stato, cat);
      const r = RIF[cat];
      voce.unita = r.unita;
      voce.tuo = tuo?.valore ?? null;
      voce.riferimento = r;
      voce.consumoAnnuo = ca?.annuo ?? null;
      voce.differenzaAnno = tuo && ca ? (tuo.valore - r.prezzo) * ca.annuo : null;
    } else {
      voce.canone = Number(ultimo.canone_mensile) || (Number(ultimo.importo) > 0 ? Number(ultimo.importo) / mesiCoperti(ultimo) : null);
    }
    out.push(voce);
  }
  return out.sort((a, b) => (a.giorni ?? 9999) - (b.giorni ?? 9999));
}

// ── 2. Trasloco ──────────────────────────────────────────────
// Tempi e regole: ARERA, Atlante per il consumatore (voltura e subentro); legge 147/2013 per la TARI;
// Agenzia delle Entrate per il canone TV. I testi rimandano alle guide con le fonti.
export function checklistTrasloco(stato) {
  const t = stato.casa?.titolo;
  const lista = [
    { id: 'letture', fase: 'Il giorno del trasloco', t: 'Fotografa i contatori di luce, gas e acqua in entrambe le case', d: 'La lettura del giorno serve per chiudere le bollette della casa che lasci e aprire quelle della nuova senza pagare consumi altrui.', link: '/guida/autolettura-contatore' },
    { id: 'voltura', fase: 'Nuova casa', t: 'Luce e gas: voltura se il contatore è attivo, subentro se è stato disattivato', d: 'La voltura cambia solo l\'intestatario, senza interruzione, e con lo stesso venditore richiede di norma cinque giorni lavorativi. Il subentro riattiva un contatore chiuso: per il gas il distributore deve attivarlo entro 10 giorni lavorativi. In entrambi i casi puoi scegliere un venditore diverso. Il venditore non può addebitarti i debiti del precedente intestatario, salvo che tu sia suo erede o convivente.', link: '/guida/cambiare-fornitore-luce-gas' },
    { id: 'acqua', fase: 'Nuova casa', t: 'Acqua: voltura o nuovo contratto con il gestore del tuo Comune', d: 'In condominio con un solo contatore se ne occupa l\'amministratore e la spesa arriva nelle rate condominiali.', link: '/guida/bolletta-acqua' },
    { id: 'cessazione', fase: 'Casa che lasci', t: 'Chiudi o trasferisci le forniture della casa che lasci', d: 'Se nessuno subentra, chiedi la cessazione con la lettura finale. Se arriva un nuovo inquilino o proprietario, sarà lui a chiedere la voltura.' },
    { id: 'residenza', fase: 'Nuova casa', t: 'Cambio di residenza all\'anagrafe del Comune', d: t === 'affitto' ? 'Serve anche per le detrazioni dell\'inquilino sull\'abitazione principale.' : 'Per l\'esenzione IMU l\'abitazione principale deve essere quella in cui hai residenza e dimora abituale.', link: t === 'affitto' ? '/guida/730-casa' : '/guida/imu' },
    { id: 'tari', fase: 'Nuova casa', t: 'Dichiarazione TARI al Comune', d: 'Va presentata entro il 30 giugno dell\'anno successivo all\'ingresso, salvo termini più brevi del regolamento comunale. Comunica anche la cessazione per la casa che lasci.', link: '/guida/tari' },
    { id: 'canone', fase: 'Nuova casa', t: 'Canone TV: controlla su quale bolletta della luce arriva', d: 'Si paga una volta per famiglia anagrafica, nella bolletta della luce residenziale. Se in famiglia ci sono più contratti, puoi indicare quale usare.', link: '/guida/canone-rai-bolletta' },
    { id: 'internet', fase: 'Nuova casa', t: 'Internet: trasloco della linea o nuovo contratto', d: 'Chiedi all\'operatore se la tua offerta è disponibile al nuovo indirizzo e con quali costi. Se non lo è, il recesso segue le condizioni del contratto.', link: '/guida/internet-telefono' },
    { id: 'app', fase: 'Dopo', t: 'Aggiorna la casa in SoldiBuoni', d: 'Cambia città e metri quadri nel profilo e carica la prima bolletta di ogni fornitura nuova: i confronti ripartono da lì.' },
  ];
  return lista;
}

// ── 3. La tua casa nell'anno ─────────────────────────────────
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

function speseAnno(stato, anno) {
  const per = {}, perDoc = {}, mesi = Array(12).fill(0);
  let nDoc = 0;
  for (const d of stato.documenti || []) {
    const data = dataDoc(d) || '';
    if (!data.startsWith(String(anno)) || !(Number(d.importo) > 0)) continue;
    per[d.categoria] = (per[d.categoria] || 0) + Number(d.importo);
    perDoc[d.categoria] = per[d.categoria]; nDoc++;
    mesi[Number(data.slice(5, 7)) - 1] += Number(d.importo);
  }
  // Spese fisse senza documento (rate, condominio...): stima dalla frequenza, solo per le categorie senza documenti nell'anno.
  for (const r of stato.ricorrenti || []) {
    if (r.attiva === false || per[r.categoria] || FREQUENZE[r.frequenza]?.unaVolta) continue;
    const annuo = Number(r.importo) * 12 / (FREQUENZE[r.frequenza]?.mesi || 1);
    if (annuo > 0) { per[r.categoria] = (per[r.categoria] || 0) + annuo; for (let m = 0; m < 12; m++) mesi[m] += annuo / 12; }
  }
  return { per, perDoc, nDoc, mesi, totale: Object.values(per).reduce((t, v) => t + v, 0), totaleDoc: Object.values(perDoc).reduce((t, v) => t + v, 0) };
}

export function annoCasa(stato, anno) {
  const ora = speseAnno(stato, anno), prima = speseAnno(stato, anno - 1);
  // Il confronto con l'anno prima usa solo i documenti veri dei due anni, mai le stime delle spese fisse.
  const voci = Object.entries(ora.per).map(([cat, v]) => ({ cat, label: CATEGORIE[cat]?.label || cat, valore: v, prima: ora.perDoc[cat] && prima.perDoc[cat] ? prima.perDoc[cat] : null, primaOra: ora.perDoc[cat] || null }))
    .sort((a, b) => b.valore - a.valore);
  const iMax = ora.mesi.indexOf(Math.max(...ora.mesi));
  return {
    anno, totale: ora.totale, mese: ora.totale ? ora.totale / 12 : 0,
    // Variazione complessiva solo se entrambi gli anni hanno almeno sei documenti.
    variazione: ora.nDoc >= 6 && prima.nDoc >= 6 && prima.totaleDoc > 0 ? (ora.totaleDoc / prima.totaleDoc - 1) * 100 : null,
    voci,
    meseCaro: ora.mesi[iMax] > 0 ? { nome: MESI[iMax], valore: ora.mesi[iMax] } : null,
    documenti: (stato.documenti || []).filter((d) => (dataDoc(d) || '').startsWith(String(anno))).length,
  };
}

// ── 4. Pratiche del momento ─────────────────────────────────
// Quale pratica proporre in Scadenze, in base al periodo dell'anno e ai contratti in scadenza.
// Periodo del 730: dal precompilato di fine aprile all'invio del 30 settembre (src/data/detrazioni.js).
export function praticheDelMomento(stato, oggi = oggiISO()) {
  const m = Number(oggi.slice(5, 7));
  const out = [];
  for (const v of scadenzePrezzo(stato, oggi)) {
    if (v.giorni == null || v.giorni > 60 || v.giorni < -30) continue;
    out.push({
      id: 'prezzi-' + v.cat, href: 'prezzi', icona: v.cat,
      t: v.giorni < 0 ? `${v.label}: le condizioni sono scadute` : v.giorni === 0 ? `${v.label}: le condizioni scadono oggi` : `${v.label}: le condizioni scadono tra ${v.giorni} giorni`,
      d: 'Confronta quanto paghi con il prezzo di riferimento prima che cambi.',
    });
  }
  if (m >= 4 && m <= 9) out.push({ id: '730', href: '730', icona: 'documento', t: 'È il periodo del 730', d: 'Interessi del mutuo, affitto e lavori da indicare, con i documenti da avere pronti.' });
  if (m === 12 || m === 1) out.push({ id: 'anno', href: 'anno', icona: 'calendario', t: `Com'è andato il ${m === 12 ? oggi.slice(0, 4) : Number(oggi.slice(0, 4)) - 1}`, d: 'Quanto è costata la casa, voce per voce, e il confronto con l\'anno prima.' });
  return out;
}
