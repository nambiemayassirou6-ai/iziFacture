-- 00007_fix_policy_qualifiers.sql
-- Corrige deux qualifications de policy où la corrélation était triviale (i.org_id = i.org_id).

drop policy if exists invoice_items_insert_draft on public.invoice_items;
create policy invoice_items_insert_draft on public.invoice_items
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
    and exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
    )
  );

drop policy if exists invoice_items_update_draft on public.invoice_items;
create policy invoice_items_update_draft on public.invoice_items
  for update to authenticated
  using (
    public.is_org_member(org_id)
    and exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
    )
  )
  with check (
    public.is_org_member(org_id)
    and exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
    )
  );

drop policy if exists invoice_items_delete_draft on public.invoice_items;
create policy invoice_items_delete_draft on public.invoice_items
  for delete to authenticated
  using (
    public.is_org_member(org_id)
    and exists (
      select 1 from public.invoices i
      where i.id = invoice_items.invoice_id
        and i.org_id = invoice_items.org_id
        and i.status = 'draft'
    )
  );

drop policy if exists payments_insert_member on public.payments;
create policy payments_insert_member on public.payments
  for insert to authenticated
  with check (
    public.is_org_member(org_id)
    and created_by = auth.uid()
    and exists (
      select 1 from public.invoices i
      where i.id = payments.invoice_id and i.org_id = payments.org_id
    )
  );
