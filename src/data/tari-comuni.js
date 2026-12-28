// Tariffe TARI domestiche deliberate dai singoli Comuni, per calcolare l'importo con i metri quadri e
// le persone di casa (motore: src/lib/tari-comune.js). Si aggiunge un Comune solo dopo aver aperto la
// delibera o l'allegato tariffario ufficiale, mai da siti terzi. Verificato il 28 dicembre 2026.
//
// tariffe: [persone, quota fissa €/m², quota variabile €/anno]; l'ultima riga vale per "6 o più".
// tefa: tributo provinciale, frazione da aggiungere. tefaFonte: 'atto' se è scritto nella delibera del
// Comune, 'legge' se la delibera non lo indica e usiamo il 5% del d.lgs. 504/1992, art. 19.
// Napoli non ha le tariffe 2026: sul sito del Comune non le abbiamo trovate. Ha solo le scadenze.

export const VERIFICA_TARI_COMUNI = '28 dicembre 2026';

// Componenti perequative nazionali per utenza: UR1 0,10 €, UR2 1,50 €, UR3 6,00 € (ARERA, delibere
// 386/2023 e 133/2025, richiamate nella delibera TARI 2026 di Rimini).
export const PEREQUATIVE = 7.6;

export const TARI_COMUNI = {
  torino: {
    anno: 2026, tefa: 0.05, tefaFonte: 'atto',
    tariffe: [[1, 1.29228, 56.73674], [2, 1.51843, 152.47996], [3, 1.69613, 182.26676], [4, 1.84151, 192.90489], [5, 1.98689, 239.00348], [6, 2.09995, 290.77575]],
    // Alloggi fino a 80 m² con 5 o più persone: tariffa agevolata nella stessa tabella.
    piccole: { maxMq: 80, tariffe: [[5, 1.78820, 215.10313], [6, 1.88996, 261.69818]] },
    atto: 'deliberazione n. 397 del 20 luglio 2026',
    lettura: (c) => `A Torino il salto più grande è tra una e due persone: a parità di metri, 70 m², si passa da ${c(70, 1)} a ${c(70, 2)} euro. La quarta persona invece aggiunge poco: ${c(100, 4)} euro in 100 m², contro i ${c(100, 3)} di una famiglia di tre. Con cinque o più persone in una casa fino a 80 m² la tabella del Comune ha tariffe più basse, già comprese nel calcolo.`,
    scadenze: [
      ['30 maggio, 30 giugno, 30 luglio, 30 settembre 2026', 'Quattro rate di acconto, pari al 55% della TARI calcolata con le tariffe 2025. In alternativa, tutto entro il 30 giugno.'],
      ['16 dicembre 2026', 'Saldo con le tariffe 2026, tolto quanto già versato.'],
    ],
    casi: [
      ['Casa tenuta a disposizione, senza residenti', 'La quota variabile è ridotta del 20%. Se non dichiari quante persone la usano, il Comune ne conta due.'],
      ['Pensionati residenti all\'estero', 'Con una pensione in convenzione internazionale con l\'Italia la TARI scende di due terzi, per una sola casa non affittata né data in comodato.'],
      ['Fabbricati rurali usati come abitazione', 'Quota variabile ridotta del 10%.'],
      ['ISEE basso', 'Il regolamento prevede un\'agevolazione comunale per l\'abitazione principale, che si aggiunge al bonus nazionale del 25%. Percentuali e termine per la domanda sono fissati ogni anno dal Comune: qui non li riportiamo perché non abbiamo letto l\'atto che li contiene.'],
    ],
    fonti: [
      { t: 'Città di Torino, tariffe TARI 2026 (deliberazione n. 397 del 20 luglio 2026)', url: 'https://www.comune.torino.it/media/12106' },
      { t: 'Città di Torino, scadenze TARI 2026', url: 'https://www.comune.torino.it/schede-informative/scadenze-tari' },
      { t: 'Città di Torino, modalità di calcolo TARI', url: 'https://www.comune.torino.it/schede-informative/modalita-calcolo-tari' },
      { t: 'Città di Torino, regolamento TARI n. 371, artt. 14, 16 e 17', url: 'https://www.comune.torino.it/media/11951' },
    ],
  },
  genova: {
    anno: 2026, tefa: 0.03, tefaFonte: 'atto',
    tariffe: [[1, 2.04, 81.84], [2, 2.40, 187.06], [3, 2.68, 245.51], [4, 2.91, 280.59], [5, 3.14, 374.12], [6, 3.32, 409.19]],
    atto: 'proposta della Giunta al Consiglio comunale n. 36/2026, discussa il 28 luglio 2026',
    lettura: (c) => `A Genova pesano sia i metri sia le persone. Chi vive da solo in 50 m² paga ${c(50, 1)} euro, una coppia nella stessa casa ${c(50, 2)}. Per una famiglia di tre persone passare da 80 a 100 m² costa ${c(100, 3) - c(80, 3)} euro in più l'anno. Il tributo provinciale è al 3%, meno del 5% previsto dalla legge quando la Provincia non decide altro.`,
    scadenze: [
      ['16 dicembre 2026', 'Saldo in un\'unica scadenza per le case. Gli avvisi sono stati distribuiti da fine novembre.'],
    ],
    casi: [
      ['Rifiuti portati alle isole ecologiche', '10 euro di sconto con almeno 10 punti raccolti nell\'anno, 20 euro da 18 punti in su.'],
      ['Compostaggio domestico', 'Con un giardino o un terrazzo di almeno 15 m²: 10 euro di sconto se vivi solo, 15 negli altri casi. L\'autocertificazione va presentata entro il 31 marzo.'],
      ['Casa a disposizione o senza residenti', 'Il Comune conta due persone, salvo diversa dichiarazione documentata.'],
      ['Affitti turistici non imprenditoriali', 'Il Comune conta sei persone, salvo diversa dichiarazione.'],
      ['Residenza o dimora all\'estero per più di sei mesi l\'anno', 'Tariffa ridotta del 30% a richiesta, se nessun altro vive nella casa.'],
      ['Grave disagio economico', 'Il Comune può pagare tutta o parte della TARI se la somma degli ISEE di chi abita la casa non supera 15.000 euro, uno dei residenti è assistito in modo permanente dal Comune e non ci sono altri immobili. La domanda si presenta dal 1° gennaio al 28 febbraio.'],
    ],
    avviso: 'Il documento che abbiamo letto è la proposta di deliberazione con le tariffe, non l\'atto finale approvato. Applicando queste tariffe alla famiglia tipo si ottiene l\'importo rilevato da Cittadinanzattiva.',
    fonti: [
      { t: 'Comune di Genova, proposta n. 36/2026, determinazione delle tariffe TARI 2026 (allegati A, B e tariffe)', url: 'https://www.comune.genova.it/sites/default/files/2026-07/PGC_36_2026_DETERMINAZIONE%20TARIFFE%20TARI.pdf' },
      { t: 'Comune di Genova, saldo TARI 2026, avviso del 10 novembre 2026', url: 'https://www.comune.genova.it/novita/avvisi/saldo-tari-2026' },
      { t: 'Comune di Genova, regolamento TARI 2026, artt. 19 e 21', url: 'https://smart.comune.genova.it/system/files/regolamenti/regolamento%20TARI%202026%20con%20link_.pdf' },
    ],
  },
  roma: {
    anno: 2026, tefa: 0.05, tefaFonte: 'legge',
    tariffe: [[1, 2.65889, 18.82105], [2, 3.46579, 33.87789], [3, 3.49652, 39.52421], [4, 3.52194, 41.40631], [5, 3.55415, 54.58105], [6, 3.57719, 63.99158]],
    atto: 'deliberazione dell\'Assemblea Capitolina n. 121/2026',
    lettura: (c) => `A Roma contano soprattutto i metri quadri. In 80 m² una famiglia di due persone paga ${c(80, 2)} euro e una di cinque ${c(80, 5)}: tre persone in più valgono ${c(80, 5) - c(80, 2)} euro. Per la stessa famiglia di due, passare da 80 a 120 m² ne costa ${c(120, 2) - c(80, 2)}. Per questo conviene controllare che la superficie scritta sull'avviso sia quella giusta.`,
    scadenze: [
      ['31 marzo, 31 maggio, 31 agosto, 30 novembre 2026', 'Quattro rate di acconto, calcolate con le tariffe dell\'anno prima. Chi paga in un\'unica soluzione lo fa entro la prima rata.'],
      ['28 febbraio 2027', 'Il regolamento fissa la prima rata di ogni anno al 28 febbraio; lo spostamento al 31 marzo valeva solo per il 2026.'],
      ['Conguaglio 2026', 'La differenza tra tariffe 2026 e acconto arriva con la prima bollettazione ordinaria successiva.'],
    ],
    casi: [
      ['ISEE fino a 6.500 euro', 'Esenzione totale per l\'abitazione principale, senza debiti TARI pendenti. La domanda si presenta entro il 28 febbraio dell\'anno per cui la chiedi; una volta concessa vale anche dopo, se hai un ISEE ordinario valido a quella data.'],
      ['Casa a disposizione, senza residenti', 'Il Comune conta tre persone, salvo prova contraria.'],
      ['Residenza o dimora all\'estero per più di sei mesi l\'anno', 'Quota variabile ridotta del 50%. A Roma la quota variabile è bassa, quindi lo sconto sul totale è piccolo.'],
      ['Pensionati residenti all\'estero', 'Con una pensione in convenzione internazionale con l\'Italia la TARI scende di due terzi, per una sola casa non affittata né data in comodato.'],
      ['Compostaggio domestico', 'Quota variabile ridotta del 30% per i residenti con un\'area verde di uso esclusivo. L\'impegno si dichiara dal 1° ottobre al 30 novembre per l\'anno dopo.'],
    ],
    fonti: [
      { t: 'Roma Capitale, deliberazione dell\'Assemblea Capitolina n. 121/2026, tariffe TARI 2026', url: 'https://www.comune.roma.it/web-resources/cms/documents/Deliberazione_Assemblea_Capitolina_121_2026.pdf' },
      { t: 'Roma Capitale, regolamento TARI (deliberazione dell\'Assemblea Capitolina n. 315 del 9 dicembre 2025), artt. 12, 13, 18 e 22', url: 'https://www.comune.roma.it/web-resources/cms/documents/Assemblea_Capitolina_315_2025.pdf' },
    ],
  },
  pesaro: {
    anno: 2026, tefa: 0.05, tefaFonte: 'legge',
    tariffe: [[1, 1.088, 89.278], [2, 1.189, 151.768], [3, 1.290, 160.704], [4, 1.391, 223.194], [5, 1.480, 258.907], [6, 1.555, 303.546]],
    atto: 'delibera del Consiglio comunale n. 54 del 28 luglio 2026',
    lettura: (c) => `A Pesaro contano più le persone dei metri. In 100 m² una famiglia di tre paga ${c(100, 3)} euro, una di quattro ${c(100, 4)}. Aggiungere 20 m² alla casa di una famiglia di tre costa invece ${c(120, 3) - c(100, 3)} euro l'anno.`,
    scadenze: [
      ['16 giugno, 16 agosto, 16 ottobre 2026', 'Tre rate di acconto. In alternativa, tutto entro il 16 giugno.'],
      ['16 dicembre 2026', 'Saldo, con un secondo avviso inviato dopo l\'approvazione delle tariffe. Se l\'avviso arriva tardi vale la data stampata sul bollettino PagoPA.'],
    ],
    casi: [
      ['Seconda casa o casa a disposizione', 'Il numero di persone dipende dalla superficie: una fino a 35 m², due fino a 50, tre fino a 65, quattro fino a 80, cinque fino a 95, sei oltre. Una seconda casa di 100 m² paga quindi come una famiglia di sei persone.'],
      ['Rifiuti portati ai centri di raccolta', 'Sconto in base al materiale consegnato, fino a coprire tutta la quota variabile. I valori sono nella delibera delle tariffe.'],
      ['Pensionati residenti all\'estero', 'Con una pensione in convenzione internazionale con l\'Italia la TARI scende di due terzi, per una sola casa non affittata né data in comodato.'],
    ],
    fonti: [
      { t: 'Comune di Pesaro, determinazione della tariffa rifiuti 2026 (delibera del Consiglio comunale n. 54 del 28 luglio 2026)', url: 'https://www.comune.pesaro.pu.it/fileadmin/user_upload/COMUNE_PESARO/AREE_TEMATICHE/TRIBUTI/Pagine/TARI/2026/TARIFFE_2026.pdf' },
      { t: 'Comune di Pesaro, scadenze per il pagamento', url: 'https://www.comune.pesaro.pu.it/tributilocali/tari-trasparenza-gestione-rifiuti/scadenze-per-il-pagamento/' },
      { t: 'Comune di Pesaro, regolamento TARI 2026, artt. 22 e 24', url: 'https://www.comune.pesaro.pu.it/fileadmin/user_upload/COMUNE_PESARO/AREE_TEMATICHE/TRIBUTI/Pagine/TARI/2025/Regolamento_Tari_2026.pdf' },
    ],
  },
  rimini: {
    anno: 2026, tefa: 0.05, tefaFonte: 'atto',
    tariffe: [[1, 2.234, 27.403], [2, 2.284, 58.296], [3, 2.326, 72.027], [4, 2.355, 89.175], [5, 2.387, 99.489], [6, 2.415, 116.616]],
    atto: 'delibera del Consiglio comunale n. 31 del 28 luglio 2026',
    lettura: (c) => `A Rimini la TARI dipende quasi tutta dai metri quadri. Una persona sola in 100 m² paga ${c(100, 1)} euro, una famiglia di quattro nella stessa casa ${c(100, 4)}. Chi vive solo in 50 m² ne paga ${c(50, 1)}. Le tariffe 2026 sono uguali a quelle del 2025: il Comune ha coperto l'aumento dei costi con le somme recuperate dall'evasione.`,
    scadenze: [
      ['31 luglio 2026', 'Acconto, pari all\'80% del tributo. La data era il 30 giugno ed è stata spostata per il solo 2026.'],
      ['16 dicembre 2026', 'Saldo, con le componenti nazionali e l\'eventuale conguaglio.'],
    ],
    casi: [
      ['Pensionati oltre 60 anni e invalidi dal 74%, ISEE fino a 13.000 euro', 'Riduzione del 90% per chi è solo, con il coniuge pensionato o con figli minori di 16 anni a carico, con domanda al bando comunale e fino a esaurimento dei fondi.'],
      ['Famiglie con ISEE fino a 9.000 euro', 'Riduzione del 90% con lo stesso bando.'],
      ['Chi ha perso il lavoro o è in cassa integrazione, ISEE fino a 25.000 euro', 'Riduzione del 90% con lo stesso bando, alle condizioni indicate dal Comune.'],
      ['Quando si fa domanda', 'Il bando si apre l\'anno prima. Quello per la TARI 2027 è rimasto aperto dal 7 aprile al 30 ottobre 2026 ed è chiuso; le graduatorie provvisorie escono dal 15 al 28 marzo 2027.'],
    ],
    fonti: [
      { t: 'Comune di Rimini, tariffe TARI 2026, allegato C alla delibera n. 31 del 28 luglio 2026', url: 'https://www.comune.rimini.it/system/files/2026-10/TariffeTARI_2026.pdf' },
      { t: 'Comune di Rimini, delibera del Consiglio comunale n. 31 del 28 luglio 2026 (scadenze, tributo provinciale, componenti nazionali)', url: 'https://www.comune.rimini.it/system/files/2026-10/dlc_Delibera_30-07-2026_09-15-08.pdf' },
      { t: 'Comune di Rimini, tariffe invariate per il 2026, 8 luglio 2026', url: 'https://www.comune.rimini.it/novita/notizie/tari-il-2026-restano-invariate-le-tariffe' },
      { t: 'Comune di Rimini, bando riduzioni TARI 2027', url: 'https://www.comune.rimini.it/system/files/2026-03/BANDO%20tari%202027_0.pdf' },
    ],
  },
  napoli: {
    anno: 2026,
    scadenze: [
      ['30 settembre, 30 ottobre, 30 novembre 2026', 'Tre rate di acconto, pari al 75% della TARI calcolata con le tariffe 2025. In alternativa, tutto entro il 15 ottobre.'],
      ['16 febbraio 2027', 'Saldo con le tariffe 2026. Arriva un secondo avviso di pagamento.'],
    ],
    casi: [
      ['Avviso non arrivato o sbagliato', 'A Napoli la TARI è in autoliquidazione: va pagata alle scadenze anche se l\'avviso non arriva. Il Comune ha un simulatore di calcolo e la stampa degli F24 sul portale dei tributi.'],
      ['Bonus sociale rifiuti', 'Lo sconto nazionale del 25% sulla TARI 2026 viene riconosciuto nel 2027.'],
    ],
    fonti: [
      { t: 'Comune di Napoli, TARI 2026, pagina aggiornata il 2 ottobre 2026', url: 'https://www.comune.napoli.it/articolo_tematico/tributi-locali/tari-tassa-sui-rifiuti/tari-2026/' },
    ],
  },
};

export const COMUNI_CON_TARIFFE = Object.keys(TARI_COMUNI).filter((k) => TARI_COMUNI[k].tariffe);
