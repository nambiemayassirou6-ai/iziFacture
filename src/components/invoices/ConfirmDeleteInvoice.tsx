"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteDraftInvoiceAction } from "@/server/actions/invoices";
import { formatDate, formatMoney } from "@/lib/format";
import type { CurrencyCode } from "@/lib/config/app";

export function ConfirmDeleteInvoice({
  invoice,
}: {
  invoice: {
    id: string;
    number: string | null;
    issueDate: string;
    total: number;
    currency: CurrencyCode;
    clientName: string | null;
  };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    setBusy(true);
    setError(null);
    try {
      const result = await deleteDraftInvoiceAction(invoice.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push("/factures?deleted=1");
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-sm text-ink-500">
          <Link href="/factures" className="hover:text-ink-700">Factures</Link> /{" "}
          <Link href={`/factures/${invoice.id}`} className="hover:text-ink-700">{invoice.number ?? "Brouillon"}</Link> / Supprimer
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink-900">Confirmer la suppression</h1>
        <p className="mt-1 text-sm text-ink-500">Cette action est irréversible.</p>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-rose-200 bg-white p-6 shadow-card">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              <line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-ink-900">Supprimer ce brouillon ?</h2>
            <p className="mt-1 text-sm text-ink-600">
              Vous êtes sur le point de supprimer définitivement le brouillon{" "}
              <span className="font-medium text-ink-900">{invoice.number ?? "(sans numéro)"}</span>
              {invoice.clientName ? <> pour <span className="font-medium text-ink-900">{invoice.clientName}</span></> : null}.
            </p>

            <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl bg-surface-muted p-3">
                <dt className="text-xs font-medium text-ink-500">Client</dt>
                <dd className="mt-1 font-medium text-ink-900">{invoice.clientName ?? "—"}</dd>
              </div>
              <div className="rounded-xl bg-surface-muted p-3">
                <dt className="text-xs font-medium text-ink-500">Montant</dt>
                <dd className="mt-1 font-medium text-ink-900">{formatMoney(invoice.total, invoice.currency)}</dd>
              </div>
              <div className="rounded-xl bg-surface-muted p-3">
                <dt className="text-xs font-medium text-ink-500">Date</dt>
                <dd className="mt-1 font-medium text-ink-900">{formatDate(invoice.issueDate)}</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs text-ink-500">Seuls les brouillons peuvent être supprimés. Les factures envoyées ou payées restent verrouillées.</p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link href={`/factures/${invoice.id}`} className="inline-flex items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50">
                Annuler
              </Link>
              <button
                type="button"
                onClick={onDelete}
                disabled={busy}
                className="inline-flex w-full items-center justify-center rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 sm:w-auto"
              >
                {busy ? "Suppression..." : "Supprimer définitivement"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
