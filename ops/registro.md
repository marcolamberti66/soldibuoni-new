# Registro degli agenti

Memoria condivisa delle esecuzioni programmate. Ogni agente lo legge all'inizio (dal branch della PR
aperta degli agenti, se c'è, altrimenti da `main`) e lo aggiorna alla fine nello stesso branch.

## Calendario delle fonti

| Voce | File | Valore attuale | Prossimo dato atteso | Dove |
| --- | --- | --- | --- | --- |
| Gas, prezzo vulnerabili | `src/data/energia.js` (GAS) | novembre 2026, 1,7901 €/Smc (comunicato del 2 dicembre 2026) | dicembre 2026, entro i primi 2 giorni lavorativi di gennaio 2027 | comunicati stampa ARERA |
| Luce, prezzo vulnerabili | `src/data/energia.js` (LUCE) e `src/data/stima-casa.js` (LUCE_TRIMESTRI) | ottobre a dicembre 2026, 0,4343 €/kWh | gennaio a marzo 2027, fine dicembre 2026 | comunicati stampa ARERA |
| Tassi medi mutui | `src/data/tassi.js` | Facile.it, 17 novembre 2026 | metà dicembre 2026 | news mutui Facile.it |
| Euribor e Eurirs | `src/data/tassi.js` | fixing 10 e 11 novembre 2026 | con i tassi medi | pagine Euribor ed Eurirs |
| Decisioni BCE | guida mutuo fisso o variabile e una notizia per decisione | 29 ottobre 2026, tassi invariati (depositi 2,50%) | riunione del 16 e 17 dicembre 2026 | ecb.europa.eu, comunicati in italiano su bancaditalia.it |
| Spesa delle famiglie | `src/data/energia.js` (ISTAT) | anno 2025, pubblicato 8 ottobre 2026 | anno 2026, ottobre 2027 | istat.it |
| TARI capoluoghi | `src/data/tari-2025.js` | Dossier Rifiuti 2025, novembre 2025 | edizione 2026: il 7 dicembre non è sul sito di Cittadinanzattiva (sezione Rifiuti e comunicati controllati); il Sole 24 Ore del 6 dicembre 2026 la cita (344 € nel 2026, più 1,8% sui 338 € del 2025, 107 capoluoghi) senza link. Ricontrollare giovedì 10 dicembre | cittadinanzattiva.it |
| Prezzi casa per città | `src/data/prezzi-casa.js` (generato da `scripts/omi/converti.mjs`) | quotazioni OMI, primo semestre 2026 (pubblicate il 16 ottobre 2026), 20 comuni | secondo semestre 2026, atteso verso metà marzo 2027 (i comunicati degli anni scorsi: 15 marzo 2023, 15 marzo 2024, 15 ottobre 2024, 16 ottobre 2026) | comunicati stampa Agenzia delle Entrate; procedura in `ops/AGENTI.md`, sezione OMI |
| Bonus casa e detrazioni | guide 730 e detrazioni | legge 199/2025; DDL Bilancio 2027 | legge di bilancio 2027, entro il 31 dicembre 2026: aggiornare a gennaio | Normattiva, Gazzetta Ufficiale |

## Notizie: da scrivere

Fatti con fonte e data attesa. Il lunedì aggiunge, il giovedì pubblica e toglie.
- Gas, prezzo vulnerabili di dicembre 2026 (ARERA, entro il 5 gennaio 2027).
- BCE, decisione del 17 dicembre 2026 (seguito di `bce-tassi-fermi-ottobre-2026`).
- Luce, prezzo vulnerabili da gennaio a marzo 2027 (ARERA, fine dicembre 2026).
- Legge di bilancio 2027: cosa cambia per bonus casa, detrazioni e casa (Gazzetta Ufficiale, entro il 31 dicembre 2026).
- Canone TV: scadenza del 31 gennaio 2027 per la dichiarazione di non detenzione (pubblicare a metà gennaio).
- TARI: Rapporto 2026 di Cittadinanzattiva. Il Sole 24 Ore (6 dicembre 2026) lo cita con 344 € di media; si scrive solo quando il comunicato o il PDF è su cittadinanzattiva.it, e insieme si aggiorna `src/data/tari-2025.js`. Attenzione: il Sole riporta 338 € per il 2025, il comunicato 2025 diceva 340 €; usare i valori del nuovo comunicato e dire che il dato 2025 è stato rivisto, se lo è.

