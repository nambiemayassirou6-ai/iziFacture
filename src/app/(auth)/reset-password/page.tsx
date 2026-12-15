"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${origin}/auth/callback?next=/parametres`,
      });
      if (resetError) {
        setError("Impossible d'envoyer la demande. Réessayez plus tard.");
        return;
      }
      // Réponse générique (anti-énumération) même en succès.
      setDone(true);
    } catch {
      setError("Service indisponible. Vérifiez la configuration.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div>
        <h1 className="text-xl font-semibold text-ink-900">Email envoyé</h1>
        <p className="mt-2 text-sm text-ink-600">
          Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé.
        </p>
        <Link href="/login" className="mt-6 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Retour à la connexion</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-ink-900">Réinitialiser le mot de passe</h1>
      <p className="mt-1 text-sm text-ink-500">Nous vous enverrons un lien de réinitialisation.</p>

      {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" placeholder="vous@exemple.com" />
        </label>
        <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {loading ? "Envoi..." : "Envoyer le lien"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-500">
        <Link href="/login" className="font-medium text-brand-700 hover:text-brand-800">Retour à la connexion</Link>
      </p>
    </div>
  );
}
