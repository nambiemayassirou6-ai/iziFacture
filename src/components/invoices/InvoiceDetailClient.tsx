"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate, formatMoney } from "@/lib/format";
import { formatTaxRate } from "@/lib/money/calculations";
import { recordPaymentAction, sendInvoiceAction } from "@/server/actions/invoices";
import type { DbPaymentMethod } from "@/lib/supabase/db-types";
import type { InvoiceWithTotals, OrgSettings } from "@/types/domain";
import type { PaymentListItem } from "@/server/queries";

const paymentMethods: { value: DbPaymentMethod; label: string }[] = [
  { value: "cash", label: "Espèces" },
  { value: "transfer", label: "Virement" },
  { value: "orange_money", label: "Orange Money" },
  { value: "wave", label: "Wave" },
  { value: "mtn_momo", label: "MTN MoMo" },
  { value: "moov_money", label: "Moov Money" },
  { value: "other", label: "Autre" },
];

const methodLabels: Record<string, string> = Object.fromEntries(
  paymentMethods.map((m) => [m.value, m.label])
);

export function InvoiceDetailClient({
  invoice,
  org,
  payments,
}: {
  invoice: InvoiceWithTotals;
  org: OrgSettings;
  payments: PaymentListItem[];
}) {
  const router = useRouter();
  const [payment, setPayment] = useState("");
  const [method, setMethod] = useState<DbPaymentMethod>("other");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isDraft = invoice.status === "draft";

  async function run(fn: () => Promise<{ ok: true } | { ok: false; error: string }>, success: string) {
    setBusy(true);
    setNotice(null);
    try {
      const result = await fn();
      if (!result.ok) {
        setNotice({ type: "error", text: result.error });
        return;
      }
      setNotice({ type: "success", text: success });
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Une erreur est survenue. Réessayez." });
    } finally {
      setBusy(false);
    }
  }

  async function onMarkSent() {
    await run(() => sendInvoiceAction(invoice.id), "Facture envoyée (numéro attribué).");
  }

  async function onMarkPaid() {
    await run(
      () => recordPaymentAction(invoice.id, invoice.balanceDue, method),
      "Paiement enregistré : facture soldée."
    );
  }

  async function onRecordPayment() {
    const amount = Number.parseInt(payment, 10);
    if (!Number.isInteger(amount) || amount <= 0) {
      setNotice({ type: "error", text: "Saisissez un montant entier positif (FCFA)." });
      return;
    }
    await run(() => recordPaymentAction(invoice.id, amount, method), "Paiement enregistré.");
    setPayment("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between lg:hidden">
        <div>
          <p className="text-sm text-ink-500">
            <Link href="/factures" className="hover:text-ink-700">Factures</Link> / {invoice.number ?? "Brouillon"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink-900">{invoice.number ?? "Brouillon"}</h1>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className={[
            "rounded-xl border px-4 py-3 text-sm",
            notice.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800",
          ].join(" ")}
        >
          {notice.text}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-ink-900">{invoice.number ?? "Brouillon (non numéroté)"}</h2>
              <StatusBadge status={invoice.displayStatus} />
            </div>
            <p className="mt-1 text-sm text-ink-500">
              Émise le {formatDate(invoice.issueDate)} · Échéance le {formatDate(invoice.dueDate)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/factures" className="inline-flex items-center rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50">Retour</Link>
          <Link href={`/factures/${invoice.id}/imprimer`} className="inline-flex items-center rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50">
            Télécharger / Imprimer
          </Link>          {isDraft ? (
            <Link href={`/factures/${invoice.id}/modifier`} className="inline-flex items-center rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50">Modifier</Link>
          ) : (
            <button type="button" disabled className="inline-flex items-center rounded-xl border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 opacity-50 cursor-not-allowed" title="Une facture envoyée est verrouillée">Modifier</button>
          )}
          {isDraft ? (
            <button type="button" onClick={onMarkSent} disabled={busy} className="inline-flex items-center rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">
              {busy ? "En cours..." : "Marquer comme envoyée"}
            </button>
          ) : invoice.status === "sent" ? (
            <button type="button" onClick={onMarkPaid} disabled={busy || invoice.balanceDue <= 0} className="inline-flex items-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
              {busy ? "En cours..." : "Marquer comme payée"}
            </button>
          ) : (
            <span className="inline-flex items-center rounded-xl bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">Payée</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Émetteur</p>
                <p className="mt-2 text-sm font-semibold text-ink-900">{org.name}</p>
                {org.address && <p className="mt-1 text-sm text-ink-600">{org.address}</p>}
                <p className="text-sm text-ink-600">{org.countryCode} · {org.currency}</p>
                {org.taxId && <p className="text-sm text-ink-600">N° fiscal {org.taxId}</p>}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">Facturé à</p>
                <p className="mt-2 text-sm font-semibold text-ink-900">{invoice.client?.name ?? "Client"}</p>
                {invoice.client?.address && <p className="mt-1 text-sm text-ink-600">{invoice.client.address}</p>}
                {invoice.client?.email && <p className="text-sm text-ink-600">{invoice.client.email}</p>}
                {invoice.client?.phone && <p className="text-sm text-ink-600">{invoice.client.phone}</p>}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-ink-100 bg-white shadow-card">
            <div className="border-b border-ink-100 px-6 py-4">
              <h3 className="text-base font-semibold text-ink-900">Détail des prestations</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 text-xs uppercase tracking-wider text-ink-500">
                    <th className="px-6 py-3 font-semibold">Description</th>
                    <th className="px-6 py-3 font-semibold text-right">Qté</th>
                    <th className="px-6 py-3 font-semibold text-right">Prix unitaire</th>
                    <th className="px-6 py-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {invoice.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 text-ink-800">{item.description}</td>
                      <td className="px-6 py-4 text-right text-ink-700">{item.quantity}</td>
                      <td className="px-6 py-4 text-right text-ink-700">{formatMoney(item.unitPrice, invoice.currency)}</td>
                      <td className="px-6 py-4 text-right font-medium text-ink-900">{formatMoney(item.quantity * item.unitPrice, invoice.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {invoice.notes && (
            <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
              <h3 className="text-base font-semibold text-ink-900">Notes</h3>
              <p className="mt-2 text-sm text-ink-600">{invoice.notes}</p>
            </section>
          )}

          {payments.length > 0 && (
            <section className="rounded-2xl border border-ink-100 bg-white shadow-card">
              <div className="border-b border-ink-100 px-6 py-4">
                <h3 className="text-base font-semibold text-ink-900">Paiements</h3>
              </div>
              <ul className="divide-y divide-ink-100">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between px-6 py-3 text-sm">
                    <div>
                      <p className="font-medium text-ink-900">{formatMoney(p.amount, invoice.currency)}</p>
                      <p className="text-xs text-ink-500">
                        {formatDate(p.paidAt)} · {methodLabels[p.method] ?? p.method}
                        {p.reference ? ` · ${p.reference}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h3 className="text-base font-semibold text-ink-900">Récapitulatif</h3>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between"><dt className="text-ink-600">Sous-total</dt><dd className="font-medium text-ink-900">{formatMoney(invoice.subtotal, invoice.currency)}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-ink-600">{invoice.taxLabel} ({formatTaxRate(invoice.taxRateBp)}&nbsp;%)</dt><dd className="font-medium text-ink-900">{formatMoney(invoice.taxAmount, invoice.currency)}</dd></div>
              <div className="flex items-center justify-between border-t border-ink-100 pt-3"><dt className="text-base font-semibold text-ink-900">Total TTC</dt><dd className="text-base font-bold text-ink-900">{formatMoney(invoice.total, invoice.currency)}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-ink-600">Montant payé</dt><dd className="font-medium text-emerald-700">{formatMoney(invoice.amountPaid, invoice.currency)}</dd></div>
              <div className="flex items-center justify-between border-t border-ink-100 pt-3">
                <dt className="font-semibold text-ink-900">Solde dû</dt>
                <dd className={["font-bold", invoice.balanceDue > 0 ? "text-amber-700" : "text-emerald-700"].join(" ")}>{formatMoney(invoice.balanceDue, invoice.currency)}</dd>
              </div>
            </dl>
            <p className="mt-4 rounded-lg bg-surface-muted px-3 py-2 text-xs text-ink-500">
              Taux appliqué sur cette facture : <span className="font-medium text-ink-700">{invoice.taxLabel} {formatTaxRate(invoice.taxRateBp)} %</span> (figé).
            </p>
          </section>

          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h3 className="text-base font-semibold text-ink-900">Statut & actions</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-ink-600">Statut</span><StatusBadge status={invoice.displayStatus} /></div>
              <div className="flex items-center justify-between"><span className="text-ink-600">Numéro</span><span className="font-medium text-ink-900">{invoice.number ?? "— (brouillon)"}</span></div>
              <div className="flex items-center justify-between"><span className="text-ink-600">Devise</span><span className="font-medium text-ink-900">{invoice.currency} (FCFA)</span></div>
            </div>

            {invoice.status === "sent" && (
              <div className="mt-5 space-y-2">
                <label className="block text-xs font-medium text-ink-600">Enregistrer un paiement (FCFA, entier)</label>
                <div className="flex gap-2">
                  <input type="number" min={1} step={1} value={payment} onChange={(e) => setPayment(e.target.value)} placeholder="Montant" className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
                  <button type="button" onClick={onRecordPayment} disabled={busy} className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">Ajouter</button>
                </div>
                <select value={method} onChange={(e) => setMethod(e.target.value as DbPaymentMethod)} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100">
                  {paymentMethods.map((m) => (<option key={m.value} value={m.value}>{m.label}</option>))}
                </select>
              </div>
            )}

            {isDraft && (
              <div className="mt-5 space-y-2">
                <Link href={`/factures/${invoice.id}/supprimer`} className="inline-flex w-full items-center justify-center rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-700 hover:bg-rose-50">
                  Supprimer le brouillon
                </Link>
              </div>
            )}

            {!isDraft && (
              <p className="mt-4 text-xs text-ink-500">Cette facture est verrouillée (non brouillon). Les corrections se font par avoir (étape suivante).</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
