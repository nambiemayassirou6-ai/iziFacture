"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark, IconClose, IconMenu } from "./icons";
import { ButtonLink } from "./Button";
import { Container } from "./Container";

const navLinks = [
  { href: "#problemes", label: "Probl?mes" },
  { href: "#fonctionnalites", label: "Fonctionnalit?s" },
  { href: "#comment-ca-marche", label: "Comment ?a marche" },
  { href: "#temoignages", label: "T?moignages" },
  { href: "#tarifs", label: "Tarifs" },
];

export function Header({
  menuOpen,
  onMenuOpenChange,
}: {
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) onMenuOpenChange(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [menuOpen, onMenuOpenChange]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <Container>
        <nav
          aria-label="Navigation principale"
          className={`mx-auto flex items-center justify-between gap-4 rounded-full border px-3 py-2 transition-all duration-300 ease-spring sm:px-5 sm:py-2.5 ${
            menuOpen
              ? "border-ink-200 bg-white shadow-ambient"
              : scrolled
                ? "border-ink-200/80 bg-white/95 shadow-ambient backdrop-blur-md"
                : "border-white/60 bg-white/90 shadow-card backdrop-blur-sm"
          }`}
        >
          <Link
            href="#top"
            className="group flex items-center gap-2.5 rounded-full pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leaf-600"
            aria-label="iziFacture - accueil"
            onClick={() => onMenuOpenChange(false)}
          >
            <span className="relative inline-flex h-9 w-9 transition-transform duration-300 ease-spring group-hover:scale-105 group-hover:rotate-[-3deg] sm:h-10 sm:w-10">
              <BrandMark className="h-9 w-9 sm:h-10 sm:w-10" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-ink-950 sm:text-xl">
              iziFacture
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 font-body text-sm font-medium text-ink-600 transition-colors duration-200 hover:bg-leaf-50 hover:text-leaf-800"
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <a
              href="/login"
              className="hidden rounded-full px-4 py-2 font-body text-sm font-semibold text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950 md:inline-flex"
            >
              Se connecter
            </a>
            <ButtonLink href="/signup" variant="primary" size="md" className="hidden sm:inline-flex">
              Cr?er un compte
            </ButtonLink>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => onMenuOpenChange(!menuOpen)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 transition-all duration-200 hover:border-leaf-200 hover:bg-leaf-50 hover:text-leaf-800 active:scale-95 lg:hidden"
          >
            <span className={`transition-transform duration-300 ${menuOpen ? "rotate-90 scale-90" : "rotate-0"}`}>
              {menuOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
            </span>
          </button>
        </nav>

        <div
          id="mobile-nav"
          className={`grid transition-all duration-300 ease-spring lg:hidden ${
            menuOpen ? "mt-2 grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="rounded-3xl border border-ink-100 bg-white p-4 shadow-ambient sm:p-5">
              <div className="flex flex-col gap-1">
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => onMenuOpenChange(false)}
                    className="rounded-2xl px-4 py-3 font-body text-[15px] font-medium text-ink-800 transition-colors hover:bg-leaf-50 hover:text-leaf-800"
                  >
                    {l.label}
                  </a>
                ))}
              </div>
              <div className="mt-4 flex flex-col gap-2 border-t border-ink-100 pt-4">
                <a
                  href="/login"
                  onClick={() => onMenuOpenChange(false)}
                  className="inline-flex items-center justify-center rounded-full border border-ink-200 bg-white px-5 py-3 font-body text-sm font-semibold text-ink-800 transition-colors hover:bg-ink-50"
                >
                  Se connecter
                </a>
                <ButtonLink href="/signup" variant="primary" size="md" className="w-full">
                  Cr?er un compte gratuitement
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </header>
  );
}
