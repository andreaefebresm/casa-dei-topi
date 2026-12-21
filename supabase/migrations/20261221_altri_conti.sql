-- Grana, 21 dicembre 2026: altri conti oltre a day by day, risparmio e buoni pasto (contanti, seconda carta…).
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- Non cambia né cancella i conti e i movimenti che ci sono già.

-- 1. nuovo tipo 'altro': se ne possono avere più di uno, ognuno con il suo nome
do $$
declare
  r record;
  col_tipo smallint;
begin
  select attnum into col_tipo from pg_attribute where attrelid = 'public.conti'::regclass and attname = 'tipo';

  -- regole che limitano i tipi ammessi o che permettono un solo conto per tipo
  for r in select conname from pg_constraint
           where conrelid = 'public.conti'::regclass and contype in ('c', 'u') and col_tipo = any(conkey) loop
    execute format('alter table public.conti drop constraint %I', r.conname);
  end loop;
  for r in select i.indexrelid::regclass as nome from pg_index i
           where i.indrelid = 'public.conti'::regclass and i.indisunique and not i.indisprimary
             and col_tipo = any(i.indkey::smallint[])
             and i.indexrelid <> coalesce(to_regclass('public.conti_tipo_unico'), 0::regclass) loop
    execute format('drop index %s', r.nome);
  end loop;
end $$;

alter table public.conti add constraint conti_tipo_check
  check (tipo in ('corrente', 'risparmio', 'comune', 'buoni', 'altro'));
-- day by day, risparmio e buoni restano uno solo per persona
create unique index if not exists conti_tipo_unico
  on public.conti (household_id, user_id, tipo) where tipo in ('corrente', 'risparmio', 'buoni');

-- 2. colonne nuove
alter table public.conti add column if not exists nel_disponibile boolean not null default false; -- conta in "Puoi spendere"
alter table public.conti add column if not exists chiuso boolean not null default false;          -- nascosto, i movimenti restano

-- 3. ognuno modifica solo i propri conti
drop policy if exists conti_modifica_miei on public.conti;
create policy conti_modifica_miei on public.conti for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 4. togliere un conto: se è senza movimenti si elimina, altrimenti si nasconde e i movimenti restano
create or replace function public.togli_conto(p_id uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from conti where id = p_id and user_id = auth.uid() and tipo = 'altro') then
    raise exception 'Conto non trovato';
  end if;
  if exists (select 1 from spese where conto_id = p_id)
     or exists (select 1 from guadagni where conto_id = p_id)
     or exists (select 1 from trasferimenti where da_conto = p_id or a_conto = p_id) then
    update conti set chiuso = true, nel_disponibile = false where id = p_id;
    return 'chiuso';
  end if;
  delete from rettifiche where conto_id = p_id;
  delete from conti where id = p_id;
  return 'eliminato';
end $$;
revoke all on function public.togli_conto(uuid) from public, anon;
grant execute on function public.togli_conto(uuid) to authenticated;
