// Scadenze della casa: un solo archivio per la pagina /scadenze-casa, i calendari .ics,
// la striscia "Questa settimana per la casa" (sito e app). Ogni data ha la regola che la fissa e la
// fonte. Verificate l'8 dicembre 2026: DPR 74/2013 art. 4 e DPR 435/2001 art. 17 letti su Normattiva;
// date del 730 e del modello Redditi dal comunicato stampa dell'Agenzia delle Entrate del 28 aprile 2026.
// Fine delle tutele graduali aggiunta il 29 dicembre 2026 (delibera ARERA 262/2026, letta quel giorno).
// Quando una scadenza cade di sabato, domenica o festivo slitta al primo giorno lavorativo
// (art. 7, comma 1, lettera h, DL 70/2011): le date qui sotto sono già quelle effettive.
// Si aggiornano ogni anno a dicembre, con la legge di bilancio e il calendario dell'Agenzia.

export const AGGIORNATO = '2026-12-08';

const L160 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2019-12-27;160';
const DPR435 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:2001-12-07;435~art17';
const DPR74 = 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:2013-04-16;74~art4';
const CANONE = 'https://www.agenziaentrate.gov.it/portale/schede/agevolazioni/canone-tv/dichiarazione-sostitutiva-canone-tv';
const ADE = 'https://www.agenziaentrate.gov.it/';

export const PROFILI = [
  { id: 'prima-casa', t: 'Proprietario della prima casa', breve: 'Prima casa', d: 'Abiti nella casa che possiedi, con o senza mutuo.' },
  { id: 'seconda-casa', t: 'Seconda casa o casa in affitto', breve: 'Seconda casa', d: 'Hai un\'altra casa, vuota, per le vacanze o affittata.' },
  { id: 'inquilino', t: 'Inquilino', breve: 'Inquilino', d: 'Vivi in affitto con un contratto registrato.' },
];

// Zone climatiche del DPR 412/1993; periodi di accensione del DPR 74/2013, art. 4, comma 2.
// La zona F non ha limiti di periodo: niente calendario.
export const ZONE = [
  { id: 'a', t: 'Zona A', ore: 6, dal: '1° dicembre', al: '15 marzo', es: 'Lampedusa, Linosa, Porto Empedocle' },
  { id: 'b', t: 'Zona B', ore: 8, dal: '1° dicembre', al: '31 marzo', es: 'Palermo, Catania, Messina, Reggio Calabria' },
  { id: 'c', t: 'Zona C', ore: 10, dal: '15 novembre', al: '31 marzo', es: 'Napoli, Bari, Cagliari, Lecce' },
  { id: 'd', t: 'Zona D', ore: 12, dal: '1° novembre', al: '15 aprile', es: 'Roma, Firenze, Genova, Ancona' },
  { id: 'e', t: 'Zona E', ore: 14, dal: '15 ottobre', al: '15 aprile', es: 'Milano, Torino, Bologna, Venezia' },
];

const TUTTI = ['prima-casa', 'seconda-casa', 'inquilino'];
const IMU = ['seconda-casa'];

