-- MIRADOR AUTOMOBILE — Migration 0001 : socle multipays, rôles, formations, sessions, paiements
-- À exécuter sur Supabase (PostgreSQL 15+). Aucune donnée fictive d'utilisateur ou de transaction.

-- ========== TYPES ==========
create type public.app_role as enum
  ('super_admin','admin','pedagogic_manager','trainer','technician','learner','customer');
create type public.delivery_mode as enum ('online','onsite','hybrid');
create type public.course_level as enum ('beginner','intermediate','professional');
create type public.session_status as enum ('draft','open','full','in_progress','completed','cancelled');
create type public.enrollment_status as enum ('pending','confirmed','cancelled','completed');
create type public.payment_status as enum ('pending','succeeded','failed','refunded');
create type public.payment_kind as enum ('registration_fee','tuition','other');

-- ========== UTILITAIRES ==========
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ========== SOCLE MULTIPAYS ==========
create table public.currencies (
  code text primary key,                -- ex. XOF
  name text not null,
  symbol text not null,
  decimals smallint not null default 0 check (decimals between 0 and 3)
);

create table public.countries (
  code text primary key check (char_length(code) = 2),   -- ISO 3166-1 alpha-2
  name text not null,
  phone_code text not null,             -- ex. +226
  currency_code text not null references public.currencies(code),
  timezone text not null,               -- ex. Africa/Ouagadougou
  is_active boolean not null default false,
  settings jsonb not null default '{}'::jsonb,   -- paramètres administratifs propres au pays
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_countries_updated before update on public.countries
  for each row execute function public.set_updated_at();

create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  country_code text not null references public.countries(code) on delete cascade,
  code text not null,                   -- ex. mobile_money, card, cash
  label text not null,
  provider text,                        -- adaptateur serveur utilisé
  is_active boolean not null default false,
  unique (country_code, code)
);

create table public.training_centers (
  id uuid primary key default gen_random_uuid(),
  country_code text not null references public.countries(code),
  city text not null,
  name text not null,
  address text,
  capacity integer check (capacity is null or capacity > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ========== PROFILS ET RÔLES ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,                           -- format international
  country_code text references public.countries(code),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- Crée le profil et le rôle "learner" à l'inscription
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.phone);
  insert into public.user_roles (user_id, role) values (new.id, 'learner');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Fonctions de contrôle (utilisées par les politiques RLS)
create or replace function public.has_role(r public.app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = r);
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles
                 where user_id = auth.uid() and role in ('super_admin','admin'));
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles
                 where user_id = auth.uid()
                   and role in ('super_admin','admin','pedagogic_manager','trainer','technician'));
$$;

-- ========== FORMATIONS ==========
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  description text,
  level public.course_level not null default 'beginner',
  mode public.delivery_mode not null default 'hybrid',
  duration_months smallint check (duration_months is null or duration_months > 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_courses_updated before update on public.courses
  for each row execute function public.set_updated_at();

-- Tarif par pays (le multidevise vient de la devise du pays)
create table public.course_prices (
  course_id uuid not null references public.courses(id) on delete cascade,
  country_code text not null references public.countries(code),
  currency_code text not null references public.currencies(code),
  tuition_amount numeric(14,2) not null check (tuition_amount >= 0),
  registration_fee numeric(14,2) not null default 0 check (registration_fee >= 0),
  primary key (course_id, country_code)
);

-- Sessions = promotions (présentiel, en ligne ou hybride)
create table public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id),
  country_code text not null references public.countries(code),
  center_id uuid references public.training_centers(id),   -- requis si présentiel/hybride (voir contrainte)
  title text not null,
  mode public.delivery_mode not null,
  start_date date,
  end_date date,
  daily_schedule text,                  -- horaires, texte libre modifiable en admin
  capacity integer check (capacity is null or capacity > 0),
  lead_trainer_id uuid references auth.users(id),
  currency_code text not null references public.currencies(code),
  tuition_amount numeric(14,2) not null check (tuition_amount >= 0),
  registration_fee numeric(14,2) not null default 0 check (registration_fee >= 0),
  status public.session_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date),
  check (mode = 'online' or center_id is not null or status = 'draft')
);
create trigger trg_sessions_updated before update on public.training_sessions
  for each row execute function public.set_updated_at();
create index on public.training_sessions (course_id);
create index on public.training_sessions (country_code, status);

-- ========== INSCRIPTIONS ET PAIEMENTS ==========
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.training_sessions(id),
  learner_id uuid not null references auth.users(id) on delete restrict,
  status public.enrollment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, learner_id)
);
create trigger trg_enrollments_updated before update on public.enrollments
  for each row execute function public.set_updated_at();
