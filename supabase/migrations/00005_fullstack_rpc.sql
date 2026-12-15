-- 00005_fullstack_rpc.sql
-- iziFacture - Étape 4/5 : RPC atomiques pour l'application full-stack.
-- Principe : le client ne fournit jamais org_id, created_by, les totaux, le numéro
-- ni le taux de TVA. Tout est dérivé côté serveur (auth.uid + config organisation).

-- =========
-- Durcissement : la création d'organisation passe uniquement par la RPC.
-- =========
drop policy if exists org_insert_authenticated on public.organizations;

-- =========
-- Organisation courante de l'utilisateur (une seule org par utilisateur au MVP).
-- =========
create or replace function public.current_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select m.org_id
  from public.memberships m
  where m.user_id = auth.uid()
  order by m.created_at asc
  limit 1;
$$;

revoke all on function public.current_org_id() from public, anon;
grant execute on function public.current_org_id() to authenticated;

-- =========
-- Création organisation + membership owner (atomique) + garde 1 org/utilisateur.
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
  if exists (select 1 from public.memberships where user_id = v_uid) then
    raise exception 'organization already exists for this user';
  end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 120 then
    raise exception 'invalid organization name';
  end if;
  if p_country_code is null or char_length(trim(p_country_code)) <> 2 then
    raise exception 'invalid country code';
  end if;
  if p_currency is null then
    raise exception 'invalid currency';
  end if;
  if p_tax_rate_bp is null or p_tax_rate_bp < 0 or p_tax_rate_bp > 10000 then
    raise exception 'invalid tax rate';
  end if;

  insert into public.organizations (name, country_code, currency, address, tax_id, tax_rate_bp, tax_label)
  values (
    trim(p_name),
    upper(trim(p_country_code))::char(2),
    p_currency,
    nullif(trim(coalesce(p_address, '')), ''),
    nullif(trim(coalesce(p_tax_id, '')), ''),
    p_tax_rate_bp,
    coalesce(nullif(trim(p_tax_label), ''), 'TVA')
  )
  returning * into v_org;

  insert into public.memberships (org_id, user_id, role)
  values (v_org.id, v_uid, 'owner');

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_org.id, v_uid, 'settings.updated', 'organization', v_org.id,
          jsonb_build_object('event', 'organization.created'));

  return v_org;
end;
$$;

revoke all on function public.create_organization(text,char(2),public.currency_code,text,text,integer,text) from public, anon;
grant execute on function public.create_organization(text,char(2),public.currency_code,text,text,integer,text) to authenticated;

-- =========
-- Mise à jour des informations de l'entreprise (owner/admin uniquement).
-- =========
create or replace function public.save_organization(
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
  v_org_id uuid := public.current_org_id();
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if v_org_id is null then
    raise exception 'organization required';
  end if;
  if not public.has_org_role(v_org_id, array['owner','admin']::public.org_role[]) then
    raise exception 'forbidden';
  end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 120 then
    raise exception 'invalid organization name';
  end if;
  if p_country_code is null or char_length(trim(p_country_code)) <> 2 then
    raise exception 'invalid country code';
  end if;
  if p_currency is null then
    raise exception 'invalid currency';
  end if;
  if p_tax_rate_bp is null or p_tax_rate_bp < 0 or p_tax_rate_bp > 10000 then
    raise exception 'invalid tax rate';
  end if;
  if p_address is not null and char_length(p_address) > 500 then
    raise exception 'address too long';
  end if;
  if p_tax_id is not null and char_length(p_tax_id) > 60 then
    raise exception 'tax id too long';
  end if;

  update public.organizations
  set name = trim(p_name),
      country_code = upper(trim(p_country_code))::char(2),
      currency = p_currency,
      address = nullif(trim(coalesce(p_address, '')), ''),
      tax_id = nullif(trim(coalesce(p_tax_id, '')), ''),
      tax_rate_bp = p_tax_rate_bp,
      tax_label = coalesce(nullif(trim(p_tax_label), ''), 'TVA')
  where id = v_org_id
  returning * into v_org;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_org_id, auth.uid(), 'settings.updated', 'organization', v_org_id,
          jsonb_build_object('event', 'organization.updated'));

  return v_org;
end;
$$;

revoke all on function public.save_organization(text,char(2),public.currency_code,text,text,integer,text) from public, anon;
grant execute on function public.save_organization(text,char(2),public.currency_code,text,text,integer,text) to authenticated;

