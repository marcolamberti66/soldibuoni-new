-- Dati finti: Anna ha una casa piena, Bruno è un estraneo con la sua, Carla riceve un invito.
insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a', 'anna@example.invalid'),
  ('00000000-0000-0000-0000-00000000000b', 'bruno@example.invalid'),
  ('00000000-0000-0000-0000-00000000000c', 'carla@example.invalid');
insert into public.case (id, user_id, nome) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'casa di Anna'),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'casa di Bruno');

create schema prova;
grant usage on schema prova to anon, authenticated;
create table prova.esiti (chi text, cosa text, atteso text, ottenuto text);
create table prova.tabelle as
  select c.relname::text as nome, c.relkind = 'r' as tabella, c.relrowsecurity as rls
  from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v', 'm', 'p', 'f');
grant all on all tables in schema prova to anon, authenticated;

-- Una riga di Anna in ogni tabella, anche in quelle future. I vincoli sui valori non interessano qui.
do $$
declare t text; c record; cols text; vals text; n int;
begin
  for t in select nome from prova.tabelle where tabella and nome not in ('case', 'amministratori') loop
    for c in select conname from pg_constraint where conrelid = format('public.%I', t)::regclass and contype = 'c' loop
      execute format('alter table public.%I drop constraint %I', t, c.conname);
    end loop;
    cols := ''; vals := '';
    for c in select column_name as n, data_type as d from information_schema.columns
             where table_schema = 'public' and table_name = t and is_identity = 'NO' and is_generated = 'NEVER'
               and (column_name in ('casa_id', 'user_id', 'creato_da') or (is_nullable = 'NO' and column_default is null)) loop
      cols := cols || ',' || quote_ident(c.n);
      vals := vals || ',' || case
        when c.n = 'casa_id' then quote_literal('10000000-0000-0000-0000-00000000000a')
        when c.n in ('user_id', 'creato_da') then quote_literal('00000000-0000-0000-0000-00000000000a')
        when c.d = 'uuid' then 'gen_random_uuid()'
        when c.n = 'codice' then quote_literal('ANNA2345')
        when c.d in ('text', 'character varying') then quote_literal('x')
        when c.d in ('date', 'timestamp with time zone') then 'now()'
        when c.d in ('jsonb', 'json', 'ARRAY') then quote_literal('{}')
        when c.d = 'boolean' then 'false'
        else '1' end;
    end loop;
    if cols = '' then execute format('insert into public.%I default values', t);
    else execute format('insert into public.%I (%s) values (%s)', t, substr(cols, 2), substr(vals, 2)); end if;
    execute format('select count(*) from public.%I', t) into n;
    if n = 0 then raise exception 'riga di prova mancante in %', t; end if;
  end loop;
end $$;

insert into prova.esiti select 'struttura', nome || ': regole per riga attive', 'true', rls::text from prova.tabelle where tabella;

-- Quante righe di altri riesce a leggere, cambiare o cancellare chi è collegato ora. "0" o "negato" vanno bene.
create function prova.intruso(chi text) returns void language plpgsql as $$
declare t record; op text; q text; n int; r text; col text; altre text;
begin
  for t in select nome, tabella from prova.tabelle loop
    altre := case when t.nome = 'case' then 'where nome = ''casa di Anna''' else '' end;
    select a.attname into col from pg_attribute a where a.attrelid = format('public.%I', t.nome)::regclass and a.attnum > 0 and not a.attisdropped and a.attidentity = '' and a.attgenerated = '' order by a.attnum limit 1;
    foreach op in array array['legge', 'cambia', 'cancella'] loop
      continue when op <> 'legge' and not t.tabella;
      q := case op
        when 'legge' then format('select 1 from public.%I %s', t.nome, altre)
        when 'cambia' then format('update public.%I set %I = %I %s', t.nome, col, col, altre)
        else format('delete from public.%I %s', t.nome, altre) end;
      begin
        execute q; get diagnostics n = row_count; r := case when n = 0 then 'bloccato' else 'PASSA: ' || n || ' righe' end;
        -- Una vista vuota non prova niente: chi non è amministratore non deve proprio poterla aprire.
        if not t.tabella then r := 'PASSA: vista aperta'; end if;
      exception when insufficient_privilege then r := 'bloccato'; end;
      insert into prova.esiti values (chi, op || ' ' || t.nome, 'bloccato', r);
    end loop;
  end loop;
  foreach q in array array[
    'insert into public.case_membri (casa_id, user_id) values (''10000000-0000-0000-0000-00000000000a'', auth.uid())',
    'insert into public.inviti (codice, casa_id) values (''ZZZZ2222'', ''10000000-0000-0000-0000-00000000000a'')',
    'insert into public.amministratori (user_id) values (auth.uid())',
    'insert into public.promemoria (casa_id) values (''10000000-0000-0000-0000-00000000000a'')'] loop
    begin execute q; r := 'PASSA'; exception when insufficient_privilege then r := 'bloccato'; end;
    insert into prova.esiti values (chi, q, 'bloccato', r);
  end loop;
  foreach q in array array['persone_casa(''10000000-0000-0000-0000-00000000000a'')', 'statistiche_totali()', 'statistiche(30)', 'statistiche_visite(30)'] loop
    begin execute 'select 1 from public.' || q; get diagnostics n = row_count; r := case when n = 0 then 'bloccato' else 'PASSA: ' || n || ' righe' end;
    exception when insufficient_privilege then r := 'bloccato'; end;
    insert into prova.esiti values (chi, q, 'bloccato', r);
  end loop;
