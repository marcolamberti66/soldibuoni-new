-- Migrazione 8: conteggi anonimi delle funzioni (1 dicembre 2026).
-- Aggiunge gli eventi: spesa_letta (documenti diversi dalle bollette letti e confermati, contati
-- dall'app dal 27 novembre ma finora rifiutati), schermata (quale schermata dell'app si apre, una
-- volta per sessione), registro_voce, lettera, quanto_costa.
-- Comprende anche gli eventi della migrazione 6: se la 6 non è mai stata eseguita, basta questa.
-- Idempotente. Si esegue una volta, dall'editor SQL di Supabase.
alter table public.eventi drop constraint if exists eventi_nome_check;
alter table public.eventi add constraint eventi_nome_check check (nome in (
  'apertura','onboarding','bolletta_letta','bolletta_errore','voce_manuale','spesa_fissa','account','push_attivate',
  'app_installata','invito_install','condivisione','controllo','controllo_errore','controllo_casa',
  'sezione_condivisa','invito_creato','invito_accettato','dividi_attivato','spesa_divisa','rimborso','sollecito',
  'immagine_condivisa','dividi_link','dividi_link_aperto','widget_tari',
  'spesa_letta','schermata','registro_voce','lettera','quanto_costa'));
