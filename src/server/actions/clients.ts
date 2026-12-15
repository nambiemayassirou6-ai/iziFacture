"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { clientInputSchema } from "@/lib/validation/schemas";
import type { ClientInput } from "@/types/domain";
import { getSessionContext } from "@/server/auth";
import { toFrenchDbError } from "@/server/errors";
import type { ActionResult, ActionResultOf } from "@/server/action-result";

async function ensureSession(): Promise<{ error: string } | null> {
  const session = await getSessionContext();
  if (!session) return { error: "Session expirée. Reconnectez-vous." };
  if (!session.org) return { error: "Créez d'abord votre entreprise." };
  return null;
}

/** Crée (clientId = null) ou met à jour un client. */
export async function saveClientAction(
  clientId: string | null,
  input: ClientInput
): Promise<ActionResultOf<{ id: string }>> {
  const parsed = clientInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_client", {
    p_client_id: clientId,
    p_name: parsed.data.name,
    p_email: parsed.data.email || null,
    p_phone: parsed.data.phone || null,
    p_address: parsed.data.address || null,
  });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidatePath("/clients");
  revalidatePath("/factures");
  return { ok: true, id: data as string };
}

/** Archive un client sans facture (pas de suppression physique). */
export async function archiveClientAction(clientId: string): Promise<ActionResult> {
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { error } = await supabase.rpc("archive_client", { p_client_id: clientId });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidatePath("/clients");
  return { ok: true };
}
