# Étape 1 — Architecture & Planification (iziFacture)

> **Statut :** En attente de validation + captures d'écran du dashboard de référence.
> **Règle :** Aucun code applicatif avant validation explicite de cette étape.

## 1. Résumé de mission
- **Produit :** iziFacture — SaaS de facturation pour entrepreneurs/commerçants/prestataires/PME en Afrique.
- **Langue :** Français.
- **Devises :** XOF (UEMOA) ou XAF (CEMAC), distinctes, **montants entiers uniquement** (pas de décimale).
- **Priorité n°1 :** Sécurité (refus par défaut, moindre privilège, défense en profondeur, zéro confiance client).
- **Stack imposée :** Next.js 14 (App Router, dernière 14.2.x corrigée), TypeScript strict, Supabase, Tailwind CSS, Vercel. Aucun changement sans validation.

## 2. Hypothèses & points à confirmer (avant Étape 2)
1. **Captures d'écran dashboard** (attendues) : fournir la/les captures de référence pour le style (sidebar, couleurs, typo, densité, cartes).
2. **Nom de marque/logo** : texte seul "iziFacture" au départ sauf asset fourni.
3. **Pays par défaut à l'inscription** : liste proposée (Sénégal, CI, Bénin, Burkina, Mali, Togo, Niger, Cameroun) + option "Autre (taux manuel)". À confirmer.
4. **Devise par pays** : XOF pour UEMOA (SN, CI, BJ, BF, ML, TG, NE) ; XAF pour CEMAC (CM). Confirmation du mapping attendu.
5. **Règle d'arrondi TVA** : arrondi arithmétique "half-up" sur l'entier FCFA (`round(subtotal * rate_bp / 10000)`), documenté et testé. À valider.
6. **Service email transactionnel** : proposition Resend (offre gratuite adaptée) ou équivalent; clé côté serveur uniquement. À confirmer.
7. **Rate limiting** : Upstash Redis (free tier) ou mécanisme équivalent compatible Vercel Edge/Serverless. À confirmer.
8. **Lien de partage public** : inclus en v1 comme option (désactivé par défaut) ? À confirmer.
9. **Plan "Business" (multi-utilisateurs)** : modélisation des rôles dès v1, facturation/abonnement réel différé (pas de paiement en ligne v1). À confirmer.

## 3. Architecture applicative (cible)

### 3.1 Arborescence (prévue)
```
iziFacture/
  docs/
    ETAPE_1_PLAN.md
    SECURITY.md                (Étape 7)
  supabase/
    migrations/
      00001_init_schema.sql
      00002_rls_policies.sql
      00003_functions_triggers.sql
      00004_storage_policies.sql
    seed/
      seed_tax_rates.sql
  src/
    app/
      (public)/
        page.tsx                 # Landing
        mentions-legales/page.tsx (placeholder)
        politique-confidentialite/page.tsx
        cgu/page.tsx
      (auth)/
        login/page.tsx
        signup/page.tsx
        reset-password/page.tsx
        auth/callback/route.ts
      (app)/
        layout.tsx               # shell protégé (sidebar + topbar)
        dashboard/page.tsx
        factures/page.tsx
        factures/nouvelle/page.tsx
        factures/[id]/page.tsx
        factures/[id]/modifier/page.tsx
        clients/page.tsx
        parametres/page.tsx
        compte/page.tsx
      api/                       # routes server-only (webhooks internes, pdf, email) si nécessaire
      layout.tsx
      error.tsx
      not-found.tsx
      global-error.tsx
    components/
      ui/                        # primitives (Button, Input, Select, Modal, Badge, Table, Card...)
      layout/                    # Sidebar, AppHeader, MobileNav
      invoices/                  # InvoiceForm, InvoiceLines, InvoiceSummary, InvoiceStatusBadge
      clients/
      dashboard/
      shared/
    features/
      auth/
      invoices/
      clients/
      payments/
      settings/
      audit/
    lib/
      supabase/
        client.ts                # browser client (anon)
        server.ts                # server client (cookies, getUser)
        admin.ts                 # service_role SERVER-ONLY (jamais importé côté client)
      validation/                # schémas Zod (partagés UI/serveur)
      money/                     # calculs entiers FCFA (pure functions)
      invoices/                  # numbering/status helpers (côté serveur)
      auth/                      # guards (requireUser, requireOrgRole)
      rate-limit/
      logger/                    # masquage PII
      errors/                    # erreurs sûres (pas de détails techniques)
      constants/
    repositories/                # couche d'accès données (interfaces + impl. memory/supabase)
      invoices.repository.ts
      clients.repository.ts
      settings.repository.ts
    types/
      db.ts                      # types générés/alignés schéma
      domain.ts
    middleware.ts
  public/
  .env.example
  .env.local                     (non versionné)
  next.config.mjs
  tailwind.config.ts
  tsconfig.json
  package.json
```

