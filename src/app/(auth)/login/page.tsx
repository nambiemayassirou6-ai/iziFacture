"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginInner() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) {
        setError("Identifiants invalides ou compte non confirmé.");
        return;
      }
      router.push(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
      router.refresh();
    } catch {
      setError("Connexion indisponible. Vérifiez la configuration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-ink-900">Connexion</h1>
      <p className="mt-1 text-sm text-ink-500">Accédez à votre espace iziFacture.</p>
      {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-ink-700">Email</span>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" placeholder="vous@exemple.com" />
        </label>
        <label className="block">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="block text-sm font-medium text-ink-700">Mot de passe</span>
            <Link href="/reset-password" className="text-xs font-medium text-brand-700 hover:text-brand-800">Mot de passe oublié ?</Link>
          </div>
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" placeholder="••••••••" />
        </label>
        <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-500">
        Pas encore de compte ? <Link href="/signup" className="font-medium text-brand-700 hover:text-brand-800">Créer un compte</Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-sm text-ink-500">Chargement...</div>}>
      <LoginInner />
    </Suspense>
  );
}
