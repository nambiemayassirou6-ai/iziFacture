import { notFound, redirect } from "next/navigation";
import { requireOrg } from "@/server/auth";
import { getInvoiceWithTotals } from "@/server/queries";
import { ConfirmDeleteInvoice } from "@/components/invoices/ConfirmDeleteInvoice";

export default async function DeleteInvoicePage({ params }: { params: { id: string } }) {
  await requireOrg();
  const invoice = await getInvoiceWithTotals(params.id);
  if (!invoice) notFound();
  if (invoice.status !== "draft") redirect(`/factures/${invoice.id}`);

  return (
    <ConfirmDeleteInvoice
      invoice={{
        id: invoice.id,
        number: invoice.number,
        issueDate: invoice.issueDate,
        total: invoice.total,
        currency: invoice.currency,
        clientName: invoice.client?.name ?? null,
      }}
    />
  );
}
