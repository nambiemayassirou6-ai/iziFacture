import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { IconBadge } from "./IconBadge";
import { IconBolt, IconChart, IconCheckCircle, IconContacts, IconPercent } from "./icons";

const features = [
  {
    icon: <IconBolt className="h-6 w-6" />,
    title: "Factures pro en quelques clics",
    text: "Créez une facture claire, avec votre logo et vos informations, prête à envoyer en PDF.",
    meta: "PDF propre et professionnel",
  },
  {
    icon: <IconPercent className="h-6 w-6" />,
    title: "TVA calculée automatiquement",
    text: "Saisissez vos montants en FCFA : iziFacture calcule le sous-total, la TVA et le total TTC sans erreur.",
    meta: "Montants en FCFA, calculs fiables",
  },
  {
    icon: <IconChart className="h-6 w-6" />,
    title: "Suivi des paiements en temps réel",
    text: "Voyez en un coup d'œil ce qui est payé, en attente ou en retard pour garder la main sur votre trésorerie.",
    meta: "Statuts clairs : payée, envoyée, en retard",
  },
  {
    icon: <IconContacts className="h-6 w-6" />,
    title: "Clients & historique centralisés",
    text: "Retrouvez vos clients, leurs coordonnées et l'historique de facturation au même endroit.",
    meta: "Tout votre carnet client, organisé",
  },
];

export function Features() {
  return (
    <section id="fonctionnalites" className="bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Fonctionnalités"
            title="Tout l'essentiel pour facturer sereinement."
            description="Une interface claire, pensée pour le quotidien des entrepreneurs et PME : rapide, fiable, et agréable à utiliser."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:mt-14">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={((i % 3) + 1) as 1 | 2 | 3}>
              <article className="group flex h-full flex-col justify-between rounded-3xl border border-ink-100 bg-white p-6 shadow-card transition-all duration-300 ease-spring hover:-translate-y-1 hover:border-leaf-100 hover:shadow-ambient sm:p-7">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <IconBadge icon={f.icon} tone="leaf" />
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-leaf-50 text-leaf-600 opacity-0 transition-all duration-300 group-hover:opacity-100 motion-reduce:opacity-100">
                      <IconCheckCircle className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink-950 sm:text-[1.35rem]">{f.title}</h3>
                  <p className="mt-3 font-body text-[15px] leading-7 text-ink-600">{f.text}</p>
                </div>
                <div className="mt-6 flex items-center gap-2 rounded-2xl bg-surface-muted px-4 py-3 ring-1 ring-ink-100/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" aria-hidden="true" />
                  <span className="font-body text-xs font-medium text-ink-600 sm:text-sm">{f.meta}</span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
