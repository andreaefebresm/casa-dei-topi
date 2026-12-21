-- Grana, 22 dicembre 2026: categorie necessarie o a scelta (Andamento).
-- Da eseguire una volta nell'SQL editor di Supabase. Si può rieseguire senza danni.
-- Vuoto = l'app propone da sola in base al nome (casa, bollette, spesa, salute, trasporti: necessarie).
alter table public.categories add column if not exists necessaria boolean;
