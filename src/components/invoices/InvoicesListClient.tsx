"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatDate, formatMoney } from "@/lib/format";
import type { InvoiceStatus, InvoiceWithTotals } from "@/types/domain";

type FilterKey = "all" | "paid" | "sent" | "overdue" | "draft";

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "Toutes" },
  { key: "paid", label: "Payées" },
  { key: "sent", label: "Envoyées" },
  { key: "overdue", label: "En retard" },
  { key: "draft", label: "Brouillons" },
];

function matchesStatus(status: InvoiceStatus, filter: FilterKey): boolean {
  if (filter === "all") return true;
  return status === filter;
}

function RowActions({ inv }: { inv: InvoiceWithTotals }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const r = btnRef.current?.getBoundingClientRect();
    if (r) {
      const menuWidth = 180;
      const left = Math.max(8, Math.min(r.right - menuWidth, window.innerWidth - menuWidth - 8));
      setPos({ top: r.bottom + 6, left });
    }
    setOpen(true);
  };

  return (
    <div className="relative inline-flex">
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Actions pour la facture ${inv.number ?? "brouillon"}`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 hover:bg-ink-50 hover:text-ink-900"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>

      {open && pos && (
        <div
          ref={menuRef}
          role="menu"
          className="fixed z-50 w-[180px] rounded-xl border border-ink-100 bg-white p-1.5 shadow-lg"
          style={{ top: pos.top, left: pos.left }}
        >
          <Link
            href={`/factures/${inv.id}`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50"
          >
            <svg className="h-4 w-4 text-ink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
            Ouvrir
          </Link>
          <a
            href={`/api/factures/${inv.id}/pdf`}
            target="_blank"
            rel="noopener noreferrer"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50"
          >
            <svg className="h-4 w-4 text-ink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6M9 15h6M9 18h6" />
            </svg>
            Télécharger PDF
          </a>
          {inv.status === "draft" && (
            <>
              <div className="my-1 h-px bg-ink-100" />
              <Link
                href={`/factures/${inv.id}/supprimer`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-700 hover:bg-rose-50"
              >
                <svg className="h-4 w-4 text-rose-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                </svg>
                Supprimer
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function InvoicesListClient({ invoices }: { invoices: InvoiceWithTotals[] }) {
  const searchParams = useSearchParams();
  const qParam = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(qParam);
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  // La recherche globale (topbar) pousse `/factures?q=...` : synchroniser la saisie
  // même quand on est déjà sur la liste (pas de remontage du composant).
  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (!matchesStatus(inv.displayStatus, activeFilter)) return false;
      if (!q) return true;
      const hay = [
        inv.number ?? "",
        inv.client?.name ?? "",
        inv.client?.email ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [invoices, query, activeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-900">Factures</h1>
          <p className="mt-1 text-sm text-ink-500">Gérez et suivez vos factures</p>
        </div>
        <Link href="/factures/nouvelle" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700">
          Nouvelle facture
        </Link>
      </div>

      <div className="rounded-2xl border border-ink-100 bg-white shadow-card">
        <div className="flex flex-col gap-3 border-b border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((f) => {
              const active = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setActiveFilter(f.key)}
                  className={[
                    "rounded-lg px-3 py-1.5 text-sm font-medium transition",
                    active ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900",
                  ].join(" ")}
                  aria-pressed={active}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm text-ink-700 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100">
            <svg className="h-4 w-4 flex-none text-ink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un client..."
              className="w-full min-w-[180px] bg-transparent text-sm text-ink-700 placeholder:text-ink-400 outline-none sm:w-56"
              aria-label="Rechercher un client"
            />
          </label>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-xs uppercase tracking-wider text-ink-500">
                <th className="px-5 py-3 font-semibold">N° Facture</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Émission</th>
                <th className="px-5 py-3 font-semibold">Échéance</th>
                <th className="px-5 py-3 font-semibold">Montant TTC</th>
                <th className="px-5 py-3 font-semibold">Solde dû</th>
                <th className="px-5 py-3 font-semibold">Statut</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-ink-50/50">
                  <td className="px-5 py-4 font-medium text-ink-900">
                    {inv.number ?? <span className="italic text-ink-400">Brouillon</span>}
                  </td>
                  <td className="px-5 py-4 text-ink-700">{inv.client?.name ?? "-"}</td>
                  <td className="px-5 py-4 text-ink-600">{formatDate(inv.issueDate)}</td>
                  <td className="px-5 py-4 text-ink-600">{formatDate(inv.dueDate)}</td>
                  <td className="px-5 py-4 font-medium text-ink-900">{formatMoney(inv.total, inv.currency)}</td>
                  <td className="px-5 py-4 text-ink-700">{formatMoney(inv.balanceDue, inv.currency)}</td>
                  <td className="px-5 py-4"><StatusBadge status={inv.displayStatus} /></td>
                  <td className="px-5 py-4 text-right">
                    <RowActions inv={inv} />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-sm text-ink-500">
                    Aucune facture ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-ink-100 px-5 py-4 text-sm text-ink-500">
          <span>{filtered.length} facture(s){filtered.length !== invoices.length ? ` sur ${invoices.length}` : ""}</span>
          <span className="text-xs text-ink-400">Données synchronisées</span>
        </div>
      </div>
    </div>
  );
}