-- =========
-- Clients : création / mise à jour + archivage (pas de suppression physique).
-- =========
create or replace function public.save_client(
  p_client_id uuid,
  p_name text,
  p_email text default null,
  p_phone text default null,
  p_address text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid := public.current_org_id();
  v_id uuid;
  v_action public.audit_action;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if v_org_id is null then
    raise exception 'organization required';
  end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(trim(p_name)) > 160 then
    raise exception 'invalid client name';
  end if;
  if p_email is not null and trim(p_email) <> '' then
    if char_length(trim(p_email)) > 254 or trim(p_email) !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
      raise exception 'invalid client email';
    end if;
  end if;
  if p_phone is not null and char_length(p_phone) > 40 then
    raise exception 'phone too long';
  end if;
  if p_address is not null and char_length(p_address) > 500 then
    raise exception 'address too long';
  end if;

  if p_client_id is null then
    insert into public.clients (org_id, name, email, phone, address)
    values (
      v_org_id,
      trim(p_name),
      nullif(trim(coalesce(p_email, '')), ''),
      nullif(trim(coalesce(p_phone, '')), ''),
      nullif(trim(coalesce(p_address, '')), '')
    )
    returning id into v_id;
    v_action := 'client.created';
  else
    update public.clients
    set name = trim(p_name),
        email = nullif(trim(coalesce(p_email, '')), ''),
        phone = nullif(trim(coalesce(p_phone, '')), ''),
        address = nullif(trim(coalesce(p_address, '')), '')
    where id = p_client_id and org_id = v_org_id and not is_archived
    returning id into v_id;
    if v_id is null then
      raise exception 'client not found';
    end if;
    v_action := 'client.updated';
  end if;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_org_id, auth.uid(), v_action, 'client', v_id, jsonb_build_object('event', v_action::text));

  return v_id;
end;
$$;

revoke all on function public.save_client(uuid,text,text,text,text) from public, anon;
grant execute on function public.save_client(uuid,text,text,text,text) to authenticated;

create or replace function public.archive_client(p_client_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid := public.current_org_id();
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if v_org_id is null then
    raise exception 'organization required';
  end if;
  if not exists (
    select 1 from public.clients c
    where c.id = p_client_id and c.org_id = v_org_id and not c.is_archived
  ) then
    raise exception 'client not found';
  end if;
  if exists (
    select 1 from public.invoices i
    where i.client_id = p_client_id and i.org_id = v_org_id and i.archived_at is null
  ) then
    raise exception 'client has invoices';
  end if;

  update public.clients set is_archived = true where id = p_client_id and org_id = v_org_id;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_org_id, auth.uid(), 'client.archived', 'client', p_client_id,
          jsonb_build_object('event', 'client.archived'));
end;
$$;

revoke all on function public.archive_client(uuid) from public, anon;
grant execute on function public.archive_client(uuid) to authenticated;

