-- 00002_rls_policies.sql
-- iziFacture - RLS (Étape 4) : refus par défaut, moindre privilège.
-- IMPORTANT : RLS activée sur toutes les tables. Aucune policy permissive pour anon sur données métier.

-- =========
-- Helpers (SECURITY DEFINER) : identité dérivée de auth.uid(), jamais du client.
-- =========
create or replace function public.is_org_member(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = p_org_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(p_org_id uuid, p_roles public.org_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = p_org_id
      and m.user_id = auth.uid()
      and m.role = any(p_roles)
  );
$$;

revoke all on function public.is_org_member(uuid) from public, anon;
revoke all on function public.has_org_role(uuid, public.org_role[]) from public, anon;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.org_role[]) to authenticated;

-- =========
-- Enable RLS (toutes les tables)
-- =========
alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.tax_rates enable row level security;
alter table public.clients enable row level security;
alter table public.invoice_counters enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.invoice_share_links enable row level security;
alter table public.audit_logs enable row level security;

-- Force RLS for table owners too (defense in depth)
alter table public.organizations force row level security;
alter table public.memberships force row level security;
alter table public.tax_rates force row level security;
alter table public.clients force row level security;
alter table public.invoice_counters force row level security;
alter table public.invoices force row level security;
alter table public.invoice_items force row level security;
alter table public.payments force row level security;
alter table public.invoice_share_links force row level security;
alter table public.audit_logs force row level security;

-- =========
-- organizations
-- =========
drop policy if exists org_select_member on public.organizations;
create policy org_select_member on public.organizations
  for select to authenticated
  using (public.is_org_member(id));

drop policy if exists org_insert_authenticated on public.organizations;
create policy org_insert_authenticated on public.organizations
  for insert to authenticated
  with check (auth.uid() is not null); -- création encadrée par RPC (voir 00003) qui crée aussi la membership owner

drop policy if exists org_update_admin on public.organizations;
create policy org_update_admin on public.organizations
  for update to authenticated
  using (public.has_org_role(id, array['owner','admin']::public.org_role[]))
  with check (public.has_org_role(id, array['owner','admin']::public.org_role[]));

-- Pas de DELETE policy (refus par défaut)

-- =========
-- memberships
-- =========
drop policy if exists memberships_select_member on public.memberships;
create policy memberships_select_member on public.memberships
  for select to authenticated
  using (public.is_org_member(org_id));

drop policy if exists memberships_insert_owner_admin on public.memberships;
create policy memberships_insert_owner_admin on public.memberships
  for insert to authenticated
  with check (public.has_org_role(org_id, array['owner','admin']::public.org_role[]));

