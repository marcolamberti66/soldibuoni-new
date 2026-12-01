-- ─────────────────────────────────────────────────────────────
-- SoldiBuoni · migrazione 7 (registro della casa: garanzie,
-- manutenzioni, documenti, contatti). Idempotente.
-- Finché non è eseguita, il registro resta sul dispositivo:
-- l'app salta la tabella se non esiste (vedi src/casa/sync.js).
-- ─────────────────────────────────────────────────────────────

create table if not exists public.registro (
  id uuid primary key,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  casa_id uuid not null references public.case on delete cascade,
  tipo text not null check (tipo in ('garanzia', 'manutenzione', 'documento', 'contatto')),
  titolo text not null check (length(titolo) between 1 and 80),
  categoria text check (categoria is null or length(categoria) <= 30),
  data date,
  scadenza date,
  ogni_mesi smallint check (ogni_mesi is null or ogni_mesi between 1 and 120),
  importo numeric(10,2) check (importo is null or importo >= 0),
  telefono text check (telefono is null or length(telefono) <= 30),
  email text check (email is null or length(email) <= 120),
  nota text check (nota is null or length(nota) <= 400),
  modello text check (modello is null or length(modello) <= 80),
  seriale text check (seriale is null or length(seriale) <= 60),
  preavviso_giorni smallint check (preavviso_giorni is null or preavviso_giorni between 0 and 365),
  contatto_id uuid,
  creato_il timestamptz default now(),
  aggiornato_il timestamptz
);
create index if not exists registro_casa on public.registro (casa_id, tipo);

alter table public.registro enable row level security;
revoke all on public.registro from anon;
grant select, insert, update, delete on public.registro to authenticated;
drop policy if exists "chi ci vive" on public.registro;
create policy "chi ci vive" on public.registro for all using (public.puo_accedere(casa_id)) with check (public.puo_accedere(casa_id));

-- Quando una casa si unisce a un'altra (accetta_invito), anche il registro la segue.
create or replace function public.accetta_invito(p_codice text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  inv public.inviti;
  vecchia uuid;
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

  for vecchia in select id from public.case where user_id = auth.uid() and id <> inv.casa_id loop
    update public.documenti  set casa_id = inv.casa_id where casa_id = vecchia;
    update public.ricorrenti set casa_id = inv.casa_id where casa_id = vecchia;
    update public.promemoria set casa_id = inv.casa_id where casa_id = vecchia;
    update public.conviventi set casa_id = inv.casa_id where casa_id = vecchia;
    update public.movimenti  set casa_id = inv.casa_id where casa_id = vecchia;
    update public.registro   set casa_id = inv.casa_id where casa_id = vecchia;
    delete from public.case where id = vecchia;
  end loop;
  delete from public.case_membri where user_id = auth.uid();

  insert into public.case_membri (casa_id, user_id) values (inv.casa_id, auth.uid()) on conflict do nothing;
  update public.inviti set usato_da = auth.uid(), usato_il = now() where codice = inv.codice;
  return inv.casa_id;
end $$;
revoke all on function public.accetta_invito(text) from public, anon;
grant execute on function public.accetta_invito(text) to authenticated;

select to_regclass('public.registro') as registro;
