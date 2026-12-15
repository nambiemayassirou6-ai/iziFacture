import type { ReactNode } from "react";

type Tone = "rose" | "amber" | "leaf" | "ink";

const tones: Record<Tone, string> = {
  rose: "bg-rose-50 text-rose-600 ring-rose-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  leaf: "bg-leaf-50 text-leaf-700 ring-leaf-100",
  ink: "bg-ink-100 text-ink-700 ring-ink-200",
};

export function IconBadge({ icon, tone = "leaf" }: { icon: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${tones[tone]}`}>
      <span className="h-6 w-6 [&>svg]:h-6 [&>svg]:w-6">{icon}</span>
    </span>
  );
}
