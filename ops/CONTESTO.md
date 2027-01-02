# SoldiBuoni, contesto del progetto

Aggiornato al 30 dicembre 2026. Riassume decisioni e stato del lavoro fino a questa data.

Questo file è la fonte di contesto per ogni chat del progetto Claude "SoldiBuoni" e per gli agenti
programmati. Sostituisce il file caricato a mano tra i file del progetto. Si aggiorna con un commit
quando si chiude un lavoro importante; le modifiche solo in `ops/` non fanno ripartire la build
Netlify (vale da quando `netlify.toml` della PR 15 è in `main`). Se qualcosa nel repository o online
è cambiato rispetto a quanto scritto qui, vale quello che si trova, e va corretto qui.

## 1. Cos'è

SoldiBuoni.it è un sito di finanza personale rilanciato a novembre 2026 come gestore delle spese
della casa. È gratuito, senza affiliazioni, senza pubblicità e senza compensi da fornitori. Il
posizionamento: i comparatori di bollette guadagnano dai fornitori, SoldiBuoni no; dice quanto costa
davvero la casa, con le fonti.

Due parti, separate nella navigazione:

- **Il sito**: home con la casa disegnata e la stima dei costi per comune, 21 guide (formazione,
  `/guida`), notizie (attualità datata, `/notizie`, dal 30 novembre 2026, alimentate ogni giovedì dagli
  agenti), pagine dati
  (bollette, TARI per città, tasse sulla casa, costi casa, famiglia), strumenti (controlla bolletta,
  mutuo, affitto vs mutuo, calcolo stipendio, Dividi le spese).
- **L'app SoldiBuoni** (si chiama come il sito; "La tua casa" è solo la pagina personale) (`/casa`, installabile come PWA): account con email, cruscotto per tipo di
  spesa con andamento e calendario, lettura automatica di qualsiasi documento (bollette, rate e
  riparti del condominio, TARI, F24, piano del mutuo), spese fisse, avvisi, email del lunedì,
  notifiche push, casa condivisa, Dividi tra conviventi, esportazione e cancellazione dei dati.

Sito e app si sviluppano in parallelo: una modifica che vale per entrambi va fatta in entrambi.

Obiettivi del proprietario: prodotto usato una o due volte a settimana, pochissimo inserimento
manuale, design elegante; primo risultato su Google per le ricerche sulle spese di casa e famiglia;
anonimato della persona dietro il sito (comunicazioni esterne firmate "la redazione").

## 2. Infrastruttura

| Elemento | Valore |
| --- | --- |
| Repository | GitHub `marcolamberti66/soldibuoni-new`, branch principale `main` |
| Framework | Astro 7 (`compressHTML: true` in `astro.config.mjs`: il valore predefinito di Astro 7 attacca le parole), build statica con `build.format: 'file'`, isole React |
| Hosting | Netlify, progetto ubiquitous-naiad-bc663b. Ogni deploy di produzione costa 15 crediti; le anteprime sono gratuite. Piano Free dal 25 novembre 2026 (300 crediti al mese più quelli concessi ad aprile; se finiscono il sito si ferma, non si paga). Resta da chiedere il rimborso dell'ultima fattura Personal da 9 $ (proprietario). Regola: al massimo un deploy di produzione al giorno, con tutte le modifiche pronte; i test si fanno sulle deploy preview |
| Database e accesso | Supabase, progetto wudxegrfbjxwzuzadykh, in UE. Accesso con codice via email. Regole di sicurezza per riga su tutte le tabelle |
| Email | Brevo (UE): solo l'email del lunedì dell'app. Newsletter e promemoria auto del vecchio sito chiusi il 30 novembre 2026: 4 contatti esterni cancellati, funzioni rimosse (PR 17). Su Brevo manca l'autenticazione a due fattori (da attivare, proprietario) |
| Lettura documenti | API Anthropic via `/api/casa/estrai`; PDF lunghi (oltre 4 pagine) letti con il modello più capace. Il file non viene salvato; esclusi dati personali dall'estrazione |
| Analytics | Google Analytics solo dopo consenso (conta solo chi accetta, quindi sottostima molto); statistiche anonime d'uso dell'app in Supabase (tabella eventi); pagine viste di sito e app senza cookie in Supabase (tabella visite, migrazione 9), lette in /statistiche |
| Search Console | Proprietà attiva; tag `google-site-verification` in `src/layouts/Layout.astro`, da non rimuovere |
| Contatto pubblico | l'indirizzo già pubblicato in `Layout.astro` e `Articolo.astro` |

