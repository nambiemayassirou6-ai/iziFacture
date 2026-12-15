import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Mulish, Instrument_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Mulish({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["700", "800"],
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "iziFacture ? Facturation simple en FCFA",
    template: "%s | iziFacture",
  },
  description:
    "Cr?ez des factures professionnelles en FCFA, calculez la TVA automatiquement et suivez vos paiements clients en temps r?el. Simple, moderne, pens? pour l'Afrique.",
  applicationName: "iziFacture",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="scroll-smooth">
      <body
        className={`${sans.variable} ${display.variable} ${body.variable} min-h-screen bg-surface text-ink-900 antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
