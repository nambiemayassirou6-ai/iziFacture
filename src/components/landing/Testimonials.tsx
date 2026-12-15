import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const testimonials = [
  {
    quote:
      "Avant, je perdais un temps fou sur Excel. Avec iziFacture, mes factures partent en quelques minutes et mes clients reçoivent un PDF propre.",
    name: "Aminata Diop",
    role: "Fondatrice, Teranga Studio",
    city: "Dakar",
    initials: "AD",
    color: "bg-leaf-600",
  },
  {
    quote:
      "Le suivi des paiements a tout changé. Je sais exactement qui a réglé et qui relancer, sans fouiller dans mes messages.",
    name: "Kouadio Yao",
    role: "Gérant, IvoiriCom Digital",
    city: "Abidjan",
    initials: "KY",
    color: "bg-ink-900",
  },
  {
    quote:
      "Tout est en FCFA, la TVA se calcule toute seule et mes factures font enfin professionnelles. C'est simple et rassurant.",
    name: "Christian Mbarga",
    role: "Directeur, Wouri Conseil",
    city: "Douala",
    initials: "CM",
    color: "bg-leaf-800",
  },
];

export function Testimonials() {
  return (
    <section id="temoignages" className="bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Témoignages"
            title="Ils facturent déjà avec iziFacture."
            description="Des entrepreneurs qui ont simplifié leur facturation et gagné en crédibilité."
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 lg:mt-14">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i + 1) as 1 | 2 | 3}>
              <article className="flex h-full flex-col justify-between rounded-3xl border border-ink-100 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-ambient sm:p-7">
                <div>
                  <div className="mb-4 flex gap-1 text-leaf-500" aria-label="5 sur 5">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <svg key={k} viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                        <path d="M10 2.5l2.47 4.73 5.23.76-3.78 3.69.89 5.2L10 14.77l-4.81 2.11.89-5.2L2.3 7.99l5.23-.76L10 2.5Z" />
                      </svg>
                    ))}
                  </div>
                  <p className="font-body text-[15px] leading-7 text-ink-700">“{t.quote}”</p>
                </div>
                <div className="mt-6 flex items-center gap-3 border-t border-ink-100 pt-5">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-full ${t.color} font-display text-sm font-bold text-white`}>
                    {t.initials}
                  </div>
                  <div>
                    <p className="font-body text-sm font-semibold text-ink-950">{t.name}</p>
                    <p className="font-body text-xs text-ink-500">{t.role} • {t.city}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
