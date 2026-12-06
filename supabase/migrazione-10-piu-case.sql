-- ─────────────────────────────────────────────────────────────
-- SoldiBuoni · migrazione 10 (più case per account, case in affitto).
-- 6 dicembre 2026. Idempotente. Si esegue una volta, dall'editor SQL di Supabase,
-- PRIMA di pubblicare la versione dell'app con più case: la funzione accetta_invito
-- di prima fondeva e cancellava le altre case di chi accettava un invito.
-- Finché non è eseguita, l'app salva i campi nuovi e i soggiorni solo sul dispositivo
-- (vedi src/casa/sync.js).
-- ─────────────────────────────────────────────────────────────

-- 1. A cosa serve la casa e i dati per il rendimento.
alter table public.case add column if not exists uso text;
alter table public.case drop constraint if exists case_uso_check;
alter table public.case add constraint case_uso_check check (uso is null or uso in ('principale', 'seconda', 'breve', 'lungo'));
alter table public.case add column if not exists valore numeric(12,2) check (valore is null or valore >= 0);
alter table public.case add column if not exists regime text check (regime is null or regime in ('cedolare', 'ordinario'));
alter table public.case add column if not exists cedolare_ridotta boolean;
alter table public.case add column if not exists canone numeric(10,2) check (canone is null or canone >= 0);
alter table public.case add column if not exists concordato boolean;
alter table public.case add column if not exists gestione_pct numeric(5,2) check (gestione_pct is null or gestione_pct between 0 and 100);
alter table public.case add column if not exists aliquota_irpef numeric(5,2) check (aliquota_irpef is null or aliquota_irpef between 0 and 60);
alter table public.case add column if not exists disponibile_dal date;
alter table public.case add column if not exists notti_bloccate smallint check (notti_bloccate is null or notti_bloccate between 0 and 366);

-- 2. Soggiorni delle case in affitto breve. Nessun dato degli ospiti: né nomi né contatti.
--    "rif" è un'impronta (SHA-256 troncato) del codice di prenotazione, serve solo a non
--    importare due volte lo stesso soggiorno.
create table if not exists public.soggiorni (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  casa_id uuid not null references public.case on delete cascade,
  canale text check (canale is null or canale in ('airbnb', 'booking', 'vrbo', 'diretto', 'altro')),
  arrivo date not null,
  partenza date not null check (partenza > arrivo and partenza - arrivo <= 366),
  ospiti smallint check (ospiti is null or ospiti between 0 and 50),
  lordo numeric(10,2) check (lordo is null or lordo >= 0),
  pulizie numeric(10,2) check (pulizie is null or pulizie >= 0),
  commissione numeric(10,2) check (commissione is null or commissione >= 0),
  ritenuta numeric(10,2) check (ritenuta is null or ritenuta >= 0),
  tassa_soggiorno numeric(10,2) check (tassa_soggiorno is null or tassa_soggiorno >= 0),
  costi numeric(10,2) check (costi is null or costi >= 0),
  stato text check (stato is null or stato in ('confermata', 'cancellata')),
  fonte text check (fonte is null or fonte in ('csv', 'manuale')),
  rif text check (rif is null or rif ~ '^[0-9a-f]{16,64}$'),
  annuncio text check (annuncio is null or length(annuncio) <= 80),
  creato_il timestamptz default now(),
  aggiornato_il timestamptz
);
create index if not exists soggiorni_casa on public.soggiorni (casa_id, arrivo);

alter table public.soggiorni enable row level security;
revoke all on public.soggiorni from anon, authenticated;
grant select, insert, update, delete on public.soggiorni to authenticated;
drop policy if exists "chi ci vive" on public.soggiorni;
create policy "chi ci vive" on public.soggiorni for all using (public.puo_accedere(casa_id)) with check (public.puo_accedere(casa_id));

