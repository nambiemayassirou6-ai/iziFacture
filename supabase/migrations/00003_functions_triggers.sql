-- 00003_functions_triggers.sql
-- iziFacture - Triggers, invariants, RPC (Étape 4/5)
-- Sécurité: fonctions SECURITY DEFINER avec search_path fixé.

-- =========
-- updated_at
-- =========
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_orgs_updated_at on public.organizations;
create trigger trg_orgs_updated_at before update on public.organizations
for each row execute function public.set_updated_at();

drop trigger if exists trg_clients_updated_at on public.clients;
create trigger trg_clients_updated_at before update on public.clients
for each row execute function public.set_updated_at();

drop trigger if exists trg_invoices_updated_at on public.invoices;
create trigger trg_invoices_updated_at before update on public.invoices
for each row execute function public.set_updated_at();

-- =========
-- Immutabilité org_id
-- =========
create or replace function public.prevent_org_id_change()
returns trigger
language plpgsql
as $$
begin
  if new.org_id is distinct from old.org_id then
    raise exception 'org_id is immutable';
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['memberships','clients','invoices','invoice_items','payments','invoice_share_links','audit_logs'] loop
    execute format('drop trigger if exists trg_%I_org_immutable on public.%I', t, t);
    execute format('create trigger trg_%I_org_immutable before update on public.%I for each row execute function public.prevent_org_id_change()', t, t);
  end loop;
end $$;

-- =========
-- Cohérence org (client/invoice/item/payment)
-- =========
create or replace function public.enforce_invoice_org_consistency()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  client_org uuid;
begin
  select org_id into client_org from public.clients where id = new.client_id;
  if client_org is null then
    raise exception 'client not found';
  end if;
  if client_org <> new.org_id then
    raise exception 'client does not belong to organization';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_invoice_org_consistency on public.invoices;
create trigger trg_invoice_org_consistency
before insert or update on public.invoices
for each row execute function public.enforce_invoice_org_consistency();

create or replace function public.enforce_item_org_consistency()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  inv_org uuid;
begin
  select org_id into inv_org from public.invoices where id = new.invoice_id;
  if inv_org is null then raise exception 'invoice not found'; end if;
  if inv_org <> new.org_id then raise exception 'invoice does not belong to organization'; end if;
  return new;
end;
$$;

drop trigger if exists trg_item_org_consistency on public.invoice_items;
create trigger trg_item_org_consistency
before insert or update on public.invoice_items
for each row execute function public.enforce_item_org_consistency();

create or replace function public.enforce_payment_org_consistency()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  inv_org uuid;
begin
  select org_id into inv_org from public.invoices where id = new.invoice_id;
  if inv_org is null then raise exception 'invoice not found'; end if;
  if inv_org <> new.org_id then raise exception 'invoice does not belong to organization'; end if;
  return new;
end;
$$;

drop trigger if exists trg_payment_org_consistency on public.payments;
create trigger trg_payment_org_consistency
before insert or update on public.payments
for each row execute function public.enforce_payment_org_consistency();

-- =========
-- Verrouillage facture non-brouillon (immutabilité métier)
-- =========
create or replace function public.enforce_invoice_lock()
returns trigger
language plpgsql
as $$
begin
  -- Pas de suppression d'une facture non brouillon
  if tg_op = 'DELETE' then
    if old.status <> 'draft' then
      raise exception 'only draft invoices can be deleted';
    end if;
    return old;
  end if;

  -- Mise à jour
  if old.status <> 'draft' then
    -- Interdire changement des champs métier sensibles
    if new.invoice_number is distinct from old.invoice_number
      or new.client_id is distinct from old.client_id
      or new.issue_date is distinct from old.issue_date
      or new.due_date is distinct from old.due_date
      or new.currency is distinct from old.currency
      or new.tax_rate_bp_snapshot is distinct from old.tax_rate_bp_snapshot
      or new.tax_label_snapshot is distinct from old.tax_label_snapshot
      or new.subtotal is distinct from old.subtotal
      or new.tax_amount is distinct from old.tax_amount
      or new.total is distinct from old.total
      or new.created_by is distinct from old.created_by
      or new.created_at is distinct from old.created_at
      or new.org_id is distinct from old.org_id
    then
      raise exception 'sent/paid invoice is locked';
    end if;
    -- transitions autorisées gérées par RPC (paiement) : sent -> paid uniquement
    if old.status = 'sent' and new.status not in ('sent','paid') then
      raise exception 'invalid status transition';
    end if;
    if old.status = 'paid' and new.status <> 'paid' then
      raise exception 'paid invoice cannot change status';
    end if;
  else
    -- brouillon: pas de passage direct à paid ; passage à sent via RPC send_invoice
    if new.status = 'paid' then
      raise exception 'draft cannot become paid directly';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_invoice_lock on public.invoices;
