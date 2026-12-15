import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { getSessionContext } from "@/server/auth";
import { signOutAction } from "@/server/actions/auth";

export default async function OnboardingPage() {
  const session = await getSessionContext();
  if (!session) redirect("/login?next=/onboarding");
  if (session.org) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-surface-muted px-4 py-10">
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <span className="text-base font-bold">iF</span>
          </div>
          <p className="text-lg font-semibold text-ink-900">iziFacture</p>
          <p className="mt-1 text-sm text-ink-500">Configurez votre entreprise pour commencer</p>
        </div>
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-card">
          <h1 className="text-xl font-semibold text-ink-900">Votre entreprise</h1>
          <p className="mt-1 mb-6 text-sm text-ink-500">Ces informations sont privées et protégées par vos règles d’accès.</p>
          <OnboardingForm email={session.user.email} />
        </div>
        <form action={signOutAction} className="mt-6 text-center">
          <button type="submit" className="text-xs font-medium text-ink-500 hover:text-ink-700">
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}
