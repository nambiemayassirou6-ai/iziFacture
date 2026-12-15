import { SettingsForm } from "@/components/settings/SettingsForm";
import { canManageOrg, requireOrg } from "@/server/auth";
import { mapOrganization } from "@/server/queries";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const { org, role } = await requireOrg();

  let logoUrl: string | null = null;
  if (org.logo_path) {
    const supabase = await createClient();
    const { data } = await supabase.storage.from("org-logos").createSignedUrl(org.logo_path, 3600);
    logoUrl = data?.signedUrl ?? null;
  }

  return (
    <SettingsForm
      org={mapOrganization(org)}
      canEdit={canManageOrg(role)}
      orgId={org.id}
      logoUrl={logoUrl}
    />
  );
}
