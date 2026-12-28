// Regola dell'avviso settimanale sulle visite dai motori di ricerca (netlify/functions/controllo-visite.mjs).
// settimane: visite dai motori negli ultimi 7 giorni, nei 7 prima e così via, dalla più recente.
export const SOGLIA_CALO = 0.4; // avvisa se la settimana vale meno del 40% della media delle quattro prima
export const MINIMO_MEDIA = 5; // sotto cinque visite a settimana le oscillazioni sono caso, non segnale

export function valutaVisite(settimane) {
  const [ultima, ...prima] = settimane;
  const media = prima.length ? prima.reduce((t, n) => t + n, 0) / prima.length : 0;
  return { ultima, media, crollo: media >= MINIMO_MEDIA && ultima < media * SOGLIA_CALO, giudicabile: media >= MINIMO_MEDIA };
}