drop policy if exists memberships_update_owner on public.memberships;
create policy memberships_update_owner on public.memberships
  for update to authenticated
  using (public.has_org_role(org_id, array['owner']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner']::public.org_role[]));

drop policy if exists memberships_delete_owner on public.memberships;
create policy memberships_delete_owner on public.memberships
  for delete to authenticated
  using (public.has_org_role(org_id, array['owner']::public.org_role[]));

-- =========
-- tax_rates (référence, lecture seule)
-- =========
drop policy if exists tax_rates_select_all on public.tax_rates;
create policy tax_rates_select_all on public.tax_rates
  for select to authenticated
  using (true);
-- pas d'insert/update/delete pour authenticated

-- =========
-- clients
-- =========
drop policy if exists clients_select_member on public.clients;
create policy clients_select_member on public.clients
  for select to authenticated
  using (public.is_org_member(org_id));

drop policy if exists clients_insert_member on public.clients;
create policy clients_insert_member on public.clients
  for insert to authenticated
  with check (public.is_org_member(org_id));

drop policy if exists clients_update_member on public.clients;
create policy clients_update_member on public.clients
  for update to authenticated
  using (public.is_org_member(org_id))
  with check (public.is_org_member(org_id));
-- pas de DELETE (archivage via is_archived)

-- =========
-- invoice_counters (pas d'accès direct client ; RPC/service only)
-- =========
-- aucune policy => refus par défaut (accès uniquement via fonctions SECURITY DEFINER contrôlées)

-- =========
-- invoices
-- =========
drop policy if exists invoices_select_member on public.invoices;
create policy invoices_select_member on public.invoices
  for select to authenticated
  using (public.is_org_member(org_id));

drop policy if exists invoices_insert_member on public.invoices;
create policy invoices_insert_member on public.invoices
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
    and created_by = auth.uid()
  );

-- Update: uniquement brouillon modifiable par membre de l'org (verrouillage renforcé par trigger)
drop policy if exists invoices_update_draft_member on public.invoices;
create policy invoices_update_draft_member on public.invoices
  for update to authenticated
  using (public.is_org_member(org_id) and status = 'draft')
  with check (public.is_org_member(org_id) and status = 'draft');

-- Delete: brouillon uniquement (owner/admin/member autorisé si brouillon) ; refus par défaut sinon
drop policy if exists invoices_delete_draft_member on public.invoices;
create policy invoices_delete_draft_member on public.invoices
  for delete to authenticated
  using (public.is_org_member(org_id) and status = 'draft');

-- =========
-- invoice_items
-- =========
drop policy if exists invoice_items_select_member on public.invoice_items;
create policy invoice_items_select_member on public.invoice_items
  for select to authenticated
  using (public.is_org_member(org_id));

drop policy if exists invoice_items_insert_draft on public.invoice_items;
create policy invoice_items_insert_draft on public.invoice_items
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
    and exists (
      select 1 from public.invoices i
      where i.id = invoice_id and i.org_id = org_id and i.status = 'draft'
    )
  );

drop policy if exists invoice_items_update_draft on public.invoice_items;
create policy invoice_items_update_draft on public.invoice_items
  for update to authenticated
  using (
    public.is_org_member(org_id)
    and exists (select 1 from public.invoices i where i.id = invoice_id and i.org_id = org_id and i.status = 'draft')
  )
  with check (
    public.is_org_member(org_id)
    and exists (select 1 from public.invoices i where i.id = invoice_id and i.org_id = org_id and i.status = 'draft')
  );

drop policy if exists invoice_items_delete_draft on public.invoice_items;
create policy invoice_items_delete_draft on public.invoice_items
  for delete to authenticated
  using (
    public.is_org_member(org_id)
    and exists (select 1 from public.invoices i where i.id = invoice_id and i.org_id = org_id and i.status = 'draft')
  );

-- =========
-- payments (enregistrement par membre de l'org; pas d'update/delete client)
-- =========
drop policy if exists payments_select_member on public.payments;
create policy payments_select_member on public.payments
  for select to authenticated
  using (public.is_org_member(org_id));

drop policy if exists payments_insert_member on public.payments;
create policy payments_insert_member on public.payments
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
    and created_by = auth.uid()
    and exists (select 1 from public.invoices i where i.id = invoice_id and i.org_id = org_id)
  );
-- pas d'update/delete

-- =========
-- invoice_share_links
-- =========
drop policy if exists share_links_select_admin on public.invoice_share_links;
create policy share_links_select_admin on public.invoice_share_links
  for select to authenticated
  using (public.has_org_role(org_id, array['owner','admin']::public.org_role[]));

drop policy if exists share_links_insert_admin on public.invoice_share_links;
create policy share_links_insert_admin on public.invoice_share_links
  for insert to authenticated
  with check (
    public.has_org_role(org_id, array['owner','admin']::public.org_role[])
    and created_by = auth.uid()
  );

drop policy if exists share_links_update_admin on public.invoice_share_links;
create policy share_links_update_admin on public.invoice_share_links
  for update to authenticated
  using (public.has_org_role(org_id, array['owner','admin']::public.org_role[]))
  with check (public.has_org_role(org_id, array['owner','admin']::public.org_role[]));
-- pas de delete

-- =========
-- audit_logs (append-only)
-- =========
drop policy if exists audit_logs_select_admin on public.audit_logs;
create policy audit_logs_select_admin on public.audit_logs
  for select to authenticated
  using (public.has_org_role(org_id, array['owner','admin']::public.org_role[]));

drop policy if exists audit_logs_insert_member on public.audit_logs;
create policy audit_logs_insert_member on public.audit_logs
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
    and (actor_user_id = auth.uid() or actor_user_id is null)
  );
-- AUCUNE policy update/delete => refus par défaut (append-only)
