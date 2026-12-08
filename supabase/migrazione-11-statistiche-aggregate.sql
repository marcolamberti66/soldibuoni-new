-- Migrazione 11: statistiche delle bollette solo in forma aggregata (8 dicembre 2026).
--
-- La vista benchmark_anonimo della migrazione 10 aveva una riga per ogni documento, con area del CAP,
-- mese, numero di persone e tipo di riscaldamento: in un'area piccola una riga può ricondurre a una
-- casa, quindi non è un dato anonimo (EDPB, linee guida 02/2026 sull'anonimizzazione: individuazione,
-- collegabilità, deduzione). La sostituiamo con una vista che restituisce solo gruppi con almeno 30 case
-- diverse, senza righe per documento. Nessuna pagina e nessuna funzione usa queste viste.
--
-- Da eseguire nell'editor SQL di Supabase. Si può rieseguire senza effetti collaterali.

drop view if exists public.benchmark_anonimo;

create or replace view public.statistiche_bollette as
select left(c.cap, 1) as macroarea,                         -- prima cifra del CAP: area postale ampia
       d.categoria,
       date_trunc('quarter', d.periodo_al)::date as trimestre,
       count(distinct c.id) as case_distinte,
       round(percentile_cont(0.5) within group (order by d.importo / d.consumo)::numeric, 3) as costo_unitario_mediano
from public.documenti d
join public.case c on c.id = d.casa_id
where d.categoria in ('luce', 'gas')
  and d.consumo > 0 and d.importo > 0
  and d.periodo_al is not null
  and c.cap is not null
  and coalesce(c.uso, 'principale') = 'principale'
group by 1, 2, 3
having count(distinct c.id) >= 30;

revoke all on public.statistiche_bollette from anon, authenticated;

-- Verifica: deve restituire zero righe con meno di 30 case.
-- select * from public.statistiche_bollette where case_distinte < 30;