// id stabile: serve come UID negli eventi .ics (se cambia, il calendario duplica l'evento).
export const SCADENZE = [
  { id: 'imu-saldo-2026', data: '2026-12-16', t: 'Saldo IMU 2026', profili: IMU, tipo: 'tasse',
    d: 'Seconda rata dell\'IMU 2026 con le aliquote deliberate dal Comune per il 2026, meno l\'acconto di giugno. La prima casa non paga, tranne le categorie A/1, A/8 e A/9.',
    regola: 'Legge 160/2019, art. 1, comma 762', fonte: L160, href: '/guida/imu#calcola' },

  { id: 'canone-tv-2027', data: '2027-01-29', t: 'Canone TV: dichiarazione entro domenica 31 gennaio', profili: TUTTI, tipo: 'bollette',
    d: 'Se in casa non c\'è un televisore, la dichiarazione di non detenzione presentata entro il 31 gennaio evita il canone di tutto il 2027 nella bolletta della luce. Va rifatta ogni anno.',
    regola: 'Agenzia delle Entrate, dichiarazione sostitutiva del canone TV', fonte: CANONE, href: '/guida/canone-rai-bolletta' },

  { id: 'tutele-graduali-2027', data: '2027-03-31', t: 'Luce: finisce il Servizio a tutele graduali', profili: TUTTI, tipo: 'bollette',
    d: 'Riguarda solo chi ha in bolletta la dicitura "Servizio a tutele graduali". Chi non sceglie un\'offerta passa dal 1° aprile a quella comunicata dal venditore a dicembre 2026; i clienti vulnerabili passano alla maggior tutela.',
    regola: 'ARERA, deliberazione 262/2026/R/eel, art. 2', fonte: 'https://www.arera.it/fileadmin/allegati/docs/26/262-2026-R-eel.pdf', href: '/notizie/fine-tutele-graduali-31-marzo-2027' },

  { id: 'imu-acconto-2027', data: '2027-06-16', t: 'Acconto IMU 2027', profili: IMU, tipo: 'tasse',
    d: 'Metà dell\'IMU dell\'anno, calcolata con le aliquote del 2026. Si paga con l\'F24. La prima casa non paga, tranne le categorie A/1, A/8 e A/9.',
    regola: 'Legge 160/2019, art. 1, comma 762', fonte: L160, href: '/guida/imu' },

  { id: 'canone-tv-semestre-2027', data: '2027-06-30', t: 'Canone TV: dichiarazione per il secondo semestre', profili: TUTTI, tipo: 'bollette',
    d: 'Chi non ha più il televisore e presenta la dichiarazione tra il 1° febbraio e il 30 giugno non paga il canone da luglio a dicembre.',
    regola: 'Agenzia delle Entrate, dichiarazione sostitutiva del canone TV', fonte: CANONE, href: '/guida/canone-rai-bolletta' },

  { id: 'imu-dichiarazione-2027', data: '2027-06-30', t: 'Dichiarazione IMU, se nel 2026 è cambiato qualcosa', profili: IMU, tipo: 'tasse',
    d: 'Serve solo per le variazioni che il Comune non può conoscere da catasto e atti notarili, per esempio un\'agevolazione nuova o un immobile diventato inagibile. Se nulla è cambiato non si presenta.',
    regola: 'Legge 160/2019, art. 1, comma 769', fonte: L160, href: '/guida/imu' },

  { id: 'saldo-acconto-giugno-2027', data: '2027-06-30', t: 'Saldo 2026 e primo acconto 2027 su affitti e cedolare secca', profili: IMU, tipo: 'tasse',
    d: 'Per chi presenta il modello Redditi: saldo delle imposte del 2026 e primo acconto del 2027, anche della cedolare secca sui canoni. Con il 730 le paga il sostituto d\'imposta in busta paga o sulla pensione.',
    regola: 'DPR 435/2001, art. 17, commi 1 e 3', fonte: DPR435, href: '/guida/affitti-brevi' },

  { id: '730-2027', data: '2027-09-30', t: 'Ultimo giorno per inviare il 730', profili: TUTTI, tipo: 'tasse',
    d: 'Nel 730 entrano gli interessi del mutuo della prima casa, la detrazione per chi è in affitto, i lavori in casa e i redditi delle case affittate. Il precompilato esce di solito a fine aprile.',
    regola: 'Agenzia delle Entrate, comunicato del 28 aprile 2026 (termine del 30 settembre); da riconfermare per il 2027', fonte: ADE, href: '/guida/730-casa' },

  { id: 'redditi-2027', data: '2027-11-02', t: 'Modello Redditi: ultimo giorno di invio', profili: IMU, tipo: 'tasse',
    d: 'Per chi non usa il 730. Il termine ordinario è il 31 ottobre: nel 2027 cade di domenica e il 1° novembre è festivo, quindi slitta a martedì 2 novembre.',
    regola: 'Agenzia delle Entrate, comunicato del 28 aprile 2026 (31 ottobre, con slittamento); da riconfermare per il 2027', fonte: ADE, href: '/guida/730-casa' },

  { id: 'acconto-novembre-2027', data: '2027-11-30', t: 'Secondo acconto 2027 su affitti e cedolare secca', profili: IMU, tipo: 'tasse',
    d: 'Seconda rata dell\'acconto per chi presenta il modello Redditi o ha la cedolare secca e non ha un sostituto d\'imposta che la trattiene.',
    regola: 'DPR 435/2001, art. 17, comma 3, lettera b', fonte: DPR435, href: '/guida/affitti-brevi' },

  { id: 'imu-saldo-2027', data: '2027-12-16', t: 'Saldo IMU 2027', profili: IMU, tipo: 'tasse',
    d: 'Seconda rata dell\'IMU 2027 con le aliquote che il Comune ha deliberato per il 2027, meno l\'acconto di giugno.',
    regola: 'Legge 160/2019, art. 1, comma 762', fonte: L160, href: '/guida/imu#calcola' },
];

