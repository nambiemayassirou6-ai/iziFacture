"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Client, InvoiceInput, InvoiceWithTotals } from "@/types/domain";
import { calcLineTotal, calcSubtotal, calcTaxAmount, calcTotal, formatTaxRate } from "@/lib/money/calculations";
import { formatMoney } from "@/lib/format";

type LineDraft = {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
};

function newLine(): LineDraft {
  return { id: `l_${Math.random().toString(36).slice(2, 9)}`, description: "", quantity: "1", unitPrice: "0" };
}
function todayISO(): string { return new Date().toISOString().slice(0, 10); }
function in30DaysISO(): string { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().slice(0, 10); }

export function InvoiceForm({
  clients,
  defaultTaxRateBp,
  defaultTaxLabel,
  currency,
  mode = "create",
  initialInvoice,
  onSubmit,
}: {
  clients: Client[];
  defaultTaxRateBp: number;
  defaultTaxLabel: string;
  currency: "XOF" | "XAF";
  mode?: "create" | "edit";
  initialInvoice?: InvoiceWithTotals;
  onSubmit: (values: InvoiceInput) => Promise<string | null>;
}) {
  const router = useRouter();
  const [clientId, setClientId] = useState(initialInvoice?.clientId ?? clients[0]?.id ?? "");
  const [issueDate, setIssueDate] = useState(initialInvoice?.issueDate ?? todayISO());
  const [dueDate, setDueDate] = useState(initialInvoice?.dueDate ?? in30DaysISO());
  const [notes, setNotes] = useState(initialInvoice?.notes ?? "");
  const [lines, setLines] = useState<LineDraft[]>(
    initialInvoice?.items?.length
      ? initialInvoice.items.map((it) => ({ id: it.id, description: it.description, quantity: String(it.quantity), unitPrice: String(it.unitPrice) }))
      : [{ id: "l_1", description: "Prestation de service", quantity: "1", unitPrice: "0" }]
  );
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialInvoice) {
      setClientId(initialInvoice.clientId);
      setIssueDate(initialInvoice.issueDate);
      setDueDate(initialInvoice.dueDate);
      setNotes(initialInvoice.notes ?? "");
      setLines(initialInvoice.items.map((it) => ({ id: it.id, description: it.description, quantity: String(it.quantity), unitPrice: String(it.unitPrice) })));
    }
  }, [initialInvoice]);

  const parsedLines = useMemo(() => {
    return lines.map((l) => {
      const quantity = Number.parseInt(l.quantity, 10);
      const unitPrice = Number.parseInt(l.unitPrice, 10);
      const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
      const safePrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0;
      const lineTotal = safeQty > 0 ? calcLineTotal(safeQty, safePrice) : 0;
      return { ...l, quantityNum: safeQty, unitPriceNum: safePrice, lineTotal };
    });
  }, [lines]);

  const totals = useMemo(() => {
    const subtotal = calcSubtotal(parsedLines.map((l) => l.lineTotal));
    const taxAmount = calcTaxAmount(subtotal, defaultTaxRateBp);
    const total = calcTotal(subtotal, taxAmount);
    return { subtotal, taxAmount, total };
  }, [parsedLines, defaultTaxRateBp]);

  function updateLine(id: string, patch: Partial<LineDraft>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }
  function addLine() { setLines((prev) => [...prev, newLine()]); }
  function removeLine(id: string) { setLines((prev) => (prev.length <= 1 ? prev : prev.filter((l) => l.id !== id))); }

  function validate(): string | null {
    if (!clientId) return "Veuillez sélectionner un client.";
    if (!issueDate) return "La date d'émission est requise.";
    if (!dueDate) return "La date d'échéance est requise.";
    if (dueDate < issueDate) return "La date d'échéance doit être postérieure ou égale à la date d'émission.";
    if (lines.length < 1) return "Ajoutez au moins une ligne.";
    for (const l of parsedLines) {
      if (!l.description.trim()) return "Chaque ligne doit avoir une description.";
      if (l.quantityNum <= 0) return "La quantité doit être un entier supérieur à 0.";
      if (l.unitPriceNum < 0) return "Le prix unitaire doit être un entier positif ou nul.";
      if (!Number.isInteger(Number(l.quantity)) || !Number.isInteger(Number(l.unitPrice))) {
        return "Les montants et quantités doivent être des entiers (FCFA, sans décimale).";
      }
    }
    return null;
  }

  async function handleAction(action: "draft" | "send") {
    const err = validate();
    if (err) { setMessage({ type: "error", text: err }); return; }
    setMessage(null);
    setSubmitting(true);
    const values: InvoiceInput = {
      clientId,
      issueDate,
      dueDate,
      notes: notes.trim() || undefined,
      send: action === "send",
      items: parsedLines.map((l) => ({ description: l.description.trim(), quantity: l.quantityNum, unitPrice: l.unitPriceNum })),
    };
    try {
      const serverError = await onSubmit(values);
      if (serverError) setMessage({ type: "error", text: serverError });
    } catch {
      setMessage({ type: "error", text: "Une erreur est survenue. Réessayez." });
    } finally {
      setSubmitting(false);
    }
  }

  const isLocked = initialInvoice ? initialInvoice.status !== "draft" : false;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">{mode === "edit" ? "Modifier la facture" : "Créer une facture"}</h1>
          <p className="mt-1 text-sm text-ink-500">{mode === "edit" ? "Mise à jour du brouillon" : "Renseignez les informations de la facture"}</p>
        </div>
      </div>

      {message && (
        <div role="status" className={["rounded-xl border px-4 py-3 text-sm", message.type === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"].join(" ")}>
          {message.text}
        </div>
      )}

      {isLocked && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Cette facture est envoyée/payée et ne peut plus être modifiée (règle métier : facture verrouillée).
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Informations générales</h2>
            <p className="mt-1 text-sm text-ink-500">Client, dates et devise de la facture.</p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Client <span className="text-rose-500">*</span></span>
                <select value={clientId} onChange={(e) => setClientId(e.target.value)} disabled={isLocked} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50">
                  <option value="">Sélectionner un client</option>
                  {clients.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Devise</span>
                <input value={`${currency} (FCFA)`} readOnly className="w-full rounded-xl border border-ink-200 bg-ink-50 px-3 py-2.5 text-sm text-ink-700 outline-none" />
                <span className="mt-1 block text-xs text-ink-500">Montants en entiers, sans décimale.</span>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Date d&apos;émission <span className="text-rose-500">*</span></span>
                <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} disabled={isLocked} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Date d&apos;échéance <span className="text-rose-500">*</span></span>
                <input type="date" value={dueDate} min={issueDate || undefined} onChange={(e) => setDueDate(e.target.value)} disabled={isLocked} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-ink-900">Lignes de facturation</h2>
                <p className="mt-1 text-sm text-ink-500">Description, quantité et prix unitaire (FCFA entier).</p>
              </div>
              <button type="button" onClick={addLine} disabled={isLocked} className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                Ajouter une ligne
              </button>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-100 text-xs uppercase tracking-wider text-ink-500">
                    <th className="pb-3 pr-3 font-semibold">Description</th>
                    <th className="pb-3 pr-3 font-semibold w-28">Qté</th>
                    <th className="pb-3 pr-3 font-semibold w-40">Prix unitaire (FCFA)</th>
                    <th className="pb-3 pr-3 font-semibold w-36 text-right">Total ligne</th>
                    <th className="pb-3 font-semibold w-16"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {parsedLines.map((line) => (
                    <tr key={line.id}>
                      <td className="py-3 pr-3">
                        <input type="text" value={line.description} onChange={(e) => updateLine(line.id, { description: e.target.value })} placeholder="Ex. Prestation de service" maxLength={300} disabled={isLocked} className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
                      </td>
                      <td className="py-3 pr-3">
                        <input type="number" min={1} step={1} inputMode="numeric" value={line.quantity} onChange={(e) => updateLine(line.id, { quantity: e.target.value })} disabled={isLocked} className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
                      </td>
                      <td className="py-3 pr-3">
                        <input type="number" min={0} step={1} inputMode="numeric" value={line.unitPrice} onChange={(e) => updateLine(line.id, { unitPrice: e.target.value })} disabled={isLocked} className="w-full rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
                      </td>
                      <td className="py-3 pr-3 text-right font-medium text-ink-900">{formatMoney(line.lineTotal, currency)}</td>
                      <td className="py-3 text-right">
                        <button type="button" onClick={() => removeLine(line.id)} disabled={lines.length <= 1 || isLocked} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Supprimer la ligne" title="Supprimer la ligne">
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Notes (optionnel)</h2>
            <p className="mt-1 text-sm text-ink-500">Visible sur la facture.</p>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} maxLength={1000} disabled={isLocked} placeholder="Ex. Merci pour votre confiance. Paiement par virement ou mobile money." className="mt-4 w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Résumé</h2>
            <p className="mt-1 text-sm text-ink-500">Calcul automatique (aperçu). Le serveur recalculera à l&apos;enregistrement.</p>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex items-center justify-between"><dt className="text-ink-600">Sous-total</dt><dd className="font-medium text-ink-900">{formatMoney(totals.subtotal, currency)}</dd></div>
              <div className="flex items-center justify-between"><dt className="text-ink-600">{defaultTaxLabel} ({formatTaxRate(defaultTaxRateBp)}&nbsp;%)</dt><dd className="font-medium text-ink-900">{formatMoney(totals.taxAmount, currency)}</dd></div>
              <div className="border-t border-ink-100 pt-3 flex items-center justify-between"><dt className="text-base font-semibold text-ink-900">Total TTC</dt><dd className="text-base font-bold text-ink-900">{formatMoney(totals.total, currency)}</dd></div>
            </dl>
            <p className="mt-4 rounded-lg bg-surface-muted px-3 py-2 text-xs text-ink-500">
              Taux appliqué : <span className="font-medium text-ink-700">{defaultTaxLabel} {formatTaxRate(defaultTaxRateBp)} %</span> (config entreprise). Le taux est figé sur la facture au moment de l&apos;envoi.
            </p>
                        <div className="mt-6 space-y-3">
              <button type="button" onClick={() => handleAction("draft")} disabled={isLocked || submitting} className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50">
                {submitting ? "Enregistrement..." : mode === "edit" ? "Enregistrer les modifications" : "Enregistrer la facture"}
              </button>
              <button type="button" onClick={() => handleAction("send")} disabled={isLocked || submitting} className="inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50">
                {submitting ? "Enregistrement..." : "Enregistrer et envoyer"}
              </button>
              <button type="button" onClick={() => router.push("/factures")} className="inline-flex w-full items-center justify-center rounded-xl px-4 py-2 text-sm font-medium text-ink-500 hover:text-ink-700">
                Annuler
              </button>
            </div>
          </section>
          <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-xs text-emerald-900">
            <p className="font-semibold">Sécurité</p>
            <p className="mt-1">Les totaux, le taux de TVA et le numéro de facture sont calculés côté serveur (Supabase). Aucune valeur financière n&apos;est acceptée depuis le navigateur.</p>
          </section>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-ink-500">
        <Link href="/factures" className="hover:text-ink-700 underline-offset-2 hover:underline">← Retour à la liste des factures</Link>
      </div>
    </div>
  );
}
