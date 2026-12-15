import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "inverse" | "outline" | "ghost";
type Size = "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full font-body font-semibold transition-all duration-200 ease-spring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary:
    "bg-leaf-600 text-white shadow-glow hover:-translate-y-0.5 hover:bg-leaf-500 hover:shadow-ambient active:translate-y-0",
  inverse:
    "bg-ink-900 text-white shadow-ambient hover:-translate-y-0.5 hover:bg-ink-800 hover:shadow-ambient-lg active:translate-y-0",
  outline:
    "border border-ink-200 bg-white/80 text-ink-800 hover:-translate-y-0.5 hover:border-leaf-300 hover:bg-leaf-50 hover:text-leaf-800 active:translate-y-0",
  ghost:
    "text-ink-700 hover:bg-leaf-50 hover:text-leaf-800",
};

const sizes: Record<Size, string> = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-[15px] sm:px-8 sm:text-base",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  shimmer = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  shimmer?: boolean;
}) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
      {shimmer && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
        >
          <span className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/25 opacity-0 transition-opacity duration-200 group-hover:animate-shimmer group-hover:opacity-100" />
        </span>
      )}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Link>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
