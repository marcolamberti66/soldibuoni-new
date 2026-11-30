# Verifica legale dei contenuti e dell'app

Checklist dell'agente legale. Le norme citate sono il punto di partenza: prima di contestare o
approvare qualcosa su un punto dubbio, l'agente verifica il testo vigente su Normattiva, EUR-Lex o
sul sito dell'autorità competente, perché le norme cambiano. L'esito non sostituisce il parere di
un avvocato.

## 1. Affermazioni su persone, aziende ed enti

- **Diffamazione (art. 595 c.p.) e diritto di critica.** Ogni affermazione su un soggetto
  identificabile (fornitore, operatore, banca, Comune, autorità) deve essere vera, verificabile con la
  fonte citata, di interesse per il lettore e scritta in forma misurata. Niente giudizi sprezzanti,
  insinuazioni o generalizzazioni ("i fornitori truffano").
- Dati negativi su un'azienda (sanzioni, reclami) solo con la fonte ufficiale e la data.

## 2. Pubblicità, pratiche commerciali, comparazioni

- **Codice del consumo (D.Lgs. 206/2005), artt. 20-27** e **D.Lgs. 145/2007** (pubblicità ingannevole e
  comparativa). Le affermazioni su SoldiBuoni stesso devono essere vere e dimostrabili: "gratis",
  "indipendente", "nessuna affiliazione", "ogni cifra ha la sua fonte".
- Confronti tra offerte o operatori: stessi parametri, data, fonte, nessun marchio usato in modo da
  suggerire un'associazione.
- Se in futuro compaiono link affiliati o contenuti sponsorizzati: dichiarazione chiara vicino al
  link, prima di pubblicarli.

## 3. Consulenza finanziaria, creditizia, fiscale e legale

- **Investimenti.** La consulenza in materia di investimenti è un servizio riservato (TUF,
  D.Lgs. 58/1998, artt. 1 e 18). I contenuti restano informazione generale: niente raccomandazioni
  personalizzate su strumenti finanziari.
- **Mutui e credito.** Niente attività che somigli a mediazione creditizia o segnalazione di banche
  dietro compenso (TUB, D.Lgs. 385/1993, artt. 128-sexies e seguenti). Simulatori e confronti sono
  esempi con ipotesi dichiarate, non offerte.
- **Fisco e diritto.** Informazione generale con la norma citata; nessuna promessa sull'esito del
  singolo caso. Formule come "devi" o "hai diritto" solo quando la norma lo dice in modo chiaro, e con
  la norma accanto.
- Verificare che le pagine con calcoli (mutuo, stipendio, affitto vs mutuo, 730) dicano che sono stime.

## 4. Dati personali e app

- **GDPR (Reg. UE 2016/679) e Codice privacy (D.Lgs. 196/2003).** Per ogni modifica che tocca dati
  degli utenti (nuovi campi, nuove funzioni, nuovi fornitori, invio di documenti a servizi esterni):
  l'informativa in `src/pages/privacy.astro` deve già coprire finalità, base giuridica, conservazione,
  destinatari e responsabili, trasferimenti fuori UE e relative garanzie. Se non li copre, è un punto
  **bloccante** finché l'informativa non è aggiornata.
- **Titolare del trattamento.** Oggi l'informativa indica "il proprietario del sito" e un'email. Il GDPR
  (art. 13) chiede l'identità e i dati di contatto del titolare: segnalarlo finché non è risolto, come
  decisione del proprietario (con il suo desiderio di anonimato da bilanciare, eventualmente tramite una
  società o un rappresentante).
- **Cookie e analytics.** Linee guida del Garante del 10 giugno 2021: niente cookie o script di
  analisi non tecnici prima del consenso; rifiuto facile quanto l'accettazione.
- **Email.** Promemoria e newsletter solo a chi le ha chieste, con disiscrizione in un clic
  (art. 130 Codice privacy).
- **Violazioni dei dati.** Se una modifica o un controllo rivela un possibile incidente (chiave esposta,
  regole di Supabase troppo larghe, dati visibili ad altri account), si applica `ops/VIOLAZIONI.md`: esito
  **bloccante** e segnalazione immediata al proprietario.
- **Documenti caricati.** Le bollette contengono dati personali (nome, indirizzo, codici POD e PDR):
  nessun dato di esempio reale nel repo, nei test o negli screenshot.

## 5. Diritto d'autore e banche dati

- **Testi altrui (L. 633/1941, art. 70).** Citazioni brevi, tra virgolette, con autore e fonte, solo per
  discuterle. Niente paragrafi copiati da articoli o comunicati di soggetti privati.
- **Atti ufficiali (art. 5).** Leggi e atti ufficiali dello Stato e delle pubbliche amministrazioni si
  possono riportare.
- **Banche dati (artt. 102-bis e 102-ter).** I singoli dati non sono protetti, ma l'estrazione di una
  parte sostanziale di una banca dati altrui può esserlo. Tenere sotto osservazione le tabelle prese per
  intero da un'unica fonte privata (es. la classifica TARI di Cittadinanzattiva su tutti i capoluoghi) e
  segnalare se serve un permesso o una riduzione.
- **Dati con licenza aperta.** Le quotazioni OMI dell'Agenzia delle Entrate sono in licenza CC-BY 4.0
  (pagina "Forniture dati OMI"): uso anche commerciale consentito con attribuzione «Agenzia delle Entrate
  - OMI», link alla licenza e indicazione delle modifiche (la media comunale è un nostro calcolo).
  Verificare che le pagine `/affitto-vs-mutuo` le riportino tutte e tre.
- **Immagini, icone, font.** Solo con licenza compatibile, indicata se la licenza lo richiede. Niente
  foto di persone reali.
- **Marchi (art. 21 Codice della proprietà industriale).** Nomi di aziende solo in modo descrittivo,
  senza loghi.

## 6. Contenuti generati con l'intelligenza artificiale

- Verificare lo stato vigente degli obblighi di trasparenza sui testi generati o modificati con IA
  (AI Act, Reg. UE 2024/1689, art. 50, e legge italiana sull'IA, L. 132/2025) e se l'esenzione per i
  testi sottoposti a revisione umana con responsabilità editoriale si applica al flusso di SoldiBuoni
  (le PR sono approvate dal proprietario). Segnalare se serve una dichiarazione nel sito.

## 7. Termini e condizioni

- Le clausole di limitazione di responsabilità verso i consumatori non devono essere vessatorie
  (Codice del consumo, art. 33 e seguenti). Ogni nuova funzione dell'app che cambia cosa offriamo va
  riflessa nei termini.

## Formato dell'esito

Per ogni elemento controllato: `pagina o file | esito (ok / da sistemare / bloccante) | motivo in una
riga | norma`. Nel rapporto settimanale vanno solo "da sistemare" e "bloccante".
