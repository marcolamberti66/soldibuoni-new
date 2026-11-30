// ─────────────────────────────────────────────────────────────
// Link di un conto di Dividi (versione senza account, /dividi).
// Il conto viaggia tutto nel frammento dell'URL (#c=...): il browser non
// lo manda mai al server, quindi nomi e spese non passano da noi.
// Formato: { v: 1, p: [nomi], s: [[descrizione, centesimi, chi ha pagato, [tra chi]]] }
// con le persone indicate per posizione. Compresso quando il browser lo permette.
// ─────────────────────────────────────────────────────────────
import { ripartisci } from './conti.js';

const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));

async function trasforma(bytes, Stream) {
  const r = new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'));
  return new Uint8Array(await new Response(r).arrayBuffer());
}

/** Dal conto locale al frammento da mettere dopo #c= */
export async function codificaConto(st) {
  const persone = st.persone.filter((p) => p.nome.trim());
  const idx = new Map(persone.map((p, i) => [p.id, i]));
  const dati = {
    v: 1,
    p: persone.map((p) => p.nome.trim().slice(0, 24)),
    s: [...st.spese].reverse().filter((x) => idx.has(x.pagato_da)).map((x) => [
      (x.descrizione || '').slice(0, 60), Math.round(x.importo * 100), idx.get(x.pagato_da),
      Object.keys(x.quote || {}).filter((id) => idx.has(id)).map((id) => idx.get(id)),
    ]),
  };
  const json = new TextEncoder().encode(JSON.stringify(dati));
  if (typeof CompressionStream !== 'undefined') {
    try { return 'z' + b64(await trasforma(json, CompressionStream)); } catch {}
  }
  return 'j' + b64(json);
}

/** Dal frammento al conto nel formato di DividiSolo. Lancia un errore se il link è rovinato. */
export async function decodificaConto(frammento) {
  const tipo = frammento[0], corpo = deb64(frammento.slice(1));
  let bytes;
  if (tipo === 'z') {
    if (typeof DecompressionStream === 'undefined') throw new Error('Questo browser non riesce ad aprire il conto: prova con un browser aggiornato.');
    bytes = await trasforma(corpo, DecompressionStream);
  } else if (tipo === 'j') bytes = corpo;
  else throw new Error('Link non valido.');
  const d = JSON.parse(new TextDecoder().decode(bytes));
  if (d?.v !== 1 || !Array.isArray(d.p) || !Array.isArray(d.s) || d.p.length < 2 || d.p.length > 10) throw new Error('Link non valido.');
  const persone = d.p.map((nome, i) => ({ id: 'p' + i, nome: String(nome).slice(0, 24) }));
  const spese = d.s.slice(0, 500).map(([descrizione, cent, chi, tra], k) => {
    const importo = Math.round(Number(cent)) / 100;
    const ids = (Array.isArray(tra) ? tra : []).filter((i) => persone[i]).map((i) => persone[i].id);
    if (!(importo > 0) || !persone[chi] || !ids.length) return null;
    return { id: 's' + k, descrizione: String(descrizione || 'Spesa').slice(0, 60), importo, pagato_da: persone[chi].id, quote: ripartisci(importo, 'uguale', ids) };
  }).filter(Boolean).reverse();
  return { persone, spese };
}
