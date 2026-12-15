import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { IconEditDoc, IconSend, IconUserPlus } from "./icons";

const steps = [
  {
    number: "01",
    icon: <IconUserPlus className="h-6 w-6" />,
    title: "Créez votre compte",
    text: "Inscrivez-vous en quelques secondes et configurez votre entreprise (nom, logo, devise FCFA).",
  },
  {
    number: "02",
    icon: <IconEditDoc className="h-6 w-6" />,
    title: "Éditez votre facture",
    text: "Ajoutez votre client et vos lignes : la TVA et le total se calculent automatiquement.",
  },
  {
    number: "03",
    icon: <IconSend className="h-6 w-6" />,
    title: "Envoyez et suivez",
    text: "Partagez la facture en PDF et suivez le paiement jusqu'à l'encaissement, en toute clarté.",
  },
];

export function HowItWorks() {
  return (
    <section id="comment-ca-marche" className="border-y border-ink-100 bg-surface-muted/70 py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Comment ça marche"
            title="De l'inscription à l'encaissement, en 3 étapes."
            description="Un parcours simple, pensé pour aller vite sans sacrifier le professionnalisme."
          />
        </Reveal>

        <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14 lg:gap-8">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden h-px bg-gradient-to-r from-transparent via-leaf-200 to-transparent md:block" aria-hidden="true" />
          {steps.map((s, i) => (
            <Reveal key={s.number} delay={(i + 1) as 1 | 2 | 3}>
              <article className="relative flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-ambient sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-leaf-600 font-display text-sm font-extrabold text-white shadow-glow">
                    {s.number}
                  </span>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-leaf-50 text-leaf-700 ring-1 ring-leaf-100">
                    {s.icon}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-ink-950">{s.title}</h3>
                <p className="mt-3 font-body text-[15px] leading-7 text-ink-600">{s.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
