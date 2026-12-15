"use client";

import { useRouter } from "next/navigation";
import { InvoiceForm } from "./InvoiceForm";
import { createInvoiceAction } from "@/server/actions/invoices";
import type { Client, InvoiceInput, OrgSettings } from "@/types/domain";

export function NewInvoiceClient({ clients, org }: { clients: Client[]; org: OrgSettings }) {
  const router = useRouter();

  async function handleSubmit(values: InvoiceInput): Promise<string | null> {
    const result = await createInvoiceAction(values);
    if (!result.ok) return result.error;
    router.push(`/factures/${result.id}`);
    router.refresh();
    return null;
  }

  return (
    <InvoiceForm
      clients={clients}
      defaultTaxRateBp={org.taxRateBp}
      defaultTaxLabel={org.taxLabel}
      currency={org.currency}
      mode="create"
      onSubmit={handleSubmit}
    />
  );
}
