# Procedura per le violazioni dei dati personali

Procedura di SoldiBuoni per gli artt. 33 e 34 del GDPR (Reg. UE 2016/679). Vale per chiunque lavori sul
progetto, compresi Claude e gli agenti programmati. Riferimento operativo del Garante:
https://www.garanteprivacy.it/regolamentoue/databreach (letta il 30 novembre 2026).

Questa procedura non sostituisce il parere di un legale. Il registro delle violazioni con i casi reali
non sta in questo repository, che è pubblico: sta tra i file privati del progetto
(`registro-violazioni.md`).

## 1. Cos'è una violazione

Un incidente di sicurezza che compromette la riservatezza, l'integrità o la disponibilità di dati
personali. Esempi concreti per SoldiBuoni:

- una chiave segreta (service role di Supabase, chiave Brevo, chiave Anthropic) finisce nel repository,
  in un log o in un messaggio;
- una regola di sicurezza per riga di Supabase sbagliata permette a un account di leggere i dati di
  un altro;
- un fornitore (Supabase, Netlify, Anthropic, Brevo, Google) comunica un incidente che riguarda il
  nostro progetto;
- accesso non autorizzato a un account amministrativo (GitHub, Netlify, Supabase, Brevo, Google);
- perdita o cancellazione accidentale dei dati degli utenti senza possibilità di ripristino;
- un'email del lunedì inviata alla persona sbagliata.

Dati che trattiamo e che contano qui: email degli account, dati economici della casa, componenti delle
case condivise e di Dividi, indirizzi tecnici delle notifiche push, statistiche d'uso. I file caricati
non sono salvati da noi, ma passano dal server e da Anthropic.

## 2. Chi fa cosa

- **Titolare del trattamento**: decide se notificare e firma la notifica. Finché il titolare non è
  identificato nell'informativa (vedi `ops/CONTESTO.md`, sezione 7), il proprietario del sito agisce
  come titolare.
- **Claude e agenti programmati**: se trovano un indizio di violazione, non cercano di risolverla da
  soli oltre il contenimento sicuro (sezione 3, passo 2). Lo segnalano subito al proprietario nella
  chat del progetto, e per gli agenti anche con l'etichetta `legale-bloccante` sulla PR aperta.
- **Fornitori**: come responsabili del trattamento (art. 28 e art. 33, par. 2) devono informarci senza
  ingiustificato ritardo. Le loro comunicazioni arrivano all'email dell'account: vanno lette appena
  arrivano.

## 3. Cosa fare, in ordine

1. **Annotare l'ora** in cui si è venuti a conoscenza dell'incidente. Da quel momento partono le 72 ore.
2. **Contenere**, solo con azioni reversibili o comunque sicure:
   - chiave esposta: il proprietario la revoca e ne genera una nuova su Supabase, Brevo, Anthropic o
     Netlify, poi aggiorna la variabile su Netlify (le chiavi non passano da Claude);
   - accesso a un account: cambio password, chiusura delle sessioni attive, verifica della 2FA;
   - errore nel codice o nelle regole di Supabase: correzione con PR urgente; se serve, disattivazione
     della funzione coinvolta.
3. **Valutare** entro 24 ore, e scriverlo nel registro:
   - quali dati, di quante persone, per quanto tempo sono stati esposti;
   - se i dati sono stati davvero letti o copiati da terzi, o solo resi accessibili;
   - le conseguenze possibili per le persone (furto d'identità, frode, perdita di riservatezza);
   - se le misure prese rendono improbabile un rischio.
   Il Garante offre uno strumento di autovalutazione nella stessa pagina citata sopra.
4. **Decidere sulla notifica al Garante** (art. 33):
   - si notifica se non è improbabile un rischio per i diritti e le libertà delle persone;
   - entro 72 ore dalla scoperta; oltre, con i motivi del ritardo;
   - si usa la procedura telematica del Garante: https://servizi.gpdp.it/databreach/s/
   - se non tutte le informazioni sono disponibili, si notifica comunque e si integra dopo
     (art. 33, par. 4).
5. **Decidere sulla comunicazione agli utenti** (art. 34): obbligatoria se il rischio è elevato, salvo
   che i dati fossero cifrati o che le misure prese abbiano eliminato il rischio. Si scrive in modo
   semplice, firmato "la redazione", con: cosa è successo, quali dati, cosa abbiamo fatto, cosa può
   fare la persona, a chi scrivere. Si invia con l'email dell'app.
6. **Registrare sempre**, anche se non si notifica (art. 33, par. 5): data, fatti, dati coinvolti,
   conseguenze, misure, decisione sulla notifica e motivo.
7. **Rivedere** entro due settimane: cosa ha causato l'incidente e quale controllo lo avrebbe evitato.
   Se serve, aggiornare `ops/LEGALE.md` o le istruzioni degli agenti.

## 4. Contenuto minimo della notifica (art. 33, par. 3)

- natura della violazione, categorie e numero approssimativo di interessati e di dati;
- nome e contatti di chi può dare informazioni;
- conseguenze probabili;
- misure adottate o proposte, anche per attenuare gli effetti.

## 5. Prevenzione già attiva

- Regole di sicurezza per riga su tutte le tabelle Supabase.
- Nessuna chiave segreta nel repository; le chiavi le inserisce il proprietario su Netlify e Supabase.
- I file caricati non vengono salvati; i log non contengono email.
- Pulizia mensile dei dati non più necessari (funzione `pulizia-dati`).
- Dal 30 dicembre 2026: controllo settimanale degli accessi al database (funzione `controllo-sicurezza`), prova delle
  regole su una copia vuota (`scripts/sicurezza-db/prova.sh`), Content-Security-Policy e altre protezioni del browser.
- Da attivare: autenticazione a due fattori su Brevo. Da verificare che sia attiva su GitHub,
  Netlify, Supabase e Google.
