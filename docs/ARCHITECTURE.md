# MIRADOR AUTOMOBILE — Architecture technique (v0.1)

## 1. Principes
- **Une seule application** Next.js (App Router) avec quatre espaces : Academy, Diagnostic, Garage, Tech.
- **Modulaire** : un dossier par module sous `src/modules/`, aucune dépendance croisée sauf via `src/lib`.
- **Sécurité en profondeur** : RLS PostgreSQL = source de vérité des autorisations ; opérations sensibles (paiement, notes, certificats, rôles) uniquement côté serveur (Server Actions / Route Handlers avec clé `service_role`, jamais exposée au navigateur).
- **Multipays sans redéploiement** : pays, devises, moyens de paiement, centres, fuseaux horaires et tarifs sont des **données** (tables), pas du code.
- **Multilingue prêt** : textes via `next-intl`, français au lancement.
- **PWA** : manifest + service worker (Serwist), cache des ressources Tech consultées.

## 2. Stack
| Couche | Choix |
|---|---|
| Front | Next.js 15, React 19, TypeScript strict, Tailwind CSS |
| Auth | Supabase Auth (email + téléphone/OTP), rôles dans `user_roles` |
| Base | Supabase PostgreSQL + RLS |
| Fichiers | Supabase Storage (buckets privés : `diagnostics`, `courses-private`, `certificates` ; public : `tech-public`) |
| Paiement | Couche d'abstraction `PaymentProvider` (Mobile Money / carte), un adaptateur par pays ; webhooks vérifiés côté serveur |
| Hébergement | Vercel (front) + Supabase (backend) |
| Validation | Zod (client et serveur) |
| Tests | Vitest (unitaires), Playwright (E2E), tests SQL des politiques RLS |

## 3. Rôles
`super_admin`, `admin`, `pedagogic_manager`, `trainer`, `technician`, `learner`, `customer`.
Un utilisateur peut cumuler plusieurs rôles. Contrôle par `has_role()` dans les politiques RLS.

## 4. Modèle de données (vue d'ensemble)
**Socle multipays** : `currencies`, `countries`, `payment_methods`, `training_centers`, `profiles`, `user_roles`.
**Academy** : `courses` → `course_modules` → `chapters` → `lessons` ; `course_prices` (tarif par pays) ; `training_sessions` (promotions, présentielles ou en ligne) ; `enrollments` ; `payments` ; `attendance` ; `assessments` / `assessment_results` ; `lesson_progress` ; `practical_skills` ; `certificates` ; `notifications`.
**Diagnostic** : `vehicles`, `diagnostic_requests`, `diagnostic_files`, `diagnostic_messages`.
**Garage** : `garage_appointments`, `repair_requests`, `quotes`, `interventions`.
**Tech** : `tech_categories`, `tech_resources` (schémas électriques, fiches, codes OBD2, méthodes).
**Admin** : `audit_log`, `app_settings`.

Livré dans la migration `0001` : socle multipays, rôles, formations, tarifs par pays, sessions, inscriptions, paiements + RLS + configuration de la première promotion. Les autres tables arrivent module par module (migrations `0002…`).

## 5. Arborescence du projet
```
mirador-automobile/
├─ docs/ARCHITECTURE.md
├─ supabase/
│  ├─ migrations/0001_init_core.sql
│  └─ tests/rls_core.sql            (à venir)
├─ public/ (manifest.webmanifest, icônes)
├─ src/
│  ├─ app/
│  │  ├─ (public)/ page.tsx, formations/, formations/[slug]/
│  │  ├─ (auth)/ connexion/, inscription/
│  │  ├─ academy/        espace apprenant
│  │  ├─ diagnostic/
│  │  ├─ garage/
│  │  ├─ tech/
│  │  ├─ formateur/
│  │  ├─ admin/          tableau de bord central
│  │  └─ api/ webhooks/paiement/[provider]/route.ts
│  ├─ modules/ academy/ diagnostic/ garage/ tech/ admin/ payments/
│  ├─ lib/ supabase/{client,server,admin}.ts, auth/, i18n/, validation/
│  ├─ components/ ui/ layout/
│  └─ styles/ tokens.css
├─ .env.example
└─ package.json
```

## 6. Calendrier de réalisation (10 semaines, base 1 développeur + Claude)
| Semaine | Livrable |
|---|---|
| 1 | Architecture, SQL socle + RLS, projet Next.js initialisé |
| 2 | Design system, authentification, rôles, layouts par espace |
| 3–4 | Academy : catalogue, fiches, inscription, modules/chapitres, contenus |
| 5 | Paiements (1er adaptateur Burkina), webhooks, reçus |
| 6 | Academy : quiz, examens, TP, présences, progression, certificats |
| 7 | Diagnostic |
| 8 | Garage |
| 9 | Tech + administration centrale et statistiques |
| 10 | PWA, tests E2E, audit sécurité, déploiement Vercel |

## 7. Configuration externe nécessaire
- Projet Supabase (URL, `publishable key`, `service_role key`) → `.env.local`.
- Compte Vercel relié au dépôt.
- Fournisseur de paiement Mobile Money au Burkina Faso (clé API + secret webhook) : à choisir.
- Fournisseur SMS/OTP pour la connexion par téléphone.

## 8. État
| Élément | Statut |
|---|---|
| Architecture, arborescence, calendrier | Rédigés |
| Migrations SQL 0001 et 0002 | Écrites, **non exécutées** (pas de PostgreSQL dans l'environnement de rédaction) |
| Projet Next.js, design system, pages d'accueil, formations, connexion, inscription | Écrits, **non compilés** (installation npm impossible sans réseau) |
| Authentification, rôles, protection des espaces | Écrits, **non testés** |
| `normalizePhone` (téléphone international) | Testé : 6 cas OK |
| Administration (édition des promotions), paiement, modules Academy/Diagnostic/Garage/Tech | À faire |
