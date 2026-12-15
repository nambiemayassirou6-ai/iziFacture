/**
 * Traduction des erreurs PostgreSQL / RPC en messages utilisateur.
 * On ne renvoie jamais le détail SQL au client (fuite d'information).
 */
const MESSAGES: Record<string, string> = {
  "authentication required": "Session expirée. Reconnectez-vous.",
  "organization required": "Créez d'abord votre entreprise.",
  "organization already exists for this user": "Vous avez déjà une entreprise.",
  forbidden: "Action non autorisée avec votre rôle.",
  "invalid client": "Le client sélectionné est invalide.",
  "invalid dates": "Les dates de la facture sont invalides.",
  "invalid items": "Les lignes de facture sont invalides.",
  "invalid items count": "Ajoutez entre 1 et 100 lignes.",
  "invalid item description": "Chaque ligne doit avoir une description valide.",
  "invalid item numbers": "Quantités et prix doivent être des nombres entiers.",
  "invalid quantity": "La quantité doit être un entier entre 1 et 100 000.",
  "invalid unit price": "Le prix unitaire doit être un entier positif.",
  "notes too long": "Les notes sont trop longues (1000 caractères max).",
  "invoice not found": "Facture introuvable.",
  "invoice is locked": "Cette facture n'est plus modifiable.",
  "sent/paid invoice is locked": "Cette facture est verrouillée.",
  "invoice already sent": "Cette facture est déjà envoyée.",
  "invoice has no items": "La facture doit contenir au moins une ligne.",
  "only draft invoices can be deleted": "Seuls les brouillons peuvent être supprimés.",
  "invalid status transition": "Changement de statut non autorisé.",
  "paid invoice cannot change status": "Une facture payée ne peut plus changer de statut.",
  "draft cannot become paid directly": "Un brouillon ne peut pas être marqué payé directement.",
  "invoice items are locked when invoice is not draft": "Les lignes sont verrouillées.",
  "invalid payment amount": "Le montant du paiement est invalide.",
  "payment exceeds balance": "Le paiement dépasse le solde restant dû.",
  "reference too long": "La référence est trop longue (120 caractères max).",
  "note too long": "La note est trop longue (500 caractères max).",
  "client not found": "Client introuvable.",
  "client has invoices": "Ce client a des factures : il ne peut pas être archivé.",
  "invalid client name": "Le nom du client est invalide.",
  "invalid client email": "L'email du client est invalide.",
  "phone too long": "Le téléphone est trop long (40 caractères max).",
  "address too long": "L'adresse est trop longue (500 caractères max).",
  "invalid organization name": "Le nom de l'entreprise est invalide.",
  "invalid country code": "Le code pays est invalide.",
  "invalid currency": "La devise est invalide.",
  "invalid tax rate": "Le taux de taxe est invalide.",
  "tax id too long": "L'identifiant fiscal est trop long (60 caractères max).",
};

export function toFrenchDbError(raw: string | null | undefined): string {
  if (!raw) return "Une erreur est survenue. Réessayez.";
  const normalized = raw.trim();
  const exact = MESSAGES[normalized.toLowerCase()];
  if (exact) return exact;
  // Certaines erreurs peuvent être préfixées / suffixées par le driver.
  const key = Object.keys(MESSAGES).find((k) => normalized.toLowerCase().includes(k));
  if (key) return MESSAGES[key] ?? "Une erreur est survenue. Réessayez.";
  return "Une erreur est survenue. Réessayez.";
}
