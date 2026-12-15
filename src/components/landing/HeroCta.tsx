import { IconArrowRight, IconShield } from "./icons";
import { ButtonLink } from "./Button";

export function HeroCta() {
  return (
    <div className="flex flex-col items-center gap-4">
      <ButtonLink
        href="/signup"
        variant="inverse"
        size="lg"
        shimmer
        className="min-w-[260px] shadow-ambient-lg ring-1 ring-white/10 after:pointer-events-none"
      >
        <span>Créer ma première facture</span>
        <IconArrowRight className="h-5 w-5 transition-transform duration-300 ease-spring group-hover:translate-x-1.5" />
      </ButtonLink>
      <p className="flex items-center gap-2 font-body text-xs text-white/80 sm:text-sm">
        <IconShield className="h-4 w-4 text-leaf-200" />
        <span>Gratuit • Sans carte bancaire • Données sécurisées</span>
      </p>
    </div>
  );
}
