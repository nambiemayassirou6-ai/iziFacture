import { z } from "zod";
import { APP_CONFIG } from "@/lib/config/app";

export const currencySchema = z.enum(["XOF", "XAF"]);
export const invoiceStatusSchema = z.enum(["draft", "sent", "paid", "overdue"]);
const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide (format attendu AAAA-MM-JJ).");

export const clientSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2).max(160),
  email: z.string().email().max(254).optional().or(z.literal("")),
  phone: z.string().max(40).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
});

export const invoiceItemSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1).max(300),
  quantity: z.number().int().positive().max(100000),
  unitPrice: z.number().int().nonnegative(),
});

export const invoiceSchema = z.object({
  id: z.string().min(1),
  number: z.string().nullable(),
  clientId: z.string().min(1),
  status: invoiceStatusSchema,
  issueDate: z.string().min(1), // ISO date
  dueDate: z.string().min(1),
  currency: currencySchema.default(APP_CONFIG.defaultCurrency),
  taxRateBp: z.number().int().min(0).max(10000).default(APP_CONFIG.defaultTaxRateBp),
  taxLabel: z.string().min(1).max(30).default(APP_CONFIG.defaultTaxLabel),
  items: z.array(invoiceItemSchema).min(1),
  amountPaid: z.number().int().nonnegative().default(0),
  notes: z.string().max(1000).optional().or(z.literal("")),
  createdAt: z.string().min(1),
});

/** Entrées des server actions (données non fiables venant du client). */
export const invoiceInputSchema = z.object({
  clientId: z.string().uuid("Client invalide."),
  issueDate: isoDateSchema,
  dueDate: isoDateSchema,
  notes: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(1, "Description requise.").max(300),
        quantity: z.number().int().positive().max(100000),
        unitPrice: z.number().int().min(0),
      })
    )
    .min(1, "Au moins une ligne est requise.")
    .max(100),
  send: z.boolean(),
});

export const clientInputSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(160),
  email: z
    .union([z.string().trim().email("Email invalide.").max(254), z.literal("")])
    .optional(),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(500).optional(),
});

export const organizationInputSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(120),
  countryCode: z.string().trim().length(2, "Code pays invalide."),
  currency: currencySchema,
  address: z.string().trim().max(500).optional(),
  taxId: z.string().trim().max(60).optional(),
  taxRateBp: z.number().int().min(0).max(10000),
  taxLabel: z.string().trim().min(1).max(30),
});

export type Client = z.infer<typeof clientSchema>;
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;
export type Invoice = z.infer<typeof invoiceSchema>;
