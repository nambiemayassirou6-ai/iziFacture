"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Le mot de passe doit contenir au moins 8 caractères."); return; }
    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
          data: { full_name: name.trim() },
        },
      });
      if (signUpError) {
        // Message générique (anti-énumération).
        setError("Impossible de créer le compte. Vérifiez les informations ou réessayez plus tard.");
        return;
      }
      setDone(true);
    } catch {
      setError("Inscription indisponible. Vérifiez la configuration.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div>
        <h1 className="text-xl font-semibold text-ink-900">Vérifiez votre email</h1>
        <p className="mt-2 text-sm text-ink-600">
          Si un compte peut être créé avec cette adresse, un email de confirmation a été envoyé.
          Cliquez sur le lien reçu pour activer votre compte.
        </p>
        <Link href="/login" className="mt-6 inline-flex rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Retour à la connexion</Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-ink-900">Créer un compte</h1>
      <p className="mt-1 text-sm text-ink-500">Démarrez avec iziFacture.</p>

      {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Nom complet</span>
          <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" placeholder="Votre nom" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" placeholder="vous@exemple.com" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Mot de passe</span>
          <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" placeholder="8 caractères minimum" />
          <span className="mt-1 block text-xs text-ink-500">8 caractères minimum. Utilisez un mot de passe unique.</span>
        </label>
        <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {loading ? "Création..." : "Créer mon compte"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-ink-500">
        Déjà un compte ? <Link href="/login" className="font-medium text-brand-700 hover:text-brand-800">Se connecter</Link>
      </p>
    </div>
  );
}
