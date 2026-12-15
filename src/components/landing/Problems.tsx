import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { IconBadge } from "./IconBadge";
import { IconCalc, IconDoc, IconEyeOff } from "./icons";

const problems = [
  {
    tone: "rose" as const,
    icon: <IconDoc className="h-6 w-6" />,
    title: "Factures peu professionnelles",
    text: "Des modèles Word qui se décalent, des exports approximatifs… et une image qui ne rassure pas vos clients.",
  },
  {
    tone: "amber" as const,
    icon: <IconCalc className="h-6 w-6" />,
    title: "Calculs TVA manuels",
    text: "Une formule Excel fragile, un oubli sur la TVA, un arrondi en FCFA… et il faut refaire la facture en urgence.",
  },
  {
    tone: "leaf" as const,
    icon: <IconEyeOff className="h-6 w-6" />,
    title: "Suivi des paiements flou",
    text: "Difficile de savoir qui a payé, qui est en retard, et combien vous devez réellement encaisser ce mois-ci.",
  },
];

export function Problems() {
  return (
    <section id="problemes" className="border-y border-ink-100 bg-surface-muted/70 py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Le constat"
            title="Facturer ne devrait pas être un casse-tête."
            description="Chaque semaine, des entrepreneurs perdent du temps et de la crédibilité avec des outils qui ne sont pas faits pour la facturation."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 lg:mt-14">
          {problems.map((p, i) => (
            <Reveal key={p.title} delay={(i + 1) as 1 | 2 | 3}>
              <article className="group h-full rounded-3xl border border-ink-100 bg-white p-6 shadow-card transition-all duration-300 ease-spring hover:-translate-y-1 hover:shadow-ambient sm:p-7">
                <IconBadge icon={p.icon} tone={p.tone} />
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink-950">{p.title}</h3>
                <p className="mt-3 font-body text-[15px] leading-7 text-ink-600">{p.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
