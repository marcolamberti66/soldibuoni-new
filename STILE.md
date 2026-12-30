# Come scriviamo su SoldiBuoni

Regole per guide, pagine e testi dell'app. Valgono per tutto quello che si pubblica, anche per le modifiche ai testi esistenti.

## Punteggiatura

- Niente trattini (— – -) per gli incisi. Si usano virgole, parentesi o una frase nuova.
- Intervalli scritti per esteso: "da 2 a 4 rate", "da gennaio a marzo 2026", non "2–4" o "gennaio–marzo".
- Il trattino resta solo dentro le parole composte e nei codici (A/1, F24, 3+2).

## Tono

- Frasi brevi e dirette: soggetto, verbo, complemento. Una cosa per frase.
- Niente metafore e immagini: no "trappola", "brutto colpo", "si gioca la partita", "la scelta vera", "senza litigare".
- Niente formule a effetto: no "Non è X, è Y", "Ecco come", "Il numero che conta", "metà del lavoro", domande retoriche, chiusure morali.
- Niente aggettivi che giudicano senza dati ("enorme", "incredibile", "salato"). Se una cosa è cara, si scrive quanto costa.
- Si parla al lettore con il "tu". Il sito parla come "noi" solo quando descrive cosa fa SoldiBuoni.
- Niente consigli d'acquisto, nessun fornitore nominato come migliore.

## Nomi

- Il sito e l'app si chiamano SoldiBuoni. "La tua casa" non è il nome dell'app: indica solo la pagina personale, compilata con i dati di chi la usa. Per l'invito si scrive "Crea la tua casa".

## Numeri e fonti

- Ogni numero che non è un nostro calcolo ha una fonte primaria: ARERA, ISTAT, Agenzia delle Entrate, Dipartimento delle Finanze, Gazzetta Ufficiale, BCE, Cittadinanzattiva. Le fonti secondarie (comparatori, giornali) solo se il dato esiste solo lì, e si scrive cosa misurano (per esempio "media di quattro offerte simulate su Facile.it").
- La fonte si scrive accanto al dato con periodo di riferimento e data di pubblicazione, e va nella sezione Fonti dell'articolo (prop `fonti` di `Articolo.astro`) con il link.
- I nostri calcoli si dichiarano come tali: "nostro calcolo", "ipotesi SoldiBuoni".
- I dati che cambiano (prezzi, tassi, aliquote) stanno nei moduli in `src/data/` e le pagine li leggono da lì, così si aggiornano in un posto solo.
- Una norma si cita con il suo riferimento (articolo, legge, delibera) e, se è in discussione, si scrive cosa prevede la legge in vigore e cosa prevede la proposta.

## SEO

- Il titolo della pagina risponde alla ricerca: contiene il termine che la gente cerca e, se c'è, il numero ("TARI 2025: 340 € in media").
- La prima frase del lead risponde alla domanda del titolo.
- Ogni guida linka l'hub di appartenenza, lo strumento collegato e almeno due guide correlate.
- Domande frequenti solo se sono domande reali, con risposte di due o tre frasi.
- `aggiornato` si cambia solo quando cambia il contenuto.
- Una pagina nuova deve dire qualcosa che nessun'altra pagina del sito dice. Se cambia solo il numero o il nome della città, non va su Google (`ops/AGENTI.md`, "Cosa non si fa più").
