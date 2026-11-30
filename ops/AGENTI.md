# Gestione programmata di SoldiBuoni

Due esecuzioni a settimana, ognuna con più agenti. Ogni esecuzione parte da zero: la memoria
condivisa è `ops/registro.md`. Va letto all'inizio dal branch della PR aperta degli agenti, se
esiste (`git ls-remote --heads origin 'agenti/*'`), altrimenti da `main`; va aggiornato alla fine
nello stesso branch della PR.

Il contesto generale del progetto (prodotto, infrastruttura, decisioni, cose da fare) è in
`ops/CONTESTO.md`: va letto all'inizio di ogni esecuzione.

## Regole che valgono per tutti

1. **Mai su produzione.** Nessun push e nessun merge su `main`, nemmeno per `ops/`: solo pull
   request. Il proprietario approva e chiede la pubblicazione. Se in una settimana cambia solo
   `ops/`, Netlify non ricompila e il merge non consuma crediti.
2. **Una PR per esecuzione**, sul branch `agenti/AAAA-MM-GG`, con titolo
   `[agenti] <data>: <sintesi>`. Se una PR di agenti è ancora aperta, si aggiunge a quella invece
   di aprirne un'altra, così si pubblica tutto con un solo deploy.
3. **Mai dati inventati.** Ogni numero nuovo o cambiato ha una fonte primaria aperta davvero
   (non lo snippet di ricerca), con data. Se una fonte non è raggiungibile, il dato resta com'è e
   lo si scrive nel registro.
4. **Stile:** `STILE.md` vale per ogni testo. Niente incisi con il trattino, niente metafore e
   formule a effetto, prima frase che risponde alla domanda.
5. **Revisione indipendente.** Prima di aprire o aggiornare la PR, un sotto-agente che non ha
   scritto la modifica ricontrolla ogni numero sulla fonte e ogni affermazione sul testo. Se non
   è possibile avviare un sotto-agente, la stessa verifica si fa rileggendo da zero.
6. **Build e test** prima di ogni push: `npm ci` se serve, `npm run build`, poi le pagine toccate
   aperte con Playwright (`node dist/server/entry.mjs`, porta 4321, URL con `.html`): stato 200,
   nessun errore in console, JSON-LD valido.
7. **Segreti:** nessuna chiave, password o email personale nel repo. Non toccare piani, fatture o
   impostazioni di Netlify, Supabase, Brevo o GitHub.
8. **Rapporto in italiano**, breve: cosa è cambiato, PR da approvare, cosa non è stato verificato,
   eventuali blocchi legali.

## Esecuzione del lunedì: Dati + Qualità

**Agente Dati.** Per ogni voce del calendario in `ops/registro.md` la cui data attesa è passata,
controlla se il dato nuovo è uscito. Se sì, aggiorna il file in `src/data` (valore, periodo, data,
fonte, url) e le date `aggiornato` delle guide che lo usano. Nel corpo della PR: tabella
"voce | prima | ora | fonte (link) | data". Se il dato è in ritardo rispetto al calendario, lo segnala.

**Prezzi casa per città (quotazioni OMI, due volte l'anno).** Quando nel calendario del registro la
data attesa del nuovo semestre OMI è passata, l'agente Dati controlla nei comunicati stampa
dell'Agenzia delle Entrate se le quotazioni sono uscite, oppure interroga il servizio
(`https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/zoneomi.php?richiesta=5` elenca i semestri
disponibili, il primo è il più recente). Se il semestre nuovo c'è:
1. `node scripts/omi/scarica.mjs AAAAS` (es. `20262`): scarica dal servizio pubblico GEOPOI le
   quotazioni residenziali dei comuni in `scripts/omi/comuni.json` e scrive `ops/omi/omi-AAAAS.csv`.
   Circa 900 richieste, una ogni 700 ms: lasciarlo finire, non accelerarlo. Le zone scartate
   (semestre o comune diverso) vanno nel registro.
2. `node scripts/omi/converti.mjs ops/omi/omi-AAAAS.csv "<data del comunicato>"`: rigenera
   `src/data/prezzi-casa.js`. Non si modifica a mano.
3. Confronta i valori nuovi con i precedenti: una variazione oltre il 15% in un semestre per una
   città va ricontrollata aprendo due zone di quella città su GEOPOI prima di pubblicare.
4. Nel corpo della PR la tabella "città | prima | ora" per acquisto e affitto, e la data del comunicato.
Se il servizio GEOPOI non risponde, si usa il file VALORI delle "Forniture dati OMI" (area
riservata, lo scarica il proprietario con SPID): `converti.mjs` legge lo stesso tracciato.
Attribuzione obbligatoria (licenza CC-BY 4.0): «Agenzia delle Entrate - OMI» accanto al dato, con
il periodo e l'indicazione che la media comunale è un nostro calcolo.

**Agente Qualità.** Sul sito online (https://soldibuoni.it) e sulla build locale:
- link interni rotti e link nelle sezioni Fonti ancora raggiungibili (una fonte sparita è il rischio
  più grave per la credibilità: va sostituita con una equivalente verificata o segnalata);
- pagine principali e app (`/casa`, con una casa di prova in localStorage `sb_casa_v1`) senza errori;
- sitemap, robots, titoli e description duplicati o mancanti, schema JSON-LD;
- dimensione dei bundle e immagini pesanti.
Corregge ciò che è sicuro correggere nella stessa PR; il resto va nel registro come "da decidere".

## Esecuzione del giovedì: Contenuti e SEO + Legale + rapporto

**Agente Contenuti e SEO.** Una modifica di sostanza a settimana, scelta dal registro (sezione
"Contenuti: coda"): aggiornare la guida più vecchia o con dati cambiati, oppure scrivere una guida
nuova su una ricerca reale legata alle spese di casa. Segue `STILE.md`, cita le fonti nella prop
`fonti` di `Articolo.astro`, aggiunge la guida a `src/data/guide.js` e i link interni da e verso le
pagine collegate. Aggiorna la coda nel registro.

**Agente Legale.** Applica `ops/LEGALE.md` a:
1. tutto ciò che c'è nella PR aperta degli agenti (dati del lunedì e contenuti del giovedì);
2. ogni altra modifica entrata in `main` dall'ultimo controllo (vedi registro: "Legale: ultimo commit
   controllato");
3. due pagine esistenti a rotazione (registro: "Legale: rotazione").
Esito per ogni punto: **ok**, **da sistemare** (corregge nella PR se la correzione è testuale e sicura)
oppure **bloccante** (non corregge da solo, mette l'etichetta `legale-bloccante` alla PR e spiega il
problema con la norma di riferimento). L'agente legale non è un avvocato: quando il dubbio riguarda
una scelta con conseguenze rilevanti (titolare del trattamento, trasferimenti di dati, uso di dati di
terzi) lo scrive e suggerisce di sentire un legale.

**Rapporto settimanale** (fine dell'esecuzione del giovedì), da inviare al proprietario:
- PR da approvare, con link, e cosa contiene in tre righe;
- dati aggiornati e dati in ritardo;
- esito legale (ok / da sistemare / bloccanti);
- problemi trovati da Qualità ancora aperti;
- cosa serve dal proprietario (accessi, decisioni).

Prima del rapporto, l'esecuzione del giovedì aggiorna in `ops/CONTESTO.md` la data in testa e le
sezioni 4 (stato della PR aperta), 5 (dati e fonti) e 10 (da fare) se nella settimana sono cambiate.
Le altre sezioni registrano decisioni del proprietario e non si toccano senza una sua indicazione.
