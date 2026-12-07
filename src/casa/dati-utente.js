// Lato server: la casa di un utente (sua o condivisa) con tutti i suoi dati.
// Funziona sia con la chiave di servizio sia con il token dell'utente.
import { statoDaRighe } from './email.js';

export async function caricaStatoUtente(db, uid) {
  // Con più case, l'email del lunedì e il riepilogo parlano della casa in cui vivi:
  // quella condivisa da chi ti ha invitato, poi la tua principale, poi la più vecchia.
  const principale = (c) => !c.uso || c.uso === 'principale';
  const m = await db.from('case_membri').select('casa_id').eq('user_id', uid);
  const idMembro = !m.error ? (m.data || []).map((x) => x.casa_id) : [];
  const [condivise, mie] = await Promise.all([
    idMembro.length ? db.from('case').select('*').in('id', idMembro).order('creato_il') : Promise.resolve({ data: [] }),
    db.from('case').select('*').eq('user_id', uid).order('creato_il'),
  ]);
  const tutte = [...(condivise.data || []), ...(mie.data || [])];
  const casa = tutte.find(principale) || tutte[0] || null;
  if (!casa) return statoDaRighe({ casa: null, documenti: [], ricorrenti: [], promemoria: [] });
  const [documenti, ricorrenti, promemoria] = await Promise.all(
    ['documenti', 'ricorrenti', 'promemoria'].map((t) => db.from(t).select('*').eq('casa_id', casa.id)),
  );
  return statoDaRighe({ casa, documenti: documenti.data, ricorrenti: ricorrenti.data, promemoria: promemoria.data });
}
