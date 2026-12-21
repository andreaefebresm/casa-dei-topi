-- Grana, 22 dicembre 2026: le spese private diventano "Visibili" solo con il sì di tutte e due le persone.
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- L'impostazione attuale resta com'è.
begin;

-- chi ha chiesto di passare a "Visibili" e aspetta la risposta
alter table public.households
  add column if not exists visibili_chiesto_da uuid references auth.users(id) on delete set null;

-- chiede di passare a Visibili; se l'altra persona l'ha già chiesto, vale come un sì.
-- p_accetta: true quando si risponde a una richiesta (se nel frattempo è stata ritirata, non ne nasce una nuova)
create or replace function public.chiedi_visibili(p_household uuid, p_accetta boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare h record;
begin
  if not public.sono_membro(p_household) then raise exception 'Non autorizzato'; end if;
  select visibilita_spese_private as vis, visibili_chiesto_da as da into h
  from households where id = p_household for update;
  if h.vis = 'visibile' then return 'visibile'; end if;
  -- conta solo la richiesta di chi è ancora nella casa
  if h.da is not null and h.da <> auth.uid()
     and exists (select 1 from household_members where household_id = p_household and user_id = h.da) then
    update households set visibilita_spese_private = 'visibile', visibili_chiesto_da = null where id = p_household;
    return 'visibile';
  end if;
  if p_accetta then raise exception 'La richiesta è stata ritirata'; end if;
  update households set visibili_chiesto_da = auth.uid() where id = p_household;
  return 'chiesto';
end $$;

-- ritira la propria richiesta o dice di no a quella dell'altra persona
create or replace function public.annulla_visibili(p_household uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.sono_membro(p_household) then raise exception 'Non autorizzato'; end if;
  update households set visibili_chiesto_da = null where id = p_household;
end $$;

-- per nascondere basta una persona
create or replace function public.nascondi_private(p_household uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.sono_membro(p_household) then raise exception 'Non autorizzato'; end if;
  update households set visibilita_spese_private = 'nascosta', visibili_chiesto_da = null where id = p_household;
end $$;

revoke all on function public.chiedi_visibili(uuid, boolean) from public, anon;
revoke all on function public.annulla_visibili(uuid) from public, anon;
revoke all on function public.nascondi_private(uuid) from public, anon;
grant execute on function public.chiedi_visibili(uuid, boolean) to authenticated;
grant execute on function public.annulla_visibili(uuid) to authenticated;
grant execute on function public.nascondi_private(uuid) to authenticated;

-- l'impostazione si cambia solo con le funzioni qui sopra, non scrivendo nella tabella
create or replace function public.blocca_visibilita()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon')
     and (new.visibilita_spese_private, new.visibili_chiesto_da)
         is distinct from (old.visibilita_spese_private, old.visibili_chiesto_da) then
    raise exception 'Per cambiare la visibilità aggiorna l''app: ora serve il sì di entrambi';
  end if;
  return new;
end $$;
drop trigger if exists blocca_visibilita on public.households;
create trigger blocca_visibilita before update on public.households
  for each row execute function public.blocca_visibilita();

notify pgrst, 'reload schema';
commit;

select 'fatto' as risultato;
