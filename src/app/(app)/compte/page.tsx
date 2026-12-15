import Link from "next/link";
import { requireOrg } from "@/server/auth";

const planLabels: Record<string, string> = {
  free: "Plan Gratuit",
  pro: "Plan Pro",
  business: "Plan Business",
};

export default async function ComptePage() {
  const session = await requireOrg();
  const name = session.user.fullName ?? session.user.email ?? session.org.name;
  const email = session.user.email ?? "—";

  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Mon compte</h1>
        <p className="mt-1 text-sm text-ink-500">Informations de votre compte</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card lg:col-span-2">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base font-semibold text-ink-900">{name}</h2>
              <p className="text-sm text-ink-500">{email}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-muted p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-500">Nom</dt>
              <dd className="mt-1 text-sm font-medium text-ink-900">{name}</dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-500">Email</dt>
              <dd className="mt-1 text-sm font-medium text-ink-900 break-all">{email}</dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-500">Plan d&apos;abonnement</dt>
              <dd className="mt-1 text-sm font-medium text-ink-900">{planLabels[session.org.plan] ?? "Plan Gratuit"}</dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-500">Entreprise</dt>
              <dd className="mt-1 text-sm font-medium text-ink-900">{session.org.name}</dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-4">
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-500">Rôle</dt>
              <dd className="mt-1 text-sm font-medium text-ink-900 capitalize">{session.role}</dd>
            </div>
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Abonnement</h2>
            <p className="mt-1 text-sm text-ink-500">Gérez votre offre iziFacture.</p>
            <div className="mt-4 rounded-xl bg-surface-muted p-4">
              <p className="text-sm font-medium text-ink-900">{planLabels[session.org.plan] ?? "Plan Gratuit"}</p>
              <p className="mt-1 text-xs text-ink-500">Facturation en FCFA (XOF/XAF).</p>
            </div>
            <Link href="/abonnement" className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Voir les offres
            </Link>
          </section>
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Paramètres</h2>
            <p className="mt-1 text-sm text-ink-500">Modifiez les informations de votre entreprise.</p>
            <Link href="/parametres" className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50">
              Ouvrir les paramètres
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
