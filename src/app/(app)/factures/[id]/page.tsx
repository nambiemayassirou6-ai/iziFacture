import { notFound } from "next/navigation";
import { InvoiceDetailClient } from "@/components/invoices/InvoiceDetailClient";
import { requireOrg } from "@/server/auth";
import { getInvoiceWithTotals, listPayments, mapOrganization } from "@/server/queries";

export default async function InvoiceDetailPage({ params }: { params: { id: string } }) {
  const { org } = await requireOrg();
  const invoice = await getInvoiceWithTotals(params.id);
  if (!invoice) notFound();

  const payments = await listPayments(invoice.id);

  return <InvoiceDetailClient invoice={invoice} org={mapOrganization(org)} payments={payments} />;
}
