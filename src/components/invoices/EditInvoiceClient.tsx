"use client";

import { useRouter } from "next/navigation";
import { InvoiceForm } from "./InvoiceForm";
import { updateInvoiceAction } from "@/server/actions/invoices";
import type { Client, InvoiceInput, InvoiceWithTotals } from "@/types/domain";

export function EditInvoiceClient({
  invoice,
  clients,
}: {
  invoice: InvoiceWithTotals;
  clients: Client[];
}) {
  const router = useRouter();

  async function handleSubmit(values: InvoiceInput): Promise<string | null> {
    const result = await updateInvoiceAction(invoice.id, values);
    if (!result.ok) return result.error;
    router.push(`/factures/${invoice.id}`);
    router.refresh();
    return null;
  }

  return (
    <InvoiceForm
      clients={clients}
      defaultTaxRateBp={invoice.taxRateBp}
      defaultTaxLabel={invoice.taxLabel}
      currency={invoice.currency}
      mode="edit"
      initialInvoice={invoice}
      onSubmit={handleSubmit}
    />
  );
}