Note operative:

- Le richieste GitHub si fanno via REST (`gh api repos/...`); `gh pr` e GraphQL non funzionano negli
  ambienti cloud.
- Test locale: `npm run build`, poi `node dist/server/entry.mjs` sulla porta 4321, URL con `.html`;
  Playwright per i controlli.
- Un servizio esterno nuovo chiamato dal browser va aggiunto alla Content-Security-Policy in `netlify.toml`, altrimenti viene
  bloccato. In locale le intestazioni non ci sono: si provano sulla deploy preview.
- La migrazione Supabase 5 (colonna citta) è facoltativa: il codice tollera l'assenza.
- La funzione mensile `pulizia-dati` (il 1° del mese, 3:17 UTC) e l'email del lunedì richiedono la
  variabile `SUPABASE_SERVICE_ROLE_KEY` su Netlify, inserita dal proprietario.
- Le chiavi segrete (service role Supabase, chiave Brevo, password del database) non passano mai da
  Claude: le inserisce il proprietario su Supabase e Netlify. La chiave pubblicabile di Supabase si
  può usare nel codice.
- Browser: Claude in Chrome funziona dal 30 novembre (estensione reinstallata). Serve per pagine che
  il fetch non legge (sito del Dipartimento delle Finanze) e per i pannelli di Brevo, Supabase, Google
  Analytics e Search Console. Gli agenti programmati non hanno browser.

## 3. Struttura del codice

- `src/lib/stipendio.js`: motore unico del calcolo stipendio 2026 (IRPEF, INPS, detrazioni, cuneo,
  addizionali regionali per scaglioni e comunali delle grandi città, con le fonti), usato dal
  calcolatore e dalle 47 pagine per importo (`src/pages/calcolo-stipendio/[lordo].astro`: ogni
  1.000 € da 15.000 a 50.000, poi 11 importi fino a 150.000).
- `src/data/`: dati che cambiano (`energia.js` con prezzi ARERA e dati ISTAT, `tassi.js`,
  `tari-2025.js`, `stima-casa.js`, `guide.js`, `notizie.js`).
- Guide in `src/pages/guida/`, notizie in `src/pages/notizie/`: stesso modello `Articolo.astro`, prop
  `sezione="notizie"` per le notizie. Cosa va dove è scritto in `ops/AGENTI.md`.
- `src/components/Articolo.astro`: modello delle guide, con prop `fonti` (sezione Fonti numerata e
  citation nello schema Article). `Hub.astro` per le pagine hub.
- `src/components/TavolaCasa.jsx`: il disegno della casa (piani alti quanto pesano, fondamenta mutuo o
  affitto), condiviso da `CasaStima.jsx` (home, stima per comune) e `casa/CasaDisegno.jsx` (app, spese
  vere). Stili in `src/styles/casa-stima.css`.
- `src/casa/`: logica dell'app (`model.js` con categorie e riferimento ARERA, `cruscotto.js`,
  `insights.js`, `store.js` con stato locale `sb_casa_v1`, `sync.js` con Supabase, `lettura.js`,
  `email.js`).
- `src/components/casa/`: schermate dell'app (CasaApp, Panoramica, Scadenze, Strumenti, Aggiungi, Documento, Voce, Dividi,
  Accesso, Account...).
- `netlify/functions/`: `email-lunedi`, `push-quotidiano`, `disiscrivi-1click`, `pulizia-dati`, `controllo-visite`, `controllo-sicurezza`.
- `STILE.md`: regole di scrittura. `ops/`: questo file, istruzioni, checklist legale e memoria degli
  agenti programmati.

## 4. Storia delle versioni

