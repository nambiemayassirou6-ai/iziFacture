import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { requireOrg } from "@/server/auth";

export const metadata: Metadata = {
  title: "Tableau de bord | iziFacture",
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireOrg();
  const displayName = session.user.fullName ?? session.user.email ?? session.org.name;

  return (
    <AppShell
      user={{ name: displayName, initial: displayName.charAt(0).toUpperCase() }}
      org={{ name: session.org.name, plan: session.org.plan }}
    >
      {children}
    </AppShell>
  );
}