// Riscaldamento: inizio e fine del periodo per zona, stagioni 2026-2027 e 2027-2028.
const MESE = { dicembre: '12', marzo: '03', novembre: '11', aprile: '04', ottobre: '10' };
const isoDa = (anno, s) => { const [g, m] = s.replace('°', '').split(' '); return `${anno}-${MESE[m]}-${String(g).padStart(2, '0')}`; };
for (const z of ZONE) {
  SCADENZE.push(
    { id: `riscaldamento-${z.id}-fine-2027`, data: isoDa(2027, z.al), t: `Riscaldamento: ultimo giorno in ${z.t.replace('Zona', 'zona')}`, profili: [`riscaldamento-${z.id}`], tipo: 'riscaldamento', zona: z.id,
      d: `In ${z.t.replace('Zona', 'zona')} gli impianti si possono accendere fino al ${z.al}, per ${z.ore} ore al giorno. Dopo, solo se il freddo lo giustifica e per metà delle ore. Il sindaco può cambiare le date con un'ordinanza.`,
      regola: 'DPR 74/2013, art. 4, commi 2 e 3', fonte: DPR74, href: '/guida/riscaldamento-accensione' },
    { id: `riscaldamento-${z.id}-inizio-2027`, data: isoDa(2027, z.dal), t: `Riscaldamento: si può accendere in ${z.t.replace('Zona', 'zona')}`, profili: [`riscaldamento-${z.id}`], tipo: 'riscaldamento', zona: z.id,
      d: `Da oggi in ${z.t.replace('Zona', 'zona')} gli impianti si possono accendere per ${z.ore} ore al giorno, fino al ${z.al} 2028. Prima della stagione conviene controllare la caldaia e leggere la prima bolletta del gas.`,
      regola: 'DPR 74/2013, art. 4, comma 2', fonte: DPR74, href: '/guida/riscaldamento-accensione' },
  );
}
SCADENZE.sort((a, b) => a.data.localeCompare(b.data) || a.t.localeCompare(b.t));

// Date che cambiano ogni volta: non entrano nei calendari come giorno fisso.
export const VARIABILI = [
  { t: 'Prezzo del gas per i clienti vulnerabili', d: 'ARERA lo pubblica ogni mese, nei primi giorni lavorativi del mese successivo.', href: '/bollette' },
  { t: 'Prezzo della luce per i clienti vulnerabili', d: 'ARERA lo aggiorna ogni tre mesi, prima dell\'inizio del trimestre.', href: '/bollette' },
  { t: '730 precompilato', d: 'L\'Agenzia delle Entrate fissa ogni anno la data di apertura: nel 2026 è stata il 30 aprile.', href: '/guida/730-casa' },
  { t: 'TARI', d: 'Rate e scadenze le decide ogni Comune: sono scritte nell\'avviso di pagamento.', href: '/tari' },
  { t: 'Rate del condominio', d: 'Le fissa l\'assemblea con il preventivo: sono nel riparto dell\'amministratore.', href: '/guida/spese-condominiali' },
];

export const perProfilo = (p) => SCADENZE.filter((s) => s.profili.includes(p));
const OGGI = () => new Date().toISOString().slice(0, 10);
// Scadenze da `da` (incluso) per `giorni` giorni, solo dei profili casa (niente riscaldamento per zona).
export function prossime(da = OGGI(), giorni = 7) {
  const fine = new Date(Date.parse(da) + giorni * 86400000).toISOString().slice(0, 10);
  return SCADENZE.filter((s) => s.tipo !== 'riscaldamento' && s.data >= da && s.data <= fine);
}
export const prossima = (da = OGGI()) => SCADENZE.find((s) => s.tipo !== 'riscaldamento' && s.data >= da) || null;

const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export function dataLunga(iso, conGiorno = true) {
  const d = new Date(iso + 'T12:00:00Z');
  return `${conGiorno ? GIORNI[d.getUTCDay()] + ' ' : ''}${d.getUTCDate() === 1 ? '1°' : d.getUTCDate()} ${MESI[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export const nomeMese = (iso) => MESI[Number(iso.slice(5, 7)) - 1];
