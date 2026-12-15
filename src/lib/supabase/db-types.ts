/**
 * Types de lignes Supabase (schéma public).
 * Écrits à la main pour rester lisibles et strictement typés côté serveur.
 * (Le client Supabase n'est pas génériqué : les résultats sont castés vers ces types.)
 */

export type DbCurrency = "XOF" | "XAF";
export type DbInvoiceStatus = "draft" | "sent" | "paid";
export type DbOrgRole = "owner" | "admin" | "member";
export type DbPlan = "free" | "pro" | "business";
export type DbPaymentMethod =
  | "cash"
  | "transfer"
  | "orange_money"
  | "wave"
  | "mtn_momo"
  | "moov_money"
  | "other";

export interface OrganizationRow {
  id: string;
  name: string;
  country_code: string;
  currency: DbCurrency;
  address: string | null;
  tax_id: string | null;
  tax_rate_bp: number;
  tax_label: string;
  logo_path: string | null;
  plan: DbPlan;
  created_at: string;
  updated_at: string;
}

export interface MembershipRow {
  id: string;
  org_id: string;
  user_id: string;
  role: DbOrgRole;
  created_at: string;
}

export interface ClientRow {
  id: string;
  org_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvoiceRow {
  id: string;
  org_id: string;
  client_id: string;
  invoice_number: string | null;
  status: DbInvoiceStatus;
  issue_date: string;
  due_date: string;
  currency: DbCurrency;
  tax_rate_bp_snapshot: number;
  tax_label_snapshot: string;
  subtotal: number | string;
  tax_amount: number | string;
  total: number | string;
  amount_paid: number | string;
  balance_due: number | string;
  notes: string | null;
  sent_at: string | null;
  paid_at: string | null;
  archived_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItemRow {
  id: string;
  org_id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number | string;
  line_total: number | string;
  position: number;
  created_at: string;
}

export interface PaymentRow {
  id: string;
  org_id: string;
  invoice_id: string;
  amount: number | string;
  paid_at: string;
  method: DbPaymentMethod;
  reference: string | null;
  note: string | null;
  created_by: string;
  created_at: string;
}

export interface TaxRateRow {
  id: string;
  country_code: string;
  country_name: string;
  tax_label: string;
  rate_bp: number;
  effective_from: string;
  source_note: string | null;
  is_active: boolean;
  created_at: string;
}
