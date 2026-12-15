import Link from "next/link";

export default function AidePage() {
  return (
    <div className="space-y-6">
      <div className="lg:hidden">
        <h1 className="text-2xl font-bold tracking-tight text-ink-900">Aide &amp; support</h1>
        <p className="mt-1 text-sm text-ink-500">Trouvez de l&apos;aide et contactez le support</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="text-base font-semibold text-ink-900">Questions fréquentes</h2>
          <p className="mt-1 text-sm text-ink-500">Les réponses aux questions les plus courantes.</p>
          <div className="mt-5 space-y-4">
            <details className="group rounded-xl border border-ink-100 bg-surface-muted px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink-900 flex items-center justify-between gap-3">
                <span>Comment créer une facture ?</span>
                <span className="text-ink-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2 text-sm text-ink-600">Allez dans <span className="font-medium">Factures</span> puis cliquez sur <span className="font-medium">Nouvelle facture</span>. Renseignez le client, les lignes et enregistrez en brouillon ou envoyez directement.</p>
            </details>
            <details className="group rounded-xl border border-ink-100 bg-surface-muted px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink-900 flex items-center justify-between gap-3">
                <span>Puis-je modifier une facture envoyée ?</span>
                <span className="text-ink-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2 text-sm text-ink-600">Non. Une facture envoyée ou payée est verrouillée pour garantir l&apos;intégrité comptable. Seuls les brouillons peuvent être modifiés ou supprimés.</p>
            </details>
            <details className="group rounded-xl border border-ink-100 bg-surface-muted px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink-900 flex items-center justify-between gap-3">
                <span>Comment enregistrer un paiement ?</span>
                <span className="text-ink-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2 text-sm text-ink-600">Ouvrez une facture envoyée, puis utilisez la section <span className="font-medium">Enregistrer un paiement</span> en indiquant le montant et le mode de paiement.</p>
            </details>
            <details className="group rounded-xl border border-ink-100 bg-surface-muted px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink-900 flex items-center justify-between gap-3">
                <span>Comment télécharger une facture en PDF ?</span>
                <span className="text-ink-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2 text-sm text-ink-600">Depuis la liste des factures ou le détail d&apos;une facture, cliquez sur <span className="font-medium">PDF</span>. Une page d&apos;aperçu s&apos;ouvre avec un bouton pour télécharger/imprimer en PDF.</p>
            </details>
            <details className="group rounded-xl border border-ink-100 bg-surface-muted px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink-900 flex items-center justify-between gap-3">
                <span>Comment changer mon logo ou mes informations ?</span>
                <span className="text-ink-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="mt-2 text-sm text-ink-600">Rendez-vous dans <span className="font-medium">Paramètres</span> pour modifier les informations de votre entreprise et importer votre logo.</p>
            </details>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
            <h2 className="text-base font-semibold text-ink-900">Contacter le support</h2>
            <p className="mt-2 text-sm text-ink-600">Besoin d&apos;aide personnalisée ? Notre équipe est disponible.</p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-xl bg-surface-muted p-3">
                <p className="font-medium text-ink-900">Email</p>
                <p className="text-ink-600">support@izifacture.app</p>
              </div>
              <div className="rounded-xl bg-surface-muted p-3">
                <p className="font-medium text-ink-900">Délai de réponse</p>
                <p className="text-ink-600">Sous 24 à 48 h ouvrées</p>
              </div>
            </div>
            <a href="mailto:support@izifacture.app" className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Envoyer un email
            </a>
          </section>

          <section className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
            <h3 className="text-sm font-semibold text-brand-900">Astuce</h3>
            <p className="mt-1 text-sm text-brand-800">Vous pouvez rechercher une facture ou un client depuis la barre de recherche en haut (Ctrl + K).</p>
            <Link href="/factures" className="mt-3 inline-flex text-sm font-medium text-brand-700 underline-offset-2 hover:underline">Aller aux factures →</Link>
          </section>
        </div>
      </div>
    </div>
  );
}
