-- Migrazione 6: conteggi anonimi per il primo mese della strategia di diffusione.
-- Nuovi eventi: immagine del controllo bolletta, link dei conti di Dividi, widget TARI.
-- Finché non la esegui, questi eventi vengono rifiutati dal database (in silenzio) e non compaiono
-- nelle statistiche; il resto dell'app funziona uguale. Si esegue una volta, dall'editor SQL di Supabase.
alter table public.eventi drop constraint if exists eventi_nome_check;
alter table public.eventi add constraint eventi_nome_check check (nome in (
  'apertura','onboarding','bolletta_letta','bolletta_errore','voce_manuale','spesa_fissa','account','push_attivate',
  'app_installata','invito_install','condivisione','controllo','controllo_errore','controllo_casa',
  'sezione_condivisa','invito_creato','invito_accettato','dividi_attivato','spesa_divisa','rimborso','sollecito',
  'immagine_condivisa','dividi_link','dividi_link_aperto','widget_tari'));
