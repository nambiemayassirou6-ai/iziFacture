export const APP_CONFIG = {
  name: "iziFacture",
  locale: "fr-FR",
  // Devise par défaut (peut être XOF ou XAF selon pays de l'entreprise)
  defaultCurrency: "XOF" as const,
  // Taux TVA par défaut en points de base (1800 = 18.00%). Lu depuis la config, jamais hardcodé en UI.
  defaultTaxRateBp: 1800,
  defaultTaxLabel: "TVA",
  country: "SN",
} as const;

export type CurrencyCode = "XOF" | "XAF";

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, { label: string; decimals: 0 }> = {
  XOF: { label: "FCFA (XOF)", decimals: 0 },
  XAF: { label: "FCFA (XAF)", decimals: 0 },
};
