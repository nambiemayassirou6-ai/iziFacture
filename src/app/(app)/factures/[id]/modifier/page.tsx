import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditInvoiceClient } from "@/components/invoices/EditInvoiceClient";
import { requireOrg } from "@/server/auth";
import { getInvoiceWithTotals, listClients } from "@/server/queries";

export default async function EditInvoicePage({ params }: { params: { id: string } }) {
  await requireOrg();
  const invoice = await getInvoiceWithTotals(params.id);

  if (!invoice) notFound();
  // Une facture émise/payée est verrouillée côté base : on renvoie vers le détail.
  if (invoice.status !== "draft") redirect(`/factures/${invoice.id}`);

  const clients = await listClients();

  return (
    <>
      <EditInvoiceClient invoice={invoice} clients={clients} />
      <p className="mt-4 text-sm text-ink-500">
        <Link href={`/factures/${invoice.id}`} className="underline-offset-2 hover:text-ink-700 hover:underline">
          ← Retour au détail de la facture
        </Link>
      </p>
    </>
  );
}
