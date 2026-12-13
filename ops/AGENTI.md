# Gestione programmata di SoldiBuoni

Due esecuzioni a settimana, ognuna con più agenti. Ogni esecuzione parte da zero: la memoria
condivisa è `ops/registro.md`. Va letto all'inizio dal branch della PR aperta degli agenti, se
esiste, altrimenti da `main`; va aggiornato alla fine
nello stesso branch della PR.

Come si trova la PR aperta degli agenti: si cercano le pull request **aperte** con titolo che
inizia con `[agenti]`
(`gh api "repos/marcolamberti66/soldibuoni-new/pulls?state=open&per_page=50" --jq '.[] | select(.title | startswith("[agenti]")) | .head.ref'`).
Non basta che esista un branch `agenti/...`: un branch di una PR già pubblicata contiene file vecchi.
Dopo il merge di una PR degli agenti il suo branch si cancella.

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
7. **Controllo SEO nella build.** `npm run build` esegue anche `scripts/controllo-seo.mjs`: fallisce
   se /casa, /guida, /notizie o la home perdono i link a guide e notizie, se una pagina indicizzabile
   non ha un solo h1, title e canonical, se c'è un link interno rotto o se le sitemap scendono sotto il
   minimo di `scripts/seo-minimi.json`. Non si aggira: si corregge la causa. Il minimo si abbassa solo
   quando si tolgono pagine apposta, con i redirect 301.
8. **Segreti:** nessuna chiave, password o email personale nel repo. Non toccare piani, fatture o
   impostazioni di Netlify, Supabase, Brevo o GitHub.
9. **Rapporto in italiano**, breve: cosa è cambiato, PR da approvare, cosa non è stato verificato,
   eventuali blocchi legali.

## Guide e Notizie: cosa va dove

Dal 30 novembre 2026 il sito ha due sezioni di testi:

- **Guide** (`/guida/...`, `src/pages/guida/`, elenco in `src/data/guide.js`): formazione. Spiegano come
  funziona una spesa della casa, come leggerla, come ridurla, a cosa stare attenti. Restano valide nel
  tempo; i numeri che cambiano si leggono da `src/data`. Si aggiornano, non si datano.
- **Notizie** (`/notizie/...`, `src/pages/notizie/`, elenco in `src/data/notizie.js`): informazione.
  Raccontano un fatto datato (un nuovo prezzo ARERA, una decisione BCE, una delibera, una scadenza, una
  legge) e cosa cambia per chi paga. Usano il modello `Articolo.astro` con `sezione="notizie"`,
  `pubblicato` e `aggiornato` alla data reale, e nel campo `guide` di `notizie.js` da una a tre guide
  collegate. I valori sono quelli del giorno della notizia e si scrivono nel testo, non si leggono da
  `src/data`: una notizia non cambia quando cambia il dato. Non si cancellano e non si riscrivono: se
  il fatto cambia, si pubblica una notizia nuova e si linka la vecchia.

Regola per decidere: se il testo sarà ancora giusto tra un anno senza cambiare una parola, è una guida
(o una parte di guida); se ha senso solo con una data accanto, è una notizia. Una guida può linkare la
notizia più recente sullo stesso tema. Mai spostare una guida già indicizzata nelle notizie (o viceversa)
senza un redirect 301 in `netlify.toml`.

## Esecuzione del lunedì: Dati + Qualità

**Agente Dati.** Per ogni voce del calendario in `ops/registro.md` la cui data attesa è passata,
controlla se il dato nuovo è uscito. Se sì, aggiorna il file in `src/data` (valore, periodo, data,
fonte, url) e le date `aggiornato` delle guide che lo usano. Nel corpo della PR: tabella
"voce | prima | ora | fonte (link) | data". Se il dato è in ritardo rispetto al calendario, lo segnala.
Ogni dato nuovo che interessa chi paga (prezzo ARERA di luce o gas, decisione BCE, nuova soglia o
legge) va anche nella sezione "Notizie: da scrivere" del registro, con fonte e data, per il giovedì.

