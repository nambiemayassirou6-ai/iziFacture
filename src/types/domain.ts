import type { CurrencyCode } from "@/lib/config/app";

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number; // entier > 0
  unitPrice: number; // entier FCFA
}

export interface Invoice {
  id: string;
  number: string | null; // null pour brouillon
  clientId: string;
  status: Exclude<InvoiceStatus, "overdue">; // overdue est dérivé
  issueDate: string; // ISO yyyy-mm-dd
  dueDate: string;
  currency: CurrencyCode;
  taxRateBp: number; // snapshot (points de base)
  taxLabel: string;
  items: InvoiceItem[];
  amountPaid: number; // entier
  notes?: string;
  createdAt: string;
  sentAt?: string;
  paidAt?: string;
}

export interface InvoiceWithTotals extends Invoice {
  client?: Client;
  subtotal: number;
  taxAmount: number;
  total: number;
  balanceDue: number;
  displayStatus: InvoiceStatus; // inclut overdue dérivé
}

export interface OrgSettings {
  name: string;
  countryCode: string;
  currency: CurrencyCode;
  address?: string;
  taxId?: string;
  taxRateBp: number;
  taxLabel: string;
  logoPath?: string;
  plan: "free" | "pro" | "business";
}

/**
 * Entrée de formulaire facture (client → server action).
 * L'org, le taux, la devise et les totaux ne viennent JAMAIS du client :
 * ils sont dérivés côté serveur (auth + configuration organisation).
 */
export interface InvoiceInput {
  clientId: string;
  issueDate: string;
  dueDate: string;
  notes?: string;
  items: { description: string; quantity: number; unitPrice: number }[];
  send: boolean;
}

export interface ClientInput {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface OrganizationInput {
  name: string;
  countryCode: string;
  currency: CurrencyCode;
  address?: string;
  taxId?: string;
  taxRateBp: number;
  taxLabel: string;
}
