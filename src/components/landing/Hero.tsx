import { Container } from "./Container";
import { Reveal } from "./Reveal";
import { HeroCta } from "./HeroCta";
import { IconCheckCircle } from "./icons";

const floating = [
  { label: "TVA 18%", className: "left-[4%] top-[18%] hidden md:flex animate-float" },
  { label: "FCFA", className: "right-[5%] top-[22%] hidden md:flex animate-float-slow" },
  { label: "Payée", className: "right-[8%] bottom-[18%] hidden lg:flex animate-float" },
];

const stats = [
  { label: "Chiffre d'affaires", value: "1 250 000 F", tone: "text-ink-900" },
  { label: "Encaissé", value: "890 000 F", tone: "text-emerald-700" },
  { label: "En attente", value: "360 000 F", tone: "text-amber-600" },
];

const rows = [
  { num: "FAC-2026-012", client: "Teranga Studio", amount: "295 000 F", status: "Payée", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  { num: "FAC-2026-011", client: "Wouri Conseil", amount: "150 000 F", status: "Envoyée", cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  { num: "FAC-2026-010", client: "Kora Design", amount: "480 000 F", status: "En retard", cls: "bg-rose-50 text-rose-700 ring-rose-200" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden hero-aura pb-14 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-20">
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
                <span className="ml-3 truncate rounded-md bg-white px-3 py-1 font-body text-[11px] text-ink-400 ring-1 ring-ink-100">app.izifacture.com/dashboard</span>
              </div>

              <div className="bg-surface-muted/60 p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-lg font-extrabold tracking-tight text-ink-950 sm:text-xl">Tableau de bord</p>
                    <p className="mt-1 font-body text-sm text-ink-500">Vue d&apos;ensemble de votre activité</p>
                  </div>
                  <div className="inline-flex w-fit items-center gap-2 rounded-full bg-leaf-600 px-4 py-2 font-body text-sm font-semibold text-white shadow-glow">
                    <span className="text-base leading-none">+</span>
                    <span>Nouvelle facture</span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                  {stats.map((s) => (
                    <div key={s.label} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
                      <p className="font-body text-xs font-medium text-ink-500">{s.label}</p>
                      <p className={`mt-2 font-display text-xl font-extrabold tracking-tight ${s.tone} sm:text-2xl`}>{s.value}</p>
                      <p className="mt-2 font-body text-[11px] text-ink-400">Mise à jour en temps réel</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card">
                  <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 sm:px-5">
                    <p className="font-body text-sm font-semibold text-ink-900">Factures récentes</p>
                    <p className="font-body text-xs font-medium text-leaf-700">Voir tout</p>
                  </div>
                  <div className="divide-y divide-ink-100">
                    {rows.map((r) => (
                      <div key={r.num} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="min-w-0">
                          <p className="font-body text-sm font-semibold text-ink-900">{r.num}</p>
                          <p className="truncate font-body text-xs text-ink-500">{r.client}</p>
                        </div>
                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <p className="font-body text-sm font-semibold tabular-nums text-ink-800">{r.amount}</p>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-body text-[11px] font-semibold ring-1 ${r.cls}`}>
                            {r.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 font-body text-xs text-white/75">Aperçu de l&apos;interface iziFacture</p>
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
