/**
 * Calculs monétaires en entiers (FCFA, aucune décimale).
 * Règle d'arrondi TVA: half-up.
 *   tax = floor((subtotal * rateBp + 5000) / 10000)
 * où rateBp est en points de base (1800 = 18.00%, 1925 = 19.25%).
 */

export function calcLineTotal(quantity: number, unitPrice: number): number {
  if (!Number.isInteger(quantity) || !Number.isInteger(unitPrice)) {
    throw new Error("quantity and unitPrice must be integers");
  }
  if (quantity <= 0) throw new Error("quantity must be > 0");
  if (unitPrice < 0) throw new Error("unitPrice must be >= 0");
  return quantity * unitPrice;
}

export function calcSubtotal(lineTotals: number[]): number {
  return lineTotals.reduce((sum, v) => sum + v, 0);
}

export function calcTaxAmount(subtotal: number, taxRateBp: number): number {
  if (!Number.isInteger(subtotal) || subtotal < 0) throw new Error("subtotal must be a non-negative integer");
  if (!Number.isInteger(taxRateBp) || taxRateBp < 0 || taxRateBp > 10000) {
    throw new Error("taxRateBp must be an integer between 0 and 10000");
  }
  // Half-up rounding on integer FCFA.
  return Math.floor((subtotal * taxRateBp + 5000) / 10000);
}

export function calcTotal(subtotal: number, taxAmount: number): number {
  return subtotal + taxAmount;
}

export function calcBalanceDue(total: number, amountPaid: number): number {
  const balance = total - amountPaid;
  if (balance < 0) return 0;
  return balance;
}

export function formatTaxRate(rateBp: number): string {
  // Affiche 18 ou 19,25 selon le taux réel (jamais hardcodé côté UI).
  const value = rateBp / 100;
  const isInt = Number.isInteger(value);
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: isInt ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}
