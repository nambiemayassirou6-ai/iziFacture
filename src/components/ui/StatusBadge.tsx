import type { InvoiceStatus } from "@/types/domain";

const labels: Record<InvoiceStatus, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  paid: "Payée",
  overdue: "En retard",
};

const styles: Record<InvoiceStatus, string> = {
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  sent: "bg-amber-50 text-amber-700 ring-amber-600/20",
  draft: "bg-ink-100 text-ink-600 ring-ink-500/20",
  overdue: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const dots: Record<InvoiceStatus, string> = {
  paid: "bg-emerald-500",
  sent: "bg-amber-500",
  draft: "bg-ink-400",
  overdue: "bg-rose-500",
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} aria-hidden="true" />
      {labels[status]}
    </span>
  );
}
