"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { invoiceInputSchema } from "@/lib/validation/schemas";
import type { InvoiceInput } from "@/types/domain";
import type { DbPaymentMethod } from "@/lib/supabase/db-types";
import { getSessionContext } from "@/server/auth";
import { toFrenchDbError } from "@/server/errors";
import type { ActionResult, ActionResultOf } from "@/server/action-result";

/** Le RPC attend `unit_price` (snake_case) ; l'API de formulaire utilise `unitPrice`. */
function toRpcItems(items: { description: string; quantity: number; unitPrice: number }[]) {
  return items.map((item) => ({
    description: item.description,
    quantity: item.quantity,
    unit_price: item.unitPrice,
  }));
}

function revalidateInvoicePaths(id?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/factures");
  if (id) revalidatePath(`/factures/${id}`);
}

async function ensureSession(): Promise<{ error: string } | null> {
  const session = await getSessionContext();
  if (!session) return { error: "Session expirée. Reconnectez-vous." };
  if (!session.org) return { error: "Créez d'abord votre entreprise." };
  return null;
}

/**
 * Crée une facture (brouillon) puis, si demandé, l'envoie.
 * Le client ne fournit ni org_id, ni taux, ni devise, ni totaux, ni numéro.
 */
export async function createInvoiceAction(input: InvoiceInput): Promise<ActionResultOf<{ id: string }>> {
  const parsed = invoiceInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }
  if (parsed.data.dueDate < parsed.data.issueDate) {
    return { ok: false, error: "La date d'échéance doit être postérieure ou égale à la date d'émission." };
  }
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("save_invoice", {
    p_invoice_id: null,
    p_client_id: parsed.data.clientId,
    p_issue_date: parsed.data.issueDate,
    p_due_date: parsed.data.dueDate,
    p_notes: parsed.data.notes ?? null,
    p_items: toRpcItems(parsed.data.items),
  });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  const id = data as string;

  if (parsed.data.send) {
    const { error: sendError } = await supabase.rpc("send_invoice", { p_invoice_id: id });
    if (sendError) {
      // Envoi impossible : on annule le brouillon créé pour rester cohérent.
      await supabase.rpc("delete_draft_invoice", { p_invoice_id: id });
      revalidateInvoicePaths();
      return { ok: false, error: toFrenchDbError(sendError.message) };
    }
  }

  revalidateInvoicePaths(id);
  return { ok: true, id };
}

/** Met à jour un brouillon puis, si demandé, l'envoie. */
export async function updateInvoiceAction(
  invoiceId: string,
  input: InvoiceInput
): Promise<ActionResultOf<{ id: string }>> {
  const parsed = invoiceInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Données invalides." };
  }
  if (parsed.data.dueDate < parsed.data.issueDate) {
    return { ok: false, error: "La date d'échéance doit être postérieure ou égale à la date d'émission." };
  }
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { error } = await supabase.rpc("save_invoice", {
    p_invoice_id: invoiceId,
    p_client_id: parsed.data.clientId,
    p_issue_date: parsed.data.issueDate,
    p_due_date: parsed.data.dueDate,
    p_notes: parsed.data.notes ?? null,
    p_items: toRpcItems(parsed.data.items),
  });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  if (parsed.data.send) {
    const { error: sendError } = await supabase.rpc("send_invoice", { p_invoice_id: invoiceId });
    if (sendError) {
      revalidateInvoicePaths(invoiceId);
      return { ok: false, error: `Brouillon enregistré, mais envoi impossible : ${toFrenchDbError(sendError.message)}` };
    }
  }

  revalidateInvoicePaths(invoiceId);
  return { ok: true, id: invoiceId };
}

/** Attribue le numéro définitif et verrouille la facture (atomique côté base). */
export async function sendInvoiceAction(invoiceId: string): Promise<ActionResult> {
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { error } = await supabase.rpc("send_invoice", { p_invoice_id: invoiceId });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidateInvoicePaths(invoiceId);
  return { ok: true };
}

/** Enregistre un paiement (le statut / solde sont recalculés côté base). */
export async function recordPaymentAction(
  invoiceId: string,
  amount: number,
  method: DbPaymentMethod = "other",
  reference?: string,
  note?: string
): Promise<ActionResult> {
  if (!Number.isInteger(amount) || amount <= 0) {
    return { ok: false, error: "Saisissez un montant entier positif (FCFA)." };
  }
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_payment", {
    p_invoice_id: invoiceId,
    p_amount: amount,
    p_paid_at: new Date().toISOString().slice(0, 10),
    p_method: method,
    p_reference: reference ?? null,
    p_note: note ?? null,
  });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidateInvoicePaths(invoiceId);
  return { ok: true };
}

/** Supprime un brouillon (factures émises verrouillées). */
export async function deleteDraftInvoiceAction(invoiceId: string): Promise<ActionResult> {
  const sessionError = await ensureSession();
  if (sessionError) return { ok: false, error: sessionError.error };

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_draft_invoice", { p_invoice_id: invoiceId });
  if (error) return { ok: false, error: toFrenchDbError(error.message) };

  revalidateInvoicePaths(invoiceId);
  return { ok: true };
}
