"use client";

import { useEffect, useState } from "react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Problems } from "./Problems";
import { Features } from "./Features";
import { HowItWorks } from "./HowItWorks";
import { Testimonials } from "./Testimonials";
import { Pricing } from "./Pricing";
import { FinalCta } from "./FinalCta";
import { Footer } from "./Footer";

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const { body, documentElement } = document;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverflow = documentElement.style.overflow;
    body.style.overflow = "hidden";
    documentElement.style.overflow = "hidden";
    return () => {
      body.style.overflow = prevBodyOverflow;
      documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [menuOpen]);

  return (
    <div id="top" className="min-h-screen bg-white font-body text-ink-900">
      <Header menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} />
      <div
        aria-hidden={menuOpen}
        className={`transition-[filter] duration-300 ease-out ${
          menuOpen ? "pointer-events-none select-none blur-[6px] brightness-[0.98]" : "blur-0"
        }`}
      >
        <main className="flex-1">
          <Hero />
          <Problems />
          <Features />
          <HowItWorks />
          <Testimonials />
          <Pricing />
          <FinalCta />
        </main>
        <Footer />
      </div>
      {menuOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-40 cursor-default bg-ink-950/10 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </div>
  );
}
