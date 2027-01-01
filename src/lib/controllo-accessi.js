// Regola del controllo settimanale sugli accessi al database (netlify/functions/controllo-sicurezza.mjs).
// Ogni tabella e funzione deve rifiutare chi non ha fatto l'accesso. Se una risposta cambia, qualcuno
// ha aperto un permesso: va guardato subito.
export const TABELLE_ATTESE = ['case', 'case_membri', 'documenti', 'ricorrenti', 'promemoria', 'notifiche', 'push_iscrizioni',
  'inviti', 'conviventi', 'movimenti', 'registro', 'soggiorni', 'eventi', 'visite', 'amministratori', 'statistiche_bollette', 'conti_link'];
// 401 e 403: rifiutato. 404: non esiste. 200: la porta è aperta, anche se oggi non esce nessuna riga.
export function giudica(stato) {
  if (stato === 401 || stato === 403 || stato === 404) return 'chiusa';
  if (stato >= 200 && stato < 300) return 'aperta';
  return 'non verificata';
}

// Unisce l'elenco noto con quello che il database espone davvero, così una tabella nuova viene controllata da sola.
export function tabelleDa(openapi) {
  const esposte = Object.keys(openapi?.paths || {}).filter((p) => p !== '/' && !p.startsWith('/rpc/')).map((p) => p.slice(1));
  return [...new Set([...TABELLE_ATTESE, ...esposte])];
}
