-- MIRADOR AUTOMOBILE — Migration 0002
-- 1) Applique les paramètres confirmés de la formation et de la promotion 1
-- 2) Le profil créé à l'inscription reprend téléphone et pays saisis dans le formulaire

-- 1) Formation : titre confirmé, hybride, 6 mois
update public.courses
set slug = 'formation-mecanique-electricite-diagnostic',
    title = 'Formation professionnelle en mécanique automobile, électricité et diagnostic automobile',
    mode = 'hybrid',
    duration_months = 6
where slug = 'formation-mirador-automobile';

-- Promotion 1 : début 1er janvier 2027, 15 apprenants, centre non attribué (modifiable plus tard)
update public.training_sessions
set title = 'Promotion 1 — Ouagadougou (janvier 2027)',
    mode = 'hybrid',
    start_date = date '2027-01-01',
    capacity = 15,
    center_id = null
where course_id = (select id from public.courses where slug = 'formation-mecanique-electricite-diagnostic');

-- 2) Profil à l'inscription : nom, téléphone international et pays
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c text := nullif(new.raw_user_meta_data->>'country_code', '');
begin
  insert into public.profiles (id, full_name, phone, country_code)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    coalesce(new.raw_user_meta_data->>'phone', new.phone),
    case when exists (select 1 from public.countries where code = c) then c else null end
  );
  insert into public.user_roles (user_id, role) values (new.id, 'learner');
  return new;
end $$;
