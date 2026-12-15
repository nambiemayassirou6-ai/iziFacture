import Link from "next/link";

const plans = [
  {
    name: "Plan Gratuit",
    price: "0 FCFA",
    period: "pour toujours",
    description: "Pour démarrer et tester iziFacture.",
    features: ["Jusqu'à 5 factures par mois", "1 utilisateur", "Gestion des clients", "Export PDF"],
    cta: "Plan actuel",
    href: "/parametres",
    highlighted: false,
  },
  {
    name: "Plan Pro",
    price: "5 000 FCFA",
    period: "par mois",
    description: "Pour les indépendants et petites équipes.",
    features: ["50 factures par mois", "Gestion des clients illimitée", "Export PDF", "Suivi des paiements", "Support prioritaire"],
    cta: "Choisir Pro",
    href: "mailto:support@izifacture.app?subject=Souscription%20Plan%20Pro%20iziFacture",
    highlighted: true,
  },
  {
    name: "Plan Illimité",
    price: "20 000 FCFA",
    period: "par mois",
    description: "Pour les entreprises qui facturent sans limite.",
    features: ["Factures illimitées", "Gestion des clients illimitée", "Export PDF", "Suivi des paiements", "Support prioritaire"],
    cta: "Choisir Illimité",
    href: "mailto:support@izifacture.app?subject=Souscription%20Plan%20Illimit%C3%A9%20iziFacture",
    highlighted: false,
  },
];

export default function AbonnementPage() {
  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Abonnement</h1>
        <p className="mt-1 text-sm text-ink-500">Choisissez le plan adapté à votre activité</p>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-brand-50 px-5 py-4 text-sm text-brand-900">
        <p className="font-semibold">Des offres simples, en FCFA.</p>
        <p className="mt-1 text-brand-800">Choisissez un plan selon votre volume de facturation. Vous pouvez changer d&apos;offre à tout moment.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <section
            key={plan.name}
            className={[
              "rounded-2xl border bg-white p-6 shadow-card flex flex-col",
              plan.highlighted ? "border-brand-300 ring-2 ring-brand-100" : "border-ink-100",
            ].join(" ")}
          >
            {plan.highlighted && (
              <span className="mb-3 inline-flex w-fit items-center rounded-full bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700">
                Recommandé
              </span>
            )}
            <h2 className="text-lg font-semibold text-ink-900">{plan.name}</h2>
            <p className="mt-1 text-sm text-ink-500">{plan.description}</p>
            <div className="mt-5">
              <span className="text-3xl font-bold tracking-tight text-ink-900">{plan.price}</span>
              <span className="ml-2 text-sm text-ink-500">{plan.period}</span>
            </div>
            <ul className="mt-5 space-y-3 text-sm text-ink-700 flex-1">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <svg className="mt-0.5 h-4 w-4 flex-none text-brand-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            {plan.highlighted ? (
              <a
                href={plan.href}
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                {plan.cta}
              </a>
            ) : plan.name === "Plan Gratuit" ? (
              <Link
                href={plan.href}
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
              >
                {plan.cta}
              </Link>
            ) : (
              <a
                href={plan.href}
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
              >
                {plan.cta}
              </a>
            )}
          </section>
        ))}
      </div>

      <p className="text-xs text-ink-500">
        Les paiements sont en FCFA (XOF/XAF). Pour activer une offre, contactez le support — l&apos;activation est manuelle pour le moment.
      </p>
    </div>
  );
}
