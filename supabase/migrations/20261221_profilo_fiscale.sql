-- Grana, 21 dicembre 2026: profilo fiscale per stimare imposte e contributi (partita IVA).
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- Contiene: regime (forfettario / ordinario / manuale), coefficiente, aliquota, cassa, spese deducibili.
-- Le regole RLS di household_members restano quelle che ci sono già.
alter table public.household_members
  add column if not exists profilo_fiscale jsonb;
