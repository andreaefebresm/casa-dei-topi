-- Grana, 21 dicembre 2026: categorie personalizzabili.
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- Contiene:
--   1. colonne nuove: ruolo (tasse, spese di lavoro, risparmio, entrate da lavoro) e descrizione
--   2. permessi: i membri della casa creano, modificano ed eliminano le categorie della casa
--   3. funzioni unisci_categoria ed elimina_categoria (controllano i movimenti anche quelli privati dell'altro)
--   4. il nuovo set deciso con Andrea il 21/12: rinomine, Giardino dentro Arredo, Altro, descrizioni, ruoli
-- Attenzione: il punto 4 sposta le spese di Giardino in Arredo. Non si annulla in automatico.

-- ---------- 1. colonne ----------
alter table public.categories add column if not exists ruolo text;
alter table public.categories add column if not exists descrizione text;
alter table public.categories drop constraint if exists categories_ruolo_check;
alter table public.categories add constraint categories_ruolo_check
  check (ruolo is null or ruolo in ('tasse', 'spese_lavoro', 'risparmio', 'entrata_lavoro'));
-- un ruolo per tipo, una sola volta per casa
create unique index if not exists categories_ruolo_unico
  on public.categories (household_id, ruolo) where ruolo is not null;

-- ---------- 2. permessi ----------
create or replace function public.sono_membro(p_household uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from household_members where household_id = p_household and user_id = auth.uid())
$$;

alter table public.categories enable row level security;
drop policy if exists categorie_leggi on public.categories;
create policy categorie_leggi on public.categories for select
  using (household_id is null or public.sono_membro(household_id));
drop policy if exists categorie_crea on public.categories;
create policy categorie_crea on public.categories for insert
  with check (public.sono_membro(household_id));
drop policy if exists categorie_modifica on public.categories;
create policy categorie_modifica on public.categories for update
  using (public.sono_membro(household_id)) with check (public.sono_membro(household_id));
-- si elimina solo con elimina_categoria (controlla che sia vuota): nessuna policy di delete

-- ---------- 3. funzioni ----------
-- sposta tutto da una categoria a un'altra della stessa casa e dello stesso tipo, poi elimina la prima
create or replace function public._unisci_categoria(p_da uuid, p_a uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  n integer := 0;
  m integer;
begin
  if p_da = p_a then raise exception 'Le due categorie sono la stessa'; end if;
  if not exists (
    select 1 from categories a join categories b on a.household_id = b.household_id and a.type = b.type
    where a.id = p_da and b.id = p_a
  ) then raise exception 'Le categorie devono essere della stessa casa e dello stesso tipo'; end if;
  if exists (select 1 from categories where id = p_da and ruolo is not null) then
    raise exception 'Questa categoria serve ai calcoli: si può rinominare ma non unire';
  end if;

  update spese set categoria_id = p_a where categoria_id = p_da;
  get diagnostics m = row_count; n := n + m;
  update guadagni set categoria_id = p_a where categoria_id = p_da;
  get diagnostics m = row_count; n := n + m;
  if to_regclass('public.ricorrenti') is not null then
    execute 'update ricorrenti set categoria_id = $1 where categoria_id = $2' using p_a, p_da;
  end if;
  -- divisione: le spese spostate seguono la divisione della categoria di arrivo
  delete from divisione_percentuali where categoria_id = p_da;
  if to_regclass('public.budget') is not null then
    execute 'delete from budget where categoria_id = $1' using p_da;
  end if;
  delete from categories where id = p_da;
  return n;
end $$;
revoke all on function public._unisci_categoria(uuid, uuid) from public, anon, authenticated;

create or replace function public.unisci_categoria(p_da uuid, p_a uuid)
returns integer language plpgsql security definer set search_path = public as $$
begin
  if not public.sono_membro((select household_id from categories where id = p_da)) then
    raise exception 'Categoria non trovata';
  end if;
  return public._unisci_categoria(p_da, p_a);
end $$;
grant execute on function public.unisci_categoria(uuid, uuid) to authenticated;

-- elimina una categoria solo se nessun movimento la usa
create or replace function public.elimina_categoria(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare usata boolean;
begin
  if not public.sono_membro((select household_id from categories where id = p_id)) then
    raise exception 'Categoria non trovata';
  end if;
  if exists (select 1 from categories where id = p_id and ruolo is not null) then
    raise exception 'Questa categoria serve ai calcoli: non si può eliminare';
  end if;
  usata := exists (select 1 from spese where categoria_id = p_id)
        or exists (select 1 from guadagni where categoria_id = p_id);
  if not usata and to_regclass('public.ricorrenti') is not null then
    execute 'select exists (select 1 from ricorrenti where categoria_id = $1)' into usata using p_id;
  end if;
  if usata then raise exception 'La categoria ha dei movimenti: uniscila a un''altra'; end if;
  delete from divisione_percentuali where categoria_id = p_id;
  delete from categories where id = p_id;
end $$;
grant execute on function public.elimina_categoria(uuid) to authenticated;

-- quanti movimenti ha ogni categoria della casa (anche quelli privati dell'altro, solo come numero)
create or replace function public.conta_movimenti_categorie(p_household uuid)
returns table (categoria_id uuid, n bigint) language sql stable security definer set search_path = public as $$
  select c.id,
         (select count(*) from spese s where s.categoria_id = c.id)
       + (select count(*) from guadagni g where g.categoria_id = c.id)
  from categories c
  where c.household_id = p_household and public.sono_membro(p_household)
$$;
grant execute on function public.conta_movimenti_categorie(uuid) to authenticated;

-- ---------- 4. il set deciso il 21/12 ----------
do $$
declare
  r record;
  arr uuid;
  rinomine text[][] := array[
    array['cibo', 'Spesa'],
    array['uscite sociali', 'Ristoranti e bar'],
    array['casa – acquisti', 'Arredo'],
    array['casa - acquisti', 'Arredo'],
    array['casa acquisti', 'Arredo'],
    array['acquisti vari', 'Shopping']
  ];
  i integer;
begin
  -- rinomine (solo se nella casa non c'è già una categoria con il nome nuovo)
  for i in 1 .. array_length(rinomine, 1) loop
    update categories c set name = rinomine[i][2]
    where c.type = 'spesa' and lower(trim(c.name)) = rinomine[i][1]
      and not exists (select 1 from categories d where d.household_id = c.household_id
                      and d.type = 'spesa' and lower(d.name) = lower(rinomine[i][2]));
  end loop;

  -- Giardino dentro Arredo
  for r in select g.id as da, a.id as a from categories g
           join categories a on a.household_id = g.household_id and a.type = 'spesa' and lower(a.name) = 'arredo'
           where g.type = 'spesa' and lower(trim(g.name)) = 'giardino' loop
    perform public._unisci_categoria(r.da, r.a);
  end loop;

  -- Altro, se manca
  insert into categories (household_id, name, type, is_hidden, is_standard)
  select h.id, 'Altro', 'spesa', false, false from households h
  where not exists (select 1 from categories c where c.household_id = h.id and c.type = 'spesa' and lower(c.name) = 'altro');

  -- ruoli
  update categories c set ruolo = 'tasse' where c.type = 'spesa' and lower(trim(c.name)) = 'tasse' and c.ruolo is null
    and not exists (select 1 from categories d where d.household_id = c.household_id and d.ruolo = 'tasse');
  update categories c set ruolo = 'spese_lavoro' where c.type = 'spesa' and lower(trim(c.name)) = 'lavoro' and c.ruolo is null
    and not exists (select 1 from categories d where d.household_id = c.household_id and d.ruolo = 'spese_lavoro');
  update categories c set ruolo = 'risparmio' where c.type = 'spesa' and lower(trim(c.name)) like 'risparmi%' and c.ruolo is null
    and not exists (select 1 from categories d where d.household_id = c.household_id and d.ruolo = 'risparmio');
  -- entrate da lavoro: la categoria d'entrata con più entrate con IVA
  for r in select distinct on (c.household_id) c.id, c.household_id from categories c
           join guadagni g on g.categoria_id = c.id and coalesce(g.iva, 0) > 0
           where c.type = 'guadagno'
           group by c.id, c.household_id order by c.household_id, count(*) desc loop
    update categories set ruolo = 'entrata_lavoro' where id = r.id and ruolo is null
      and not exists (select 1 from categories d where d.household_id = r.household_id and d.ruolo = 'entrata_lavoro');
  end loop;

  -- descrizioni (una riga d'esempio, visibile in Aggiungi), solo dove manca
  update categories set descrizione = case lower(trim(name))
      when 'spesa' then 'supermercato, detersivi, casa e bagno'
      when 'ristoranti e bar' then 'bar, ristoranti, aperitivi, delivery'
      when 'svago' then 'cinema, concerti, mostre, hobby'
      when 'casa' then 'affitto, condominio, riparazioni, TARI'
      when 'arredo' then 'mobili, decorazioni, oggetti nuovi, giardino'
      when 'utenze' then 'luce, gas, acqua, internet, telefono'
      when 'abbonamenti' then 'streaming, palestra, app'
      when 'trasporti' then 'mezzi, benzina, taxi, bollo auto'
      when 'viaggi' then 'voli, alloggi, tutto quello che spendete in viaggio'
      when 'shopping' then 'vestiti, scarpe, elettronica, accessori'
      when 'regali' then 'compleanni, feste, regali ad altri'
      when 'salute' then 'farmacia, visite, dentista, terapia'
      when 'formazione' then 'corsi, libri, lingue'
      when 'lavoro' then 'commercialista, software, attrezzatura, coworking'
      when 'tasse' then 'F24, IVA, INPS della partita IVA'
      when 'risparmi' then 'versamenti in fondi e polizze'
      when 'altro' then 'quello che non sta da nessuna parte'
      else descrizione end
  where type = 'spesa' and descrizione is null;
end $$;
