import { createClient } from "@supabase/supabase-js";

/**
 * Client service-role (BYPASS RLS) - SERVER ONLY.
 * À utiliser uniquement pour des tâches d'admin strictement contrôlées (jamais depuis le client).
 * NE JAMAIS importer dans un composant "use client".
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase admin env manquantes (URL / SERVICE_ROLE_KEY).");
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