### 3.2 Groupes de routes & accès
| Groupe | Routes | Accès | Protection |
|---|---|---|---|
| `(public)` | `/`, pages légales | Public | Aucune donnée privée; headers sécurité |
| `(auth)` | `/login`, `/signup`, `/reset-password`, `/auth/callback` | Public (redirect si déjà connecté) | Rate limit, captcha, messages génériques |
| `(app)` | `/dashboard`, `/factures*`, `/clients`, `/parametres`, `/compte` | Authentifié + membre org | Middleware (rafraîchit session + redirect) + garde serveur sur chaque page/action/route |
| `api/*` | PDF/email/share internes | Serveur/auth selon cas | Vérif auth + appartenance org + rate limit + Origin/CSRF |

**Règle de défense en profondeur :** le middleware n'est jamais la seule barrière. Chaque Server Action / Route Handler / lecture de données :
1. récupère l'utilisateur via `supabase.auth.getUser()` (validé serveur),
2. résout le `org_id` via `memberships`,
3. vérifie le rôle requis,
4. n'expose jamais `service_role` au client.

### 3.3 Composants principaux (Étape 2+)
- **Layout :** `AppShell`, `Sidebar` (desktop), `MobileSidebar` (hamburger), `Topbar`, `OrgSwitcher` (futur-proof).
- **UI primitives :** `Button`, `Input`, `Textarea`, `Select`, `DatePicker`, `Modal/ConfirmDialog`, `Badge`, `Card`, `Table`, `Pagination`, `EmptyState`, `Toast`, `Skeleton`.
- **Dashboard :** `KpiCards`, `RecentInvoicesTable`.
- **Factures :** `InvoiceForm`, `InvoiceLineRow`, `InvoiceTotals`, `InvoiceStatusBadge`, `InvoiceFilters`, `InvoiceActions`, `PaymentForm`, `PaymentsList`.
- **Clients :** `ClientForm`, `ClientsTable`.
- **Paramètres :** `OrgProfileForm`, `TaxSettingsForm`, `LogoUpload`, `MembersTable`.
- **Landing :** `Hero`, `Problems`, `Features`, `HowItWorks`, `Testimonials`, `Pricing`, `FinalCta`, `Footer`.

### 3.4 Flux de données
- **Lecture :** Server Components -> garde serveur -> repository (Supabase, RLS active) -> données typées.
- **Mutation :** Client Form -> schéma Zod (client, UX) -> Server Action -> schéma Zod (serveur, source de vérité) -> garde auth+org+role -> repository/RPC SQL -> revalidatePath.
- **Calculs facture :** affichage temps réel côté client (pure functions partagées) = preview uniquement; **recalcul serveur obligatoire** avant écriture.
- **Isolation :** `org_id` porté par la donnée; RLS impose `org_id IN (orgs de l'utilisateur)`. Le serveur ne fait jamais confiance à un `org_id` fourni par le client pour autoriser (il le dérive de la membership).
- **Service role :** utilisé uniquement pour tâches strictement serveur (ex. opérations admin très ciblées), jamais pour contourner l'isolation métier; toute opération métier passe par RLS + identité utilisateur.

## 4. Modèle de données (schéma SQL cible)

> Conventions : UUID PK (`gen_random_uuid()`), timestamps `timestamptz` UTC, montants `BIGINT` (entiers FCFA), taux en points de base `INTEGER`, RLS activée partout.