end $$;
grant execute on all functions in schema prova to anon, authenticated;

set role anon;
select prova.intruso('senza accesso');
reset role;

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select prova.intruso('estraneo registrato');
-- Bruno non può nemmeno spostare la sua casa sotto il nome di Anna o prendersi la sua.
update public.case set user_id = '00000000-0000-0000-0000-00000000000a' where nome = 'casa di Bruno';
reset role;
insert into prova.esiti select 'estraneo registrato', 'il proprietario di una casa non cambia', '00000000-0000-0000-0000-00000000000b', user_id::text from public.case where nome = 'casa di Bruno';

-- Controprove: chi ha diritto deve riuscire, altrimenti "bloccato" non vorrebbe dire nulla.
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into prova.esiti select 'Anna', 'legge i suoi documenti', '1', count(*)::text from public.documenti;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
insert into prova.esiti select 'Carla', 'prima dell''invito non legge', '0', count(*)::text from public.documenti;
do $$ begin perform public.accetta_invito('ANNA2345'); end $$;
insert into prova.esiti select 'Carla', 'dopo l''invito legge', '1', count(*)::text from public.documenti;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
delete from public.case_membri where user_id = '00000000-0000-0000-0000-00000000000c';
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
insert into prova.esiti select 'Carla', 'dopo essere stata tolta non legge più', '0', count(*)::text from public.documenti;
reset role;

-- Link in sola lettura ai conti (migrazione 12): chi ha il codice vede nomi e saldi, nient'altro, finché è attivo.
-- Anna paga 30 € (10,01 suoi, 19,99 di Dario), Dario le ridà 5 €.
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
delete from public.conviventi; delete from public.movimenti; delete from public.conti_link;
insert into public.conviventi (id, casa_id, nome) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-00000000000a', 'Anna'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-00000000000a', 'Dario'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-00000000000a', 'Elia');
insert into public.movimenti (id, casa_id, tipo, descrizione, importo, data, pagato_da, a_chi, quote) values
  (gen_random_uuid(), '10000000-0000-0000-0000-00000000000a', 'spesa', 'SEGRETO', 30, '2026-12-01', '20000000-0000-0000-0000-000000000001', null,
   '{"20000000-0000-0000-0000-000000000001": 10.01, "20000000-0000-0000-0000-000000000002": 19.99}'),
  (gen_random_uuid(), '10000000-0000-0000-0000-00000000000a', 'rimborso', 'Rimborso', 5, '2026-12-02', '20000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', null);
reset role;
create table prova.codici (n int, c text); grant all on prova.codici to anon, authenticated;
create function prova.apre(k int) returns text language sql as $$ select coalesce(public.conti_da_link((select c from prova.codici where n = k)) ->> 'persone', 'chiuso') $$;
create function prova.nuovo(k int) returns void language sql as $$ insert into prova.codici select k, public.crea_conti_link('10000000-0000-0000-0000-00000000000a') ->> 'codice' $$;
grant execute on all functions in schema prova to anon, authenticated;

set role authenticated;
select prova.nuovo(1);
set role anon;
insert into prova.esiti select 'link', 'mostra solo nomi e saldi', '[{"nome": "Anna", "saldo": 1499}, {"nome": "Dario", "saldo": -1499}, {"nome": "Elia", "saldo": 0}]', prova.apre(1);
insert into prova.esiti select 'link', 'non contiene altri campi', 'persone,scade_il', string_agg(k, ',' order by k) from jsonb_object_keys(public.conti_da_link((select c from prova.codici where n = 1))) k;
insert into prova.esiti select 'link', 'codice sbagliato, vuoto, nullo o con caratteri jolly', '0',
  count(public.conti_da_link(x))::text from unnest(array[repeat('0', 32), '', null, '%', repeat('_', 32)]) x;
