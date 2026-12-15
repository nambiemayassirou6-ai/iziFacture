import { createClient } from "@/lib/supabase/server";
import type {
  ClientRow,
  InvoiceItemRow,
  InvoiceRow,
  PaymentRow,
  TaxRateRow,
  OrganizationRow,
} from "@/lib/supabase/db-types";
import type {
  Client,
  InvoiceItem,
  InvoiceWithTotals,
  OrgSettings,
  InvoiceStatus,
} from "@/types/domain";

function toNumber(value: number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const n = typeof value === "string" ? Number(value) : value;
  return Number.isFinite(n) ? n : 0;
}

export function mapClient(row: ClientRow): Client {
  return {
    id: row.id,
    name: row.name,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
    address: row.address ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapInvoiceItem(row: InvoiceItemRow): InvoiceItem {
  return {
    id: row.id,
    description: row.description,
    quantity: row.quantity,
    unitPrice: toNumber(row.unit_price),
  };
}

export function mapOrganization(row: OrganizationRow): OrgSettings {
  return {
    name: row.name,
    countryCode: row.country_code.trim(),
    currency: row.currency,
    address: row.address ?? undefined,
    taxId: row.tax_id ?? undefined,
    taxRateBp: row.tax_rate_bp,
    taxLabel: row.tax_label,
    logoPath: row.logo_path ?? undefined,
    plan: row.plan,
  };
}

function mapInvoice(row: InvoiceRow, items: InvoiceItemRow[], client?: ClientRow): InvoiceWithTotals {
  const today = new Date().toISOString().slice(0, 10);
  const balanceDue = toNumber(row.balance_due);
  const displayStatus: InvoiceStatus =
    row.status === "sent" && row.due_date < today && balanceDue > 0 ? "overdue" : row.status;

  return {
    id: row.id,
    number: row.invoice_number,
    clientId: row.client_id,
    status: row.status,
    issueDate: row.issue_date,
    dueDate: row.due_date,
    currency: row.currency,
    taxRateBp: row.tax_rate_bp_snapshot,
    taxLabel: row.tax_label_snapshot,
    items: items
      .filter((item) => item.invoice_id === row.id)
      .sort((a, b) => a.position - b.position)
      .map(mapInvoiceItem),
    amountPaid: toNumber(row.amount_paid),
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
    sentAt: row.sent_at ?? undefined,
    paidAt: row.paid_at ?? undefined,
    client: client ? mapClient(client) : undefined,
    subtotal: toNumber(row.subtotal),
    taxAmount: toNumber(row.tax_amount),
    total: toNumber(row.total),
    balanceDue,
    displayStatus,
  };
}

/** Liste les clients non archivés de l'organisation courante (RLS). */
export async function listClients(): Promise<Client[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("is_archived", false)
    .order("name", { ascending: true });
  if (error) throw new Error(`Impossible de charger les clients : ${error.message}`);
  return ((data ?? []) as ClientRow[]).map(mapClient);
}

/** Identifiants des clients ayant au moins une facture (pour l'intégrité d'archivage). */
export async function listClientIdsWithInvoices(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("client_id")
    .is("archived_at", null);
  if (error) throw new Error(`Impossible de charger les factures : ${error.message}`);
  return Array.from(new Set(((data ?? []) as { client_id: string }[]).map((r) => r.client_id)));
}

/** Liste les factures de l'organisation courante, avec lignes et client. */
export async function listInvoicesWithTotals(): Promise<InvoiceWithTotals[]> {
  const supabase = await createClient();
  const { data: invoicesData, error: invoicesError } = await supabase
    .from("invoices")
    .select("*")
    .is("archived_at", null)
    .order("created_at", { ascending: false });
  if (invoicesError) throw new Error(`Impossible de charger les factures : ${invoicesError.message}`);

  const invoices = (invoicesData ?? []) as InvoiceRow[];
  if (invoices.length === 0) return [];

  const invoiceIds = invoices.map((i) => i.id);
  const [{ data: itemsData, error: itemsError }, { data: clientsData, error: clientsError }] =
    await Promise.all([
      supabase.from("invoice_items").select("*").in("invoice_id", invoiceIds),
      supabase.from("clients").select("*"),
    ]);
  if (itemsError) throw new Error(`Impossible de charger les lignes : ${itemsError.message}`);
  if (clientsError) throw new Error(`Impossible de charger les clients : ${clientsError.message}`);

  const items = (itemsData ?? []) as InvoiceItemRow[];
  const clientsById = new Map(((clientsData ?? []) as ClientRow[]).map((c) => [c.id, c]));

  return invoices.map((invoice) =>
    mapInvoice(invoice, items, clientsById.get(invoice.client_id))
  );
}

/** Facture unique (RLS garantit l'isolation par organisation). */
export async function getInvoiceWithTotals(id: string): Promise<InvoiceWithTotals | null> {
  const supabase = await createClient();
  const { data: invoiceData, error } = await supabase
    .from("invoices")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Impossible de charger la facture : ${error.message}`);
  if (!invoiceData) return null;

  const invoice = invoiceData as InvoiceRow;
  const [{ data: itemsData }, { data: clientData }] = await Promise.all([
    supabase.from("invoice_items").select("*").eq("invoice_id", id),
    supabase.from("clients").select("*").eq("id", invoice.client_id).maybeSingle(),
  ]);

  return mapInvoice(
    invoice,
    (itemsData ?? []) as InvoiceItemRow[],
    (clientData as ClientRow | null) ?? undefined
  );
}

export interface PaymentListItem {
  id: string;
  amount: number;
  paidAt: string;
  method: string;
  reference?: string;
  note?: string;
}

/** Historique des paiements d'une facture. */
export async function listPayments(invoiceId: string): Promise<PaymentListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .eq("invoice_id", invoiceId)
    .order("paid_at", { ascending: false });
  if (error) throw new Error(`Impossible de charger les paiements : ${error.message}`);
  return ((data ?? []) as PaymentRow[]).map((p) => ({
    id: p.id,
    amount: toNumber(p.amount),
    paidAt: p.paid_at,
    method: p.method,
    reference: p.reference ?? undefined,
    note: p.note ?? undefined,
  }));
}

/** Taux de référence (lecture seule, seedé côté base). */
export async function listTaxRates(countryCode?: string): Promise<TaxRateRow[]> {
  const supabase = await createClient();
  let query = supabase.from("tax_rates").select("*").eq("is_active", true);
  if (countryCode) query = query.eq("country_code", countryCode);
  const { data, error } = await query.order("effective_from", { ascending: false });
  if (error) throw new Error(`Impossible de charger les taux : ${error.message}`);
  return (data ?? []) as TaxRateRow[];
}
