// Elenco unico delle notizie: alimenta l'indice /notizie, la home e la sitemap.
// Una notizia racconta un fatto datato (delibera, decisione, scadenza) e rimanda alle guide
// che spiegano l'argomento in modo stabile. La più recente va in cima.
// Campi: slug, data (pubblicazione, AAAA-MM-GG), eb (tema), t (titolo), d (sommario), guide (slug delle guide collegate).
export const NOTIZIE = [
  { slug: 'tassi-mutui-ottobre-2026', data: '2026-12-10', eb: 'Mutuo', t: 'Mutui, a ottobre il tasso fisso medio sale al 3,75%', d: "Nei nuovi mutui per la casa firmati a ottobre 2026 il fisso oltre 10 anni è al 3,75% e il variabile al 3,48%. Dati Banca d'Italia pubblicati dalla BCE il 2 dicembre.", guide: ['mutuo-fisso-o-variabile', 'detrazione-interessi-mutuo', 'costi-casa'] },
  { slug: 'prezzo-gas-novembre-2026', data: '2026-12-03', eb: 'Gas', t: 'Gas, a novembre il prezzo di riferimento è 179,01 centesimi al metro cubo', d: 'ARERA ha comunicato il prezzo per i clienti vulnerabili di novembre 2026: più 1,2% su ottobre, con la materia prima a 90,12 euro al MWh.', guide: ['bolletta-gas', 'riscaldamento-centralizzato', 'bonus-sociale-bollette'] },
  { slug: 'cambio-fornitore-luce-un-giorno', data: '2026-11-30', eb: 'Luce', t: 'Dal 1° dicembre il cambio di fornitore della luce si chiude in un giorno', d: 'La riforma ARERA entra in vigore: 24 ore per la parte tecnica, tre settimane in tutto. Per il gas restano i tempi attuali.', guide: ['cambiare-fornitore-luce-gas', 'bolletta-luce', 'bolletta-luce-media'] },
  { slug: 'saldo-imu-16-dicembre-2026', data: '2026-11-30', eb: 'IMU', t: 'Saldo IMU entro mercoledì 16 dicembre 2026', d: 'Si paga con le aliquote che il Comune ha pubblicato entro il 28 ottobre. La prima casa resta esente, salvo le categorie di lusso.', guide: ['imu', 'tari', '730-casa'] },
  { slug: 'bce-tassi-fermi-ottobre-2026', data: '2026-11-30', eb: 'Mutuo', t: 'BCE, tassi fermi al 2,50%: la prossima decisione è il 17 dicembre', d: 'Il 29 ottobre la BCE non ha toccato i tassi dopo i rialzi di giugno e settembre. Cosa significa per chi ha un mutuo variabile.', guide: ['mutuo-fisso-o-variabile', 'detrazione-interessi-mutuo', '730-casa'] },
  { slug: 'prezzo-luce-quarto-trimestre-2026', data: '2026-11-30', eb: 'Luce', t: 'Luce, da ottobre il prezzo di riferimento è 43,43 centesimi al kWh', d: 'ARERA ha fissato il prezzo per i clienti vulnerabili da ottobre a dicembre 2026: più 37,3% sul trimestre prima. Il prossimo aggiornamento a fine dicembre.', guide: ['bolletta-luce-media', 'bolletta-luce', 'bonus-sociale-bollette'] },
];
export const notizia = (slug) => NOTIZIE.find((n) => n.slug === slug);
export const dataNotizia = (d) => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
