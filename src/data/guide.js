// Elenco unico delle guide: alimenta indice, "leggi anche", home e footer.
export const GUIDE = [
  { slug: '730-casa', eb: '730', t: 'Il 730 di chi ha una casa', d: 'Interessi del mutuo, affitto, lavori e mobili: le detrazioni per le spese 2026 e cosa conservare.', tema: 'casa', hub: 'tasse-casa' },
  { slug: 'bolletta-luce-media', eb: 'Luce', t: 'Quanto costa la luce al mese', d: 'Il prezzo ARERA di fine 2026, la spesa per consumo e come confrontare la tua bolletta.', tema: 'bollette', hub: 'bollette' },
  { slug: 'dividere-spese-casa', eb: 'Spese condivise', t: 'Come dividere le spese di casa', d: 'Parti uguali, in proporzione al reddito o per uso: tre metodi per coinquilini e coppie, e come pareggiare.', tema: 'casa', hub: 'famiglia' },
  { slug: 'costi-casa', eb: 'Casa', t: 'Tutte le spese fisse di una casa', d: 'Le sette spese fisse con la loro cadenza e come riportarle a un costo mensile.', tema: 'casa', hub: 'costi-casa' },
  { slug: 'spese-condominiali', eb: 'Condominio', t: 'Spese condominiali: come si dividono', d: 'Millesimi, spese ordinarie e straordinarie, cosa paga l\'inquilino e cosa il proprietario.', tema: 'casa', hub: 'costi-casa' },
  { slug: 'imu', eb: 'Tributi', t: 'IMU: chi la paga, quando e quanto', d: 'Prima casa, seconda casa, scadenze del 16 giugno e 16 dicembre, come si calcola.', tema: 'casa', hub: 'tasse-casa' },
  { slug: 'affitti-brevi', eb: 'Affitti brevi', t: 'Affitti brevi: tasse e quanto rendono', d: 'Cedolare al 21% su una casa e al 26% sulle altre, sul lordo con le commissioni; ritenuta del 21%, limite di due appartamenti e simulatore contro l\'affitto lungo.', tema: 'casa', hub: 'tasse-casa' },
  { slug: 'detrazione-interessi-mutuo', eb: 'Mutuo', t: 'Detrazione degli interessi del mutuo', d: 'Il 19% fino a 4.000 euro di interessi l\'anno: requisiti, spese detraibili, cointestatari.', tema: 'mutuo', hub: 'tasse-casa' },
  { slug: 'bolletta-luce', eb: 'Luce', t: 'Come leggere la bolletta della luce', d: 'Le quattro voci del totale, prezzo fisso o variabile, fasce orarie, cosa controllare.', tema: 'bollette', hub: 'bollette' },
  { slug: 'bolletta-gas', eb: 'Gas', t: 'Come leggere la bolletta del gas', d: 'Smc, scaglioni IVA, riscaldamento autonomo o centralizzato, letture stimate.', tema: 'bollette', hub: 'bollette' },
  { slug: 'conguaglio-bolletta', eb: 'Bollette', t: 'Conguaglio in bolletta: cos\'è e cosa fare', d: 'Perché arriva, come evitarlo con l\'autolettura, rateizzazione e prescrizione.', tema: 'bollette', hub: 'bollette' },
  { slug: 'tari', eb: 'Tributi', t: 'TARI: chi la paga e come si calcola', d: 'Quota fissa e variabile, scadenze comunali, riduzioni e il nuovo bonus del 25% con ISEE basso.', tema: 'casa', hub: 'tasse-casa' },
  { slug: 'mutuo-fisso-o-variabile', eb: 'Mutuo', t: 'Mutuo fisso o variabile: quale conviene', d: 'I tassi medi dei nuovi mutui, quanto cambia la rata, il tasso di pareggio e quando il variabile conviene.', tema: 'mutuo', hub: 'mutuo' },
  { slug: 'surroga-mutuo', eb: 'Mutuo', t: 'Surroga del mutuo: come funziona e quanto costa', d: 'Spostare il mutuo in un\'altra banca senza penali, spese né imposta sostitutiva: 30 giorni lavorativi, indennizzo dell\'1% per ogni mese di ritardo e un esempio di calcolo.', tema: 'mutuo', hub: 'mutuo' },
  { slug: 'spese-mutuo', eb: 'Mutuo', t: 'Spese del mutuo: cosa paghi oltre agli interessi', d: 'Istruttoria, perizia, notaio, imposta sostitutiva dello 0,25% o del 2%, assicurazioni e TAEG: quale polizza puoi scegliere tu, i 7 giorni per confrontare le offerte e l\'estinzione senza penali.', tema: 'mutuo', hub: 'mutuo' },
  { slug: 'autolettura-contatore', eb: 'Bollette', t: 'Autolettura del contatore luce e gas', d: 'Quali cifre leggere, quando serve e come evita i conguagli.', tema: 'bollette', hub: 'bollette' },
  { slug: 'cambiare-fornitore-luce-gas', eb: 'Bollette', t: 'Cambiare fornitore di luce e gas', d: 'Gratuito e senza interruzioni: cosa serve, il cambio della luce in un giorno dal 1° dicembre 2026, come valutare un\'offerta.', tema: 'bollette', hub: 'bollette' },
  { slug: 'internet-telefono', eb: 'Internet e telefono', t: 'Internet e telefono: quando finisce la promozione', d: 'Canone promozionale e di listino, attivazione, modem a rate e quando conviene cambiare.', tema: 'bollette', hub: 'bollette' },
  { slug: 'bonus-sociale-bollette', eb: 'Bonus sociale', t: 'Il bonus sociale su luce, gas e acqua', d: 'Automatico con ISEE fino a 9.796 euro: quanto vale per ogni servizio, come si ottiene e quanto dura.', tema: 'bollette', hub: 'bollette' },
  { slug: 'reclamo-bolletta', eb: 'Reclami', t: 'Come contestare una bolletta', d: 'Reclamo scritto, risposta entro 30 giorni, indennizzo automatico e conciliazione ARERA.', tema: 'bollette', hub: 'bollette' },
  { slug: 'bolletta-acqua', eb: 'Acqua', t: 'Come leggere la bolletta dell\'acqua', d: 'Acquedotto, fognatura e depurazione, quota fissa, fasce di consumo e tariffa agevolata.', tema: 'bollette', hub: 'bollette' },
  { slug: 'riscaldamento-accensione', eb: 'Riscaldamento', t: 'Quando si accendono i termosifoni', d: 'Date e ore per zona climatica, temperatura massima di 20 gradi e deroghe dei Comuni.', tema: 'bollette', hub: 'bollette' },
  { slug: 'riscaldamento-centralizzato', eb: 'Riscaldamento', t: 'Riscaldamento centralizzato: come si divide la spesa', d: 'Almeno il 50% a consumo con i contabilizzatori, il resto per millesimi o altro criterio; lettura da remoto entro il 1° gennaio 2027 e distacco.', tema: 'casa', hub: 'costi-casa' },
  { slug: 'manutenzione-casa-affitto', eb: 'Casa in affitto', t: 'Manutenzione in affitto: chi paga le riparazioni', d: 'Piccola manutenzione dovuta all\'uso all\'inquilino, il resto al proprietario: codice civile, riparazioni urgenti, lavori lunghi e riconsegna.', tema: 'casa', hub: 'costi-casa' },
  { slug: 'trasloco-utenze', eb: 'Trasloco', t: 'Trasloco: utenze, TARI e residenza', d: 'Voltura o subentro di luce e gas, tempi e costi secondo ARERA, debiti del vecchio intestatario, TARI e canone.', tema: 'casa', hub: 'costi-casa' },
  { slug: 'canone-rai-bolletta', eb: 'Canone TV', t: 'Il canone RAI in bolletta', d: '90 euro l\'anno nella bolletta della luce: chi è esente e la dichiarazione entro il 31 gennaio.', tema: 'casa', hub: 'tasse-casa' },
];
// Pagina principale di ogni gruppo: usata nelle briciole di pane e nei link.
export const HUB = {
  bollette: { nome: 'Bollette', url: '/bollette' },
  'tasse-casa': { nome: 'Tasse sulla casa', url: '/tasse-casa' },
  'costi-casa': { nome: 'Costi della casa', url: '/costi-casa' },
  famiglia: { nome: 'Budget familiare', url: '/famiglia' },
  mutuo: { nome: 'Mutuo', url: '/mutuo' },
};
export const guida = (slug) => GUIDE.find((g) => g.slug === slug);
export const correlate = (slug, n = 3) => {
  const g = guida(slug);
  const stesse = GUIDE.filter((x) => x.slug !== slug && x.tema === g?.tema);
  const altre = GUIDE.filter((x) => x.slug !== slug && x.tema !== g?.tema);
  return [...stesse, ...altre].slice(0, n);
};
