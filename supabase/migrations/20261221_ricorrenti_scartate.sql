-- Grana, 21 dicembre 2026: suggerimenti di ricorrenti che la coppia ha detto "Non lo è".
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- La chiave è un'impronta (hash) della descrizione: il testo delle spese private non finisce qui.
create table if not exists public.ricorrenti_scartate (
  household_id uuid not null references public.households(id) on delete cascade,
  chiave text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (household_id, chiave)
);

create or replace function public.sono_membro(p_household uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from household_members where household_id = p_household and user_id = auth.uid())
$$;

alter table public.ricorrenti_scartate enable row level security;

drop policy if exists scartate_leggi on public.ricorrenti_scartate;
create policy scartate_leggi on public.ricorrenti_scartate for select using (public.sono_membro(household_id));
drop policy if exists scartate_crea on public.ricorrenti_scartate;
create policy scartate_crea on public.ricorrenti_scartate for insert with check (public.sono_membro(household_id));
drop policy if exists scartate_cancella on public.ricorrenti_scartate;
create policy scartate_cancella on public.ricorrenti_scartate for delete using (public.sono_membro(household_id));
