import Link from "next/link";
import { KpiCard } from "./KpiCard";
import { RevenueChart } from "./RevenueChart";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate, formatMoney } from "@/lib/format";
import type { InvoiceWithTotals } from "@/types/domain";

function buildMonthly(invoices: InvoiceWithTotals[]) {
  const now = new Date();
  const buckets: { key: string; label: string; value: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.push({
      key,
      label: d.toLocaleDateString("fr-FR", { month: "short" }),
      value: 0,
    });
  }
  for (const invoice of invoices) {
    if (invoice.status === "draft") continue;
    const bucket = buckets.find((b) => b.key === invoice.issueDate.slice(0, 7));
    if (bucket) bucket.value += invoice.total;
  }
  return buckets.map(({ label, value }) => ({ label, value }));
}

export function DashboardContent({ invoices }: { invoices: InvoiceWithTotals[] }) {
  const totalCount = invoices.length;
  const totalInvoiced = invoices.reduce((s, i) => s + i.total, 0);
  const totalPaid = invoices.reduce((s, i) => s + i.amountPaid, 0);
  const totalPending = invoices.reduce((s, i) => s + i.balanceDue, 0);
  const recent = invoices.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">Tableau de bord</h1>
          <p className="mt-1 text-sm text-ink-500">Vue d&apos;ensemble de votre activité</p>
        </div>
        <Link
          href="/factures/nouvelle"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nouvelle facture
        </Link>
      </div>

      <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Factures" value={String(totalCount)} sub="Total des factures créées" icon="invoices" tone="default" />
        <KpiCard label="Total facturé" value={formatMoney(totalInvoiced)} sub="Montant TTC cumulé" icon="money" tone="default" />
        <KpiCard label="Total payé" value={formatMoney(totalPaid)} sub="Encaissements enregistrés" icon="paid" tone="success" />
        <KpiCard label="En attente" value={formatMoney(totalPending)} sub="Reste à encaisser" icon="pending" tone="warning" />
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart data={buildMonthly(invoices)} />
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-900">Résumé</h2>
              <p className="text-sm text-ink-500">Répartition des factures</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <SummaryRow label="Payées" count={invoices.filter((i) => i.displayStatus === "paid").length} total={totalCount} color="bg-emerald-500" />
            <SummaryRow label="Envoyées" count={invoices.filter((i) => i.displayStatus === "sent").length} total={totalCount} color="bg-amber-500" />
            <SummaryRow label="En retard" count={invoices.filter((i) => i.displayStatus === "overdue").length} total={totalCount} color="bg-rose-500" />
            <SummaryRow label="Brouillons" count={invoices.filter((i) => i.displayStatus === "draft").length} total={totalCount} color="bg-ink-300" />
          </div>

          <div className="mt-6 rounded-xl bg-surface-muted p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-600">Taux d&apos;encaissement</span>
              <span className="font-semibold text-ink-900">
                {totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0} %
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-ink-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${totalInvoiced > 0 ? Math.min(100, (totalPaid / totalInvoiced) * 100) : 0}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-ink-500">
              {formatMoney(totalPaid)} encaissés sur {formatMoney(totalInvoiced)} facturés.
            </p>
          </div>

          <div className="mt-5">
            <Link href="/factures" className="inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50">
              Voir toutes les factures
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-ink-100 bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink-900">Dernières factures</h2>
            <p className="text-sm text-ink-500">Vos factures les plus récentes</p>
          </div>
          <Link href="/factures" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800">
            Tout voir
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-xs uppercase tracking-wider text-ink-500">
                <th className="px-5 py-3 font-semibold">N° Facture</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Date d&apos;émission</th>
                <th className="px-5 py-3 font-semibold">Échéance</th>
                <th className="px-5 py-3 font-semibold">Montant</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {recent.map((inv) => (
                <tr key={inv.id} className="hover:bg-ink-50/50">
                  <td className="px-5 py-4 font-medium text-ink-900">
                    {inv.number ?? <span className="text-ink-400 italic">Brouillon</span>}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                        {(inv.client?.name ?? "?").charAt(0).toUpperCase()}
                      </div>
                      <span className="text-ink-700">{inv.client?.name ?? "Client inconnu"}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{formatDate(inv.issueDate)}</td>
                  <td className="px-5 py-4 text-ink-600">{formatDate(inv.dueDate)}</td>
                  <td className="px-5 py-4 font-medium text-ink-900">{formatMoney(inv.total, inv.currency)}</td>
                  <td className="px-5 py-4"><StatusBadge status={inv.displayStatus} /></td>
                  <td className="px-5 py-4 text-right">
                    <Link href={`/factures/${inv.id}`} className="inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900">
                      Voir
                    </Link>
                  </td>
                </tr>
              ))}
              {recent.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-ink-500">Aucune facture pour le moment.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function SummaryRow({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-ink-600">
          <span className={`h-2 w-2 rounded-full ${color}`} aria-hidden="true" />
          {label}
        </span>
        <span className="font-medium text-ink-900">{count}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
