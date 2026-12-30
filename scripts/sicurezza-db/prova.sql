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

select 'CEDE | ' || chi || ' | ' || cosa || ' | atteso ' || atteso || ', ottenuto ' || ottenuto from prova.esiti where ottenuto is distinct from atteso;
select count(*) || ' prove, ' || count(*) filter (where ottenuto is distinct from atteso) || ' non superate' from prova.esiti;
do $$ begin if exists (select 1 from prova.esiti where ottenuto is distinct from atteso) then raise exception 'regole di accesso da correggere'; end if; end $$;
