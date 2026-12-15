import Link from "next/link";
import { NewInvoiceClient } from "@/components/invoices/NewInvoiceClient";
import { requireOrg } from "@/server/auth";
import { listClients, mapOrganization } from "@/server/queries";

export default async function NewInvoicePage() {
  const { org } = await requireOrg();
  const clients = await listClients();

  if (clients.length === 0) {
    return (
      <div className="rounded-2xl border border-ink-100 bg-white p-8 text-center shadow-card">
        <h1 className="text-lg font-semibold text-ink-900">Ajoutez d&apos;abord un client</h1>
        <p className="mt-2 text-sm text-ink-500">
          Une facture doit être rattachée à un client. Créez votre premier client pour continuer.
        </p>
        <Link href="/clients" className="mt-5 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          Gérer les clients
        </Link>
      </div>
    );
  }

  return <NewInvoiceClient clients={clients} org={mapOrganization(org)} />;
}
