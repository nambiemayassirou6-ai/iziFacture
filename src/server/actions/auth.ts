"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Déconnexion côté serveur puis retour à l'écran de connexion. */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
