# MIRADOR AUTOMOBILE

Plateforme unique (Academy, Diagnostic, Garage, Tech). Voir `docs/ARCHITECTURE.md`.

## Démarrage
1. Créer un projet Supabase ; exécuter dans le SQL Editor, dans l'ordre :
   `supabase/migrations/0001_init_core.sql` puis `0002_confirm_first_cohort_and_signup.sql`.
2. Supabase > Authentication > URL Configuration : ajouter `http://localhost:3000/auth/callback`
   (et l'URL Vercel de production) aux URLs de redirection autorisées.
3. `cp .env.example .env.local` et renseigner les clés.
4. `npm install` puis `npm run dev`.
5. Créer un compte via `/inscription`, puis l'élever en super administrateur (SQL Editor) :
   `insert into public.user_roles (user_id, role) values ('<UUID du compte>', 'super_admin');`
6. Vérifications : `npm run typecheck` et `npm test`.

## Rôles
`super_admin` (accès à tout), `admin`, `pedagogic_manager`, `trainer`, `technician`, `learner` (attribué à l'inscription), `customer`.
Seuls les administrateurs peuvent attribuer un rôle (RLS). Les pages vérifient les rôles côté serveur.
