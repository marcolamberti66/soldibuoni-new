-- ─────────────────────────────────────────────────────────────
-- SoldiBuoni · migrazione 12 (link in sola lettura ai conti di Dividi).
-- 1° gennaio 2027. Idempotente. Si esegue una volta, dall'editor SQL di Supabase, PRIMA di pubblicare
-- la versione dell'app con il link: la versione online adesso non usa nulla di quello che crea.
-- Se non è eseguita, l'app nasconde la funzione e il resto continua a funzionare.
--
-- Regole:
--  · un solo link attivo per casa, valido 30 giorni; crearne uno nuovo spegne il precedente;
--  · il codice del link (122 bit casuali) non si conserva: qui resta solo la sua impronta SHA-256;
--  · chi ha il link riceve solo nomi e saldi, mai spese, date, bollette, indirizzo o identificativi;
--  · il link si spegne da solo se qualcuno viene tolto dai conti o esce dalla casa.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.conti_link (
  casa_id uuid primary key references public.case on delete cascade,
  creato_da uuid not null references auth.users on delete cascade,
  impronta text not null unique check (impronta ~ '^[0-9a-f]{64}$'),
  creato_il timestamptz not null default now(),
  scade_il timestamptz not null,
  check (scade_il <= creato_il + interval '31 days')
);

alter table public.conti_link enable row level security;
revoke all on public.conti_link from anon, authenticated;
-- Chi vive nella casa vede se un link c'è e fino a quando, e lo può spegnere. L'impronta non si legge
-- e le righe si scrivono solo con crea_conti_link.
grant select (casa_id, creato_il, scade_il), delete on public.conti_link to authenticated;
drop policy if exists "chi ci vive" on public.conti_link;
create policy "chi ci vive" on public.conti_link for all using (public.puo_accedere(casa_id)) with check (public.puo_accedere(casa_id));

-- Crea il link (o sostituisce quello che c'era). Il codice esce solo qui, una volta.
create or replace function public.crea_conti_link(p_casa uuid)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  codice text := replace(gen_random_uuid()::text, '-', '');
  riga public.conti_link;
begin
  if auth.uid() is null or not public.puo_accedere(p_casa) then raise exception 'accesso negato' using errcode = '42501'; end if;
  insert into public.conti_link (casa_id, creato_da, impronta, creato_il, scade_il)
  values (p_casa, auth.uid(), encode(sha256(convert_to(codice, 'UTF8')), 'hex'), now(), now() + interval '30 days')
  on conflict (casa_id) do update set creato_da = excluded.creato_da, impronta = excluded.impronta,
    creato_il = excluded.creato_il, scade_il = excluded.scade_il
  returning * into riga;
  return jsonb_build_object('codice', codice, 'creato_il', riga.creato_il, 'scade_il', riga.scade_il);
end $$;
revoke all on function public.crea_conti_link(uuid) from public, anon;
grant execute on function public.crea_conti_link(uuid) to authenticated;

-- L'unica porta per chi non ha un account. Codice sbagliato, scaduto o spento: sempre null, senza dire perché.
-- I saldi sono in centesimi e seguono lo stesso calcolo di src/casa/conti.js.
create or replace function public.conti_da_link(p_codice text)
returns jsonb language sql stable security definer set search_path = public as $$
  with l as (
    select casa_id, scade_il from public.conti_link
    where p_codice ~ '^[0-9a-f]{32}$'
      and impronta = encode(sha256(convert_to(p_codice, 'UTF8')), 'hex')
      and scade_il > now()
  ), voci as (
    select m.pagato_da as chi, round(m.importo * 100) as c from public.movimenti m join l using (casa_id)
    union all
    select m.a_chi, -round(m.importo * 100) from public.movimenti m join l using (casa_id) where m.tipo = 'rimborso'
    union all
    select c.id, -round(q.value::numeric * 100)
    from public.movimenti m join l using (casa_id)
    cross join lateral jsonb_each_text(case when jsonb_typeof(m.quote) = 'object' then m.quote else '{}' end) q
    join public.conviventi c on c.casa_id = m.casa_id and c.id::text = q.key
    where m.tipo = 'spesa' and q.value ~ '^-?[0-9]+([.][0-9]+)?$'
  ), persone as (
    select c.id, c.nome, coalesce(c.attivo, true) as attivo,
           coalesce((select sum(v.c) from voci v where v.chi = c.id), 0)::bigint as saldo
    from public.conviventi c join l using (casa_id)
  )
  select jsonb_build_object(
    'scade_il', l.scade_il,
    'persone', coalesce((select jsonb_agg(jsonb_build_object('nome', p.nome, 'saldo', p.saldo) order by p.id)
                         from persone p where p.attivo or p.saldo <> 0), '[]'::jsonb))
  from l;
$$;
revoke all on function public.conti_da_link(text) from public;
grant execute on function public.conti_da_link(text) to anon, authenticated;

-- Chi viene tolto potrebbe avere ancora il link nella chat: si spegne, e chi resta ne manda uno nuovo.
-- Security definer perché chi esce dalla casa, in quel momento, non ha più il permesso di cancellarlo.
create or replace function public.spegni_conti_link()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  delete from public.conti_link where casa_id = old.casa_id;
  return null;
end $$;
revoke all on function public.spegni_conti_link() from public, anon, authenticated;
drop trigger if exists membro_tolto_spegne_link on public.case_membri;
create trigger membro_tolto_spegne_link after delete on public.case_membri
  for each row execute function public.spegni_conti_link();
drop trigger if exists convivente_eliminato_spegne_link on public.conviventi;
create trigger convivente_eliminato_spegne_link after delete on public.conviventi
  for each row execute function public.spegni_conti_link();
drop trigger if exists convivente_tolto_spegne_link on public.conviventi;
create trigger convivente_tolto_spegne_link after update on public.conviventi
  for each row when (old.attivo is distinct from false and new.attivo is false) execute function public.spegni_conti_link();

-- Conteggio anonimo dei link creati (stessa lista della migrazione 10, più un nome).
alter table public.eventi drop constraint if exists eventi_nome_check;
alter table public.eventi add constraint eventi_nome_check check (nome in (
  'apertura','onboarding','bolletta_letta','bolletta_errore','voce_manuale','spesa_fissa','account','push_attivate',
  'app_installata','invito_install','condivisione','controllo','controllo_errore','controllo_casa',
  'sezione_condivisa','invito_creato','invito_accettato','dividi_attivato','spesa_divisa','rimborso','sollecito',
  'immagine_condivisa','dividi_link','dividi_link_aperto','widget_tari',
  'spesa_letta','schermata','registro_voce','lettera','quanto_costa',
  'casa_aggiunta','soggiorno','soggiorni_importati','simulatore_affitti','conti_link_creato'));

-- Le API rileggono subito tabella e funzioni nuove.
notify pgrst, 'reload schema';

-- Verifica: regole_attive true, anonimi_tabella false, anonimi_lettura true, anonimi_creazione false.
select (select relrowsecurity from pg_class where oid = 'public.conti_link'::regclass) as regole_attive,
       has_any_column_privilege('anon', 'public.conti_link', 'select') as anonimi_tabella,
       has_function_privilege('anon', 'public.conti_da_link(text)', 'execute') as anonimi_lettura,
       has_function_privilege('anon', 'public.crea_conti_link(uuid)', 'execute') as anonimi_creazione;