### 4.1 Tables
```sql
-- Extensions
create extension if not exists pgcrypto;

-- Enums
create type public.org_role as enum ('owner', 'admin', 'member');
create type public.invoice_status as enum ('draft', 'sent', 'paid'); -- "overdue" est dérivé
create type public.payment_method as enum ('cash', 'transfer', 'orange_money', 'wave', 'mtn_momo', 'moov_money', 'other');
create type public.currency_code as enum ('XOF', 'XAF');
create type public.audit_action as enum (
  'auth.login','auth.login_failed','auth.logout',
  'invoice.created','invoice.updated','invoice.sent','invoice.archived','invoice.status_changed',
  'payment.recorded','client.created','client.updated','client.archived',
  'settings.updated','member.role_changed','member.added','member.removed',
  'share_link.created','share_link.revoked'
);

-- 1) Organizations
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  country_code char(2) not null,                 -- ISO 3166-1 alpha-2
  currency currency_code not null,
  address text,
  tax_id text,                                    -- NINEA/RCCM/NIF selon pays
  tax_rate_bp integer not null check (tax_rate_bp >= 0 and tax_rate_bp <= 10000), -- 1800 = 18%
  tax_label text not null default 'TVA',
  logo_path text,                                 -- chemin storage privé: org_id/...
  plan text not null default 'free' check (plan in ('free','pro','business')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Memberships (source d'autorité pour l'appartenance)
create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  role org_role not null default 'member',
  created_at timestamptz not null default now(),
  unique (org_id, user_id)
);
create index memberships_org_id_idx on public.memberships(org_id);
create index memberships_user_id_idx on public.memberships(user_id);

-- 3) Tax rates reference (amorçage / admin)
create table public.tax_rates (
  id uuid primary key default gen_random_uuid(),
  country_code char(2) not null,
  country_name text not null,
  tax_label text not null default 'TVA',
  rate_bp integer not null check (rate_bp >= 0 and rate_bp <= 10000),
  effective_from date not null,
  source_note text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (country_code, effective_from, rate_bp)
);

-- 4) Clients
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  name text not null check (char_length(name) between 2 and 160),
  email text check (email is null or char_length(email) <= 254),
  phone text check (phone is null or char_length(phone) <= 40),
  address text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clients_org_id_idx on public.clients(org_id);
create index clients_org_name_idx on public.clients(org_id, name);

-- 5) Invoice counters (numérotation atomique par org/année)
create table public.invoice_counters (
  org_id uuid not null references public.organizations(id) on delete restrict,
  year integer not null check (year between 2000 and 2100),
  last_value integer not null default 0 check (last_value >= 0),
  primary key (org_id, year)
);

-- 6) Invoices
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  invoice_number text,                            -- NULL tant que brouillon; attribué à l'envoi
  status invoice_status not null default 'draft',
  issue_date date not null,
  due_date date not null,
  currency currency_code not null,
  tax_rate_bp_snapshot integer not null check (tax_rate_bp_snapshot >= 0 and tax_rate_bp_snapshot <= 10000),
  tax_label_snapshot text not null default 'TVA',
  subtotal bigint not null default 0 check (subtotal >= 0),
  tax_amount bigint not null default 0 check (tax_amount >= 0),
  total bigint not null default 0 check (total >= 0),
  amount_paid bigint not null default 0 check (amount_paid >= 0),
  balance_due bigint not null default 0 check (balance_due >= 0),
  notes text,
  sent_at timestamptz,
  paid_at timestamptz,
  archived_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint invoices_due_after_issue check (due_date >= issue_date),
  constraint invoices_total_consistent check (total = subtotal + tax_amount),
  constraint invoices_balance_consistent check (balance_due = total - amount_paid),
  constraint invoices_number_when_sent check (
    (status = 'draft' and invoice_number is null) or
    (status in ('sent','paid') and invoice_number is not null)
  ),
  constraint invoices_sent_at_when_sent check (status = 'draft' or sent_at is not null)
);
create unique index invoices_org_number_uidx on public.invoices(org_id, invoice_number) where invoice_number is not null;
create index invoices_org_status_idx on public.invoices(org_id, status);
create index invoices_org_created_idx on public.invoices(org_id, created_at desc);
create index invoices_org_due_idx on public.invoices(org_id, due_date);

-- 7) Invoice items
create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null check (char_length(description) between 1 and 300),
  quantity integer not null check (quantity > 0 and quantity <= 100000),
  unit_price bigint not null check (unit_price >= 0),
  line_total bigint not null check (line_total = quantity * unit_price),
  position integer not null check (position >= 0),
  created_at timestamptz not null default now()
);
create index invoice_items_invoice_idx on public.invoice_items(invoice_id);
create index invoice_items_org_idx on public.invoice_items(org_id);

-- 8) Payments
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete restrict,
  amount bigint not null check (amount > 0),
  paid_at date not null,
  method payment_method not null,
  reference text check (reference is null or char_length(reference) <= 120),
  note text check (note is null or char_length(note) <= 500),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create index payments_org_invoice_idx on public.payments(org_id, invoice_id);

-- 9) Share links (optionnel, hash-only)
create table public.invoice_share_links (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  token_hash bytea not null unique,               -- SHA-256 du jeton (jeton jamais stocké)
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create index share_links_invoice_idx on public.invoice_share_links(invoice_id);

-- 10) Audit logs (append-only)
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  actor_user_id uuid references auth.users(id),
  action audit_action not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,    -- SANS PII sensible; champs masqués
  ip_hash text,                                   -- hash, pas IP brute
  created_at timestamptz not null default now()
);
create index audit_logs_org_created_idx on public.audit_logs(org_id, created_at desc);
```