create index on public.enrollments (learner_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.enrollments(id),
  kind public.payment_kind not null,
  amount numeric(14,2) not null check (amount > 0),
  currency_code text not null references public.currencies(code),
  method_code text,
  status public.payment_status not null default 'pending',
  provider_ref text,                    -- référence du prestataire
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_payments_updated before update on public.payments
  for each row execute function public.set_updated_at();
create unique index payments_provider_ref_uniq on public.payments (provider_ref) where provider_ref is not null;

-- ========== RLS ==========
alter table public.currencies        enable row level security;
alter table public.countries         enable row level security;
alter table public.payment_methods   enable row level security;
alter table public.training_centers  enable row level security;
alter table public.profiles          enable row level security;
alter table public.user_roles        enable row level security;
alter table public.courses           enable row level security;
alter table public.course_prices     enable row level security;
alter table public.training_sessions enable row level security;
alter table public.enrollments       enable row level security;
alter table public.payments          enable row level security;

-- Référentiels : lecture publique des éléments actifs, écriture admin
create policy currencies_read on public.currencies for select using (true);
create policy currencies_admin on public.currencies for all using (public.is_admin()) with check (public.is_admin());

create policy countries_read on public.countries for select using (is_active or public.is_staff());
create policy countries_admin on public.countries for all using (public.is_admin()) with check (public.is_admin());

create policy pm_read on public.payment_methods for select using (is_active or public.is_staff());
create policy pm_admin on public.payment_methods for all using (public.is_admin()) with check (public.is_admin());

create policy centers_read on public.training_centers for select using (is_active or public.is_staff());
create policy centers_admin on public.training_centers for all using (public.is_admin()) with check (public.is_admin());

-- Profils : chacun voit/modifie le sien, le staff lit tout
create policy profiles_self_read on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy profiles_self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Rôles : chacun lit les siens ; seuls les admins attribuent (jamais l'utilisateur lui-même)
create policy roles_self_read on public.user_roles for select using (user_id = auth.uid() or public.is_admin());
create policy roles_admin_write on public.user_roles for all using (public.is_admin()) with check (public.is_admin());

-- Formations : publiées visibles de tous ; gestion par admin / responsable pédagogique
create policy courses_read on public.courses for select using (is_published or public.is_staff());
create policy courses_manage on public.courses for all
  using (public.is_admin() or public.has_role('pedagogic_manager'))
  with check (public.is_admin() or public.has_role('pedagogic_manager'));

create policy prices_read on public.course_prices for select using (
  exists (select 1 from public.courses c where c.id = course_id and (c.is_published or public.is_staff())));
create policy prices_manage on public.course_prices for all
  using (public.is_admin() or public.has_role('pedagogic_manager'))
  with check (public.is_admin() or public.has_role('pedagogic_manager'));

-- Sessions : ouvertes visibles de tous ; formateur responsable voit les siennes
create policy sessions_read on public.training_sessions for select using (
  status in ('open','full','in_progress') or public.is_staff());
create policy sessions_manage on public.training_sessions for all
  using (public.is_admin() or public.has_role('pedagogic_manager'))
  with check (public.is_admin() or public.has_role('pedagogic_manager'));

-- Inscriptions : l'apprenant crée/voit les siennes ; staff pédagogique voit tout ;
-- changement de statut réservé au serveur (service_role) et aux admins
create policy enroll_self_read on public.enrollments for select using (
  learner_id = auth.uid() or public.is_staff());
create policy enroll_self_insert on public.enrollments for insert with check (
  learner_id = auth.uid() and status = 'pending');
create policy enroll_admin_write on public.enrollments for update
  using (public.is_admin() or public.has_role('pedagogic_manager'))
  with check (public.is_admin() or public.has_role('pedagogic_manager'));

-- Paiements : lecture seule pour l'apprenant ; écriture uniquement via service_role (webhooks) ou admin
create policy pay_read on public.payments for select using (
  public.is_admin()
  or exists (select 1 from public.enrollments e where e.id = enrollment_id and e.learner_id = auth.uid()));
create policy pay_admin_write on public.payments for all using (public.is_admin()) with check (public.is_admin());

-- ========== CONFIGURATION INITIALE (aucun utilisateur, aucune transaction) ==========
insert into public.currencies (code, name, symbol, decimals) values ('XOF', 'Franc CFA (BCEAO)', 'FCFA', 0);

insert into public.countries (code, name, phone_code, currency_code, timezone, is_active)
values ('BF', 'Burkina Faso', '+226', 'XOF', 'Africa/Ouagadougou', true);

-- Formation et première promotion : brouillon, modifiables depuis l'administration
insert into public.courses (slug, title, level, mode, duration_months, is_published)
values ('formation-mirador-automobile', 'Formation MIRADOR AUTOMOBILE (titre à confirmer)', 'beginner', 'hybrid', 6, false);

insert into public.course_prices (course_id, country_code, currency_code, tuition_amount, registration_fee)
select id, 'BF', 'XOF', 215000, 15000 from public.courses where slug = 'formation-mirador-automobile';

insert into public.training_sessions
  (course_id, country_code, title, mode, start_date, capacity, currency_code, tuition_amount, registration_fee, status)
select id, 'BF', 'Promotion 1 — Ouagadougou (janvier 2027)', 'hybrid', date '2027-01-01', 15, 'XOF', 215000, 15000, 'draft'
from public.courses where slug = 'formation-mirador-automobile';
-- NB : date de début provisoire (1er janvier 2027), centre à rattacher, statut 'draft' jusqu'à validation en admin.

-- Premier super administrateur : à attribuer manuellement après création du compte (SQL Editor) :
--   insert into public.user_roles (user_id, role) values ('<UUID_DU_COMPTE>', 'super_admin');
