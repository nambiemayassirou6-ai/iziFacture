-- 00009_logo_and_org_extras.sql
-- Ajoute la mise à jour du logo d'organisation (owner/admin uniquement).
-- Le fichier lui-même est stocké dans le bucket privé org-logos via Storage RLS.

create or replace function public.set_organization_logo(p_logo_path text)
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
  if p_logo_path is null or char_length(trim(p_logo_path)) < 3 or char_length(trim(p_logo_path)) > 500 then
    raise exception 'invalid logo path';
  end if;
  -- Le chemin doit être préfixé par l'org_id (défense en profondeur côté serveur).
  if split_part(trim(p_logo_path), '/', 1) <> v_org_id::text then
    raise exception 'invalid logo path';
  end if;

  update public.organizations
  set logo_path = trim(p_logo_path)
  where id = v_org_id
  returning * into v_org;

  insert into public.audit_logs (org_id, actor_user_id, action, entity_type, entity_id, metadata)
  values (v_org_id, auth.uid(), 'settings.updated', 'organization', v_org_id,
          jsonb_build_object('event', 'organization.logo_updated'));

  return v_org;
end;
$$;

revoke all on function public.set_organization_logo(text) from public, anon;
grant execute on function public.set_organization_logo(text) to authenticated;
