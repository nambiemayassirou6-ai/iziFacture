import Link from "next/link";
import { Container } from "./Container";
import { BrandMark, IconInstagram, IconLinkedIn, IconX } from "./icons";

const productLinks = [
  { href: "#problemes", label: "Problèmes" },
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#comment-ca-marche", label: "Comment ça marche" },
  { href: "#tarifs", label: "Tarifs" },
];

const accountLinks = [
  { href: "/signup", label: "Créer un compte" },
  { href: "/login", label: "Se connecter" },
  { href: "/aide", label: "Aide & support" },
];

export function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-surface-muted/60">
      <Container className="py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link href="#top" className="inline-flex items-center gap-2.5">
              <BrandMark className="h-10 w-10" />
              <span className="font-display text-xl font-extrabold tracking-tight text-ink-950">iziFacture</span>
            </Link>
            <p className="mt-4 max-w-sm font-body text-sm leading-7 text-ink-600">
              La facturation simple et moderne pour les entrepreneurs en Afrique. Créez, envoyez et suivez vos factures en FCFA en toute confiance.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-500 transition-all hover:-translate-y-0.5 hover:border-leaf-200 hover:text-leaf-700">
                <IconLinkedIn className="h-4 w-4" />
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-500 transition-all hover:-translate-y-0.5 hover:border-leaf-200 hover:text-leaf-700">
                <IconX className="h-4 w-4" />
              </a>
              <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-500 transition-all hover:-translate-y-0.5 hover:border-leaf-200 hover:text-leaf-700">
                <IconInstagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">Produit</p>
            <ul className="mt-4 space-y-3">
              {productLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="font-body text-sm text-ink-700 transition-colors hover:text-leaf-700">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">Compte</p>
            <ul className="mt-4 space-y-3">
              {accountLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-body text-sm text-ink-700 transition-colors hover:text-leaf-700">{l.label}</Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-leaf-50 px-3 py-1.5 font-body text-xs font-medium text-leaf-800 ring-1 ring-leaf-100">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf-500" aria-hidden="true" />
              Fait avec fierté en Afrique
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-ink-200/70 pt-6 sm:flex-row sm:items-center">
          <p className="font-body text-sm text-ink-500">© {new Date().getFullYear()} iziFacture. Tous droits réservés.</p>
          <p className="font-body text-sm text-ink-500">Facturation FCFA • Simple • Sécurisée</p>
        </div>
      </Container>
    </footer>
  );
}