create trigger trg_invoice_lock
before update or delete on public.invoices
for each row execute function public.enforce_invoice_lock();

create or replace function public.enforce_invoice_items_lock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare inv_status public.invoice_status;
begin
  select status into inv_status from public.invoices where id = coalesce(new.invoice_id, old.invoice_id);
  if inv_status is null then raise exception 'invoice not found'; end if;
  if inv_status <> 'draft' then
    raise exception 'invoice items are locked when invoice is not draft';
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_items_lock on public.invoice_items;
create trigger trg_items_lock
before insert or update or delete on public.invoice_items
for each row execute function public.enforce_invoice_items_lock();

-- =========
-- Audit logs append-only
-- =========
create or replace function public.prevent_audit_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'audit_logs are append-only';
end;
$$;

drop trigger if exists trg_audit_no_update on public.audit_logs;
create trigger trg_audit_no_update before update on public.audit_logs
for each row execute function public.prevent_audit_mutation();

drop trigger if exists trg_audit_no_delete on public.audit_logs;
create trigger trg_audit_no_delete before delete on public.audit_logs
for each row execute function public.prevent_audit_mutation();

-- =========
-- RPC: création org + membership owner (atomique)
-- =========
create or replace function public.create_organization(
  p_name text,
  p_country_code char(2),
  p_currency public.currency_code,
  p_address text default null,
  p_tax_id text default null,
  p_tax_rate_bp integer default 1800,
  p_tax_label text default 'TVA'
)
returns public.organizations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org public.organizations;
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;
  if p_name is null or char_length(trim(p_name)) < 2 then
    raise exception 'invalid organization name';
  end if;
  if p_tax_rate_bp < 0 or p_tax_rate_bp > 10000 then
    raise exception 'invalid tax rate';
  end if;

  insert into public.organizations (name, country_code, currency, address, tax_id, tax_rate_bp, tax_label)
  values (trim(p_name), upper(p_country_code), p_currency, p_address, p_tax_id, p_tax_rate_bp, coalesce(nullif(trim(p_tax_label),''), 'TVA'))
  returning * into v_org;

  insert into public.memberships (org_id, user_id, role)
  values (v_org.id, v_uid, 'owner');

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_org.id, v_uid, 'settings.updated', 'organization', v_org.id, jsonb_build_object('event','organization.created'));

  return v_org;
end;
$$;

revoke all on function public.create_organization(text,char(2),public.currency_code,text,text,integer,text) from public, anon;
grant execute on function public.create_organization(text,char(2),public.currency_code,text,text,integer,text) to authenticated;

-- =========
-- RPC: recalcul totaux facture (serveur) - utilisé par server actions
-- =========
create or replace function public.recalc_invoice_totals(p_invoice_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.invoices;
  v_subtotal bigint;
  v_tax bigint;
  v_total bigint;
  v_balance bigint;
begin
  select * into v_inv from public.invoices where id = p_invoice_id for update;
  if not found then raise exception 'invoice not found'; end if;
  if not public.is_org_member(v_inv.org_id) then raise exception 'forbidden'; end if;

  select coalesce(sum(quantity * unit_price), 0) into v_subtotal
  from public.invoice_items where invoice_id = p_invoice_id;

  -- half-up arrondi sur entier: floor((subtotal * rate_bp + 5000) / 10000)
  v_tax := floor((v_subtotal * v_inv.tax_rate_bp_snapshot + 5000) / 10000);
  v_total := v_subtotal + v_tax;
  v_balance := v_total - v_inv.amount_paid;
  if v_balance < 0 then v_balance := 0; end if;

  update public.invoices
  set subtotal = v_subtotal,
      tax_amount = v_tax,
      total = v_total,
      balance_due = v_balance,
      updated_at = now()
  where id = p_invoice_id;
end;
$$;

revoke all on function public.recalc_invoice_totals(uuid) from public, anon;
grant execute on function public.recalc_invoice_totals(uuid) to authenticated;
