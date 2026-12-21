-- Grana, 22 dicembre 2026: in una casa si entra solo con un codice d'invito.
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- Non cambia né cancella spese, entrate, conti o impostazioni.
-- Prima, chiunque avesse un account poteva leggere tutti gli inviti e aggiungersi da solo a una casa,
-- anche come proprietario. Ora:
--   1. gli inviti li leggono solo i membri della casa
--   2. si diventa membri solo con create_household o join_household
--   3. nessuno può cambiarsi da solo casa o ruolo
--   4. solo un membro crea inviti, e una casa ha al massimo due persone
begin;

-- ---------- 1 e 2. regole troppo aperte ----------
drop policy if exists "Utenti autenticati possono leggere inviti" on public.invites;
drop policy if exists "Utenti possono aggiungersi a un household" on public.household_members;

-- ---------- 3. casa e ruolo non si cambiano dall'app ----------
create or replace function public.blocca_cambio_casa()
returns trigger language plpgsql set search_path = public as $$
begin
  -- current_user è il ruolo di chi scrive: l'app usa sempre authenticated
  if current_user in ('authenticated', 'anon')
     and (new.household_id, new.user_id, new.role) is distinct from (old.household_id, old.user_id, old.role) then
    raise exception 'Casa e ruolo non si possono cambiare';
  end if;
  return new;
end $$;
drop trigger if exists blocca_cambio_casa on public.household_members;
create trigger blocca_cambio_casa before update on public.household_members
  for each row execute function public.blocca_cambio_casa();

-- ---------- 4. inviti ----------
-- format: tiene il tipo di ritorno che le funzioni hanno già
do $do$
begin
  execute format($f$
    create or replace function public.create_invite(p_household_id uuid)
    returns %s language plpgsql security definer set search_path = public, extensions as $$
    declare new_code text;
    begin
      if not exists (select 1 from household_members where household_id = p_household_id and user_id = auth.uid()) then
        raise exception 'Non autorizzato';
      end if;
      if (select count(*) from household_members where household_id = p_household_id) >= 2 then
        raise exception 'Siete già in due';
      end if;
      new_code := upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6));
      insert into invites (household_id, code, created_by, expires_at)
      values (p_household_id, new_code, auth.uid(), now() + interval '7 days');
      return new_code;
    end $$ $f$, pg_get_function_result('public.create_invite(uuid)'::regprocedure));

  execute format($f$
    create or replace function public.join_household(p_code text, p_display_name text)
    returns %s language plpgsql security definer set search_path = public as $$
    declare
      v_household_id uuid;
      v_invite_id uuid;
    begin
      if auth.uid() is null then raise exception 'Non autorizzato'; end if;
      select id, household_id into v_invite_id, v_household_id
      from invites where code = upper(p_code) and used = false and expires_at > now()
      limit 1 for update;
      if v_household_id is null then raise exception 'Codice non valido o scaduto'; end if;
      -- blocca la casa: due persone con due codici non entrano nello stesso momento
      perform 1 from households where id = v_household_id for update;
      if (select count(*) from household_members where household_id = v_household_id) >= 2 then
        raise exception 'Questa casa ha già due persone';
      end if;
      insert into household_members (household_id, user_id, role, display_name)
      values (v_household_id, auth.uid(), 'member', p_display_name);
      update invites set used = true where id = v_invite_id;
      return v_household_id;
    end $$ $f$, pg_get_function_result('public.join_household(text, text)'::regprocedure));
end $do$;

revoke all on function public.create_invite(uuid) from public, anon;
grant execute on function public.create_invite(uuid) to authenticated;
revoke all on function public.join_household(text, text) from public, anon;
grant execute on function public.join_household(text, text) to authenticated;

commit;

-- controllo: quante persone ci sono in ogni casa e con che ruolo
select household_id, count(*) as persone, string_agg(role, ', ' order by role) as ruoli
from public.household_members group by household_id;