-- =========
-- Factures : création / mise à jour de brouillon (atomique, totaux serveur).
-- p_items = [{"description":"...","quantity":1,"unit_price":1000}, ...]
-- =========
create or replace function public.save_invoice(
  p_invoice_id uuid,
  p_client_id uuid,
  p_issue_date date,
  p_due_date date,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_org public.organizations;
  v_id uuid;
  v_status public.invoice_status;
  v_amount_paid bigint := 0;
  v_subtotal bigint := 0;
  v_tax bigint := 0;
  v_total bigint := 0;
  v_count integer;
  v_item jsonb;
  v_position integer := 0;
  v_qty integer;
  v_price bigint;
  v_description text;
begin
  if v_uid is null then
    raise exception 'authentication required';
  end if;

  select o.* into v_org
  from public.organizations o
  join public.memberships m on m.org_id = o.id
  where m.user_id = v_uid
  order by m.created_at asc
  limit 1;
  if not found then
    raise exception 'organization required';
  end if;

  if p_client_id is null or not exists (
    select 1 from public.clients c
    where c.id = p_client_id and c.org_id = v_org.id and not c.is_archived
  ) then
    raise exception 'invalid client';
  end if;
  if p_issue_date is null or p_due_date is null or p_due_date < p_issue_date then
    raise exception 'invalid dates';
  end if;
  if p_notes is not null and char_length(p_notes) > 1000 then
    raise exception 'notes too long';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'invalid items';
  end if;
  v_count := jsonb_array_length(p_items);
  if v_count < 1 or v_count > 100 then
    raise exception 'invalid items count';
  end if;

  -- Validation + calcul du sous-total (entiers FCFA).
  for v_item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'invalid item';
    end if;
    v_description := v_item->>'description';
    if v_description is null
      or char_length(trim(v_description)) < 1
      or char_length(trim(v_description)) > 300 then
      raise exception 'invalid item description';
    end if;
    begin
      v_qty := (v_item->>'quantity')::integer;
      v_price := (v_item->>'unit_price')::bigint;
    exception when others then
      raise exception 'invalid item numbers';
    end;
    if v_qty is null or v_qty < 1 or v_qty > 100000 then
      raise exception 'invalid quantity';
    end if;
    if v_price is null or v_price < 0 then
      raise exception 'invalid unit price';
    end if;
    v_subtotal := v_subtotal + (v_qty::bigint * v_price);
  end loop;

  -- Arrondi TVA half-up sur entiers, taux snapshot de l'organisation.
  v_tax := floor((v_subtotal * v_org.tax_rate_bp + 5000) / 10000);
  v_total := v_subtotal + v_tax;

  if p_invoice_id is null then
    insert into public.invoices (
      org_id, client_id, status, issue_date, due_date, currency,
      tax_rate_bp_snapshot, tax_label_snapshot,
      subtotal, tax_amount, total, amount_paid, balance_due, notes, created_by
    )
    values (
      v_org.id, p_client_id, 'draft', p_issue_date, p_due_date, v_org.currency,
      v_org.tax_rate_bp, v_org.tax_label,
      v_subtotal, v_tax, v_total, 0, v_total,
      nullif(trim(coalesce(p_notes, '')), ''), v_uid
    )
    returning id into v_id;

    insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
    values (v_org.id, v_uid, 'invoice.created', 'invoice', v_id,
            jsonb_build_object('event', 'invoice.created', 'status', 'draft'));
  else
    select status, amount_paid into v_status, v_amount_paid
    from public.invoices
    where id = p_invoice_id and org_id = v_org.id
    for update;
    if not found then
      raise exception 'invoice not found';
    end if;
    if v_status <> 'draft' then
      raise exception 'invoice is locked';
    end if;

    update public.invoices
    set client_id = p_client_id,
        issue_date = p_issue_date,
        due_date = p_due_date,
        currency = v_org.currency,
        tax_rate_bp_snapshot = v_org.tax_rate_bp,
        tax_label_snapshot = v_org.tax_label,
        subtotal = v_subtotal,
        tax_amount = v_tax,
        total = v_total,
        balance_due = greatest(v_total - v_amount_paid, 0),
        notes = nullif(trim(coalesce(p_notes, '')), '')
    where id = p_invoice_id;

    delete from public.invoice_items where invoice_id = p_invoice_id;
    v_id := p_invoice_id;
  end if;

  -- Insertion des lignes dans l'ordre fourni.
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    v_price := (v_item->>'unit_price')::bigint;
    insert into public.invoice_items (
      org_id, invoice_id, description, quantity, unit_price, line_total, position
    )
    values (
      v_org.id, v_id, trim(v_item->>'description'), v_qty, v_price,
      v_qty::bigint * v_price, v_position
    );
    v_position := v_position + 1;
  end loop;

  if p_invoice_id is not null then
    insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
    values (v_org.id, v_uid, 'invoice.updated', 'invoice', v_id,
            jsonb_build_object('event', 'invoice.updated'));
  end if;

  return v_id;
end;
$$;

revoke all on function public.save_invoice(uuid,uuid,date,date,text,jsonb) from public, anon;
grant execute on function public.save_invoice(uuid,uuid,date,date,text,jsonb) to authenticated;

-- =========
-- Envoi : numérotation atomique par organisation/année + verrouillage.
-- =========
create or replace function public.send_invoice(p_invoice_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.invoices;
  v_year integer;
  v_num integer;
  v_number text;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;

  select * into v_inv from public.invoices where id = p_invoice_id for update;
  if not found then
    raise exception 'invoice not found';
  end if;
  if not public.is_org_member(v_inv.org_id) then
    raise exception 'forbidden';
  end if;
  if v_inv.status <> 'draft' then
    raise exception 'invoice already sent';
  end if;
  if not exists (select 1 from public.invoice_items where invoice_id = p_invoice_id) then
    raise exception 'invoice has no items';
  end if;

  perform public.recalc_invoice_totals(p_invoice_id);
  select * into v_inv from public.invoices where id = p_invoice_id;

  v_year := extract(year from v_inv.issue_date)::integer;
  insert into public.invoice_counters (org_id, year, last_value)
  values (v_inv.org_id, v_year, 1)
  on conflict (org_id, year) do update
    set last_value = public.invoice_counters.last_value + 1
  returning last_value into v_num;

  v_number := 'FAC-' || v_year::text || '-' || lpad(v_num::text, 4, '0');

  update public.invoices
  set status = 'sent', invoice_number = v_number, sent_at = now()
  where id = p_invoice_id;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_inv.org_id, auth.uid(), 'invoice.sent', 'invoice', p_invoice_id,
          jsonb_build_object('event', 'invoice.sent', 'invoice_number', v_number));

  return v_number;
end;
$$;

revoke all on function public.send_invoice(uuid) from public, anon;
grant execute on function public.send_invoice(uuid) to authenticated;

-- =========
-- Paiements : insertion + mise à jour des totaux/statut (atomique).
-- =========
create or replace function public.record_payment(
  p_invoice_id uuid,
  p_amount bigint,
  p_paid_at date default current_date,
  p_method public.payment_method default 'other',
  p_reference text default null,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.invoices;
  v_new_paid bigint;
  v_balance bigint;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;

  select * into v_inv from public.invoices where id = p_invoice_id for update;
  if not found then
    raise exception 'invoice not found';
  end if;
  if not public.is_org_member(v_inv.org_id) then
    raise exception 'forbidden';
  end if;
  if v_inv.status not in ('sent', 'paid') then
    raise exception 'invoice not sent';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'invalid payment amount';
  end if;
  if p_paid_at is null then
    p_paid_at := current_date;
  end if;
  if p_method is null then
    p_method := 'other';
  end if;
  if p_reference is not null and char_length(p_reference) > 120 then
    raise exception 'reference too long';
  end if;
  if p_note is not null and char_length(p_note) > 500 then
    raise exception 'note too long';
  end if;

  v_new_paid := v_inv.amount_paid + p_amount;
  if v_new_paid > v_inv.total then
    raise exception 'payment exceeds balance';
  end if;
  v_balance := v_inv.total - v_new_paid;

  insert into public.payments (
    org_id, invoice_id, amount, paid_at, method, reference, note, created_by
  )
  values (
    v_inv.org_id, p_invoice_id, p_amount, p_paid_at, p_method,
    nullif(trim(coalesce(p_reference, '')), ''),
    nullif(trim(coalesce(p_note, '')), ''),
    auth.uid()
  );

  update public.invoices
  set amount_paid = v_new_paid,
      balance_due = v_balance,
      status = case when v_balance = 0 then 'paid'::public.invoice_status else 'sent'::public.invoice_status end,
      paid_at = case when v_balance = 0 then p_paid_at::timestamptz else v_inv.paid_at end
  where id = p_invoice_id;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_inv.org_id, auth.uid(), 'payment.recorded', 'invoice', p_invoice_id,
          jsonb_build_object('event', 'payment.recorded', 'amount', p_amount, 'balance_due', v_balance));
end;
$$;

revoke all on function public.record_payment(uuid,bigint,date,public.payment_method,text,text) from public, anon;
grant execute on function public.record_payment(uuid,bigint,date,public.payment_method,text,text) to authenticated;

-- =========
-- Suppression d'un brouillon (auditée ; les factures émises sont verrouillées).
-- =========
create or replace function public.delete_draft_invoice(p_invoice_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.invoices;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;

  select * into v_inv from public.invoices where id = p_invoice_id for update;
  if not found then
    raise exception 'invoice not found';
  end if;
  if not public.is_org_member(v_inv.org_id) then
    raise exception 'forbidden';
  end if;
  if v_inv.status <> 'draft' then
    raise exception 'only draft invoices can be deleted';
  end if;

  delete from public.invoices where id = p_invoice_id;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_inv.org_id, auth.uid(), 'invoice.archived', 'invoice', p_invoice_id,
          jsonb_build_object('event', 'invoice.draft_deleted'));
end;
$$;

revoke all on function public.delete_draft_invoice(uuid) from public, anon;
grant execute on function public.delete_draft_invoice(uuid) to authenticated;
