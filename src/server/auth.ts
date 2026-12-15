import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { MembershipRow, OrganizationRow } from "@/lib/supabase/db-types";

export interface SessionUser {
  id: string;
  email: string | null;
  fullName: string | null;
}

export interface SessionContext {
  user: SessionUser;
  org: OrganizationRow | null;
  role: MembershipRow["role"] | null;
}

/**
 * Contexte de session (utilisateur + organisation + rôle), déduit côté serveur.
 * `cache` déduplique les appels au sein d'un même rendu.
 */
export const getSessionContext = cache(async (): Promise<SessionContext | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: memberships } = await supabase
    .from("memberships")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  const membership = ((memberships ?? []) as MembershipRow[])[0] ?? null;

  let org: OrganizationRow | null = null;
  if (membership) {
    const { data } = await supabase
      .from("organizations")
      .select("*")
      .eq("id", membership.org_id)
      .maybeSingle();
    org = (data as OrganizationRow | null) ?? null;
  }

  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    typeof metadata.full_name === "string" && metadata.full_name.trim() !== ""
      ? metadata.full_name.trim()
      : null;

  return {
    user: { id: user.id, email: user.email ?? null, fullName },
    org,
    role: membership?.role ?? null,
  };
});

/** Exige une session ; redirige vers /login sinon. */
export async function requireSession(): Promise<SessionContext> {
  const session = await getSessionContext();
  if (!session) redirect("/login");
  return session;
}

/** Exige une session ET une organisation ; redirige vers /onboarding sinon. */
export async function requireOrg(): Promise<SessionContext & { org: OrganizationRow; role: NonNullable<SessionContext["role"]> }> {
  const session = await requireSession();
  if (!session.org || !session.role) redirect("/onboarding");
  return session as SessionContext & { org: OrganizationRow; role: NonNullable<SessionContext["role"]> };
}

/** Vérifie côté serveur que l'utilisateur peut administrer l'organisation. */
export function canManageOrg(role: SessionContext["role"]): boolean {
  return role === "owner" || role === "admin";
}
