# Registro degli agenti

Memoria condivisa delle esecuzioni programmate. Ogni agente lo legge all'inizio (dal branch della PR
aperta degli agenti, se c'è, altrimenti da `main`) e lo aggiorna alla fine nello stesso branch.

## Calendario delle fonti

| Voce | File | Valore attuale | Prossimo dato atteso | Dove |
| --- | --- | --- | --- | --- |
| Gas, prezzo vulnerabili | `src/data/energia.js` (GAS) | novembre 2026, 1,7901 €/Smc (comunicato del 2 dicembre 2026) | dicembre 2026, entro i primi 2 giorni lavorativi di gennaio 2027 | comunicati stampa ARERA |
| Luce, prezzo vulnerabili | `src/data/energia.js` (LUCE) e `src/data/stima-casa.js` (LUCE_TRIMESTRI) | ottobre a dicembre 2026, 0,4343 €/kWh | gennaio a marzo 2027, fine dicembre 2026 | comunicati stampa ARERA |
| Tassi medi mutui | `src/data/tassi-bce.json` (da `scripts/tassi/scarica.mjs`) | statistiche BCE (MIR, dati Banca d'Italia), ottobre 2026 provvisorio, serie aggiornata il 2 dicembre 2026, scaricata il 9 dicembre; il 14 dicembre l'API dà ancora ottobre come ultimo mese | novembre 2026, verso inizio gennaio 2027 | data-api.ecb.europa.eu; procedura in `ops/AGENTI.md` |
| Decisioni BCE | guida mutuo fisso o variabile e una notizia per decisione | 29 ottobre 2026, tassi invariati (depositi 2,50%) | riunione del 16 e 17 dicembre 2026 | ecb.europa.eu, comunicati in italiano su bancaditalia.it |
| Spesa delle famiglie | `src/data/energia.js` (ISTAT) | anno 2025, pubblicato 8 ottobre 2026 | anno 2026, ottobre 2027 | istat.it |
| TARI capoluoghi | `src/data/tari.js` (era `tari-2025.js`) | Rapporto Rifiuti 2026 di Cittadinanzattiva, comunicato del 7 dicembre 2026: media 344 € (2025 rivisto a 338 €, più 1,8%), 107 capoluoghi; Andria, Barletta e Trani non rilevati, Treviso senza importo. Aggiornato il 14 dicembre 2026 | edizione 2027, verso fine novembre o inizio dicembre 2027 (edizioni: 24 novembre 2025, 7 dicembre 2026). Il sito di Cittadinanzattiva risponde dalla shell (`curl`): archivio comunicati, dossier PDF e zip dei comunicati regionali | cittadinanzattiva.it, comunicati e "Rapporti, osservatori e indagini" |
| Prezzi casa per città | `src/data/prezzi-casa.js` (generato da `scripts/omi/converti.mjs`) | quotazioni OMI, primo semestre 2026 (pubblicate il 16 ottobre 2026), 20 comuni | secondo semestre 2026, atteso verso metà marzo 2027 (i comunicati degli anni scorsi: 15 marzo 2023, 15 marzo 2024, 15 ottobre 2024, 16 ottobre 2026) | comunicati stampa Agenzia delle Entrate; procedura in `ops/AGENTI.md`, sezione OMI |
| Bonus casa e detrazioni | guide 730 e detrazioni | legge 199/2025; DDL Bilancio 2027 | legge di bilancio 2027, entro il 31 dicembre 2026: aggiornare a gennaio | Normattiva, Gazzetta Ufficiale |

## Notizie: da scrivere

Fatti con fonte e data attesa. Il lunedì aggiunge, il giovedì pubblica e toglie.
- Gas, prezzo vulnerabili di dicembre 2026 (ARERA, entro il 5 gennaio 2027).
- BCE, decisione del 17 dicembre 2026 (seguito di `bce-tassi-fermi-ottobre-2026`). Annunciata alle 14:15 del 17 dicembre, dopo l'esecuzione del giovedì (partita alle 6:51): da scrivere nella prossima esecuzione o in una sessione dedicata, dal comunicato in italiano su bancaditalia.it.
- Luce, prezzo vulnerabili da gennaio a marzo 2027 (ARERA, fine dicembre 2026).
- Legge di bilancio 2027: cosa cambia per bonus casa, detrazioni e casa (Gazzetta Ufficiale, entro il 31 dicembre 2026). Al 10 dicembre il DDL è ancora all'esame della commissione Bilancio della Camera (votazioni dal 3 dicembre, secondo pmi.it del 4 dicembre): si scrive solo dopo la pubblicazione in Gazzetta.
- Tassi dei mutui di novembre 2026 (statistiche BCE, inizio gennaio 2027): seguito di `tassi-mutui-ottobre-2026`.
- Canone TV: scadenza del 31 gennaio 2027 per la dichiarazione di non detenzione (pubblicare a metà gennaio).

## Notizie: pubblicate

- 2026-11-30: cambio fornitore luce in un giorno; saldo IMU 16 dicembre; BCE tassi fermi il 29 ottobre; prezzo luce da ottobre a dicembre 2026.
- 2026-12-03: gas, prezzo di riferimento di novembre 2026 (179,01 c€/Smc, più 1,2%).
- 2026-12-10: tassi dei mutui di ottobre 2026 (fisso oltre 10 anni 3,75%, variabile 3,48%, TAEG 4,16%, dati provvisori BCE del 2 dicembre).
- 2026-12-17: TARI 2026, 344 euro in media, più 1,8% sul 2025 (Cittadinanzattiva, 7 dicembre 2026), `/notizie/tari-2026-cittadinanzattiva`. Nessun comunicato ARERA della settimana con effetti su chi paga (dal 3 al 16 dicembre solo nomine e note istituzionali).

## Contenuti: coda

Proposte in ordine di priorità. L'agente ne sceglie una per giovedì e aggiorna l'elenco.
Scritte il 30 novembre 2026: bonus sociale, bolletta dell'acqua, reclamo bolletta, accensione del
riscaldamento, canone RAI. Scritta il 3 dicembre 2026: riscaldamento centralizzato (`/guida/riscaldamento-centralizzato`). Scritta il 10 dicembre 2026:
manutenzione della casa in affitto (`/guida/manutenzione-casa-affitto`, artt. 1575 a 1609 c.c. e l. 392/1978 art. 9, letti su Normattiva). Scritta il 17 dicembre 2026:
surroga del mutuo (`/guida/surroga-mutuo`, TUB art. 120-quater, c.c. art. 1202, d.l. 7/2007 art. 8 c. 4-bis, DPR 601/1973 art. 15, letti su Normattiva con `curl`; il fetch web di Normattiva non funziona senza approvazione).
1. Assicurazione casa: quando è obbligatoria e cosa copre
2. Voltura e subentro di luce e gas: costi e tempi
3. Potenza del contatore della luce: quando aumentarla e quanto costa
4. Caldaia: controlli e manutenzione obbligatori e chi li paga in affitto (DPR 74/2013; la definizione di responsabile dell'impianto non è stata trovata il 10 dicembre, va letta da fonte primaria)
5. Riscaldamento: zone climatiche dei capoluoghi (serve la tabella del DPR 412/1993 da fonte primaria)
6. Mutuo: guide sulle ricerche con impressioni (spese del mutuo e assicurazioni richieste, estinzione anticipata; la surroga è fatta il 17 dicembre), per la priorità crescita

## Legale

- Ultimo commit controllato: 8ef51a6 (main al 17 dicembre 2026: PR 41, pagina `/app-spese-casa`; controllata il 17 dicembre con la PR aperta degli agenti del 14 e 17 dicembre: nessun bloccante, nessun segreto; corrette tre risposte di `/app-spese-casa` non allineate all'app e all'informativa: account necessario, lettura dei documenti presso Anthropic fino a 30 giorni, divisione a quote). Prima: 48d9d7e (main al 9 dicembre 2026, PR 35 a 39 controllate il 10 dicembre: migrazioni 9, 10 e 11 con RLS e permessi corretti, nessun segreto, informativa copre visite, soggiorni, import CSV e statistiche aggregate; termini aggiornati con più case e rendimento)
- Rotazione delle pagine esistenti (due a settimana, in quest'ordine): privacy, termini, chi-siamo,
  tari (classifica e pagine città), affitto-vs-mutuo, mutuo, calcolo-stipendio, controlla-bolletta,
  poi le guide in ordine alfabetico
- Punti aperti:
  - Titolare del trattamento non identificato nell'informativa (GDPR art. 13; d.lgs. 70/2003, art. 7). Decisione del proprietario del 9 dicembre: rimandata a quando il sito avrà utenti o prima di comunicati e promozione. Non va riproposta ogni settimana e non blocca le PR.
  - Classifica TARI ripresa per intero dal dossier Cittadinanzattiva: richiesta di permesso preparata il 30 novembre, da inviare dal proprietario. Finché non c'è risposta resta "da sistemare", non bloccante.
  - Procedura per le violazioni dei dati: scritta il 30 novembre in `ops/VIOLAZIONI.md`.
  - Rotazione: sospesa dal 9 dicembre per decisione del proprietario (ultime controllate: privacy e termini il 3 dicembre; prossime chi-siamo e tari quando si riattiva).
  - Risolto il 9 dicembre: base giuridica dei contatti del registro aggiunta all'informativa (§4), etichetta `legale-bloccante` tolta su indicazione del proprietario.
  - Da sistemare: periodo di conservazione dei log di Netlify nell'informativa (§2.10), da ricavare dal DPA di Netlify.
  - Da sistemare (non bloccante): nessuna dichiarazione sui testi preparati con l'IA; l'esenzione dell'AI Act (art. 50, par. 4) richiede un responsabile editoriale identificato, quindi dipende dal titolare. Testo da AI Act da riverificare su EUR-Lex (non raggiunto il 3 dicembre).
  - Codice del consumo, art. 133, c. 1-bis (d.lgs. 176/2026, contratti dal 31 luglio 2026): dopo una riparazione la responsabilità del venditore si estende una volta di 12 mesi. Verificato su Normattiva il 3 dicembre; testo del registro della casa aggiornato.

### Legale: per più avanti

Punti non bloccanti, da non riproporre ogni settimana.
- (10 dicembre) L'informativa (§5) dice 24 mesi per eventi e pagine viste, ma nessuna migrazione cancella le righe vecchie di `visite` ed `eventi`: serve una cancellazione periodica o un testo diverso (GDPR art. 5, par. 1, lett. e).
- (10 dicembre) §2.7 "non registriamo indirizzi IP": vero per la tabella `visite`, ma la chiamata arriva a Supabase, che può tenerlo nei log tecnici; aggiungere un rimando ai log del fornitore (GDPR art. 13).
- (10 dicembre) §2.6 ter "impronta cifrata" del codice di prenotazione: è un hash, non una cifratura; precisione di testo.
- (17 dicembre) `/app-spese-casa` e home: quando cambiano le funzioni dell'app (account, lettura dei documenti, Dividi), le FAQ commerciali vanno riallineate al codice e all'informativa (Codice del consumo, art. 21).
- (17 dicembre) Pagine `/mutuo/stipendio-*`: il title "Fino a X € in 30 anni" non dice che è una stima; lead e fonte lo dicono. Se si accorcia il lead, tenere "circa" o "stima" vicino alla cifra.
- (10 dicembre, tecnico) In `soggiorni` la policy di inserimento non impone `user_id = auth.uid()`: un client può scrivere una riga con lo `user_id` di un altro account (nessun dato diventa visibile ad altri). Aggiungere la condizione nel `with check`.

## Search Console (letto dal proprietario o in sessione con browser; gli agenti cloud non vi accedono)

Rilevazione del 30 novembre 2026, ultimi 28 giorni (1 a 28 novembre):
- 12 clic, 5.170 impressioni, CTR 0,2%, posizione media 12,2.
- Query principali: stipendio netto da RAL ("ral 20000 netto", "quanti sono 26000 euro lordi") e mutuo per importo ("mutuo 200 mila euro", "mutuo 50000 euro"). Nessuna query sulle spese di casa tra le prime dieci.
- Indicizzazione: 122 pagine indicizzate, 407 no (177 reindirizzamenti, 174 scansionate ma non indicizzate, 56 rilevate ma non indicizzate).
- Sitemap: /sitemap-index.xml letta il 27 novembre (407 URL); /sitemap-0.xml vecchia, non esiste più (errore atteso).
- Il tag di verifica `google-site-verification` in src/layouts/Layout.astro non va rimosso.

Dettaglio letto in sessione con Chrome il 30 novembre 2026 (PR 18):
- Dei 174 "scansionate ma non indicizzate", 138 sono vecchi URL con la barra finale (già 301 verso l'URL senza barra, scansionati da luglio a metà novembre); i 36 veri sono 32 mutuo per importo e durata, 2 stipendio, 2 affitto vs mutuo.
- Delle 122 indicizzate, 103 sono ancora versioni con la barra: la migrazione dei segnali è in corso, non cambiare di nuovo il formato degli URL.
- Tra le 56 "rilevate ma non indicizzate" ci sono le pagine principali /mutuo, /calcolo-stipendio, /affitto-vs-mutuo, /guida: prima della PR 18 non collegavano le pagine per importo.
- Query su 3 mesi: con importo e durata posizione 6 a 12; con il solo importo ("mutuo 50000") posizione 75, da qui le pagine /mutuo/{importo}-euro della PR 18.
- Dopo il deploy della PR 18: in Search Console avviare "Convalida correzione" su "Pagina scansionata, ma attualmente non indicizzata" e rimuovere la sitemap vecchia /sitemap-0.xml (azioni del proprietario o in sessione con browser). Prossima lettura utile: metà gennaio 2027.

Conseguenze per gli agenti: le pagine stipendio e mutuo per importo sono quelle che portano traffico e vanno tenute corrette per prime; le pagine "scansionate ma non indicizzate" indicano contenuti giudicati deboli o duplicati (probabilmente le pagine per importo e per città): rafforzarle o ridurle.

## Da decidere (per il proprietario)

- (14 dicembre) TARI: le pagine `/tari/andria`, `/tari/barletta`, `/tari/trani` (e i widget) sono tolte perché il rapporto 2026 non le rileva, con 301 verso `/tari`. Alternativa: tenerle con il dato 2025 dichiarato. Un widget già incorporato altrove per queste città mostrerebbe la pagina `/tari` intera nel riquadro: si può fare un widget "dato non disponibile".
- (14 dicembre) TARI, classifica a pari merito: a parità di importo le città hanno posizioni diverse (Fermo 103ª, Trento 104ª, entrambe 222 €; Sondrio "tra le dieci più economiche", Cuneo e La Spezia con gli stessi 247 € no, mentre il rapporto le mette pari al decimo posto). Correzione possibile in `src/pages/tari/[citta].astro` e nel widget: posizione uguale per importi uguali.
- Export mensile di Search Console (prestazioni e indicizzazione) da caricare nella sessione, finché gli agenti non hanno accesso diretto.
- Facile.it (costi casa) non risponde agli agenti (503 e timeout). Per i tassi dei mutui il problema è superato: dal 9 dicembre si usano le statistiche BCE (PR 39).
- `/casa`: dal 1° dicembre ha un h1 statico; resta da decidere se deve stare nei risultati di ricerca (raccomandazione: sì).

## Qualità: ultimo controllo

- 2026-12-14: build del branch (da `main` del 13 dicembre) di 531 pagine (537 prima, meno 6 pagine TARI e widget di Andria, Barletta e Trani), 421 URL in sitemap (minimo 420), controllo SEO ok; nessun titolo o description duplicato o mancante tra le 421 pagine indicizzabili, JSON-LD valido ovunque. 25 pagine e `/casa` (casa di prova) aperte con Playwright in locale, 24 online: stato 200, un h1, nessun errore in console (in locale solo il 404 noto dell'iframe `/widget/tari/<città>` senza `.html`, online 200). robots.txt e sitemap-index.xml 200. Link esterni: 92, tutti 200 (Normattiva legge 10/1991 lenta, 200 al secondo tentativo; agenziaentrate.gov.it ora risponde anche dal terminale). Bundle JS 1,5 MB (`sync` 249 kB, `CasaApp` 220 kB); nessuna immagine sopra 200 kB.
- 2026-12-07: build del branch (con `main` del 6 dicembre) di 507 pagine, controllo SEO ok, nessun titolo o description duplicato o mancante tra le 397 pagine indicizzabili, JSON-LD valido ovunque. 25 pagine e l'app `/casa` (casa di prova; Oggi, Conti, Pratiche, Le tue case, Registro) aperte con Playwright in locale e online: stato 200, nessun errore in console. Online 404 solo per le due pagine della PR 35 non ancora pubblicata (atteso); in locale /tari/<città> segnala un 404 dell'iframe `/widget/tari/<città>` senza `.html`, solo per il server locale (online 200). robots.txt e sitemap-index.xml 200. Bundle JS 1,4 MB (`sync` 255 kB, `CasaApp` 226 kB); nessuna immagine sopra 200 kB. Link esterni: 73, 67 rispondono dal terminale; agenziaentrate.gov.it e finanze.gov.it 403 solo dal terminale (dal browser 200); i 4 link Facile.it non verificabili (503 e timeout, come il 30 novembre).
- 2026-11-30: 400 pagine nella build, nessun link interno rotto, nessun titolo o description mancante o duplicato, JSON-LD valido ovunque. 17 pagine principali e l'app `/casa` (casa di prova) aperte con Playwright in locale e su soldibuoni.it: stato 200, nessun errore in console. robots.txt e sitemap-index.xml presenti. Bundle JS 1,2 MB in totale, il più grande `sync` 250 kB; nessuna immagine sopra 200 kB. Link esterni: 41, una fonte sparita (Teleborsa su borsaitaliana.it, sostituita con il PDF ARERA); 403 da agenziaentrate.gov.it solo dal terminale (dal browser 200).

## Diario

- 2026-12-17 (giovedì): PR degli agenti aperta (43, `agenti/2026-12-14`, allineata a `main` 8ef51a6), lavoro aggiunto lì. Notizie: TARI 2026 (Cittadinanzattiva, 7 dicembre), link dalla guida TARI; BCE del 17 dicembre non ancora annunciata all'ora dell'esecuzione; nessun comunicato ARERA utile. Contenuti: guida nuova sulla surroga del mutuo, link da `/mutuo`, `/tassi-mutui`, guida fisso o variabile e pagine mutuo per importo e durata. Crescita: SEO delle pagine mutuo per importo e durata e mutuo per stipendio; tre testi di post nel registro (Typefully ha ancora solo La View). Revisione indipendente: numeri confermati su comunicati Cittadinanzattiva 2025 e 2026, dossier, comunicati regionali, Normattiva e dati BCE; 15 correzioni (imposte della surroga precisate sul 4-bis, "perizia" tolta, indennizzo solo per ritardo della vecchia banca, decorrenza dei 30 giorni, rinegoziazione solo con accordo, fonti con data del dato 2025 e di Treviso, "TAN dalla media" nelle description, title della notizia). Legale: nessun bloccante. Build 533 pagine, controllo SEO ok, 423 URL in sitemap; 15 pagine aperte con Playwright: 200, un h1, JSON-LD valido, nessun errore in console. Nota: il link alla notizia nella guida TARI è scritto a mano: con il rapporto 2027 va cambiato.
- 2026-12-14 (lunedì): nessuna PR degli agenti aperta, branch `agenti/2026-12-14` da `main` (8ef51a6). Dati: TARI aggiornata al Rapporto Rifiuti 2026 di Cittadinanzattiva (7 dicembre 2026; la ricerca web del 10 dicembre non lo trovava, l'archivio dei comunicati letto con `curl` sì): 107 capoluoghi dall'appendice del dossier, ricontrollati sui 20 comunicati regionali; per Trento e Bolzano il dossier ha una tabella impaginata male, valori dal comunicato del Trentino-Alto Adige; 14 importi 2025 rivisti dal rapporto. `src/data/tari-2025.js` diventa `src/data/tari.js` con anno, medie e capoluoghi letti dalle pagine (l'anno prossimo si cambia solo il file dati). Tassi BCE: ancora ottobre. Gas, luce, BCE, OMI e legge di bilancio non ancora in scadenza. Qualità: nessun errore. Revisione indipendente: 107 righe, medie e conteggi confermati; corretti un intervallo TARI scritto a mano in `/costi-casa`, due esempi da 340 €, la frase su Treviso, le date `aggiornato` e i lastmod della sitemap.
- 2026-11-29: impostata la gestione programmata (lunedì Dati e Qualità, giovedì Contenuti, Legale e rapporto).
- 2026-11-30 (lunedì): Dati: BCE del 29 ottobre (tassi invariati) aggiunta alla guida mutuo fisso o variabile; Dossier Rifiuti 2026 non ancora uscito; prezzi idealista di ottobre non leggibili, valori lasciati a settembre. Gas, luce, tassi medi ed Euribor non ancora in scadenza. Qualità: sostituita una fonte sparita nella guida bolletta luce media; nessun altro errore. Revisione indipendente: entrambe le modifiche confermate sulle fonti.
- 2026-11-30 (sessione con il proprietario): `ops/CONTESTO.md` e `ops/VIOLAZIONI.md` aggiunti; fonte TARI collegata al comunicato Cittadinanzattiva del 24 novembre 2025 (dati verificati: media 340 €, 2024 329 €, Nord 290 €, Sud 385 €, Catania 602 €, Cremona 196 €); copie dei DPA salvate tra i file privati del progetto; branch aggiornato con `main`.
- 2026-11-30: prezzi casa passati da idealista alle quotazioni OMI dell'Agenzia delle Entrate (licenza CC-BY 4.0, scaricabili senza credenziali dal servizio pubblico GEOPOI). Rimesse online le 12 città ritirate, ora 20. Script in `scripts/omi/`, dati grezzi in `ops/omi/`.
- 2026-11-30 (sessione con il proprietario): guide e notizie separate. Le 15 guide esistenti erano tutte formative e restano agli stessi URL (nessun redirect); nuova sezione `/notizie` con 4 notizie; 5 guide nuove (bonus sociale, bolletta acqua, reclamo bolletta, accensione riscaldamento, canone RAI); regole e agente Notizie in `ops/AGENTI.md`.
- 2026-12-01 (sessione con il proprietario, audit): 9 deploy di produzione in 18 ore tra il 30 novembre e il 1° dicembre (135 crediti), raggruppabili in 3; da ora al massimo un deploy al giorno. Guide e notizie erano sparite dall'app con la PR 27 (seconda volta): aggiunto `scripts/controllo-seo.mjs` alla build. Il branch `agenti/setup` della PR 15 già pubblicata faceva leggere file vecchi: cancellato, regola in `ops/AGENTI.md` cambiata (conta la PR aperta, non il branch). /mutuo pubblicava testi del vecchio sito senza fonti (`src/data.js`, eliminato). Limite di deducibilità della previdenza complementare 5.300 € dal 2026 (d.lgs. 252/2005, art. 8, c. 4, verificato su Normattiva). Codice del consumo art. 133 verificato su Normattiva: nel testo in vigore non c'è più il termine di due mesi per la denuncia del difetto; prescrizione 26 mesi (c. 3). Il punto "prezzi idealista di ottobre" è superato dalle quotazioni OMI.
- 2026-12-03 (giovedì): Contenuti: guida nuova sul riscaldamento centralizzato (d.lgs. 102/2014 art. 9 e 16, art. 1118 c.c., l. 10/1991, l. 392/1978, tutti letti su Normattiva), link da spese condominiali, bolletta gas, accensione riscaldamento e dagli hub. Notizie: gas di novembre (ARERA, 2 dicembre), con GAS aggiornato in `src/data/energia.js`. Revisione indipendente: numeri confermati, 11 formulazioni corrette. Legale: PR 26 a 34 e rotazione privacy e termini; un bloccante (base giuridica dei contatti del registro), corretti termini (funzioni nuove, lettere, disdette), diritto di limitazione nell'informativa, testo della garanzia nel registro.
- 2026-12-10 (giovedì): nessuna PR aperta, branch `agenti/2026-12-10` da `main` (48d9d7e). Notizie: tassi dei mutui di ottobre 2026 (BCE, 2 dicembre); nessun comunicato ARERA della settimana con effetti su chi paga, legge di bilancio non ancora approvata, rapporto TARI 2026 non trovato sulla fonte primaria. Contenuti: guida nuova manutenzione in affitto, link da spese condominiali. Crescita: title, description, h1 e primo paragrafo delle pagine stipendio per RAL e mutuo per importo; tre testi di post nel registro (nessun social set di SoldiBuoni su Typefully). Revisione indipendente: numeri confermati su API BCE e Normattiva, 6 correzioni (rata annua 375 €, frase sulle offerte tolta, art. 1588, description della guida, differenza di rata calcolata sui valori arrotondati, due post). Legale: nessun bloccante, termini aggiornati, quattro punti in "Legale: per più avanti". Build 536 pagine e controllo SEO ok; 14 pagine aperte con Playwright: 200, un h1, JSON-LD valido, nessun errore in console.
- 2026-12-07 (lunedì): branch aggiornato con `main` (PR 36 e 37; conflitto solo in `ops/CONTESTO.md`, tenute entrambe le righe). Dati: nessuna voce del calendario in scadenza tranne TARI; Rapporto 2026 Cittadinanzattiva non trovato sulla fonte primaria (solo Sole 24 Ore del 6 dicembre, 344 €): valore lasciato com'è. Facile.it ancora irraggiungibile: i tassi medi di metà dicembre rischiano di non potersi aggiornare. Qualità: nessun errore, nessuna correzione necessaria. Nessun numero cambiato, quindi nessuna revisione indipendente da fare.

## Crescita

- 2026-12-09: il proprietario ha spostato la priorità sulla crescita: controllo legale leggero, agente Crescita il giovedì (SEO sulle pagine con impressioni, bozze di post su Typefully). Prossimo lavoro: pagine e strumenti sui mutui, tema con più ricerche.
- Social set di SoldiBuoni su Typefully: nessuno (il 9 e il 10 dicembre l'unico account collegato è La View, 366918, da non usare). Finché il proprietario non collega un account di SoldiBuoni, le bozze si scrivono qui.
- Bozze del 9 dicembre 2026, saldo IMU (fonti: legge 160/2019, art. 1, c. 762; notizia `/notizie/saldo-imu-16-dicembre-2026`):
  1. «Saldo IMU entro mercoledì 16 dicembre. Paga chi ha una seconda casa, una casa in affitto o un'abitazione principale A/1, A/8 o A/9. Si usano le aliquote 2026 che il tuo Comune ha pubblicato entro il 28 ottobre, meno quanto versato a giugno. Calcolo e codici F24: https://soldibuoni.it/notizie/saldo-imu-16-dicembre-2026 (la redazione)»
  2. «L'acconto IMU di giugno si calcola con le aliquote dell'anno prima, il saldo di dicembre con quelle nuove. Se il Comune ha cambiato un'aliquota, tutta la differenza dell'anno finisce nella rata del 16 dicembre. Come si calcola, con un esempio: https://soldibuoni.it/guida/imu»
  3. «Codici F24 per il saldo IMU del 16 dicembre: 3918 per seconde case e altri fabbricati, 3912 per l'abitazione principale di lusso (A/1, A/8, A/9). Se paghi in ritardo c'è il ravvedimento operoso, con sanzione ridotta. Promemoria della scadenza nell'app: https://soldibuoni.it/casa»
- 2026-12-10, pagine toccate per la SEO (misurare dalla lettura di Search Console di metà gennaio 2027, confronto con le 4 settimane prima del deploy):
  - `/calcolo-stipendio/<RAL>-euro-lordi` (47 pagine, modello `[lordo].astro`): title con "RAL" ("RAL 26.000 euro lordi: quanti sono netti? 1.614 € al mese (2026)"), description con netto a 13 e 14 mensilità e addizionali, h1 "RAL di X euro lordi: quanti sono netti al mese", nuovo primo paragrafo con la risposta e la convenzione dichiarata.
  - `/mutuo/<importo>-euro` (25 pagine, modello `[slug].astro`, solo pagine per importo): title "Mutuo 200.000 euro: rata da 919 € al mese, interessi e stipendio", description con la forma "200 mila euro" e le rate a 30 e 20 anni, h1 "Mutuo di X euro: rata, interessi e stipendio", lead con la RAL necessaria a 30 anni.
- Testi dei post del 10 dicembre 2026 (da caricare su Typefully quando c'è l'account di SoldiBuoni; verificati dal revisore):
  1. «Nei nuovi mutui per la casa firmati in Italia a ottobre 2026 il tasso fisso medio oltre 10 anni è stato del 3,75%, contro il 3,35% di ottobre 2025 (Banca d'Italia, statistiche BCE, dati provvisori pubblicati il 2 dicembre). Su 150.000 euro in 25 anni sono circa 31 euro di rata in più al mese (nostro calcolo). https://soldibuoni.it/notizie/tassi-mutui-ottobre-2026 (la redazione)»
  2. «Saldo IMU entro mercoledì 16 dicembre. Si calcola con le aliquote 2026 del tuo Comune pubblicate sul sito del Dipartimento delle Finanze, meno l'acconto di giugno (legge 160/2019, art. 1, c. 762). Codici F24: 3918 per seconde case e altri fabbricati, 3912 per l'abitazione principale A/1, A/8 e A/9. Guida e calcolo: https://soldibuoni.it/guida/imu (la redazione)»
  3. «In una casa in affitto paghi la piccola manutenzione dovuta all'uso; le altre riparazioni spettano al proprietario, anche quelle per vecchiaia degli impianti (codice civile, artt. 1576 e 1609). Se i lavori del proprietario durano più di 20 giorni e più di un sesto della durata dell'affitto, hai diritto a una riduzione del canone (art. 1584). https://soldibuoni.it/guida/manutenzione-casa-affitto (la redazione)»
- 2026-12-17, pagine toccate per la SEO (misurare dalla lettura di Search Console di metà gennaio 2027, confronto con le 4 settimane prima del deploy):
  - `/mutuo/<importo>-euro-<durata>-anni` (125 pagine, ramo `durata` di `[slug].astro`): title "Mutuo 150.000 euro in 25 anni: rata 766 € al mese, interessi e stipendio", description con la forma "150 mila euro", interessi totali e "TAN dalla media" del mese, h1 "Mutuo di X € in Y anni: rata, interessi e stipendio", lead con la RAL necessaria; link alla guida sulla surroga.
  - `/mutuo/stipendio-<netto>-euro` (23 pagine): title nella forma della domanda ("Quanto mutuo con 1.500 euro di stipendio? Fino a 97.000 € in 30 anni"), description con l'importo senza punto ("1500 euro") e la RAL, h1 "Quanto mutuo con uno stipendio di X € netti?".
  - `/mutuo/<importo>-euro`: link a `/tassi-mutui` sotto la tabella; description con "TAN dalla media".
  - Nuova guida `/guida/surroga-mutuo` (ricerca "surroga mutuo"), collegata da `/mutuo`, `/tassi-mutui` e dalle pagine per importo e durata.
- Testi dei post del 17 dicembre 2026 (da caricare su Typefully quando c'è l'account di SoldiBuoni; verificati dal revisore; da pubblicare solo dopo il deploy, perché i link 1 e 2 portano a pagine nuove):
  1. «TARI 2026: una famiglia di tre persone in una casa di 100 m² paga in media 344 euro l'anno nei capoluoghi, l'1,8% in più del 2025 (Cittadinanzattiva, rapporto del 7 dicembre 2026). Catania è la più cara con 602 euro, Isernia la meno cara con 213. La tua città: https://soldibuoni.it/tari (la redazione)»
  2. «Se un'altra banca ti offre un tasso più basso di quello del tuo mutuo, con la surroga puoi spostarlo senza penali, spese di istruttoria o accertamenti catastali e senza imposta sostitutiva (Testo unico bancario, art. 120-quater; d.l. 7/2007, art. 8). Deve chiudersi entro 30 giorni lavorativi: se la vecchia banca ritarda, ti deve l'1% del finanziamento per ogni mese o frazione di mese di ritardo. https://soldibuoni.it/guida/surroga-mutuo (la redazione)»
  3. «Con 1.500 euro netti al mese e una rata che non supera il 30% dello stipendio (nostra convenzione prudente), puoi sostenere un mutuo di circa 97.000 euro in 30 anni a tasso fisso, 76.000 in 20 anni (nostro calcolo con il tasso medio dei nuovi mutui di ottobre 2026, dati provvisori, statistiche BCE, dati Banca d'Italia). Il calcolo per il tuo stipendio: https://soldibuoni.it/mutuo/stipendio-1500-euro (la redazione)»
- 2026-12-17: Typefully controllato di nuovo: l'unico social set è La View (366918), non usato. Nessuna bozza creata.
- Idee per la settimana del 24 dicembre: notizia sulla decisione BCE del 17 dicembre; notizia sul prezzo della luce da gennaio a marzo 2027 se ARERA lo pubblica entro il 31 dicembre; guida "spese del mutuo" (TAEG, PIES, assicurazioni) dalla coda; dati delle visite: il proprietario può riportare qui le pagine più viste da /statistiche.
- Idee della settimana precedente: link dalle pagine mutuo per importo alla notizia sui tassi e a `/tassi-mutui`; stesse modifiche di title e primo paragrafo sulle pagine mutuo per importo e durata e su `/mutuo/stipendio-<netto>-euro` se Search Console mostra impressioni; notizia sulla decisione BCE del 17 dicembre il giorno dopo (esecuzione del giovedì 17 o sessione dedicata); dati delle visite: gli agenti cloud non leggono /statistiche (serve l'accesso amministratore), il proprietario può riportare qui le pagine più viste.
