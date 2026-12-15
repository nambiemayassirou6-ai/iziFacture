import { ClientsPageClient } from "@/components/clients/ClientsPageClient";
import { listClientIdsWithInvoices, listClients } from "@/server/queries";

export default async function ClientsPage() {
  const [clients, clientIdsWithInvoices] = await Promise.all([
    listClients(),
    listClientIdsWithInvoices(),
  ]);

  return <ClientsPageClient clients={clients} clientIdsWithInvoices={clientIdsWithInvoices} />;
}
