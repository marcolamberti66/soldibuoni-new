// Imposte sull'acquisto della casa e sul mutuo. Si aggiornano qui quando cambia la legge.
// Verificate il 9 dicembre 2026 sulla guida dell'Agenzia delle Entrate "L'acquisto della casa: le
// imposte e le agevolazioni fiscali" e sui testi di legge in Normattiva.
export const ACQUISTO = {
  verificato: '2026-12-09',
  registro: { primaCasa: 0.02, altre: 0.09, minimo: 1000 },
  // Acquisto soggetto a registro proporzionale: ipotecaria e catastale fisse.
  fisseRegistro: { ipotecaria: 50, catastale: 50 },
  // Acquisto da impresa con IVA: registro, ipotecaria e catastale fisse.
  fisseIva: { registro: 200, ipotecaria: 200, catastale: 200 },
  iva: { primaCasa: 0.04, altre: 0.10, lusso: 0.22 },
  // Prezzo-valore: base imponibile = rendita catastale × 1,05 × coefficiente (solo acquirente persona
  // fisica e vendita senza IVA, su richiesta nell'atto).
  prezzoValore: { rivalutazione: 1.05, primaCasa: 110, altre: 120 },
  // Imposta sostitutiva sul mutuo per l'acquisto: 0,25% prima casa, 2% altre abitazioni.
  sostitutiva: { primaCasa: 0.0025, altre: 0.02 },
  // IVA sulla provvigione dell'agenzia e detrazione nel 730.
  ivaProvvigione: 0.22,
  detrazioneAgenzia: { aliquota: 0.19, tetto: 1000 },
  // Termine per vendere la casa già posseduta e tenere l'agevolazione prima casa.
  anniVendita: 2,
  // Termine per trasferire la residenza nel Comune della casa: due anni dal 1° gennaio 2027 (prima 18
  // mesi), anche per gli acquisti già fatti se i 18 mesi non erano scaduti. Legge 242/2026, art. 1, commi 158 e 159.
  anniResidenza: 2,
  fonti: [
    { t: 'Agenzia delle Entrate, "L\'acquisto della casa: le imposte e le agevolazioni fiscali"', url: 'https://www.agenziaentrate.gov.it/portale/documents/20143/3949367/Guida_acquisto__Casa_imposte_e_agevolazioni.pdf/2acccb92-af1e-e9ed-1cb8-754a3b8c5a1e', nota: 'imposte da privato e da impresa, prima casa, prezzo-valore e valore catastale' },
    { t: 'DPR 131/1986, Tariffa parte prima, art. 1 e nota II-bis (imposta di registro e requisiti prima casa)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1986-04-26;131' },
    { t: 'DPR 601/1973, artt. 15 e 18 (imposta sostitutiva sui mutui)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1973-09-29;601~art18' },
    { t: 'Legge 266/2005, art. 1, comma 497 (prezzo-valore)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2005-12-23;266' },
    { t: 'TUIR (DPR 917/1986), art. 15, comma 1, lettera b-bis (detrazione della provvigione dell\'agenzia)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1986-12-22;917~art15' },
    { t: 'Legge 207/2024, art. 1, comma 116 (due anni per vendere la casa già posseduta)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2024-12-30;207' },
    { t: 'Legge 30 dicembre 2026, n. 242 (Bilancio 2027), art. 1, commi da 2 a 4, 158 e 159', url: 'https://www.gazzettaufficiale.it/eli/gu/2026/12/30/302/so/48/sg/pdf', nota: 'due anni per trasferire la residenza e proroga della garanzia del Fondo prima casa, consultata il 31 dicembre 2026' },
  ],
};

/** Imposte e spese dell'acquisto. Tutti gli importi in euro; quelli senza tariffa pubblica li inserisce l'utente. */
export function speseAcquisto({ prezzo = 0, venditore = 'privato', primaCasa = true, lusso = false, rendita = 0, mutuo = 0, provvigionePerc = 0, notaio = 0, notaioMutuo = 0, istruttoria = 0 }) {
  const A = ACQUISTO;
  const prima = primaCasa && !lusso;
  const voci = [];
  let base = null;
  if (venditore === 'iva') {
    const aliq = lusso ? A.iva.lusso : prima ? A.iva.primaCasa : A.iva.altre;
    voci.push({ k: 'iva', t: `IVA al ${Math.round(aliq * 100)}% sul prezzo`, v: prezzo * aliq, fonte: true });
    voci.push({ k: 'registro', t: 'Imposta di registro (fissa)', v: A.fisseIva.registro, fonte: true });
    voci.push({ k: 'ipotecaria', t: 'Imposta ipotecaria (fissa)', v: A.fisseIva.ipotecaria, fonte: true });
    voci.push({ k: 'catastale', t: 'Imposta catastale (fissa)', v: A.fisseIva.catastale, fonte: true });
  } else {
    const aliq = prima ? A.registro.primaCasa : A.registro.altre;
    // Prezzo-valore: se c'è la rendita, la base è il valore catastale (se più basso del prezzo lo è quasi sempre).
    base = rendita > 0 ? rendita * A.prezzoValore.rivalutazione * (prima ? A.prezzoValore.primaCasa : A.prezzoValore.altre) : prezzo;
    voci.push({ k: 'registro', t: `Imposta di registro al ${Math.round(aliq * 100)}% ${rendita > 0 ? 'sul valore catastale' : 'sul prezzo'}`, v: Math.max(base * aliq, A.registro.minimo), fonte: true });
    voci.push({ k: 'ipotecaria', t: 'Imposta ipotecaria (fissa)', v: A.fisseRegistro.ipotecaria, fonte: true });
    voci.push({ k: 'catastale', t: 'Imposta catastale (fissa)', v: A.fisseRegistro.catastale, fonte: true });
  }
  if (mutuo > 0) voci.push({ k: 'sostitutiva', t: `Imposta sostitutiva sul mutuo (${prima ? '0,25%' : '2%'})`, v: mutuo * (prima ? A.sostitutiva.primaCasa : A.sostitutiva.altre), fonte: true });
  const provvigione = prezzo * (provvigionePerc / 100);
  if (provvigione > 0) voci.push({ k: 'agenzia', t: 'Provvigione dell\'agenzia, IVA 22% compresa', v: provvigione * (1 + A.ivaProvvigione) });
  if (notaio > 0) voci.push({ k: 'notaio', t: 'Notaio per la compravendita (tuo preventivo)', v: notaio });
  if (notaioMutuo > 0) voci.push({ k: 'notaioMutuo', t: 'Notaio per il mutuo (tuo preventivo)', v: notaioMutuo });
  if (istruttoria > 0) voci.push({ k: 'istruttoria', t: 'Istruttoria e perizia della banca (dal PIES)', v: istruttoria });
  const totale = voci.reduce((s, x) => s + x.v, 0);
  const imposte = voci.filter((x) => x.fonte).reduce((s, x) => s + x.v, 0);
  const detrAgenzia = prima && provvigione > 0 ? Math.min(provvigione * (1 + A.ivaProvvigione), A.detrazioneAgenzia.tetto) * A.detrazioneAgenzia.aliquota : 0;
  return { voci, totale, imposte, base, detrAgenzia, prima };
}
