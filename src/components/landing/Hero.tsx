import Image from "next/image";
import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { HeroCta } from "./HeroCta";
import { IconCheckCircle } from "./icons";

const floating = [
  { label: "TVA 18%", className: "left-[4%] top-[18%] hidden md:flex animate-float" },
  { label: "FCFA", className: "right-[5%] top-[22%] hidden md:flex animate-float-slow" },
  { label: "Payée", className: "right-[8%] bottom-[18%] hidden lg:flex animate-float" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden hero-aura pb-14 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-20">
      <div className="pointer-events-none absolute inset-0 hero-photo-mask">
        <Image
          src="https://lh3.googleusercontent.com/aida/ALJJyrBbFxl766xc32bbMOL7hMKhvQIEZkhNP4GUY0Omem4WpOAFB4nR8otBFIVvM9uU31ztjgT6kBb1ab2r358b8NscP4yPuT5jsTozbLEJQOglb8hMn1asRbZlk2K5d1pTq-sCaRdv59oR6DJAzFz3wMPVY2DnH-4kVyBxrN7GdkKIcjNd2WepbhrdudTPQx4KNAv7HKfZoN7Hsy58-2WUn0qFKVJVVhYtcrPr-N3QovSaVgrE"
          alt=""
          fill
          priority
          className="object-cover opacity-20 scale-[1.04] blur-[3px]"
          sizes="100vw"
        />
      </div>

      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-35" viewBox="0 0 1440 900" fill="none" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-80 280C180 120 420 420 720 260C1020 100 1260 340 1520 180" stroke="#D1FAE5" strokeWidth="1.5" />
        <path d="M-40 620C240 480 510 740 840 540C1140 360 1320 580 1500 460" stroke="#6EE7B7" strokeWidth="1.2" />
        <circle cx="1220" cy="170" r="140" stroke="#D1FAE5" strokeWidth="1" strokeDasharray="4 6" />
      </svg>

      {floating.map((f) => (
        <div
          key={f.label}
          aria-hidden="true"
          className={`absolute z-10 items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 font-body text-sm font-semibold text-white shadow-soft backdrop-blur-sm ${f.className}`}
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-leaf-300/30 text-leaf-100">
            <IconCheckCircle className="h-3.5 w-3.5" />
          </span>
          {f.label}
        </div>
      ))}

      <Container className="relative flex flex-col items-center text-center">
        <Reveal className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-white shadow-soft backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-leaf-200 animate-pulse-soft" aria-hidden="true" />
          <span className="font-body text-xs font-semibold tracking-wide sm:text-sm">Facturation FCFA • TVA calculée automatiquement</span>
        </Reveal>

        <Reveal delay={1} className="mt-6 max-w-4xl sm:mt-8">
          <p className="font-display text-sm font-bold uppercase tracking-[0.28em] text-leaf-100/90 sm:text-base">iziFacture</p>
          <h1 className="mt-3 font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-white text-balance sm:text-5xl lg:text-[4.1rem] lg:leading-[1.05]">
            La facturation simple,{" "}
            <span className="relative inline-block text-leaf-100">
              pensée pour l&apos;Afrique.
              <span aria-hidden="true" className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-leaf-300/30 sm:-bottom-0.5 sm:h-3" />
            </span>
          </h1>
        </Reveal>

        <Reveal delay={2} className="mt-5 max-w-2xl sm:mt-6">
          <p className="font-body text-base leading-relaxed text-white/90 text-pretty sm:text-lg sm:leading-8">
            Créez des factures professionnelles en FCFA, calculez la TVA automatiquement et suivez chaque paiement client en temps réel — sans tableur, sans stress.
          </p>
        </Reveal>

        <Reveal delay={3} className="mt-8 sm:mt-10">
          <HeroCta />
        </Reveal>

        <Reveal delay={4} className="mt-10 w-full max-w-5xl sm:mt-14">
          <div className="rounded-2xl border border-white/40 bg-white/15 p-2 shadow-ambient-lg backdrop-blur-sm sm:rounded-3xl sm:p-3">
            <div className="overflow-hidden rounded-xl border border-ink-100/70 bg-white sm:rounded-2xl">
              <div className="flex items-center gap-2 border-b border-ink-100 bg-ink-50/80 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-300" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" aria-hidden="true" />
                <span className="ml-3 rounded-md bg-white px-3 py-1 font-body text-[11px] text-ink-400 ring-1 ring-ink-100">app.izifacture.com/dashboard</span>
              </div>
              <Image
                src="https://lh3.googleusercontent.com/aida/ALJJyrBeyYWmauQNWUEXAFMl8Ge-n8xEhFi8a21zcz4i0JzBuhcgMH154Xugsdi-fyR4rEzaWyb-S5dYMMGavhbJ5MW8QwqQmnpxZbA8wMNmNBjmf4M2N6ReC_3YrJnrb4CeC6XvNmC6_D9ZhG47t4N-tNGVO3msFz2AVzlhXkqmVxcOcQVwYaqQP6GRVgaZiomvUdtxQCQ4QhRmC_8d8GKYbj-kOOhsXtZN6v910Srf82OGZ1faRCwqOo2m7GY"
                alt="Aperçu du tableau de bord iziFacture : chiffre d'affaires, factures et suivi des paiements en FCFA"
                width={1600}
                height={960}
                className="block h-auto w-full"
                sizes="(max-width: 1024px) 100vw, 1100px"
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={4} className="mt-10 flex flex-col items-center gap-4 sm:mt-12">
          <p className="font-body text-sm text-ink-600">
            Adopté par des entrepreneurs, agences et PME à travers l&apos;Afrique
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 font-display text-sm font-bold text-ink-400 sm:gap-x-10 sm:text-base">
            <span>TerangaTech</span>
            <span className="text-leaf-300" aria-hidden="true">•</span>
            <span>LaguneStudio</span>
            <span className="text-leaf-300" aria-hidden="true">•</span>
            <span>WouriConseil</span>
            <span className="text-leaf-300" aria-hidden="true">•</span>
            <span>SahelLogistik</span>
            <span className="hidden text-leaf-300 sm:inline" aria-hidden="true">•</span>
            <span className="hidden sm:inline">KoraDesign</span>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
