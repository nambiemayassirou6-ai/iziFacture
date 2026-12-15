import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { listInvoicesWithTotals } from "@/server/queries";

export default async function DashboardPage() {
  const invoices = await listInvoicesWithTotals();
  return <DashboardContent invoices={invoices} />;
}
