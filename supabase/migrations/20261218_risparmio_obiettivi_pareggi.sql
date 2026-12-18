-- Grana, 18 dicembre 2026: risparmio in percentuale, obiettivi di risparmio, "Siamo pari".
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.

-- 1. Obiettivo di risparmio in percentuale delle entrate (in alternativa a risparmio_mensile in euro)
alter table public.household_members
  add column if not exists risparmio_pct numeric
  check (risparmio_pct is null or (risparmio_pct >= 0 and risparmio_pct <= 100));

-- 2. Obiettivi: fette del conto risparmio. user_id null = obiettivo di coppia.
create table if not exists public.obiettivi (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  nome text not null,
  target numeric not null check (target > 0),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- quanto ognuno ha messo in un obiettivo (una riga per persona)
create table if not exists public.obiettivi_quote (
  obiettivo_id uuid not null references public.obiettivi(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  importo numeric not null default 0 check (importo >= 0),
  aggiornato timestamptz not null default now(),
  primary key (obiettivo_id, user_id)
);

-- 3. Pareggi: "siamo pari" azzera l'equilibrio di coppia da quella data in poi
create table if not exists public.pareggi (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  data date not null default current_date,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- ---------- sicurezza (RLS) ----------
create or replace function public.sono_membro(p_household uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from household_members where household_id = p_household and user_id = auth.uid())
$$;

alter table public.obiettivi enable row level security;
alter table public.obiettivi_quote enable row level security;
alter table public.pareggi enable row level security;

-- obiettivi: i tuoi e quelli di coppia della tua household
drop policy if exists obiettivi_leggi on public.obiettivi;
create policy obiettivi_leggi on public.obiettivi for select
  using (public.sono_membro(household_id) and (user_id is null or user_id = auth.uid()));
drop policy if exists obiettivi_scrivi on public.obiettivi;
create policy obiettivi_scrivi on public.obiettivi for all
  using (public.sono_membro(household_id) and (user_id is null or user_id = auth.uid()))
  with check (public.sono_membro(household_id) and (user_id is null or user_id = auth.uid()));

-- quote: si leggono quelle degli obiettivi che vedi (serve alla percentuale di coppia),
-- si scrive solo la propria
drop policy if exists quote_leggi on public.obiettivi_quote;
create policy quote_leggi on public.obiettivi_quote for select
  using (exists (select 1 from public.obiettivi o where o.id = obiettivo_id
                 and public.sono_membro(o.household_id) and (o.user_id is null or o.user_id = auth.uid())));
drop policy if exists quote_scrivi on public.obiettivi_quote;
create policy quote_scrivi on public.obiettivi_quote for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.obiettivi o where o.id = obiettivo_id
              and public.sono_membro(o.household_id) and (o.user_id is null or o.user_id = auth.uid())));

-- pareggi: li vedono e li creano i membri; li cancella solo chi li ha creati
drop policy if exists pareggi_leggi on public.pareggi;
create policy pareggi_leggi on public.pareggi for select using (public.sono_membro(household_id));
drop policy if exists pareggi_crea on public.pareggi;
create policy pareggi_crea on public.pareggi for insert with check (public.sono_membro(household_id));
drop policy if exists pareggi_cancella on public.pareggi;
create policy pareggi_cancella on public.pareggi for delete using (created_by = auth.uid());
