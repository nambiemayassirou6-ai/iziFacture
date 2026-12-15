export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-muted px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <span className="text-base font-bold">iF</span>
          </div>
          <p className="text-lg font-semibold text-ink-900">iziFacture</p>
          <p className="mt-1 text-sm text-ink-500">Facturation simple pour votre activité</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-ink-500">© {new Date().getFullYear()} iziFacture. Données hébergées de façon sécurisée.</p>
      </div>
    </div>
  );
}