| PR | Contenuto |
| --- | --- |
| 8 a 10 | Inserimento bollette più snello, SEO (hub per voce, TARI in 110 città, sitemap), guida 730 |
| 11 | Privacy: informativa corretta, cancellazione account, disiscrizione in un clic |
| 12 | Nuova impostazione: home con stima, cruscotto, sito e app separati, lettura di ogni documento |
| 13 | Casa disegnata in home legata alla stima per comune |
| 14 | Verifica di tutte le cifre con fonti primarie, testi riscritti senza incisi con trattino, SEO, casa disegnata anche nell'app, cliente tipo ARERA aggiornato nell'app |
| 15 | Pubblicata il 30 novembre. Gestione programmata (istruzioni degli agenti, checklist legale, registro), questo file, procedura per le violazioni dei dati (`ops/VIOLAZIONI.md`), fonte TARI collegata al comunicato di Cittadinanzattiva; Netlify non ricompila per modifiche solo in `ops/`. Il primo giro del lunedì ci ha aggiunto la decisione BCE del 29 ottobre e il comunicato ARERA al posto di un link morto |
| 16 | Termini riscritti per l'app, informativa aggiornata (minori, Brevo, revoca cookie), avvisi sui caricamenti con invito facoltativo a coprire i dati personali, rimossi tre endpoint Brevo orfani, log senza email, pulizia mensile degli eventi |
| 17 | Pubblicata il 30 novembre. Calcolo stipendio verificato con motore unico e fonti, addizionali 2026 reali, testi corretti, collegamento con la casa (30% del netto, mutuo, stima per comune); chiusura promemoria auto e newsletter |
| 18 | Pubblicata il 30 novembre. SEO delle pagine per importo: 25 pagine mutuo per importo, pagine importo e durata con piano anno per anno, 55 combinazioni senza ricerche accorpate con 301 (da 180 a 150 pagine mutuo), stipendio per importo con paragrafo per fascia e CCNL corretto, link dalle pagine principali. |
| 19 | Pubblicata il 30 novembre. Strategia, mese 1: inviti dai conti di Dividi, link del conto (`#c=`), immagine del controllo bolletta, widget TARI (`/widget/tari/[città]`, noindex), sezione Diffusione in /statistiche. Richiede la migrazione Supabase 6 per registrare i nuovi eventi |
| 20 | Pubblicata il 30 novembre. Prezzi casa di `/affitto-vs-mutuo` dalle quotazioni OMI dell'Agenzia delle Entrate (CC-BY 4.0, servizio pubblico GEOPOI, script in `scripts/omi/`): 20 città, le 12 ritirate di nuovo online. |
| 21, 22, 23 | Pubblicazioni del 30 novembre: la 21 raccoglie le PR 15, 18 (in parte), 19 e 20; la 23 il resto della PR 18 e la 22 (favicon 48 e 192 px). Due deploy a 22 minuti di distanza: da evitare |
| 24 | Pubblicata il 30 novembre. Guide e notizie separate: le 15 guide restano agli stessi URL, nuova sezione `/notizie` (4 notizie, NewsArticle, sitemap propria `sitemap-notizie-0.xml`, link in testata, piè di pagina, home e app), 5 guide nuove con fonti primarie (bonus sociale, bolletta acqua, reclamo, accensione riscaldamento, canone RAI), agente Notizie del giovedì |
| 25 | Pubblicata il 30 novembre. App: "Il tuo 730" (`#/730`, stima interessi mutuo, affitto, lavori, condominio, checklist stampabile), "Le tue scadenze di prezzo" (`#/prezzi`, prezzo unitario contro riferimento ARERA), "Trasloco" (`#/trasloco`, checklist con date), "La tua casa nell'anno" (`#/anno`, totali per categoria e confronto solo su documenti); consigli del mese con link. Sito: guida `trasloco-utenze`; transizioni tra pagine (View Transitions, spente con movimento ridotto) e sottolineatura dei link che si ripassa. |
| 26 | Pubblicata il 1° dicembre. Strumento "Quanto costa davvero" (`/quanto-costa` e app `#/quanto-costa`, `src/data/consumi.js`): 14 gesti di casa (doccia, vasca, stufetta, condizionatore, phon, forno con o senza grill, friggitrice, bollitore, lavatrice, lavastoviglie, asciugatrice, frigo, stand-by, telefono); prezzi di riferimento ARERA, PCS convenzionale ARERA 0,03852 GJ/Smc, acqua da Cittadinanzattiva (528 € per 182 m³, prezzo al m³ nostro calcolo); nell'app i prezzi partono dalle bollette dell'utente; valori degli apparecchi dichiarati come esempi. Correzione della View Transition interrotta. |
| 27 | Pubblicata il 1° dicembre. App riorganizzata: barra Casa (schermata iniziale con il disegno e i costi, più richiamo a Oggi e ingresso alle impostazioni), Oggi (`#/oggi`: da fare, scadenze, pratiche del periodo, Dividi, consigli; Calendario = `#/scadenze`), Conti (Spese, L'anno, Dividi), Pratiche (`#/pratiche`: 730, scadenze di prezzo, trasloco, quanto costa; guide, notizie, strumenti; impostazioni su `#/impostazioni`). Scheda di ogni voce con avvisi, prossime scadenze e prezzo contro riferimento. `#/altro` e `#/casa` portano ancora a destinazione. |
| 28 | Pubblicata il 1° dicembre. Casa come sistema operativo: schermata Casa con il disegno in cima, poi Radar (prossimi 30 giorni, massimo 3 azioni critiche, semaforo delle anomalie rispetto allo storico: consumo sullo stesso periodo dell'anno prima, addebito condominiale sopra la media). Registro della casa (`#/registro/<tipo>`): apparecchi con modello, seriale e garanzia legale 24 mesi (art. 133 Codice del consumo), manutenzioni periodiche, contratti e documenti con preavviso di disdetta (avviso in Oggi), contatti collegati agli apparecchi; scheda per il tecnico via WhatsApp. Lettere pronte (`#/lettere`): disdetta, reclamo bolletta, amministratore, garanzia. Tabella `registro`: `supabase/migrazione-7-registro.sql`, eseguita il 1° dicembre (RLS attiva, anonimi bloccati: verificato). Non fatti, per costi o licenze: casella email per casa, open banking, invio PEC, prezzi orari GME. |
| 29 | Pubblicata il 1° dicembre. /casa ha sotto l'app un blocco statico, indicizzabile, con le ultime notizie, tutte le guide e i link a strumenti; nella schermata Casa il pulsante "Impostazioni" sostituisce l'icona in alto a destra. |
| 31 | Pubblicata il 1° dicembre. Correzioni dall'audit del 1° dicembre: controllo SEO nella build (`scripts/controllo-seo.mjs`), /mutuo riscritto senza i testi del vecchio sito (`src/data.js` eliminato), limite di deducibilità della previdenza complementare 5.300 € dal 2026 in /calcolo-stipendio, informativa con registro della casa, contatti di terzi e widget, h1 statico in /casa, eventi delle funzioni nuove (migrazione Supabase 8, da eseguire), "Quanto costa davvero" dichiarato come valore massimo, affitto vs mutuo per canone con orizzonte uniforme a 25 anni, regola degli agenti sulla PR aperta |
| 33, 34 | Pubblicate il 2 dicembre con un solo deploy (la 34 contiene la 33). 33: calcolo del saldo IMU in cima alla guida, link a IMU, stipendi da 22 a 28k e mutuo 80k, lastmod della sitemap legato a TASSI. 34: "Quanto costa davvero" mostra il costo di un singolo utilizzo e poi settimana, mese e anno (sito e app); i valori di partenza dei campi sono dichiarati come stime SoldiBuoni |
| 36, 37 | Pubblicate il 6 dicembre con un solo deploy (la 37 contiene la 36). PR 36: contatore anonimo delle pagine viste di sito e app (tabella `visite`, migrazione 9), sezione "Pagine viste" in /statistiche. PR 37: più case per account e case in affitto. Casa aperta in `sb_casa_v1`, altre in `sb_casa_v1:<id>`, elenco in `sb_case_v1`; `case.uso` (principale, seconda, breve, lungo); tabella `soggiorni` senza dati degli ospiti; schermate Le tue case (`#/case`), Rendimento, Soggiorni e import CSV Airbnb/Booking; guida `/guida/affitti-brevi` con simulatore. Regole fiscali in `src/data/affitti.js` (verificate il 6 dicembre 2026), motore in `src/lib/rendimento.js`. Migrazioni 9 e 10 eseguite il 6 dicembre prima del deploy (RLS e permessi verificati); la 10 cambia `accetta_invito`, che prima fondeva e cancellava le altre case |
| 35 | Pubblicata (agenti del 3 dicembre): guida riscaldamento centralizzato, notizia e dato del gas di novembre, termini e informativa aggiornati, agenti orientati alla crescita |
| 38, 39 | Pubblicate: calendario della casa 2027, Metodo; tassi dei mutui dalle statistiche BCE (dati Banca d'Italia), pagina `/tassi-mutui`, mutuo per stipendio, spese di acquisto della casa |
| 40, 41 | Pubblicate: agenti del 10 dicembre (notizia tassi di ottobre, guida manutenzione in affitto, SEO stipendio e mutuo per importo, termini) e pagina `/app-spese-casa` |
| 43 (agenti 14 e 17 dicembre) | Pubblicata (24f8f52). TARI 2026 dal Rapporto Rifiuti di Cittadinanzattiva (7 dicembre) con notizia, guida sulla surroga del mutuo, SEO delle pagine mutuo per importo e durata e mutuo per stipendio, FAQ di `/app-spese-casa` corrette |
| 44 (agenti 24 dicembre) | Contenuta nella PR del 28 dicembre senza i cambi di title e h1: non pubblicarla da sola. Notizia sul rialzo BCE del 17 dicembre, guida sulle spese del mutuo, SEO di `/calcolo-stipendio` e `/mutuo` |
| 45 | Pubblicata il 28 dicembre. Dopo il crollo su Google: 110 pagine da modello su `noindex`, TARI con tariffe comunali per 5 città (sito e app), regole contro pubblicazioni in blocco, avviso automatico `controllo-visite`, contenuti della PR 44 |
| 46 | Pubblicata il 29 dicembre. App riorganizzata, sostituisce la struttura della PR 27. Barra: Casa (invariata; dentro ci sono Spese, L'anno, Registro), Scadenze (`#/scadenze`, unisce Oggi e Calendario), più, Dividi (Affitto per le case affittate), Strumenti (`#/strumenti`). Elenco unico degli strumenti in `src/data/strumenti.js`, letto da app e `/strumenti`: un nuovo strumento si aggiunge lì. Guide e notizie fuori dagli strumenti: testata, blocco sotto l'app, rimando in fondo. I vecchi indirizzi (`#/oggi`, `#/pratiche`, `#/altro`, `#/casa`) funzionano. Corretto l'errore di fuso per cui in Italia le date ripetute slittavano di un giorno al mese (`addGiorni`, `addMesi` in `src/casa/model.js`) |
| 48 | Pubblicata il 30 dicembre. `/casa` per chi non è entrato: casa di esempio da toccare, comune e persone (stessa memoria `sb_stima` della home) che trasformano il disegno in una stima, campo email nella stessa pagina. Home: "Crea la tua casa" e "Scarica l'app" nella prima schermata. App chiamata SoldiBuoni ovunque. `/app-spese-casa`: confronto con altre app (`src/data/confronto-app.js`). Contatore: riconosce `utm_source=chatgpt.com`. Contatti: redazione.soldibuoni@gmail.com |
| 49 | Sicurezza: librerie aggiornate (Astro 7, web-push 4, SDK Anthropic 1), intestazioni di protezione e CSP in `netlify.toml`, funzione settimanale `controllo-sicurezza`, prova delle regole del database in `scripts/sicurezza-db/`. Nessun cambiamento visibile |
| 50 | Pubblicata il 30 dicembre. Home: "La tua città" e "Persone" sotto la casa e riquadro email nella prima parte della pagina, con gli stessi componenti di `/casa` (`ComeLaTua.jsx`, `RiquadroEmail.jsx`, stili in `ingresso.css`). Il codice si riceve e si scrive in home, poi si apre l'app con le risposte già compilate. Il resto della home è invariato |
| 52 | Pubblicata il 30 dicembre, contiene la 51 (testi di privacy, promemoria IMU). App, scheda di luce, gas, internet e cellulare: "Il tuo contratto" si compila da tutte le bollette del fornitore attuale e permette di caricarne una da lì. Logica in `src/casa/contratto.js`, usata anche da scadenze, calendario e `#/prezzi` |
| 54 | Pubblicata il 31 dicembre. Installazione su iPhone: striscia "Installa" in cima a home, `/casa` e `/app-spese-casa` (iOS sempre, Android solo se Chrome ha già offerto l'installazione), guida con i passaggi per Safari 27, 26, precedenti, iPad e Chrome, passaggio a Safari dai browser interni. Riconoscimento del browser in `window.__sbAmb` (`Layout.astro`), unico per sito e app. L'app sulla Home ha memoria separata da Safari: il cookie tecnico `sb_passaggio` (un giorno, solo `/casa`, mai la sessione) porta email e invito, e al primo avvio l'app chiede solo il codice. Il codice già richiesto resta valido se la pagina si ricarica. Quando esce una nuova versione di iOS, ricontrollare i passaggi sulla guida Apple. App Store e Google Play: scartati per ora dal proprietario il 30 dicembre (nome pubblico, 99 $ l'anno per Apple) |
| 56 | Pubblicata il 1° gennaio 2027, contiene la 55. App, passaggio tra le case: con due o più case una fila fissa in cima a ogni schermata (`FilaCase` in `Case.jsx`) mostra quella aperta e apre le altre con un tocco, restando sulla stessa schermata; il punto segnala le case con cose da fare; "Tutte" porta a `#/case`. L'ordine delle case non cambia più quando se ne apre una. In Aggiungi si legge in quale casa finisce la spesa e si può cambiare prima di confermare. Una casa presente solo sull'account mostra l'attesa, non più una stima. Sincronizzazione: le modifiche fatte subito prima di cambiare casa si caricano anche a casa chiusa (`sb_case_da_salvare`), prima restavano sul dispositivo fino alla riapertura. |
| 57 | Pubblicata il 1° gennaio 2027, con la 53 e la 58 (un solo deploy). Passaggio tra le case riportato a com'era prima della 56, perché il proprietario lo preferiva: il nome in cima alla schermata Casa apre l'elenco, niente fila fissa (`FilaCase` tolta) e la casa aperta torna prima nell'elenco. Restano della 56: il caricamento delle modifiche a casa chiusa (`sb_case_da_salvare`), i moduli che ripartono da zero al cambio, l'attesa per le case solo sull'account e, in Aggiungi, la riga con la casa di destinazione, che ora apre lo stesso elenco. |
| PR del 31 dicembre (da pubblicare) | Legge di Bilancio 2027 (legge 242/2026) in Gazzetta: aggiornate le notizie su canone concordato e prima casa, guida 730 e requisiti prima casa. Prezzo della luce da gennaio a marzo 2027 (40,12 c€/kWh) in sito e app, con notizia. Il concordato al 5% o 1% non è ancora nei calcoli di simulatore e app |
| 58 | Pubblicata il 1° gennaio 2027. Migrazione Supabase 12 ancora da eseguire: fino ad allora il link resta nascosto nell'app. App, Dividi: link in sola lettura ai conti per chi non ha un account (`/conti#<codice>`, `src/casa/link-conti.js`, `ContiLink.jsx`). Mostra solo nomi, saldi e passaggi per mettersi in pari. Un link per casa, 30 giorni, si spegne a mano o da solo quando una persona viene tolta dai conti o dalla casa. Sul database resta solo l'impronta del codice; gli anonimi passano da una sola funzione (`conti_da_link`). Pagina noindex, senza Google Analytics; il codice sta dopo # e non arriva a Netlify né al contatore visite. Senza la migrazione la funzione resta nascosta. Informativa (punti 2.2, 2.6, 4, 5) e termini aggiornati |
| 59 (da pubblicare) | `/app-spese-casa` è la pagina che risponde a "gestione spese casa", "gestire le spese di casa" e "app spese casa": nuova sezione "Come gestire le spese di casa" (`#asc-come`), link con testo descrittivo da home, `/casa`, piè di pagina, `/guida/costi-casa` e `/famiglia`. Titoli, h1 e URL invariati. Non creare altre pagine sullo stesso tema: si arricchisce questa. Descrittore "Le spese di casa in ordine" accanto al nome (in attesa del sì del proprietario): testata di sito e app, piè di pagina, ingresso dell'app installata, `name` del manifest, immagine di condivisione. Testo in `src/data/marchio.js`. Sotto l'icona resta "SoldiBuoni" e il titolo della home non cambia, perché contiene "Gestione spese di casa" |

## 5. Dati e fonti (stato al 30 novembre 2026)

Il calendario operativo delle fonti è in `ops/registro.md`; qui la sintesi.

| Dato | Valore | Fonte | Prossimo aggiornamento |
| --- | --- | --- | --- |
| Luce, clienti vulnerabili | 0,4343 €/kWh, ottobre a dicembre 2026 | ARERA | fine dicembre 2026 per il primo trimestre 2027 |
| Gas, clienti vulnerabili | 1,7901 €/Smc, novembre 2026 | ARERA, 2 dicembre 2026 | primi giorni di gennaio 2027 (dato di dicembre) |
| Cliente tipo ARERA | 2.000 kWh e 3 kW; 1.100 Smc | ARERA | |
| Tassi mutui | ottobre 2026 (provvisorio): fisso oltre 10 anni 3,75%, variabile 3,48%, TAEG 4,16% (tassi annui effettivi) | statistiche BCE (MIR), dati Banca d'Italia, serie aggiornata il 2 dicembre 2026 | novembre 2026, inizio gennaio 2027 |
| Decisioni BCE | 17 dicembre 2026, rialzo di 25 punti base (depositi 2,75% dal 23 dicembre) | BCE | riunione del 3 e 4 febbraio 2027 |
| Spesa delle famiglie | 2.782 € al mese, anno 2025 | ISTAT, 8 ottobre 2026 | ottobre 2027 |
| TARI capoluoghi | media 344 € nel 2026, più 1,8% (3 persone, 100 m²), 107 capoluoghi | Cittadinanzattiva, Rapporto Rifiuti 2026, comunicato del 7 dicembre 2026 (in `src/data/tari.js` con la PR 43) | edizione 2027, fine novembre o inizio dicembre 2027 |
| Affitto vs mutuo | 20 città | Agenzia delle Entrate - OMI, primo semestre 2026 (16 ottobre 2026), licenza CC-BY 4.0; media comunale nostro calcolo con `scripts/omi/` | secondo semestre 2026, verso metà marzo 2027 |
| Bonus casa | legge 199/2025; per il 2027 la proroga è nel DDL di Bilancio | Normattiva, Infobuild | gennaio 2027 |

Calcolo stipendio riverificato il 30 novembre 2026 (PR 17), con le aliquote 2026 di regioni e grandi
città dal sito del Dipartimento delle Finanze. Le pagine per importo mostrano un netto centrale con
convenzione dichiarata (mediana delle 21 addizionali regionali più 0,8% comunale) e l'intervallo
reale tra il caso più leggero e il più pesante. Non calcola ancora le detrazioni regionali legate ai
figli: la pagina lo dice.

Dati bloccati:

- Tassi dei mutui: dal 9 dicembre dalle statistiche BCE, aggiornamento automatico con `scripts/tassi/scarica.mjs`.

Documento di riepilogo delle guide con tesi e fonti: https://claude.ai/artifact/3WWv4tVTMQuAqyoLZS1bNh

## 6. Agenti programmati

| Quando | Attività | Agenti |
| --- | --- | --- |
| Lunedì 6:41 (ora italiana) | Dati e qualità | Dati, Qualità, revisore indipendente |
| Giovedì 6:47 (ora italiana) | Notizie, contenuti, verifica legale e rapporto | Notizie, Contenuti e SEO, revisore, Legale, rapporto con notifica sul telefono |

Nomi delle attività nell'app: "SoldiBuoni: lunedì, dati e qualità" e "SoldiBuoni: giovedì, contenuti,
verifica legale e rapporto". Regole: lavorano su branch `agenti/...` in una sola PR aperta alla volta,
non pubblicano mai, non toccano piani o impostazioni degli account. Il proprietario scrive "pubblica la
PR degli agenti" dopo il rapporto del giovedì; prima del merge si controlla che la PR non abbia
l'etichetta `legale-bloccante` e che la build passi. File: `ops/AGENTI.md`, `ops/LEGALE.md`,
`ops/registro.md`.

Il primo giro (lunedì 30 novembre) è andato a buon fine: hanno lavorato sul repository da soli,
controllato 400 pagine, l'app e 41 link alle fonti.

## 7. Privacy e aspetti legali

Fatto: Analytics solo con consenso e cookie cancellati alla revoca; dati in UE; avviso sui
caricamenti; esportazione e cancellazione dei dati da parte dell'utente; disiscrizione in un clic;
termini aggiornati con limitazione di responsabilità conforme (art. 1229 c.c., Codice del consumo);
servizio riservato ai maggiorenni; vecchi contatti Brevo cancellati il 30 novembre.

Accordi sul trattamento dei dati (art. 28 GDPR), verificati il 30 novembre: con Supabase, Netlify,
Anthropic e Brevo sono inclusi nei termini di servizio, senza firma separata; con Google Analytics
risultano accettati il 28 marzo 2026. Le copie PDF delle versioni pubbliche in vigore sono tra i file
privati del progetto, cartella `dpa/` (scaricate il 30 novembre 2026). Non stanno nel repository, che è
pubblico.

Procedura per le violazioni dei dati (art. 33 e 34): `ops/VIOLAZIONI.md`. Il registro delle violazioni
è tra i file privati del progetto (`legale/registro-violazioni.md`).

Punti aperti, in ordine di importanza:

1. **Titolare del trattamento non identificato** nell'informativa (art. 13, par. 1, lett. a GDPR:
   identità e dati di contatto). Oggi l'informativa dice "il proprietario del sito" e un'email, che non
   basta. Verificato il 30 novembre: il punto resta aperto. Non dipende più dagli accordi con i
   fornitori, che sono inclusi nei termini e non richiedono firma, ma l'obbligo di informativa resta, e
   serve anche per notificare una violazione al Garante. Strade: indicare una persona fisica (perde
   l'anonimato verso chi legge l'informativa) oppure una società titolare (il sito mostra la ragione
   sociale; i soci restano visibili solo nel registro delle imprese). Decisione del proprietario, da
   sentire con commercialista o legale.
2. **Classifica TARI** ripresa per intero da Cittadinanzattiva: possibile diritto sulle banche dati
   (L. 633/1941, artt. 102-bis e 102-ter). Bozza della richiesta di permesso pronta tra i file privati
   del progetto (`legale/richiesta-cittadinanzattiva.md`), da inviare dal proprietario.
3. **Trasferimenti negli Stati Uniti**: oggi coperti dal Data Privacy Framework; appello pendente alla
   Corte di giustizia (causa C-703/25 P).

Bozza del registro dei trattamenti: https://claude.ai/artifact/XyNS5jPrxnqy4BSAPWZczS

## 8. Search Console (30 novembre 2026, ultimi 28 giorni)

**Dal 5 dicembre 2026 il sito è quasi invisibile su Google** (da 486 a 23 impressioni in un giorno, letto il 28
dicembre). Numeri, cause escluse e ipotesi in `ops/registro.md`, regole in `ops/AGENTI.md`. Quanto segue è la
situazione precedente.

12 clic, 5.170 impressioni, CTR 0,2%, posizione media 12,2. Le query che portano visite sono stipendio
netto da RAL e mutuo per importo; nessuna query sulle spese di casa tra le prime dieci. 122 pagine
indicizzate, 407 no (177 reindirizzamenti, 174 scansionate ma non indicizzate, 56 rilevate ma non
indicizzate). Gli agenti programmati non accedono a Search Console: serve un export mensile del
proprietario o una sessione con Chrome.

Dettaglio (letto con Chrome il 30 novembre): 138 dei 174 "scansionate ma non indicizzate" sono vecchi
URL con la barra finale, già reindirizzati; 103 delle 122 indicizzate sono ancora versioni con la barra
(migrazione in corso, non cambiare formato). I 36 casi veri erano quasi tutti pagine mutuo per importo e
durata: rafforzate e accorpate nella PR 18, che aggiunge anche le pagine per solo importo e i link dalle
pagine principali. Dettagli e passi successivi in `ops/registro.md`.

## 9. Strategia per farlo conoscere (proposta, budget e tempo non ancora definiti)

1. **Prodotto che si diffonde da solo**: inviti di Dividi (ogni casa condivisa porta un utente),
   immagine da condividere con il risultato del controllo bolletta, widget TARI e bolletta da
   incorporare in blog e giornali locali.
2. **Dati per la stampa locale**: un comunicato al mese firmato "la redazione", con una classifica per
   città.
3. **Dati propri per comune**: tariffe, scadenze e riduzioni lette negli atti, un Comune alla volta. Niente
   pagine per città generate in blocco (dal 28 dicembre 2026).
4. **Canali che moltiplicano**: amministratori di condominio (pilota con due o tre a Milano), creator
   di finanza personale, community, social con Typefully.
5. **Piano a 90 giorni**: mese 1 basi e misura dell'attivazione; mese 2 primo comunicato e community;
   mese 3 amministratori e creator. Metrica principale: case attive ogni settimana.

Rischi dichiarati: ritenzione ancora non misurata; l'anonimato rinuncia al canale del fondatore; la
pubblicità a pagamento ha senso solo dopo aver visto che l'attivazione regge.

## 10. Da fare

Spetta al proprietario:

- Collegare a Typefully un account social di SoldiBuoni: finché manca, i testi dei post restano in `ops/registro.md`.
- Decidere il titolare del trattamento (con commercialista o legale): è l'unico punto legale aperto
  che blocca davvero qualcosa (informativa e procedura per le violazioni).
- Inviare la richiesta di permesso a Cittadinanzattiva (bozza pronta).
- Attivare l'autenticazione a due fattori su Brevo.
- Chiedere a Netlify il rimborso della fattura Personal da 9 $ del 25 novembre (testo già preparato).
- Export mensile di Search Console (prestazioni e indicizzazione). Dopo il deploy della PR 18: "Convalida
  correzione" sulle pagine scansionate ma non indicizzate e rimozione della sitemap vecchia /sitemap-0.xml.
- Decidere se `/casa` deve stare nei risultati di ricerca (dal 1° dicembre ha un h1 statico; la raccomandazione è tenerla indicizzata).
- Sezione `/dati` (PR 42): le 109 schede per città vanno su `noindex` prima di pubblicarla.
- Non mandare il comunicato TARI né promuovere il widget prima della risposta di Cittadinanzattiva.

Può farlo Claude, su richiesta:

- Aggiornare l'informativa appena il titolare è deciso.
- Aggiornare questo file quando si chiude un lavoro importante.
