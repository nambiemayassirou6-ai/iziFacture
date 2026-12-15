import { Suspense } from "react";
import { InvoicesListClient } from "@/components/invoices/InvoicesListClient";
import { listInvoicesWithTotals } from "@/server/queries";

export default async function InvoicesPage() {
  const invoices = await listInvoicesWithTotals();
  return (
    <Suspense fallback={<div className="rounded-2xl border border-ink-100 bg-white p-6 text-sm text-ink-500 shadow-card">Chargement des factures…</div>}>
      <InvoicesListClient invoices={invoices} />
    </Suspense>
  );
}
