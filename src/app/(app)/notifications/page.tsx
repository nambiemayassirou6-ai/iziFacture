import Link from "next/link";
import { requireOrg } from "@/server/auth";
import { listInvoicesWithTotals } from "@/server/queries";
import { formatDate, formatMoney } from "@/lib/format";

type Notif = {
  id: string;
  kind: "sent" | "paid" | "overdue" | "draft";
  title: string;
  detail: string;
  date: string;
  read: boolean;
};

const kindStyles: Record<Notif["kind"], { dot: string; badge: string; label: string }> = {
  paid: { dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", label: "Payée" },
  sent: { dot: "bg-amber-500", badge: "bg-amber-50 text-amber-700 ring-amber-600/20", label: "Envoyée" },
  overdue: { dot: "bg-rose-500", badge: "bg-rose-50 text-rose-700 ring-rose-600/20", label: "En retard" },
  draft: { dot: "bg-ink-400", badge: "bg-ink-100 text-ink-600 ring-ink-500/20", label: "Brouillon" },
};

export default async function NotificationsPage() {
  await requireOrg();
  const invoices = await listInvoicesWithTotals();

  const notifications: Notif[] = invoices.slice(0, 30).map((inv) => {
    const number = inv.number ?? "Brouillon";
    const client = inv.client?.name ?? "Client";
    const amount = formatMoney(inv.total, inv.currency);
    if (inv.displayStatus === "overdue") {
      return { id: inv.id + "-overdue", kind: "overdue", title: `Facture ${number} en retard`, detail: `${client} · ${amount} · échéance ${formatDate(inv.dueDate)}`, date: inv.dueDate, read: false };
    }
    if (inv.displayStatus === "paid") {
      return { id: inv.id + "-paid", kind: "paid", title: `Facture ${number} payée`, detail: `${client} · ${amount} encaissés`, date: inv.paidAt?.slice(0, 10) ?? inv.issueDate, read: true };
    }
    if (inv.displayStatus === "sent") {
      return { id: inv.id + "-sent", kind: "sent", title: `Facture ${number} envoyée`, detail: `${client} · ${amount} en attente`, date: inv.sentAt?.slice(0, 10) ?? inv.issueDate, read: false };
    }
    return { id: inv.id + "-draft", kind: "draft", title: `Brouillon ${number}`, detail: `${client} · ${amount} (non envoyé)`, date: inv.issueDate, read: true };
  });

  const unread = notifications.filter((n) => !n.read);

  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Notifications</h1>
        <p className="mt-1 text-sm text-ink-500">Toutes vos notifications</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
            {unread.length} non lue(s)
          </span>
          <span className="inline-flex items-center rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 ring-1 ring-inset ring-ink-500/20">
            {notifications.length} au total
          </span>
        </div>
        <p className="text-xs text-ink-500">Les notifications sont générées à partir de l&apos;activité de vos factures.</p>
      </div>

      <section className="rounded-2xl border border-ink-100 bg-white shadow-card">
        <div className="border-b border-ink-100 px-5 py-4">
          <h2 className="text-base font-semibold text-ink-900">Toutes les notifications</h2>
          <p className="text-sm text-ink-500">Reçues, lues et envoyées</p>
        </div>
        <ul className="divide-y divide-ink-100">
          {notifications.map((n) => {
            const style = kindStyles[n.kind];
            return (
              <li key={n.id} className={["flex items-start gap-4 px-5 py-4", n.read ? "bg-white" : "bg-brand-50/30"].join(" ")}>
                <span className={["mt-1.5 h-2.5 w-2.5 flex-none rounded-full", style.dot].join(" ")} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={["text-sm", n.read ? "font-medium text-ink-800" : "font-semibold text-ink-900"].join(" ")}>{n.title}</p>
                    <span className={["inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset", style.badge].join(" ")}>
                      {style.label}
                    </span>
                    {!n.read && <span className="text-[11px] font-medium text-brand-700">Non lue</span>}
                  </div>
                  <p className="mt-0.5 text-sm text-ink-600">{n.detail}</p>
                  <p className="mt-1 text-xs text-ink-400">{formatDate(n.date)}</p>
                </div>
                <Link href={`/factures/${n.id.split("-").slice(0, -1).join("-")}`} className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900">
                  Voir
                </Link>
              </li>
            );
          })}
          {notifications.length === 0 && (
            <li className="px-5 py-10 text-center text-sm text-ink-500">Aucune notification pour le moment.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