**Prezzi casa per città (quotazioni OMI, due volte l'anno).** Quando nel calendario del registro la
data attesa del nuovo semestre OMI è passata, l'agente Dati controlla nei comunicati stampa
dell'Agenzia delle Entrate se le quotazioni sono uscite, oppure interroga il servizio
(`https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/zoneomi.php?richiesta=5` elenca i semestri
disponibili, il primo è il più recente). Se il semestre nuovo c'è:
1. `NODE_USE_ENV_PROXY=1 node scripts/omi/scarica.mjs AAAAS capoluoghi` (es. `20262`): scarica dal
   servizio pubblico GEOPOI le quotazioni residenziali dei 109 capoluoghi in
   `scripts/omi/capoluoghi.json` (comprende le 20 città di `comuni.json`) e scrive
   `ops/omi/omi-capoluoghi-AAAAS.csv`. Circa 4.000 richieste, una ogni 700 ms (più di un'ora):
   lasciarlo finire, non accelerarlo. Le zone scartate (semestre o comune diverso) vanno nel registro.
2. Dallo stesso file, due conversioni (non si modificano a mano):
   `node scripts/omi/converti.mjs ops/omi/omi-capoluoghi-AAAAS.csv "<data del comunicato>"` rigenera
   `src/data/prezzi-casa.js` (le 20 città di `/affitto-vs-mutuo`);
   `node scripts/omi/converti.mjs ops/omi/omi-capoluoghi-AAAAS.csv "<data del comunicato>" capoluoghi`
   rigenera `src/data/prezzi-capoluoghi.js` (pagine `/dati`, anni di stipendio per una casa).
3. Confronta i valori nuovi con i precedenti: una variazione oltre il 15% in un semestre per una
   città va ricontrollata aprendo due zone di quella città su GEOPOI prima di pubblicare.
4. Nel corpo della PR la tabella "città | prima | ora" per acquisto e affitto, e la data del comunicato.
Se il servizio GEOPOI non risponde, si usa il file VALORI delle "Forniture dati OMI" (area
riservata, lo scarica il proprietario con SPID): `converti.mjs` legge lo stesso tracciato.
Attribuzione obbligatoria (licenza CC-BY 4.0): «Agenzia delle Entrate - OMI» accanto al dato, con
il periodo e l'indicazione che la media comunale è un nostro calcolo.

**Dati per capoluogo e inflazione della casa (pagine `/dati`, dal 13 dicembre 2026).** Quattro analisi
su dati pubblici, con una notizia per ogni aggiornamento importante. Gli script scrivono i file in
`src/data`; nessun valore si corregge a mano. Fonti e licenze sono verificate: ISTAT CC-BY 4.0,
Dipartimento delle Finanze open data CC-BY 3.0 IT (redditi) e atti dei comuni (aliquote), Agenzia
delle Entrate OMI CC-BY 4.0 e Statistiche catastali (dati pubblici, nessuna licenza dichiarata).
Tutti gli script si lanciano con `NODE_USE_ENV_PROXY=1` davanti.
1. **Inflazione della casa, ogni mese.** ISTAT pubblica la stima preliminare dei prezzi al consumo a
   fine mese (o nei primi giorni del successivo) e i dati definitivi verso metà mese successivo (date
   nel calendario dei comunicati su istat.it). Dopo ciascuna: `node scripts/istat/inflazione-casa.mjs`
   riscrive `src/data/inflazione-casa.json`; il mese nuovo è segnato `provvisorio` finché ISTAT
   non pubblica i definitivi. Se l'API risponde 500, riprovare più tardi (lo script ritenta già 5 volte).
   Se la variazione della casa di proprietà cambia di oltre 5 punti rispetto al mese prima, va
   ricontrollata sul comunicato ISTAT prima di pubblicare. Ogni mese nuovo è una notizia da scrivere
   («Inflazione della casa a <mese>»), con i numeri di `/dati/inflazione-casa`. A gennaio di ogni anno
   ISTAT può cambiare base o pesi: controllare che il dataflow nello script esista ancora.
   Lo script usa da solo l'anno più recente della spesa delle famiglie: quando ISTAT ne pubblica uno
   nuovo (ottobre), va aggiornato nello stesso PR anche `src/data/energia.js` (ISTAT, affitto medio),
   che il calcolo per chi è in affitto usa insieme alla spesa.
2. **Addizionale comunale IRPEF, ogni anno.** Le delibere per l'anno valgono se pubblicate entro il
   20 dicembre (D.Lgs. 23/2011, art. 14, c. 8). Il primo lunedì dopo il 20 dicembre:
   `node scripts/finanze/addizionali.mjs AAAA` (anno in corso) rigenera `src/data/addizionali-comunali.js`.
   A gennaio si rilancia con l'anno nuovo, quando le prime delibere sono uscite. Le aliquote
   regionali sono in `src/lib/stipendio.js` (stessa revisione annuale del calcolo dello stipendio).
3. **IMU, ogni anno.** I prospetti valgono se pubblicati entro il 28 ottobre. Dopo il 28 ottobre (e
   per controllo a gennaio): `node scripts/finanze/imu.mjs AAAA` scarica i prospetti dei capoluoghi
   in `ops/finanze/imu-AAAA.json` (un PDF ogni 0,8 secondi, circa 3 minuti); poi si rilegge
   `scripts/finanze/imu-scelte.json` (casi in cui il prospetto ha più aliquote per la stessa casa e
   abbiamo scelto quale mostrare, con la nota) confrontandolo con i prospetti nuovi, e infine
   `node scripts/finanze/imu-dati.mjs AAAA` rigenera `src/data/imu-capoluoghi.js`. Lo script segnala
   i capoluoghi dove non trova l'aliquota base: vanno guardati a mano sul PDF e, se serve, aggiunti
   alle scelte con la motivazione. Una variazione di aliquota va verificata aprendo il prospetto.
4. **Redditi per comune, ogni anno.** Il Dipartimento delle Finanze pubblica in primavera i redditi
   dell'anno d'imposta precedente (open data "Dichiarazioni fiscali"). Quando esce l'anno nuovo:
   `node scripts/finanze/redditi.mjs AAAA` (anno d'imposta) rigenera `src/data/redditi-capoluoghi.js`.
5. **Rendite catastali, ogni anno.** Le Statistiche catastali escono a luglio:
   `node scripts/catasto/rendite.mjs AAAA "<data di pubblicazione>"` rigenera
   `src/data/rendite-capoluoghi.js`.
6. **Prezzi OMI dei capoluoghi**: con la procedura OMI qui sopra, stesso download.
Per ogni aggiornamento, nel corpo della PR la tabella "capoluogo | prima | ora" per i dieci valori
che cambiano di più, e nel registro la riga del calendario. Le pagine `/dati`, le schede delle 109
città, i CSV in `/dati/csv/` e la schermata «La tua città» dell'app si aggiornano da sole. Le notizie
già pubblicate non si toccano: i numeri nuovi vanno in una notizia nuova.

**Tassi dei mutui (ogni mese, dal 9 dicembre 2026).** Fonte unica: statistiche BCE sui tassi bancari
(MIR), dati dell'Italia raccolti dalla Banca d'Italia. Facile.it, Euribor ed Eurirs non si usano più:
Facile.it non è una fonte primaria, l'Euribor è un dato di terzi (EMMI) escluso dalla licenza della BCE.
1. `NODE_USE_ENV_PROXY=1 node scripts/tassi/scarica.mjs`: scarica le ultime 25 osservazioni dall'API
   pubblica `data-api.ecb.europa.eu` (nessuna chiave) e riscrive `src/data/tassi-bce.json`. Non si
   modifica a mano. Se il mese più recente è uguale a quello già presente, non c'è niente da fare.
2. Controlla che il nuovo mese abbia tutti e sei i valori e che nessuno vari di oltre 0,5 punti
   rispetto al mese prima; in quel caso ricontrolla la serie sul portale prima di pubblicare.
3. Nel corpo della PR: "serie | mese prima | mese nuovo" per fisso oltre 10 anni, variabile e TAEG.
   Le pagine (rate, stipendi, /tassi-mutui, guida fisso o variabile, lastmod della sitemap) si
   aggiornano da sole da `src/data/tassi.js`.
4. Nel registro la riga "Tassi medi mutui" indica il mese dei dati e la fonte BCE; la riga "Euribor e
   Eurirs" va tolta.
Condizioni d'uso: riuso gratuito anche commerciale citando la fonte ("Fonte: statistiche BCE") e senza
modificare i valori pubblicati (https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.it.html).
Le conversioni in TAN e le rate sono dichiarate come nostro calcolo.

**Imposte sull'acquisto della casa.** `src/data/acquisto-casa.js` (pagina `/spese-acquisto-casa`):
a gennaio, dopo la legge di Bilancio, l'agente Dati controlla su Normattiva se sono cambiate le
aliquote di registro, IVA, imposta sostitutiva o il termine per vendere la casa già posseduta, e
aggiorna `verificato`.

**Agente Qualità.** Sul sito online (https://soldibuoni.it) e sulla build locale:
- link interni rotti e link nelle sezioni Fonti ancora raggiungibili (una fonte sparita è il rischio
  più grave per la credibilità: va sostituita con una equivalente verificata o segnalata);
- pagine principali e app (`/casa`, con una casa di prova in localStorage `sb_casa_v1`) senza errori;
- sitemap, robots, titoli e description duplicati o mancanti, schema JSON-LD;
- dimensione dei bundle e immagini pesanti.
Corregge ciò che è sicuro correggere nella stessa PR; il resto va nel registro come "da decidere".

## Esecuzione del giovedì: Contenuti e SEO + Legale + rapporto

**Agente Notizie.** Ogni giovedì pubblica da una a tre notizie, mai zero se nella settimana c'è un
fatto con una fonte primaria. Fonti da controllare: la sezione "Notizie: da scrivere" del registro
(riempita dal lunedì), i comunicati stampa di ARERA, le decisioni della BCE (comunicati in italiano su
bancaditalia.it), le novità dell'Agenzia delle Entrate e del Dipartimento delle Finanze su IMU, TARI,
canone TV e 730, la Gazzetta Ufficiale per leggi e decreti sulla casa, il calendario delle scadenze
(IMU 16 giugno e 16 dicembre, canone TV 31 gennaio, 730, prezzi ARERA a fine trimestre). Per ogni
notizia: file in `src/pages/notizie/<slug>.astro`, voce in cima a `src/data/notizie.js`, titolo con il
fatto e la data o il numero, prima frase che dice cosa è successo e quando, un paragrafo su cosa cambia
per chi paga, link a una o più guide e allo strumento collegato, fonti con data. Lunghezza: da 250 a 500
parole. Nessuna previsione e nessuna opinione su cosa faranno autorità o mercati. Se il fatto rende
superata una frase di una guida, corregge anche la guida nella stessa PR. Aggiorna il registro (sezione
"Notizie: da scrivere" e "Notizie: pubblicate").

**Agente Contenuti e SEO.** Una modifica di sostanza a settimana, scelta dal registro (sezione
"Contenuti: coda"): aggiornare la guida più vecchia o con dati cambiati, oppure scrivere una guida
nuova su una ricerca reale legata alle spese di casa. Segue `STILE.md`, cita le fonti nella prop
`fonti` di `Articolo.astro`, aggiunge la guida a `src/data/guide.js` e i link interni da e verso le
pagine collegate. Aggiorna la coda nel registro.

**Agente Legale.** Applica `ops/LEGALE.md` a:
1. tutto ciò che c'è nella PR aperta degli agenti (dati del lunedì, notizie e contenuti del giovedì);
2. ogni altra modifica entrata in `main` dall'ultimo controllo (vedi registro: "Legale: ultimo commit controllato");
3. due pagine esistenti a rotazione (registro: "Legale: rotazione").
Esito per ogni punto: **ok**, **da sistemare** (corregge nella PR se la correzione è testuale e sicura)
oppure **bloccante**. Dal 9 dicembre 2026, per decisione del proprietario, il sito è in fase di crescita
e il controllo legale deve essere leggero:
- **bloccante** solo per rischi concreti sui dati degli utenti (chiave o segreto esposto, regole di
  Supabase troppo larghe, dati visibili ad altri account, un trattamento nuovo di cui l'informativa non
  dice nulla) o per un'affermazione falsa o diffamatoria su un soggetto identificabile. In questi casi
  mette l'etichetta `legale-bloccante` alla PR e spiega con la norma;
- tutto il resto è "da sistemare": se la correzione è una frase sicura la fa nella PR, altrimenti la
  scrive nel registro in "Legale: per più avanti" senza riproporla ogni settimana;
- non suggerisce avvocati o commercialisti e non ripropone il punto del titolare del trattamento, che il
  proprietario ha rimandato a quando il sito avrà utenti.

**Agente Crescita.** Ogni giovedì, dopo i contenuti:
1. SEO sulle ricerche che portano già impressioni (oggi stipendio netto e mutuo per importo): migliora
   title, description, h1 e primo paragrafo di due o tre pagine scelte dai dati di Search Console o dal
   contatore delle visite in /statistiche, sempre con i numeri e le fonti di `src/data`. Registra nel
   registro quali pagine ha toccato e quando, per misurare l'effetto.
2. Prepara tre bozze di post su Typefully (se il connettore è disponibile) legate alle scadenze e alle
   notizie della settimana, firmate dalla redazione, con un numero con fonte e il link alla pagina o allo
   strumento. Restano bozze: le pubblica il proprietario.
3. Aggiorna nel registro la sezione "Crescita" (pagine toccate, bozze preparate, idee per la settimana dopo).

**Rapporto settimanale** (fine dell'esecuzione del giovedì), da inviare al proprietario:
- PR da approvare, con link, e cosa contiene in tre righe;
- dati aggiornati e dati in ritardo;
- notizie pubblicate nella settimana (titoli) e notizie in coda;
- esito legale (solo bloccanti; il resto è nel registro);
- crescita: pagine migliorate e bozze di post pronte;
- problemi trovati da Qualità ancora aperti;
- cosa serve dal proprietario (accessi, decisioni).

Prima del rapporto, l'esecuzione del giovedì aggiorna in `ops/CONTESTO.md` la data in testa e le
sezioni 4 (stato della PR aperta), 5 (dati e fonti) e 10 (da fare) se nella settimana sono cambiate.
Le altre sezioni registrano decisioni del proprietario e non si toccano senza una sua indicazione.