-- 3. Accettare un invito aggiunge la casa condivisa alle tue, senza toccare le altre.
--    Si eliminano solo le tue case vuote (nessun dato inserito), che di solito sono quelle
--    create entrando dal link d'invito.
create or replace function public.accetta_invito(p_codice text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  inv public.inviti;
begin
  if auth.uid() is null then raise exception 'accesso richiesto'; end if;
  select * into inv from public.inviti where codice = upper(p_codice) for update;
  if inv.codice is null then raise exception 'invito inesistente'; end if;
  if exists (select 1 from public.case where id = inv.casa_id and user_id = auth.uid())
     or exists (select 1 from public.case_membri where casa_id = inv.casa_id and user_id = auth.uid()) then
    return inv.casa_id;
  end if;
  if inv.usato_da is not null then raise exception 'invito già usato'; end if;
  if inv.scade_il < now() then raise exception 'invito scaduto'; end if;

  delete from public.case c
  where c.user_id = auth.uid() and c.id <> inv.casa_id
    and not exists (select 1 from public.case_membri m where m.casa_id = c.id)
    and not exists (select 1 from public.documenti x where x.casa_id = c.id)
    and not exists (select 1 from public.ricorrenti x where x.casa_id = c.id)
    and not exists (select 1 from public.promemoria x where x.casa_id = c.id)
    and not exists (select 1 from public.conviventi x where x.casa_id = c.id)
    and not exists (select 1 from public.movimenti x where x.casa_id = c.id)
    and not exists (select 1 from public.registro x where x.casa_id = c.id)
    and not exists (select 1 from public.soggiorni x where x.casa_id = c.id);

  insert into public.case_membri (casa_id, user_id) values (inv.casa_id, auth.uid()) on conflict do nothing;
  update public.inviti set usato_da = auth.uid(), usato_il = now() where codice = inv.codice;
  return inv.casa_id;
end $$;
revoke all on function public.accetta_invito(text) from public, anon;
grant execute on function public.accetta_invito(text) to authenticated;

-- 4. I confronti anonimi delle bollette valgono solo per le case in cui si vive:
--    i consumi di una casa con ospiti o di una seconda casa falserebbero la media.
create or replace view public.benchmark_anonimo as
select left(c.cap, 2) as area, d.categoria, date_trunc('month', d.periodo_al)::date as mese,
       c.persone, c.riscaldamento,
       d.importo / greatest(1, (d.periodo_al - d.periodo_dal + 1) / 30.4375) as importo_mensile,
       case when d.consumo > 0 then d.importo / d.consumo end as costo_unitario,
       d.prezzo_materia, d.tipo_prezzo
from public.documenti d join public.case c on c.id = d.casa_id
where d.periodo_al is not null and d.periodo_dal is not null and c.cap is not null
  and coalesce(c.uso, 'principale') = 'principale';
revoke all on public.benchmark_anonimo from anon, authenticated;

-- 5. Totali per /statistiche: anche case per uso e soggiorni (solo conteggi).
create or replace function public.statistiche_totali()
returns table (voce text, n bigint)
language sql security definer set search_path = public stable as $$
  select * from (
    select 'account'::text, (select count(*) from auth.users)
    union all select 'case', (select count(*) from public.case)
    union all select 'case_seconda', (select count(*) from public.case where uso = 'seconda')
    union all select 'case_breve', (select count(*) from public.case where uso = 'breve')
    union all select 'case_lungo', (select count(*) from public.case where uso = 'lungo')
    union all select 'account_piu_case', (select count(*) from (select user_id from public.case group by user_id having count(*) > 1) t)
    union all select 'soggiorni', (select count(*) from public.soggiorni)
    union all select 'documenti', (select count(*) from public.documenti)
    union all select 'spese_fisse', (select count(*) from public.ricorrenti)
    union all select 'email_lunedi', (select count(*) from public.notifiche where email_avvisi)
    union all select 'dispositivi_push', (select count(*) from public.push_iscrizioni)
  ) t(voce, n)
  where exists (select 1 from public.amministratori a where a.user_id = auth.uid());
$$;
revoke all on function public.statistiche_totali() from public, anon;
grant execute on function public.statistiche_totali() to authenticated;

-- 6. Eventi anonimi delle funzioni nuove (stessa lista della migrazione 8, più quattro nomi).
alter table public.eventi drop constraint if exists eventi_nome_check;
alter table public.eventi add constraint eventi_nome_check check (nome in (
  'apertura','onboarding','bolletta_letta','bolletta_errore','voce_manuale','spesa_fissa','account','push_attivate',
  'app_installata','invito_install','condivisione','controllo','controllo_errore','controllo_casa',
  'sezione_condivisa','invito_creato','invito_accettato','dividi_attivato','spesa_divisa','rimborso','sollecito',
  'immagine_condivisa','dividi_link','dividi_link_aperto','widget_tari',
  'spesa_letta','schermata','registro_voce','lettera','quanto_costa',
  'casa_aggiunta','soggiorno','soggiorni_importati','simulatore_affitti'));

select to_regclass('public.soggiorni') as soggiorni,
       (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'case' and column_name = 'uso') as colonna_uso;
