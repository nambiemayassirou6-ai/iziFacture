-- 00004_storage_policies.sql
-- Bucket logos (privé). À exécuter dans Supabase (SQL editor) après création du bucket.
-- Bucket: org-logos (public = false)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'org-logos',
  'org-logos',
  false,
  1048576, -- 1 Mo
  array['image/png','image/jpeg','image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Policies storage.objects (chemin: <org_id>/<filename>)
drop policy if exists org_logos_select_member on storage.objects;
create policy org_logos_select_member on storage.objects
  for select to authenticated
  using (
    bucket_id = 'org-logos'
    and public.is_org_member((storage.foldername(name))[1]::uuid)
  );

drop policy if exists org_logos_insert_admin on storage.objects;
create policy org_logos_insert_admin on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'org-logos'
    and public.has_org_role((storage.foldername(name))[1]::uuid, array['owner','admin']::public.org_role[])
  );

drop policy if exists org_logos_update_admin on storage.objects;
create policy org_logos_update_admin on storage.objects
  for update to authenticated
  using (
    bucket_id = 'org-logos'
    and public.has_org_role((storage.foldername(name))[1]::uuid, array['owner','admin']::public.org_role[])
  )
  with check (
    bucket_id = 'org-logos'
    and public.has_org_role((storage.foldername(name))[1]::uuid, array['owner','admin']::public.org_role[])
  );

drop policy if exists org_logos_delete_admin on storage.objects;
create policy org_logos_delete_admin on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'org-logos'
    and public.has_org_role((storage.foldername(name))[1]::uuid, array['owner','admin']::public.org_role[])
  );
