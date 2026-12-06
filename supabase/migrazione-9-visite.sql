-- Migrazione 9: conteggio anonimo delle pagine viste (6 dicembre 2026).
-- Google Analytics conta solo chi accetta i cookie; questo conteggio vale per tutte le visite.
-- Per ogni pagina aperta sul sito o nell'app registra tre cose: la data, il percorso della pagina
-- (senza parametri né frammento) e il nome del sito di provenienza (solo il dominio, oppure
-- "diretto" o "interno"). Nessun cookie, nessun identificativo, nessun IP: due righe non si
-- possono collegare alla stessa persona.
-- Chiunque può scrivere, nessuno può leggere se non tramite la funzione riservata agli
-- amministratori (pagina /statistiche). Idempotente. Si esegue una volta, dall'editor SQL di Supabase.

create table if not exists public.visite (
  id bigint generated always as identity primary key,
  giorno date not null default (now() at time zone 'Europe/Rome')::date,
  pagina text not null check (pagina ~ '^/' and length(pagina) <= 120),
  fonte text not null check (length(fonte) between 1 and 60)
);
create index if not exists visite_giorno on public.visite (giorno);
alter table public.visite enable row level security;
drop policy if exists "solo inserimento" on public.visite;
create policy "solo inserimento" on public.visite for insert to anon, authenticated
  with check (giorno = (now() at time zone 'Europe/Rome')::date);
-- Supabase dà di default tutti i permessi sulle tabelle nuove: li togliamo e lasciamo solo
-- l'inserimento di pagina e fonte (la data la mette il database).
revoke all on public.visite from anon, authenticated;
grant insert (pagina, fonte) on public.visite to anon, authenticated;

create or replace function public.statistiche_visite(giorni int default 90)
returns table (giorno date, pagina text, fonte text, n bigint)
language sql security definer set search_path = public stable as $$
  select v.giorno, v.pagina, v.fonte, count(*)::bigint
  from public.visite v
  where exists (select 1 from public.amministratori a where a.user_id = auth.uid())
    and v.giorno >= current_date - least(greatest(giorni, 1), 400)
  group by 1, 2, 3
  order by 1;
$$;
revoke all on function public.statistiche_visite(int) from public, anon;
grant execute on function public.statistiche_visite(int) to authenticated;

-- Lettura diretta dall'editor SQL, se serve (l'editor ha i permessi pieni):
--   select giorno, count(*) from public.visite group by 1 order by 1 desc limit 30;
--   select pagina, count(*) from public.visite where giorno > current_date - 30 group by 1 order by 2 desc limit 30;
--   select fonte, count(*) from public.visite where giorno > current_date - 30 group by 1 order by 2 desc;
