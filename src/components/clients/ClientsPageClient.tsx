"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Client } from "@/types/domain";
import { archiveClientAction, saveClientAction } from "@/server/actions/clients";

export function ClientsPageClient({
  clients,
  clientIdsWithInvoices,
}: {
  clients: Client[];
  clientIdsWithInvoices: string[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const withInvoices = useMemo(() => new Set(clientIdsWithInvoices), [clientIdsWithInvoices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      [c.name, c.email ?? "", c.phone ?? "", c.address ?? ""].join(" ").toLowerCase().includes(q)
    );
  }, [clients, query]);

  function reset() { setForm({ name: "", email: "", phone: "", address: "" }); setEditingId(null); }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) { setNotice({ type: "error", text: "Le nom du client est obligatoire." }); return; }
    const payload = {
      name,
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined,
      address: form.address.trim() || undefined,
    };
    setBusy(true);
    setNotice(null);
    try {
      const result = await saveClientAction(editingId, payload);
      if (!result.ok) {
        setNotice({ type: "error", text: result.error });
        return;
      }
      setNotice({ type: "success", text: editingId ? "Client mis à jour." : "Client ajouté." });
      reset();
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Une erreur est survenue. Réessayez." });
    } finally {
      setBusy(false);
    }
  }

  function onEdit(c: Client) {
    setEditingId(c.id);
    setForm({ name: c.name, email: c.email ?? "", phone: c.phone ?? "", address: c.address ?? "" });
    setNotice(null);
  }

  async function onArchive(c: Client) {
    if (withInvoices.has(c.id)) {
      setNotice({ type: "error", text: "Archivage impossible : ce client a des factures. (Intégrité des données)" });
      return;
    }
    if (!confirm(`Archiver « ${c.name} » ? Le client disparaîtra de la liste mais restera en base.`)) return;
    setBusy(true);
    setNotice(null);
    try {
      const result = await archiveClientAction(c.id);
      if (!result.ok) {
        setNotice({ type: "error", text: result.error });
        return;
      }
      setNotice({ type: "success", text: "Client archivé." });
      if (editingId === c.id) reset();
      router.refresh();
    } catch {
      setNotice({ type: "error", text: "Une erreur est survenue. Réessayez." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">Clients</h1>
          <p className="mt-1 text-sm text-ink-500">Gérez votre carnet de clients</p>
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

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card xl:col-span-1">
          <h2 className="text-base font-semibold text-ink-900">{editingId ? "Modifier le client" : "Nouveau client"}</h2>
          <p className="mt-1 text-sm text-ink-500">Les champs marqués * sont obligatoires.</p>
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-700">Nom <span className="text-rose-500">*</span></span>
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} maxLength={160} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="Nom du client" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
              <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="email@exemple.com" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-700">Téléphone</span>
              <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} maxLength={40} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="+221 ..." />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink-700">Adresse</span>
              <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} maxLength={300} disabled={busy} className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:bg-ink-50" placeholder="Ville, Pays" />
            </label>
            <div className="flex gap-2">
              <button type="submit" disabled={busy} className="inline-flex flex-1 items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy ? "Enregistrement…" : editingId ? "Enregistrer" : "Ajouter le client"}</button>
              {editingId && <button type="button" onClick={reset} disabled={busy} className="rounded-xl border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50 disabled:opacity-50">Annuler</button>}
            </div>
          </form>
        </section>

        <div className="rounded-2xl border border-ink-100 bg-white shadow-card xl:col-span-2">
          <div className="flex flex-col gap-3 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink-900">Liste des clients</h2>
              <p className="text-sm text-ink-500">{filtered.length} client(s){filtered.length !== clients.length ? ` sur ${clients.length}` : ""}</p>
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-700 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100">
              <svg className="h-4 w-4 flex-none text-ink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un client..." className="w-full min-w-[180px] bg-transparent text-sm text-ink-700 placeholder:text-ink-400 outline-none sm:w-56" aria-label="Rechercher un client" />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink-100 text-xs uppercase tracking-wider text-ink-500">
                  <th className="px-5 py-3 font-semibold">Nom</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Téléphone</th>
                  <th className="px-5 py-3 font-semibold">Adresse</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-ink-50/50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{c.name.charAt(0).toUpperCase()}</div>
                        <span className="font-medium text-ink-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-600">{c.email ?? "—"}</td>
                    <td className="px-5 py-4 text-ink-600">{c.phone ?? "—"}</td>
                    <td className="px-5 py-4 text-ink-600">{c.address ?? "—"}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => onEdit(c)} disabled={busy} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-50">Modifier</button>
                        <button type="button" onClick={() => onArchive(c)} disabled={busy} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50">Archiver</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-ink-500">Aucun client ne correspond à votre recherche.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
