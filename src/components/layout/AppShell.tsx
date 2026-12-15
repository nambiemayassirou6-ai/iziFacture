"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export type ShellUser = { name: string; initial: string };
export type ShellOrg = { name: string; plan: string };

export function AppShell({
  children,
  user,
  org,
}: {
  children: React.ReactNode;
  user: ShellUser;
  org: ShellOrg;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} user={user} org={org} />
      <div
        className={[
          "transition-[filter] duration-200 lg:pl-[260px]",
          mobileOpen ? "blur-[3px] lg:blur-0" : "",
        ].join(" ")}
        aria-hidden={mobileOpen ? true : undefined}
      >
        <Topbar userInitial={user.initial} />
        <main className="px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:pt-6">
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
