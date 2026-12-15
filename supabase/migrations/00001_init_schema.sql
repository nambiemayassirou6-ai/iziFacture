-- 00001_init_schema.sql
-- iziFacture - Schéma initial (Étape 4)
-- Conventions: UUID PK, timestamptz UTC, montants BIGINT (FCFA entiers), taux en points de base.
-- AUCUNE donnée sensible en dur. RLS activée dans 00002.

create extension if not exists pgcrypto;

-- Enums
do $$ begin
  create type public.org_role as enum ('owner', 'admin', 'member');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.invoice_status as enum ('draft', 'sent', 'paid'); -- "overdue" dérivé à la lecture
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cash', 'transfer', 'orange_money', 'wave', 'mtn_momo', 'moov_money', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.currency_code as enum ('XOF', 'XAF');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.audit_action as enum (
    'auth.login','auth.login_failed','auth.logout',
    'invoice.created','invoice.updated','invoice.sent','invoice.archived','invoice.status_changed',
    'payment.recorded','client.created','client.updated','client.archived',
    'settings.updated','member.role_changed','member.added','member.removed',
    'share_link.created','share_link.revoked'
  );
exception when duplicate_object then null; end $$;

-- 1) Organizations
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  country_code char(2) not null,
  currency currency_code not null,
  address text,
  tax_id text,
  tax_rate_bp integer not null check (tax_rate_bp >= 0 and tax_rate_bp <= 10000), -- 1800 = 18.00%
  tax_label text not null default 'TVA',
  logo_path text, -- chemin storage privé: <org_id>/logo.ext
  plan text not null default 'free' check (plan in ('free','pro','business')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Memberships (source d'autorité pour l'appartenance / rôles)
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  role org_role not null default 'member',
  created_at timestamptz not null default now(),
  unique (org_id, user_id)
);
create index if not exists memberships_org_id_idx on public.memberships(org_id);
create index if not exists memberships_user_id_idx on public.memberships(user_id);

-- 3) Tax rates reference (lecture seule côté client)
create table if not exists public.tax_rates (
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
create table if not exists public.clients (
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
create index if not exists clients_org_id_idx on public.clients(org_id);
create index if not exists clients_org_name_idx on public.clients(org_id, name);

-- 5) Invoice counters (numérotation atomique par org/année)
create table if not exists public.invoice_counters (
  org_id uuid not null references public.organizations(id) on delete restrict,
  year integer not null check (year between 2000 and 2100),
  last_value integer not null default 0 check (last_value >= 0),
  primary key (org_id, year)
);

-- 6) Invoices
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  invoice_number text, -- NULL tant que brouillon; attribué à l'envoi (atomique)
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
create unique index if not exists invoices_org_number_uidx on public.invoices(org_id, invoice_number) where invoice_number is not null;
create index if not exists invoices_org_status_idx on public.invoices(org_id, status);
create index if not exists invoices_org_created_idx on public.invoices(org_id, created_at desc);
create index if not exists invoices_org_due_idx on public.invoices(org_id, due_date);

-- 7) Invoice items
create table if not exists public.invoice_items (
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
create index if not exists invoice_items_invoice_idx on public.invoice_items(invoice_id);
create index if not exists invoice_items_org_idx on public.invoice_items(org_id);

-- 8) Payments
create table if not exists public.payments (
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
create index if not exists payments_org_invoice_idx on public.payments(org_id, invoice_id);

-- 9) Share links (optionnel, hash-only ; jeton jamais stocké)
create table if not exists public.invoice_share_links (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  token_hash bytea not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);
create index if not exists share_links_invoice_idx on public.invoice_share_links(invoice_id);

-- 10) Audit logs (append-only)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete restrict,
  actor_user_id uuid references auth.users(id),
  action audit_action not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb, -- SANS PII sensible
  ip_hash text, -- hash, jamais l'IP brute
  created_at timestamptz not null default now()
);
create index if not exists audit_logs_org_created_idx on public.audit_logs(org_id, created_at desc);