### 4.2 Invariants & déclencheurs (à implémenter en migration Étape 4)
- `updated_at` auto sur tables modifiables.
- **Immutabilité `org_id`** : trigger BEFORE UPDATE qui lève une exception si `org_id` change (organizations/memberships/clients/invoices/items/payments/share_links/audit_logs).
- **Verrouillage facture envoyée** : trigger BEFORE UPDATE/DELETE sur `invoices`/`invoice_items` refusant modification des lignes/montants/taux/numéro quand statut != `draft` (seuls champs autorisés post-envoi : passage vers `paid` via flux paiement, `archived_at`, `updated_at` contrôlé).
- **Cohérence org** : trigger vérifiant que `invoice.client_id` appartient au même `org_id`; idem `payment.invoice_id`, `invoice_item.invoice_id`.
- **Recalcul serveur** : RPC/transaction `create_invoice_draft`, `update_invoice_draft`, `send_invoice`, `record_payment` recalculent totaux depuis les lignes; le client ne fournit jamais `subtotal/tax_amount/total/balance_due`.
- **Numérotation atomique** : `send_invoice` fait `INSERT ... ON CONFLICT (org_id,year) DO UPDATE SET last_value = invoice_counters.last_value + 1 RETURNING last_value` puis formate `FAC-YYYY-0001`.
- **Quota plan Free** : vérifié serveur dans `send_invoice` (compte factures non archivées émises sur le mois UTC/calendrier choisi, à documenter) ; refus si > 5.
- **Statut "En retard" dérivé** : pas stocké; vue/calcul `CASE WHEN status='sent' AND due_date < current_date AND balance_due > 0 THEN 'overdue' ...`.
- **Audit logs append-only** : REVOKE UPDATE/DELETE; trigger BEFORE UPDATE/DELETE levant exception.
- **Pas de suppression physique factures émises** : policy/trigger refusant DELETE sur invoices non draft (archivage uniquement).

## 5. Matrice RLS (table × opération × rôle)

> RLS **activée** sur toutes les tables. Aucune policy pour `anon` sur tables métier (accès refusé par défaut). `anon` n'a accès qu'à ce qui est strictement public (ex. `tax_rates` en lecture si besoin d'afficher pays à l'inscription, sinon via RPC contrôlée). 

### 5.1 Fonctions auxiliaires (SECURITY DEFINER, `search_path` fixé)
- `is_org_member(p_org_id uuid) returns boolean` — vrai si `auth.uid()` a une membership dans l'org.
- `has_org_role(p_org_id uuid, p_roles org_role[]) returns boolean` — vrai si membre avec rôle autorisé.
- `current_org_role(p_org_id uuid) returns org_role` — rôle courant.

