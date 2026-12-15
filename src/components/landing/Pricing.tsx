import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { ButtonLink } from "./Button";
import { IconCheckCircle } from "./icons";

const plans = [
  {
    name: "Gratuit",
    price: "0 FCFA",
    period: "/ mois",
    description: "Pour démarrer et tester en douceur.",
    features: ["5 factures / mois", "1 utilisateur", "TVA automatique & export PDF", "Gestion de clients"],
    cta: "Commencer gratuitement",
    href: "/signup",
    featured: false,
  },
  {
    name: "Pro",
    price: "5 000 FCFA",
    period: "/ mois",
    description: "Pour les entrepreneurs qui facturent régulièrement.",
    features: ["50 factures / mois", "Suivi des paiements en temps réel", "Gestion de clients illimitée", "Logo personnalisé & support prioritaire"],
    cta: "Choisir le plan Pro",
    href: "/signup?plan=pro",
    featured: true,
  },
  {
    name: "Illimitée",
    price: "20 000 FCFA",
    period: "/ mois",
    description: "Pour les équipes et les volumes élevés.",
    features: ["Factures illimitées", "Tout le plan Pro inclus", "Multi-utilisateurs", "Accompagnement prioritaire"],
    cta: "Choisir Illimitée",
    href: "/signup?plan=illimitee",
    featured: false,
  },
];

export function Pricing() {
  return (
    <section id="tarifs" className="border-y border-ink-100 bg-surface-muted/70 py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Tarifs"
            title="Un prix simple, adapté à votre activité."
            description="Commencez gratuitement, puis évoluez quand votre business grandit. Sans surprise."
          />
        </Reveal>

        <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-5 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={(i + 1) as 1 | 2 | 3} className="h-full">
              <article
                className={`relative flex h-full flex-col rounded-3xl border p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-ambient sm:p-7 ${
                  p.featured
                    ? "border-leaf-500 bg-white ring-1 ring-leaf-500 lg:scale-[1.02]"
                    : "border-ink-100 bg-white"
                }`}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-6 inline-flex items-center rounded-full bg-leaf-600 px-3 py-1 font-body text-[11px] font-bold uppercase tracking-wider text-white shadow-glow">
                    Le plus populaire
                  </span>
                )}
                <div>
                  <h3 className="font-display text-xl font-bold text-ink-950">{p.name}</h3>
                  <p className="mt-1 font-body text-sm text-ink-500">{p.description}</p>
                  <div className="mt-6 flex items-end gap-1.5">
                    <span className={`font-display text-3xl font-extrabold tracking-tight ${p.featured ? "text-leaf-700" : "text-ink-950"}`}>
                      {p.price}
                    </span>
                    <span className="mb-1 font-body text-sm text-ink-500">{p.period}</span>
                  </div>
                </div>

                <ul className="mt-6 flex flex-1 flex-col gap-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 font-body text-sm text-ink-700">
                      <IconCheckCircle className={`mt-0.5 h-5 w-5 flex-none ${p.featured ? "text-leaf-600" : "text-leaf-600"}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <ButtonLink
                    href={p.href}
                    variant={p.featured ? "primary" : "outline"}
                    size="md"
                    className="w-full"
                    shimmer={p.featured}
                  >
                    {p.cta}
                  </ButtonLink>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 text-center">
          <p className="font-body text-sm text-ink-500">Tous les montants sont en FCFA. Vous pourrez changer de plan à tout moment.</p>
        </Reveal>
      </Container>
    </section>
  );
}
