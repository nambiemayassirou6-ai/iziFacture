import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  tone?: "dark" | "light";
}) {
  const center = align === "center";
  const isLight = tone === "light";
  return (
    <div className={`${center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} `}>
      {eyebrow && (
        <p className={`mb-3 inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-[0.18em] ${isLight ? "text-leaf-200" : "text-leaf-700"}`}>
          <span className={`h-px w-6 ${isLight ? "bg-leaf-300/70" : "bg-leaf-600/50"}`} aria-hidden="true" />
          {eyebrow}
          <span className={`h-px w-6 ${isLight ? "bg-leaf-300/70" : "bg-leaf-600/50"}`} aria-hidden="true" />
        </p>
      )}
      <h2 className={`font-display text-[1.75rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1] ${isLight ? "text-white" : "text-ink-950"}`}>
        {title}
      </h2>
      {description && (
        <p className={`mt-4 font-body text-base leading-relaxed text-pretty sm:text-lg ${isLight ? "text-white/85" : "text-ink-600"}`}>
          {description}
        </p>
      )}
    </div>
  );
}