### 5.2 Matrice
| Table | SELECT | INSERT | UPDATE | DELETE | Notes |
|---|---|---|---|---|---|
| `organizations` | member de l'org | propriétaire (flux création contrôlé serveur/RPC) | owner/admin (champs limités; owner pour plan/rôles sensibles) | refusé (ou owner via procédure contrôlée hors v1) | `org_id` immutable |
| `memberships` | member de la même org | owner/admin (invitation) | owner (changement rôle; pas rétrograder dernier owner) | owner (pas soi-même si dernier owner) | anti-escalade |
| `tax_rates` | lecture publique (ou authenticated) **lecture seule** | refusé côté client (migration/seed/admin service) | refusé | refusé | table de référence |
| `clients` | member org | member/admin/owner | member/admin/owner (même org) | refusé physiquement; archivage via UPDATE | soft-archive |
| `invoice_counters` | owner/admin (debug) ou aucun direct | via RPC serveur uniquement | via RPC atomique uniquement | refusé | pas d'accès client direct |
| `invoices` | member org (non archivées par défaut) | member/admin/owner (org membre, created_by=self) | owner/admin/member **uniquement brouillon** (champs autorisés); transitions contrôlées RPC | owner/admin **brouillon uniquement** | envoyée = verrouillée |
| `invoice_items` | member org | member/admin/owner si facture brouillon même org | idem brouillon | idem brouillon | lié à facture |
| `payments` | member org | owner/admin/member même org; facture sent/overdue | refusé (ou correction via avoir/ajustement v2) | refusé | append-like métier |
| `invoice_share_links` | owner/admin org | owner/admin org | owner/admin (révocation) | refusé ou owner/admin | token hash only |
| `audit_logs` | owner/admin org (lecture) | insert serveur/RPC (actor = auth.uid()) | **refusé** | **refusé** | append-only strict |

### 5.3 Policies (principes)
- `USING` et `WITH CHECK` toujours présents sur opérations concernées.
- Policies limitées à `TO authenticated` (sauf `tax_rates` lecture si décidé).
- `WITH CHECK` vérifie : `is_org_member(org_id)` ET cohérence rôle ET (pour insert) `created_by = auth.uid()` quand applicable.
- UPDATE invoices : USING limite aux brouillons de l'org; WITH CHECK empêche changement d'org_id/client hors org/statut interdit.
- Aucune policy DELETE sur `audit_logs`, `payments`, `invoice_counters`, factures envoyées.
- Storage (logos) : bucket privé `org-logos`; policy SELECT/INSERT/UPDATE/DELETE limitée à `has_org_role(org_id, ['owner','admin'])` sur le préfixe `org_id/`.

### 5.4 Tests RLS obligatoires (porte Étape 4)
Automatiser (script de test) avec 2 users A/B, 2 orgs :
- A ne peut SELECT/INSERT/UPDATE/DELETE aucune ligne de B sur : organizations, memberships, clients, invoices, invoice_items, payments, share_links, audit_logs.
- A ne peut pas s'attribuer un `org_id` de B à l'insert.
- A ne peut pas modifier `org_id` d'une ligne existante.
- Membre ne peut pas escalader son rôle.
- Facture envoyée non modifiable (lignes/montants).
- `audit_logs` non modifiable/supprimable.
- Accès anon refusé sur toutes tables métier.

## 6. Modèle de menaces (STRIDE simplifié) & parades

| # | Menace | Scénario | Parade | Vérification |
|---|---|---|---|---|
| T1 | IDOR / fuite inter-entreprise | User A devine l'UUID facture de B | RLS sur toutes tables + garde serveur + org_id dérivé membership + tests A/B | Tests RLS automatisés |
| T2 | Contournement auth / middleware bypass | Accès direct route/API sans session ou bypass middleware | `getUser()` serveur partout, garde sur chaque Server Action/route/page, middleware non seule barrière, Next 14.2.x corrigé | Tests accès direct non connecté |
| T3 | Escalade de privilèges | Membre modifie son rôle / user_metadata | Rôles en table `memberships`, policies par rôle, jamais user_metadata | Tests rôle |
| T4 | Injection SQL | Entrée malveillante dans filtres | Client Supabase paramétré / RPC, aucune concat SQL, Zod whitelist | Tests d'injection basiques + revue |
| T5 | XSS | Nom client/script dans facture | Échappement React par défaut, aucun `dangerouslySetInnerHTML`, CSP stricte nonce, pas de SVG upload | Test payload XSS |
| T6 | CSRF | Requête forgée mutante | Cookies SameSite, vérif Origin sur mutations, Server Actions protections Next + contrôle Origin | Test mutation cross-origin |
| T7 | Brute force / énumération compte | Login/signup/reset | Rate limit, captcha Turnstile, messages génériques, confirmation email | Test limite tentatives |
| T8 | Fuite de secrets | service_role dans bundle/logs | `.env.local` ignoré, `.env.example` vide, `admin.ts` server-only, scan gitleaks, pas de NEXT_PUBLIC_ service role | Audit bundle + gitleaks |
| T9 | Manipulation montants | Client envoie total falsifié | Zod + recalcul serveur depuis lignes + contraintes DB CHECK + transaction atomique | Test envoi montants falsifiés |
| T10 | Fichiers malveillants | Logo SVG/script ou polyglotte | Allowlist PNG/JPEG/WebP, vérif signature binaire, taille 1Mo, ré-encodage, nom aléatoire, bucket privé, URL signée courte | Test upload invalide |
| T11 | Abus email/PDF | Spam envoi, injection headers | Auth + quota par plan/jour, rate limit, envoi uniquement vers client même org, sanitization headers, SPF/DKIM/DMARC | Test quota/rate limit |
| T12 | Dépendances vulnérables | CVE Next/Supabase/etc. | Lockfile versionné, dépendances minimales, `npm audit`, Dependabot, Next 14.2.x patché | Audit CI/local |
| T13 | Fuite PII dans logs/URLs | Email/tel dans URL/logs/Sentry | Pas de PII en query params, logger avec masquage, Sentry beforeSend scrub, audit metadata minimal | Revue logs |
| T14 | Redirection ouverte | `next=` malveillant | Allowlist chemins relatifs internes uniquement | Test redirect |
| T15 | Token de partage exposé | Lien public devinable | Jeton 256-bit random, seul hash stocké, expiration, révocation, rate limit, lecture seule | Test entropie/expiration |
| T16 | Indisponibilité / abus quota | Contournement plan Free | Quota appliqué serveur en transaction `send_invoice` | Test dépassement quota |
| T17 | Perte/altération audit | Effacement traces | `audit_logs` append-only (REVOKE+trigger), accès lecture owner/admin | Test UPDATE/DELETE refusé |

