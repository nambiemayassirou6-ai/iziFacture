"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatTaxRate } from "@/lib/money/calculations";
import { saveOrganizationAction, setOrganizationLogoAction } from "@/server/actions/organization";
import { createClient } from "@/lib/supabase/client";
import type { CurrencyCode } from "@/lib/config/app";
import type { OrgSettings } from "@/types/domain";

const countries: { code: string; label: string }[] = [
  { code: "SN", label: "Sénégal" },
  { code: "CI", label: "Côte d'Ivoire" },
  { code: "BJ", label: "Bénin" },
  { code: "BF", label: "Burkina Faso" },
  { code: "ML", label: "Mali" },
  { code: "TG", label: "Togo" },
  { code: "NE", label: "Niger" },
  { code: "CM", label: "Cameroun" },
];

const plans: Record<OrgSettings["plan"], string> = {
  free: "Plan Gratuit",
  pro: "Plan Pro",
  business: "Plan Business",
};

export function SettingsForm({
  org,
  canEdit,
  orgId,
  logoUrl,
}: {
  org: OrgSettings;
  canEdit: boolean;
  orgId: string;
  logoUrl: string | null;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: org.name,
    countryCode: org.countryCode,
    currency: org.currency,
    address: org.address ?? "",
    taxId: org.taxId ?? "",
    taxLabel: org.taxLabel,
    taxRatePercent: formatTaxRate(org.taxRateBp),
  });
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);

  const countryOptions = countries.some((c) => c.code === form.countryCode)
    ? countries
    : [...countries, { code: form.countryCode, label: form.countryCode }];

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;

    const rate = Number.parseFloat(form.taxRatePercent.replace(",", "."));
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      setNotice({ type: "error", text: "Le taux de taxe doit être compris entre 0 et 100 %." });
      return;
    }
    const taxRateBp = Math.round(rate * 100);

    setBusy(true);
    setNotice(null);
    try {
      const result = await saveOrganizationAction({
        name: form.name,
        countryCode: form.countryCode,
        currency: form.currency as CurrencyCode,
        address: form.address.trim() || undefined,
        taxId: form.taxId.trim() || undefined,
        taxRateBp,
        taxLabel: form.taxLabel,
      });
      if (!result.ok) {
        setNotice({ type: "error", text: result.error });
        return;
      }
      setNotice({ type: "success", text: "Informations de l'entreprise enregistrées." });
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Une erreur est survenue. Réessayez." });
    } finally {
      setBusy(false);
    }
  }

  async function onLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!canEdit) return;
    const allowed = ["image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      setNotice({ type: "error", text: "Format non supporté. Utilisez PNG, JPEG ou WebP." });
      e.target.value = "";
      return;
    }
    if (file.size > 1024 * 1024) {
      setNotice({ type: "error", text: "Le logo dépasse 1 Mo." });
      e.target.value = "";
      return;
    }

    setLogoBusy(true);
    setNotice(null);
    try {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${orgId}/logo-${Date.now()}.${ext}`;
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage.from("org-logos").upload(path, file, {
        upsert: true,
        contentType: file.type,
        cacheControl: "3600",
      });
      if (uploadError) {
        setNotice({ type: "error", text: "Impossible d'envoyer le logo. Réessayez." });
        return;
      }
      const result = await setOrganizationLogoAction(path);
      if (!result.ok) {
        setNotice({ type: "error", text: result.error });
        return;
      }
      setNotice({ type: "success", text: "Logo mis à jour." });
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Une erreur est survenue lors de l'envoi du logo." });
    } finally {
      setLogoBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Paramètres</h1>
        <p className="mt-1 text-sm text-ink-500">Configuration de votre entreprise</p>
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

      {!canEdit && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Seuls les propriétaires et administrateurs peuvent modifier les informations de l&apos;entreprise.
        </div>
      )}

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Entreprise</h2>
            <p className="mt-1 text-sm text-ink-500">Informations affichées sur vos factures.</p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Nom <span className="text-rose-500">*</span></span>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={120} disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Pays</span>
                <select value={form.countryCode} onChange={(e) => setForm((f) => ({ ...f, countryCode: e.target.value }))} disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50">
                  {countryOptions.map((c) => (<option key={c.code} value={c.code}>{c.label}</option>))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Devise</span>
                <select value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))} disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50">
                  <option value="XOF">XOF — FCFA (UEMOA)</option>
                  <option value="XAF">XAF — FCFA (CEMAC)</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Identifiant fiscal</span>
                <input value={form.taxId} onChange={(e) => setForm((f) => ({ ...f, taxId: e.target.value }))} maxLength={60} disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="NINEA, IFU..." />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Adresse</span>
                <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} maxLength={500} disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="Ville, Pays" />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Fiscalité</h2>
            <p className="mt-1 text-sm text-ink-500">Le taux est configurable et figé par facture (snapshot).</p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Libellé de la taxe</span>
                <input value={form.taxLabel} onChange={(e) => setForm((f) => ({ ...f, taxLabel: e.target.value }))} maxLength={30} disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-700">Taux (%)</span>
                <input value={form.taxRatePercent} onChange={(e) => setForm((f) => ({ ...f, taxRatePercent: e.target.value }))} inputMode="decimal" disabled={!canEdit || busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="18" />
                <span className="mt-1 block text-xs text-ink-500">Ex. 18 ou 19,25. Stocké en points de base, jamais en flottant.</span>
              </label>
            </div>
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Le taux appliqué est toujours celui de l&apos;entreprise au moment de l&apos;envoi. Les factures déjà émises conservent leur taux d&apos;origine.
            </p>
          </section>

          <div className="flex justify-end">
            <button type="submit" disabled={!canEdit || busy} className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50">
              {busy ? "Enregistrement..." : "Enregistrer les modifications"}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Abonnement</h2>
            <div className="mt-4 rounded-xl bg-surface-muted p-4">
              <p className="text-sm font-medium text-ink-900">{plans[org.plan]}</p>
              <p className="mt-1 text-sm text-ink-500">
                {org.plan === "pro" ? "50 factures par mois" : org.plan === "business" ? "Factures illimitées" : "5 factures par mois · 1 utilisateur"}
              </p>
            </div>
            <Link href="/abonnement" className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50">
              Voir les offres
            </Link>
          </section>
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Logo</h2>
            <p className="mt-1 text-sm text-ink-500">PNG, JPEG ou WebP. 1 Mo max.</p>
            <div className="mt-4 flex h-32 items-center justify-center overflow-hidden rounded-xl border border-dashed border-ink-200 bg-surface-muted">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt={`Logo ${org.name}`} className="max-h-full max-w-full object-contain p-2" />
              ) : (
                <span className="text-sm text-ink-400">Aucun logo</span>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={onLogoChange}
              disabled={!canEdit || logoBusy}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={!canEdit || logoBusy}
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50"
            >
              {logoBusy ? "Envoi en cours..." : (logoUrl ? "Changer le logo" : "Importer un logo")}
            </button>
            <p className="mt-3 text-xs text-ink-500">Le logo est stocké de façon privée et associé à votre entreprise.</p>
          </section>
        </div>
      </form>
    </div>
  );
}
