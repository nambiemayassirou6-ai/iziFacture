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
  return (
    <div id="top" className="min-h-screen bg-white font-body text-ink-900">
      <Header />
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
  );
}