## 7. Règles de calcul & métier (référence implémentation)

### 7.1 Calculs (entiers uniquement)
- `line_total = quantity * unit_price` (BIGINT).
- `subtotal = SUM(line_total)`.
- `tax_amount = round_half_up(subtotal * tax_rate_bp_snapshot / 10000)`.
  - `round_half_up(x)` pour entier: `floor((subtotal * tax_rate_bp_snapshot + 5000) / 10000)` (car dénominateur 10000). À confirmer/figer par tests.
- `total = subtotal + tax_amount`.
- `balance_due = total - amount_paid`.
- **Source de vérité :** serveur (RPC/transaction). Client = preview.

### 7.2 Statuts facture
- `draft` : modifiable/supprimable.
- `sent` : verrouillée (lignes/montants/taux/numéro immuables). Date d'envoi enregistrée.
- `paid` : dérivé quand `balance_due == 0` après paiement (ou transition contrôlée). `paid_at` posé.
- `overdue` : **dérivé à la lecture** (`status == sent && due_date < today && balance_due > 0`). Jamais saisi.

### 7.3 Numérotation
- Format `FAC-YYYY-NNNN` (NNNN zéro-padded, séquence par org+année).
- Attribuée au moment de `send_invoice` uniquement, atomiquement via `invoice_counters`.
- Aucun trou toléré en fonctionnement normal; transaction rollback si échec envoi email => numéro non consommé (la transaction entière rollback). À concevoir soigneusement: option retenue = réserver numéro dans transaction puis marquer sent après envoi email réussi; en cas d'échec email, rollback => pas de numéro brûlé.

### 7.4 Paiements
- Paiement partiel/complet: insert paiement + recalcul `amount_paid`/`balance_due` + statut en transaction.
- Refus si montant <= 0 ou paiement > `balance_due` (sauf règle explicite; par défaut refus).
- Pas d'API paiement mobile v1.

### 7.5 TVA
- Taux configuré au niveau organisation (`tax_rate_bp`), prérempli par pays (table `tax_rates`).
- Copie figée sur facture: `tax_rate_bp_snapshot` + `tax_label_snapshot`.
- UI affiche le taux réel: ex. "TVA 18%" ou "TVA 19,25%" (formaté depuis points de base). Jamais hardcodé.

## 8. Plan de tests (par étape)

### Étape 2 (UI)
- Vérification visuelle responsive (desktop/mobile).
- Aucune valeur TVA hardcodée; taux lu depuis config mock.
- Aucun `dangerouslySetInnerHTML`.

### Étape 3 (Interactivité locale)
- Tests unitaires `money/` : calcul ligne, sous-total, TVA (1800, 1925, 0), arrondis half-up, cas limites (0, gros montants, quantité 1).
- Tests état: création/modif/suppression persistante en session.
- Tests filtres/recherche/statuts dérivés.