## Notizie: pubblicate

- 2026-11-30: cambio fornitore luce in un giorno; saldo IMU 16 dicembre; BCE tassi fermi il 29 ottobre; prezzo luce da ottobre a dicembre 2026.
- 2026-12-03: gas, prezzo di riferimento di novembre 2026 (179,01 c€/Smc, più 1,2%).

## Contenuti: coda

Proposte in ordine di priorità. L'agente ne sceglie una per giovedì e aggiorna l'elenco.
Scritte il 30 novembre 2026: bonus sociale, bolletta dell'acqua, reclamo bolletta, accensione del
riscaldamento, canone RAI. Scritta il 3 dicembre 2026: riscaldamento centralizzato (`/guida/riscaldamento-centralizzato`).
1. Spese di manutenzione tra inquilino e proprietario
2. Assicurazione casa: quando è obbligatoria e cosa copre
3. Voltura e subentro di luce e gas: costi e tempi
4. Potenza del contatore della luce: quando aumentarla e quanto costa
5. Riscaldamento: zone climatiche dei capoluoghi (serve la tabella del DPR 412/1993 da fonte primaria)

## Legale

- Ultimo commit controllato: c28de1c (main al 2 dicembre 2026, PR da 26 a 34 controllate il 3 dicembre)
- Rotazione delle pagine esistenti (due a settimana, in quest'ordine): privacy, termini, chi-siamo,
  tari (classifica e pagine città), affitto-vs-mutuo, mutuo, calcolo-stipendio, controlla-bolletta,
  poi le guide in ordine alfabetico
- Punti aperti:
  - Titolare del trattamento non identificato nell'informativa (GDPR art. 13; d.lgs. 70/2003, art. 7). Decisione del proprietario del 9 dicembre: rimandata a quando il sito avrà utenti o prima di comunicati e promozione. Non va riproposta ogni settimana e non blocca le PR.
  - Classifica TARI ripresa per intero dal dossier Cittadinanzattiva: richiesta di permesso preparata il 30 novembre, da inviare dal proprietario. Finché non c'è risposta resta "da sistemare", non bloccante.
  - Procedura per le violazioni dei dati: scritta il 30 novembre in `ops/VIOLAZIONI.md`.
  - Rotazione: privacy e termini controllati il 3 dicembre 2026; prossime chi-siamo e tari (classifica e pagine città).
  - Risolto il 9 dicembre: base giuridica dei contatti del registro aggiunta all'informativa (§4), etichetta `legale-bloccante` tolta su indicazione del proprietario.
  - Da sistemare: periodo di conservazione dei log di Netlify nell'informativa (§2.10), da ricavare dal DPA di Netlify.
  - Da sistemare (non bloccante): nessuna dichiarazione sui testi preparati con l'IA; l'esenzione dell'AI Act (art. 50, par. 4) richiede un responsabile editoriale identificato, quindi dipende dal titolare. Testo da AI Act da riverificare su EUR-Lex (non raggiunto il 3 dicembre).
  - Codice del consumo, art. 133, c. 1-bis (d.lgs. 176/2026, contratti dal 31 luglio 2026): dopo una riparazione la responsabilità del venditore si estende una volta di 12 mesi. Verificato su Normattiva il 3 dicembre; testo del registro della casa aggiornato.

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

- Export mensile di Search Console (prestazioni e indicizzazione) da caricare nella sessione, finché gli agenti non hanno accesso diretto.
- Facile.it (tassi mutui e costi casa) non risponde agli agenti (503 e timeout): i quattro link non sono stati verificati il 30 novembre. Se a metà dicembre resta così, i tassi medi non si potranno aggiornare in automatico.
- `/casa`: dal 1° dicembre ha un h1 statico; resta da decidere se deve stare nei risultati di ricerca (raccomandazione: sì).

## Qualità: ultimo controllo

- 2026-12-07: build del branch (con `main` del 6 dicembre) di 507 pagine, controllo SEO ok, nessun titolo o description duplicato o mancante tra le 397 pagine indicizzabili, JSON-LD valido ovunque. 25 pagine e l'app `/casa` (casa di prova; Oggi, Conti, Pratiche, Le tue case, Registro) aperte con Playwright in locale e online: stato 200, nessun errore in console. Online 404 solo per le due pagine della PR 35 non ancora pubblicata (atteso); in locale /tari/<città> segnala un 404 dell'iframe `/widget/tari/<città>` senza `.html`, solo per il server locale (online 200). robots.txt e sitemap-index.xml 200. Bundle JS 1,4 MB (`sync` 255 kB, `CasaApp` 226 kB); nessuna immagine sopra 200 kB. Link esterni: 73, 67 rispondono dal terminale; agenziaentrate.gov.it e finanze.gov.it 403 solo dal terminale (dal browser 200); i 4 link Facile.it non verificabili (503 e timeout, come il 30 novembre).
- 2026-11-30: 400 pagine nella build, nessun link interno rotto, nessun titolo o description mancante o duplicato, JSON-LD valido ovunque. 17 pagine principali e l'app `/casa` (casa di prova) aperte con Playwright in locale e su soldibuoni.it: stato 200, nessun errore in console. robots.txt e sitemap-index.xml presenti. Bundle JS 1,2 MB in totale, il più grande `sync` 250 kB; nessuna immagine sopra 200 kB. Link esterni: 41, una fonte sparita (Teleborsa su borsaitaliana.it, sostituita con il PDF ARERA); 403 da agenziaentrate.gov.it solo dal terminale (dal browser 200).

## Diario

- 2026-11-29: impostata la gestione programmata (lunedì Dati e Qualità, giovedì Contenuti, Legale e rapporto).
- 2026-11-30 (lunedì): Dati: BCE del 29 ottobre (tassi invariati) aggiunta alla guida mutuo fisso o variabile; Dossier Rifiuti 2026 non ancora uscito; prezzi idealista di ottobre non leggibili, valori lasciati a settembre. Gas, luce, tassi medi ed Euribor non ancora in scadenza. Qualità: sostituita una fonte sparita nella guida bolletta luce media; nessun altro errore. Revisione indipendente: entrambe le modifiche confermate sulle fonti.
- 2026-11-30 (sessione con il proprietario): `ops/CONTESTO.md` e `ops/VIOLAZIONI.md` aggiunti; fonte TARI collegata al comunicato Cittadinanzattiva del 24 novembre 2025 (dati verificati: media 340 €, 2024 329 €, Nord 290 €, Sud 385 €, Catania 602 €, Cremona 196 €); copie dei DPA salvate tra i file privati del progetto; branch aggiornato con `main`.
- 2026-11-30: prezzi casa passati da idealista alle quotazioni OMI dell'Agenzia delle Entrate (licenza CC-BY 4.0, scaricabili senza credenziali dal servizio pubblico GEOPOI). Rimesse online le 12 città ritirate, ora 20. Script in `scripts/omi/`, dati grezzi in `ops/omi/`.
- 2026-11-30 (sessione con il proprietario): guide e notizie separate. Le 15 guide esistenti erano tutte formative e restano agli stessi URL (nessun redirect); nuova sezione `/notizie` con 4 notizie; 5 guide nuove (bonus sociale, bolletta acqua, reclamo bolletta, accensione riscaldamento, canone RAI); regole e agente Notizie in `ops/AGENTI.md`.
- 2026-12-01 (sessione con il proprietario, audit): 9 deploy di produzione in 18 ore tra il 30 novembre e il 1° dicembre (135 crediti), raggruppabili in 3; da ora al massimo un deploy al giorno. Guide e notizie erano sparite dall'app con la PR 27 (seconda volta): aggiunto `scripts/controllo-seo.mjs` alla build. Il branch `agenti/setup` della PR 15 già pubblicata faceva leggere file vecchi: cancellato, regola in `ops/AGENTI.md` cambiata (conta la PR aperta, non il branch). /mutuo pubblicava testi del vecchio sito senza fonti (`src/data.js`, eliminato). Limite di deducibilità della previdenza complementare 5.300 € dal 2026 (d.lgs. 252/2005, art. 8, c. 4, verificato su Normattiva). Codice del consumo art. 133 verificato su Normattiva: nel testo in vigore non c'è più il termine di due mesi per la denuncia del difetto; prescrizione 26 mesi (c. 3). Il punto "prezzi idealista di ottobre" è superato dalle quotazioni OMI.
- 2026-12-03 (giovedì): Contenuti: guida nuova sul riscaldamento centralizzato (d.lgs. 102/2014 art. 9 e 16, art. 1118 c.c., l. 10/1991, l. 392/1978, tutti letti su Normattiva), link da spese condominiali, bolletta gas, accensione riscaldamento e dagli hub. Notizie: gas di novembre (ARERA, 2 dicembre), con GAS aggiornato in `src/data/energia.js`. Revisione indipendente: numeri confermati, 11 formulazioni corrette. Legale: PR 26 a 34 e rotazione privacy e termini; un bloccante (base giuridica dei contatti del registro), corretti termini (funzioni nuove, lettere, disdette), diritto di limitazione nell'informativa, testo della garanzia nel registro.
- 2026-12-07 (lunedì): branch aggiornato con `main` (PR 36 e 37; conflitto solo in `ops/CONTESTO.md`, tenute entrambe le righe). Dati: nessuna voce del calendario in scadenza tranne TARI; Rapporto 2026 Cittadinanzattiva non trovato sulla fonte primaria (solo Sole 24 Ore del 6 dicembre, 344 €): valore lasciato com'è. Facile.it ancora irraggiungibile: i tassi medi di metà dicembre rischiano di non potersi aggiornare. Qualità: nessun errore, nessuna correzione necessaria. Nessun numero cambiato, quindi nessuna revisione indipendente da fare.

## Crescita

- 2026-12-09: il proprietario ha spostato la priorità sulla crescita: controllo legale leggero, agente Crescita il giovedì (SEO sulle pagine con impressioni, bozze di post su Typefully). Prossimo lavoro: pagine e strumenti sui mutui, tema con più ricerche.
- Social set di SoldiBuoni su Typefully: nessuno (il 9 dicembre l'unico account collegato è La View, 366918, da non usare). Finché il proprietario non collega un account di SoldiBuoni, le bozze si scrivono qui.
- Bozze del 9 dicembre 2026, saldo IMU (fonti: legge 160/2019, art. 1, c. 762; notizia `/notizie/saldo-imu-16-dicembre-2026`):
  1. «Saldo IMU entro mercoledì 16 dicembre. Paga chi ha una seconda casa, una casa in affitto o un'abitazione principale A/1, A/8 o A/9. Si usano le aliquote 2026 che il tuo Comune ha pubblicato entro il 28 ottobre, meno quanto versato a giugno. Calcolo e codici F24: https://soldibuoni.it/notizie/saldo-imu-16-dicembre-2026 (la redazione)»
  2. «L'acconto IMU di giugno si calcola con le aliquote dell'anno prima, il saldo di dicembre con quelle nuove. Se il Comune ha cambiato un'aliquota, tutta la differenza dell'anno finisce nella rata del 16 dicembre. Come si calcola, con un esempio: https://soldibuoni.it/guida/imu»
  3. «Codici F24 per il saldo IMU del 16 dicembre: 3918 per seconde case e altri fabbricati, 3912 per l'abitazione principale di lusso (A/1, A/8, A/9). Se paghi in ritardo c'è il ravvedimento operoso, con sanzione ridotta. Promemoria della scadenza nell'app: https://soldibuoni.it/casa»
