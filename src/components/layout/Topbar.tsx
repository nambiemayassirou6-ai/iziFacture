"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const titles: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Tableau de bord", subtitle: "Vue d'ensemble de votre activité" },
  "/factures": { title: "Factures", subtitle: "Gérez et suivez vos factures" },
  "/factures/nouvelle": { title: "Créer une facture", subtitle: "Renseignez les informations de la facture" },
  "/clients": { title: "Clients", subtitle: "Gérez votre carnet de clients" },
  "/parametres": { title: "Paramètres", subtitle: "Configuration de votre entreprise" },
  "/aide": { title: "Aide & support", subtitle: "Trouvez de l'aide et contactez le support" },
  "/abonnement": { title: "Abonnement", subtitle: "Choisissez le plan adapté à votre activité" },
  "/compte": { title: "Mon compte", subtitle: "Informations de votre compte" },
  "/notifications": { title: "Notifications", subtitle: "Toutes vos notifications" },
};

function getTitle(pathname: string) {
  if (titles[pathname]) return titles[pathname];
  if (pathname.startsWith("/factures/") && pathname.endsWith("/modifier"))
    return { title: "Modifier la facture", subtitle: "Mettez à jour les informations du brouillon" };
  if (pathname.startsWith("/factures/") && pathname.endsWith("/supprimer"))
    return { title: "Supprimer la facture", subtitle: "Confirmez la suppression du brouillon" };
  if (pathname.startsWith("/factures/") && pathname.endsWith("/imprimer"))
    return { title: "Impression facture", subtitle: "Aperçu PDF de la facture" };
  if (pathname.startsWith("/factures/"))
    return { title: "Détail de la facture", subtitle: "Consultez et gérez cette facture" };
  return { title: "iziFacture", subtitle: "" };
}

export function Topbar({ userInitial }: { userInitial: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { title, subtitle } = getTitle(pathname);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  // Raccourci Ctrl+K / Cmd+K pour focus la recherche.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/factures?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="hidden border-b border-ink-100/80 bg-surface/80 backdrop-blur-md lg:block">
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-8">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink-900">{title}</h1>
          <p className="text-sm text-ink-500">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <form
            onSubmit={onSubmit}
            className="hidden items-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm shadow-sm transition focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100 lg:flex"
            role="search"
          >
            <svg className="h-4 w-4 flex-none text-ink-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              name="q"
              placeholder="Rechercher un client, une facture..."
              aria-label="Rechercher"
              className="w-44 bg-transparent text-sm text-ink-700 placeholder:text-ink-400 outline-none xl:w-56"
            />
            <kbd className="hidden rounded border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-[10px] font-medium text-ink-400 sm:inline-block">Ctrl K</kbd>
          </form>
          <div className="hidden text-right md:block">
            <p className="text-xs font-medium capitalize text-ink-500">{today}</p>
          </div>
          <Link
            href="/notifications"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-500 shadow-sm hover:bg-ink-50 hover:text-ink-700"
            aria-label="Notifications"
            title="Notifications"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </Link>
          <Link href="/compte" className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white shadow-sm hover:bg-brand-700" title="Mon compte">
            {userInitial}
          </Link>
        </div>
      </div>
    </header>
  );
}