### Étape 4 (Supabase/Auth/RLS) — **bloquant**
- Tests RLS automatisés A/B sur chaque table et chaque opération.
- Tests auth: signup, confirmation email, login, reset, session expirée.
- Tests garde serveur: appel direct Server Action/route sans session => refus.
- Test immutabilité `org_id`.

### Étape 5 (Métier)
- Numérotation atomique (concurrence simulée).
- Verrouillage facture envoyée.
- Paiement partiel/complet => solde/statut correct.
- Overdue dérivé.
- Quota free (6e facture refusée côté serveur).
- PDF généré; envoi email réussi/échoué (rollback statut).
- Upload logo valide/invalide.

### Étape 6 (Landing)
- Responsive mobile-first.
- Animations désactivées si `prefers-reduced-motion`.
- Performance (léger, polices locales).
- Accessibilité de base (labels, contraste, focus, clavier).

### Étape 7 (Audit final)
- Re-test RLS complet + accès direct sans middleware.
- Falsification montants (total/tax manipulé) => refus serveur.
- Rate limiting effectif.
- Upload invalide (SVG, mauvais magic bytes, >1Mo).
- Headers sécurité présents (CSP/HSTS/nosniff/frame-ancestors/referrer/permissions).
- `npm audit` / dépendances.
- Scan secrets (gitleaks) + absence `service_role` dans bundle client.
- Pas de PII dans logs.
- Supabase security linter sans alerte critique.
- Parcours E2E manuel desktop+mobile.

## 9. Plan de déploiement (Vercel + Supabase)

### Environnements
- **Dev local :** Supabase projet DEV, `.env.local`, clés dev.
- **Preview Vercel :** branch previews -> projet Supabase DEV (ou preview dédié), déploiements preview protégés.
- **Prod :** projet Supabase PROD séparé, variables Vercel Production, domaine HTTPS.

### Variables d'environnement (noms prévus, sans valeurs)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publique, RLS protège)
- `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement)
- `APP_URL` (URL canonique)
- `EMAIL_PROVIDER_API_KEY` (serveur)
- `EMAIL_FROM`
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (rate limit)
- `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (captcha)
- `SENTRY_DSN` / `SENTRY_AUTH_TOKEN` (optionnel, masquage PII)

### Checklist déploiement
- [ ] `.env.example` complet, sans secrets.
- [ ] Variables configurées par environnement (dev/preview/prod).
- [ ] Supabase Auth: redirect URLs en allowlist stricte, email confirmation activée, providers inutiles désactivés.
- [ ] RLS activée + linter Supabase clean.
- [ ] Migrations versionnées appliquées.
- [ ] Sauvegardes DB activées (plan Supabase).
- [ ] Domaine HTTPS, HSTS actif.
- [ ] CSP non cassante mais stricte.
- [ ] Rate limiting actif.
- [ ] SPF/DKIM/DMARC configurés pour domaine d'envoi.
- [ ] Tests critiques rejoués en prod (auth, isolation, création facture, envoi).

## 10. Découpage des étapes suivantes (rappel)
- **Étape 2 :** UI dashboard-first depuis captures, données fictives, couche repository abstraite, Zod/taux config dès le départ.
- **Étape 3 :** état local partagé, calculs, tests unitaires calculs.
- **Étape 4 :** migrations, RLS, auth, guards serveur. **Porte sécurité bloquante.**
- **Étape 5 :** métier (numérotation atomique, paiements, PDF, email, partage, quota, audit).
- **Étape 6 :** landing page (groupe public Next.js).
- **Étape 7 :** audit sécurité, tests, déploiement, SECURITY.md, rapport final.

## 11. Porte de validation Étape 1 (à valider par vous)
- [ ] Périmètre fonctionnel compris et correct.
- [ ] Stack confirmée (Next 14.2.x corrigé, TS strict, Supabase, Tailwind, Vercel).
- [ ] Modèle de données acceptable (tables, contraintes, montants entiers, TVA snapshot).
- [ ] Matrice RLS acceptable (refus par défaut, rôles, append-only audit).
- [ ] Modèle de menaces/parades acceptable.
- [ ] Règle d'arrondi TVA confirmée (half-up).
- [ ] Choix services à confirmer: email (Resend?), rate limit (Upstash?), captcha (Turnstile?).
- [ ] Captures d'écran dashboard fournies pour lancer Étape 2.

**En attente de : vos captures d'écran + validation explicite de l'Étape 1.**