do $$ declare r text; begin
  begin perform public.crea_conti_link('10000000-0000-0000-0000-00000000000a'); r := 'PASSA'; exception when insufficient_privilege then r := 'bloccato'; end;
  insert into prova.esiti values ('senza accesso', 'crea un link', 'bloccato', r);
end $$;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$ declare r text; n int; begin
  begin perform public.crea_conti_link('10000000-0000-0000-0000-00000000000a'); r := 'PASSA'; exception when insufficient_privilege then r := 'bloccato'; end;
  insert into prova.esiti values ('estraneo registrato', 'crea un link sulla casa di Anna', 'bloccato', r);
  begin insert into public.conti_link (casa_id, creato_da, impronta, scade_il) values ('10000000-0000-0000-0000-00000000000b', auth.uid(), repeat('a', 64), now()); r := 'PASSA'; exception when insufficient_privilege then r := 'bloccato'; end;
  insert into prova.esiti values ('estraneo registrato', 'scrive un link senza la funzione', 'bloccato', r);
  delete from public.conti_link where casa_id = '10000000-0000-0000-0000-00000000000a'; get diagnostics n = row_count;
  insert into prova.esiti values ('estraneo registrato', 'spegne il link di Anna', '0', n::text);
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
do $$ declare r text; begin
  begin perform impronta from public.conti_link; r := 'PASSA'; exception when insufficient_privilege then r := 'bloccato'; end;
  insert into prova.esiti values ('Anna', 'legge l''impronta del codice', 'bloccato', r);
end $$;
insert into prova.esiti select 'Anna', 'vede che il suo link è attivo', '1', count(casa_id)::text from public.conti_link;
select prova.nuovo(2);
insert into prova.esiti select 'link', 'quello vecchio si chiude quando se ne crea uno nuovo', 'chiuso', prova.apre(1);
insert into prova.esiti select 'link', 'quello nuovo si apre', 'true', (prova.apre(2) <> 'chiuso')::text;
delete from public.conti_link where casa_id = '10000000-0000-0000-0000-00000000000a';
insert into prova.esiti select 'link', 'spento', 'chiuso', prova.apre(2);
select prova.nuovo(3);
reset role;
update public.conti_link set creato_il = now() - interval '31 days', scade_il = now() - interval '1 second';
set role anon;
insert into prova.esiti select 'link', 'scaduto', 'chiuso', prova.apre(3);
set role authenticated;
select prova.nuovo(4);
update public.conviventi set nome = 'Elia B.' where nome = 'Elia';
insert into prova.esiti select 'link', 'resta aperto se cambia un nome', 'true', (prova.apre(4) <> 'chiuso')::text;
update public.conviventi set attivo = false where nome = 'Dario';
insert into prova.esiti select 'link', 'si spegne se una persona è tolta dai conti', 'chiuso', prova.apre(4);
select prova.nuovo(5);
delete from public.conviventi where nome = 'Elia B.';
insert into prova.esiti select 'link', 'si spegne se una persona è eliminata dai conti', 'chiuso', prova.apre(5);
reset role;
insert into public.case_membri (casa_id, user_id) values ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000c');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select prova.nuovo(6);
insert into prova.esiti select 'link', 'creato da chi è stato invitato', 'true', (prova.apre(6) <> 'chiuso')::text;
delete from public.case_membri where user_id = auth.uid();
insert into prova.esiti select 'link', 'si spegne se chi è invitato esce dalla casa', 'chiuso', prova.apre(6);
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select prova.nuovo(7);
delete from public.case where nome = 'casa di Anna';
insert into prova.esiti select 'link', 'si spegne se la casa è eliminata', 'chiuso', prova.apre(7);
reset role;

select 'CEDE | ' || chi || ' | ' || cosa || ' | atteso ' || atteso || ', ottenuto ' || ottenuto from prova.esiti where ottenuto is distinct from atteso;
select count(*) || ' prove, ' || count(*) filter (where ottenuto is distinct from atteso) || ' non superate' from prova.esiti;
do $$ begin if exists (select 1 from prova.esiti where ottenuto is distinct from atteso) then raise exception 'regole di accesso da correggere'; end if; end $$;
