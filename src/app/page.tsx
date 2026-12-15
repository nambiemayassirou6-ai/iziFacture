import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "iziFacture — Facturation simple et moderne en FCFA",
  description:
    "Créez des factures professionnelles en FCFA, calculez la TVA automatiquement et suivez vos paiements clients en temps réel. Gratuit pour démarrer.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <LandingPage />;
}
