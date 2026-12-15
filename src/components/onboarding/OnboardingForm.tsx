"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createOrganizationAction } from "@/server/actions/organization";
import type { CurrencyCode } from "@/lib/config/app";

const countries: { code: string; label: string; currency: CurrencyCode }[] = [
  { code: "SN", label: "Sénégal", currency: "XOF" },
  { code: "CI", label: "Côte d’Ivoire", currency: "XOF" },
  { code: "BJ", label: "Bénin", currency: "XOF" },
  { code: "BF", label: "Burkina Faso", currency: "XOF" },
  { code: "ML", label: "Mali", currency: "XOF" },
  { code: "TG", label: "Togo", currency: "XOF" },
  { code: "NE", label: "Niger", currency: "XOF" },
  { code: "CM", label: "Cameroun", currency: "XAF" },
];

export function OnboardingForm({ email }: { email: string | null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    countryCode: "SN",
    currency: "XOF" as CurrencyCode,
    address: "",
    taxId: "",
    taxLabel: "TVA",
    taxRatePercent: "18",
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onCountryChange(code: string) {
    const country = countries.find((c) => c.code === code);
    setForm((f) => ({ ...f, countryCode: code, currency: country?.currency ?? f.currency }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const rate = Number.parseFloat(form.taxRatePercent.replace(",", "."));
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      setError("Le taux de taxe doit être compris entre 0 et 100 %.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await createOrganizationAction({
        name: form.name,
        countryCode: form.countryCode,
        currency: form.currency,
        address: form.address.trim() || undefined,
        taxId: form.taxId.trim() || undefined,
        taxRateBp: Math.round(rate * 100),
        taxLabel: form.taxLabel,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

      {email && (
        <p className="text-sm text-ink-500">
          Connecté en tant que <span className="font-medium text-ink-700">{email}</span>
        </p>
      )}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink-700">Nom de l’entreprise <span className="text-rose-500">*</span></span>
        <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required minLength={2} maxLength={120} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="Ex. NovaDesign Studio" />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Pays</span>
          <select value={form.countryCode} onChange={(e) => onCountryChange(e.target.value)} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50">
            {countries.map((c) => (<option key={c.code} value={c.code}>{c.label}</option>))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Devise</span>
          <select value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50">
            <option value="XOF">XOF — FCFA (UEMOA)</option>
            <option value="XAF">XAF — FCFA (CEMAC)</option>
          </select>
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink-700">Adresse</span>
        <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} maxLength={500} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="Ville, Pays" />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink-700">Identifiant fiscal</span>
        <input value={form.taxId} onChange={(e) => setForm((f) => ({ ...f, taxId: e.target.value }))} maxLength={60} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="NINEA, IFU…" />
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Libellé de la taxe</span>
          <input value={form.taxLabel} onChange={(e) => setForm((f) => ({ ...f, taxLabel: e.target.value }))} maxLength={30} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Taux (%)</span>
          <input value={form.taxRatePercent} onChange={(e) => setForm((f) => ({ ...f, taxRatePercent: e.target.value }))} inputMode="decimal" disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
        </label>
      </div>

      <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
        {busy ? "Création…" : "Créer mon entreprise"}
      </button>

      <p className="text-center text-xs text-ink-500">
        Ces informations apparaîtront sur vos factures. Vous pourrez les modifier ensuite.
      </p>
    </form>
  );
}
