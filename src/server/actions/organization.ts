"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { organizationInputSchema } from "@/lib/validation/schemas";
import type { OrganizationInput } from "@/types/domain";
import { getSessionContext } from "@/server/auth";
import { toFrenchDbError } from "@/server/errors";
import type { ActionResult } from "@/server/action-result";

/** Crée l'organisation + membership owner (RPC atomique, 1 org / utilisateur). */
export async function createOrganizationAction(input: OrganizationInput): Promise<ActionResult> {
  const parsed = organizationInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }
  const session = await getSessionContext();
  if (!session) return { ok: false, error: "Session expirée. Reconnectez-vous." };
  if (session.org) return { ok: false, error: "Vous avez déjà une entreprise." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_organization", {
    p_name: parsed.data.name,
    p_country_code: parsed.data.countryCode,
    p_currency: parsed.data.currency,
    p_address: parsed.data.address || null,
    p_tax_id: parsed.data.taxId || null,
    p_tax_rate_bp: parsed.data.taxRateBp,
    p_tax_label: parsed.data.taxLabel,
  });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidatePath("/", "layout");
  return { ok: true };
}

/** Met à jour les informations de l'entreprise (owner/admin uniquement). */
export async function saveOrganizationAction(input: OrganizationInput): Promise<ActionResult> {
  const parsed = organizationInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }
  const session = await getSessionContext();
  if (!session) return { ok: false, error: "Session expirée. Reconnectez-vous." };
  if (!session.org) return { ok: false, error: "Créez d'abord votre entreprise." };
  if (session.role !== "owner" && session.role !== "admin") {
    return { ok: false, error: "Action non autorisée avec votre rôle." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_organization", {
    p_name: parsed.data.name,
    p_country_code: parsed.data.countryCode,
    p_currency: parsed.data.currency,
    p_address: parsed.data.address || null,
    p_tax_id: parsed.data.taxId || null,
    p_tax_rate_bp: parsed.data.taxRateBp,
    p_tax_label: parsed.data.taxLabel,
  });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidatePath("/parametres");
  revalidatePath("/factures");
  revalidatePath("/dashboard");
  return { ok: true };
}

/** Enregistre le chemin du logo (le fichier doit déjà être dans le bucket privé org-logos). */
export async function setOrganizationLogoAction(logoPath: string): Promise<ActionResult> {
  const session = await getSessionContext();
  if (!session) return { ok: false, error: "Session expirée. Reconnectez-vous." };
  if (!session.org) return { ok: false, error: "Créez d'abord votre entreprise." };
  if (session.role !== "owner" && session.role !== "admin") {
    return { ok: false, error: "Action non autorisée avec votre rôle." };
  }
  const path = logoPath.trim();
  if (!path || path.length > 500 || !path.startsWith(`${session.org.id}/`)) {
    return { ok: false, error: "Chemin de logo invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_organization_logo", { p_logo_path: path });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidatePath("/parametres");
  revalidatePath("/", "layout");
  return { ok: true };
}
