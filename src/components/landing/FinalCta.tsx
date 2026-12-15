import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { ButtonLink } from "./Button";
import { IconArrowRight } from "./icons";

export function FinalCta() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">
      <Container>
        <Reveal>
          <div className="cta-aura relative overflow-hidden rounded-3xl px-6 py-12 text-center shadow-ambient-lg sm:px-10 sm:py-16 lg:py-20">
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-leaf-300/20 blur-3xl" aria-hidden="true" />
            <div className="relative mx-auto flex max-w-3xl flex-col items-center">
              <p className="font-body text-sm font-semibold uppercase tracking-[0.18em] text-leaf-100/90">Prêt à vous lancer ?</p>
              <h2 className="mt-4 font-display text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-white text-balance sm:text-4xl lg:text-5xl">
                Rejoignez les entrepreneurs qui facturent comme des pros.
              </h2>
              <p className="mt-5 max-w-xl font-body text-base leading-relaxed text-white/85 text-pretty sm:text-lg">
                Créez votre compte gratuitement et envoyez votre première facture en FCFA dès aujourd&apos;hui.
              </p>
              <div className="mt-8">
                <ButtonLink href="/signup" variant="inverse" size="lg" shimmer className="min-w-[260px]">
                  <span>Créer mon compte gratuit</span>
                  <IconArrowRight className="h-5 w-5 transition-transform duration-300 ease-spring group-hover:translate-x-1.5" />
                </ButtonLink>
              </div>
              <p className="mt-4 font-body text-sm text-white/75">Sans carte bancaire • Configuration en 2 minutes</p>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
