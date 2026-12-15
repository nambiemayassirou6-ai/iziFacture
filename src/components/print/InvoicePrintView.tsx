"use client";

import { formatDate, formatMoney } from "@/lib/format";
import { formatTaxRate } from "@/lib/money/calculations";
import type { InvoiceWithTotals, OrgSettings } from "@/types/domain";
import type { PaymentListItem } from "@/server/queries";

const statusLabels: Record<string, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  paid: "Payée",
  overdue: "En retard",
};

const methodLabels: Record<string, string> = {
  cash: "Espèces",
  transfer: "Virement",
  orange_money: "Orange Money",
  wave: "Wave",
  mtn_momo: "MTN MoMo",
  moov_money: "Moov Money",
  other: "Autre",
};

export function InvoicePrintView({
  invoice,
  org,
  payments,
  logoUrl,
}: {
  invoice: InvoiceWithTotals;
  org: OrgSettings;
  payments: PaymentListItem[];
  logoUrl: string | null;
}) {
  const status = statusLabels[invoice.displayStatus] ?? invoice.displayStatus;
  const fileBase = (invoice.number ?? `brouillon-${invoice.id.slice(0, 8)}`).replace(/[^a-zA-Z0-9-_]/g, "_");

  function handleDownload() {
    const prev = document.title;
    document.title = fileBase;
    window.print();
    // Restore title after print dialog opens (best-effort).
    setTimeout(() => {
      document.title = prev;
    }, 1000);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="min-h-screen bg-ink-100 py-4 print:bg-white print:py-0 sm:py-6">
      <style>{`@page { size: A4; margin: 14mm; } @media print { .no-print { display: none !important; } body { background: white; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }`}</style>

      <div className="no-print mx-auto mb-4 flex max-w-[210mm] flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-0">
        <a href={`/factures/${invoice.id}`} className="inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50 sm:w-auto">
          ← Retour à la facture
        </a>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 sm:w-auto"
            title="Enregistrer la facture en PDF sur votre appareil"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="M7 10l5 5 5-5" />
              <path d="M12 15V3" />
            </svg>
            Télécharger (PDF)
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50 sm:w-auto"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9V2h12v7" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <path d="M6 14h12v8H6z" />
            </svg>
            Imprimer
          </button>
        </div>
      </div>
      <p className="no-print mx-auto mb-4 max-w-[210mm] px-4 text-xs text-ink-500 sm:px-0">
        Astuce : cliquez sur « Télécharger (PDF) » puis choisissez « Enregistrer au format PDF » pour garder la facture sur votre appareil.
      </p>

      <div className="mx-auto max-w-[210mm] bg-white p-5 shadow-card print:max-w-none print:p-0 print:shadow-none sm:p-10">
        <div className="flex flex-col gap-6 border-b border-ink-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={`Logo ${org.name}`} className="h-14 w-14 flex-none rounded-xl border border-ink-100 object-contain p-1 sm:h-16 sm:w-16" />
            ) : (
              <div className="flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-brand-600 text-xl font-bold text-white sm:h-16 sm:w-16">
                {org.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-lg font-bold text-ink-900">{org.name}</p>
              {org.address && <p className="text-sm text-ink-600">{org.address}</p>}
              <p className="text-sm text-ink-600">{org.countryCode} · {org.currency}</p>
              {org.taxId && <p className="text-sm text-ink-600">Identifiant fiscal : {org.taxId}</p>}
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Facture</p>
            <p className="mt-1 text-2xl font-bold text-ink-900">{invoice.number ?? "Brouillon"}</p>
            <p className="mt-2 inline-flex rounded-full bg-ink-100 px-3 py-1 text-xs font-semibold text-ink-700">{status}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Facturé à</p>
            <p className="mt-2 text-sm font-semibold text-ink-900">{invoice.client?.name ?? "Client"}</p>
            {invoice.client?.address && <p className="mt-1 text-sm text-ink-600">{invoice.client.address}</p>}
            {invoice.client?.email && <p className="break-all text-sm text-ink-600">{invoice.client.email}</p>}
            {invoice.client?.phone && <p className="text-sm text-ink-600">{invoice.client.phone}</p>}
          </div>
          <div className="sm:text-right">
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between gap-4 sm:justify-end">
                <dt className="text-ink-500">Date d&apos;émission</dt>
                <dd className="font-medium text-ink-900">{formatDate(invoice.issueDate)}</dd>
              </div>
              <div className="flex justify-between gap-4 sm:justify-end">
                <dt className="text-ink-500">Date d&apos;échéance</dt>
                <dd className="font-medium text-ink-900">{formatDate(invoice.dueDate)}</dd>
              </div>
              <div className="flex justify-between gap-4 sm:justify-end">
                <dt className="text-ink-500">Devise</dt>
                <dd className="font-medium text-ink-900">{invoice.currency} (FCFA)</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-200 text-xs uppercase tracking-wider text-ink-500">
                <th className="py-3 pr-4 font-semibold">Description</th>
                <th className="py-3 pr-4 font-semibold text-right">Qté</th>
                <th className="py-3 pr-4 font-semibold text-right">Prix unitaire</th>
                <th className="py-3 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {invoice.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 pr-4 text-ink-800">{item.description}</td>
                  <td className="py-3 pr-4 text-right text-ink-700">{item.quantity}</td>
                  <td className="py-3 pr-4 text-right text-ink-700 whitespace-nowrap">{formatMoney(item.unitPrice, invoice.currency)}</td>
                  <td className="py-3 text-right font-medium text-ink-900 whitespace-nowrap">{formatMoney(item.quantity * item.unitPrice, invoice.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <dl className="w-full max-w-sm space-y-2 text-sm">
            <div className="flex items-center justify-between gap-4"><dt className="text-ink-600">Sous-total</dt><dd className="font-medium text-ink-900">{formatMoney(invoice.subtotal, invoice.currency)}</dd></div>
            <div className="flex items-center justify-between gap-4"><dt className="text-ink-600">{invoice.taxLabel} ({formatTaxRate(invoice.taxRateBp)} %)</dt><dd className="font-medium text-ink-900">{formatMoney(invoice.taxAmount, invoice.currency)}</dd></div>
            <div className="flex items-center justify-between gap-4 border-t border-ink-200 pt-2"><dt className="text-base font-semibold text-ink-900">Total TTC</dt><dd className="text-base font-bold text-ink-900">{formatMoney(invoice.total, invoice.currency)}</dd></div>
            <div className="flex items-center justify-between gap-4"><dt className="text-ink-600">Montant payé</dt><dd className="font-medium text-emerald-700">{formatMoney(invoice.amountPaid, invoice.currency)}</dd></div>
            <div className="flex items-center justify-between gap-4 border-t border-ink-200 pt-2">
              <dt className="font-semibold text-ink-900">Solde dû</dt>
              <dd className={["font-bold", invoice.balanceDue > 0 ? "text-amber-700" : "text-emerald-700"].join(" ")}>{formatMoney(invoice.balanceDue, invoice.currency)}</dd>
            </div>
          </dl>
        </div>

        {invoice.notes && (
          <div className="mt-8 rounded-xl bg-surface-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Notes</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink-700">{invoice.notes}</p>
          </div>
        )}

        {payments.length > 0 && (
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Paiements</p>
            <ul className="mt-2 divide-y divide-ink-100 border-y border-ink-100">
              {payments.map((p) => (
                <li key={p.id} className="flex flex-col gap-1 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-ink-600">{formatDate(p.paidAt)} · {methodLabels[p.method] ?? p.method}{p.reference ? ` · ${p.reference}` : ""}</span>
                  <span className="font-medium text-ink-900">{formatMoney(p.amount, invoice.currency)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-10 border-t border-ink-100 pt-4 text-center text-xs text-ink-400">
          Généré par iziFacture · {org.name}
        </div>
      </div>
    </div>
  );
}
