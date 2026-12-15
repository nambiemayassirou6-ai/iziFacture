import { notFound } from "next/navigation";
import { requireOrg } from "@/server/auth";
import { getInvoiceWithTotals, listPayments, mapOrganization } from "@/server/queries";
import { createClient } from "@/lib/supabase/server";
import { InvoicePrintView } from "@/components/print/InvoicePrintView";

export default async function InvoicePrintPage({ params }: { params: { id: string } }) {
  const { org } = await requireOrg();
  const invoice = await getInvoiceWithTotals(params.id);
  if (!invoice) notFound();

  const payments = await listPayments(invoice.id);

  let logoUrl: string | null = null;
  if (org.logo_path) {
    const supabase = await createClient();
    const { data } = await supabase.storage.from("org-logos").createSignedUrl(org.logo_path, 3600);
    logoUrl = data?.signedUrl ?? null;
  }

  return <InvoicePrintView invoice={invoice} org={mapOrganization(org)} payments={payments} logoUrl={logoUrl} />;
}
