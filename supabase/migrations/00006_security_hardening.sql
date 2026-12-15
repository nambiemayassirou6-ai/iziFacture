-- 00006_security_hardening.sql
-- Durcissement des fonctions trigger + search_path.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.prevent_org_id_change()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.org_id is distinct from old.org_id then
    raise exception 'org_id is immutable';
  end if;
  return new;
end;
$$;

create or replace function public.enforce_invoice_lock()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    if old.status <> 'draft' then
      raise exception 'only draft invoices can be deleted';
    end if;
    return old;
  end if;

  if old.status <> 'draft' then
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
    if old.status = 'sent' and new.status not in ('sent','paid') then
      raise exception 'invalid status transition';
    end if;
    if old.status = 'paid' and new.status <> 'paid' then
      raise exception 'paid invoice cannot change status';
    end if;
  else
    if new.status = 'paid' then
      raise exception 'draft cannot become paid directly';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.prevent_audit_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'audit_logs are append-only';
end;
$$;

-- Les fonctions trigger ne doivent pas être exposées via PostgREST/RPC.
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.prevent_org_id_change() from public, anon, authenticated;
revoke all on function public.enforce_invoice_lock() from public, anon, authenticated;
revoke all on function public.prevent_audit_mutation() from public, anon, authenticated;
revoke all on function public.enforce_invoice_org_consistency() from public, anon, authenticated;
revoke all on function public.enforce_item_org_consistency() from public, anon, authenticated;
revoke all on function public.enforce_payment_org_consistency() from public, anon, authenticated;
revoke all on function public.enforce_invoice_items_lock() from public, anon, authenticated;
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
