"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Logo from "@/components/ui/Logo";
import MobileTabBar from "@/components/ui/MobileTabBar";
import Sidebar from "@/components/ui/Sidebar";
import SimulatedBadge from "@/components/ui/SimulatedBadge";
import TerminalBand from "@/components/ui/TerminalBand";
import TerminalWash from "@/components/ui/TerminalWash";
import TopBar, { BellButton } from "@/components/ui/TopBar";
import { runway } from "@/lib/mock-data";
import { pageMeta } from "@/lib/nav";
import { getTerminal } from "@/lib/terminals";

/**
 * Layout = Sidebar + TopBar + content; MobileTabBar replaces the sidebar below 768 px.
 * The assistant opens from the header button (768 px and up), the "Ask" tab on phones, or ⌘K / Ctrl+K.
 * data-terminal on the wrapper gives every page its terminal colours (lib/terminals.ts). The dashboard
 * stays on the plain ivory background: no colour band or wash, and no runway chip (the page leads with it).
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const key = Object.keys(pageMeta).find((k) => pathname === k || pathname.startsWith(`${k}/`));
  const meta = key ? pageMeta[key] : { title: "SelfShield", subtitle: "" };
  const terminal = getTerminal(pathname);
  const isDashboard = key === "/dashboard";

  return (
    <div data-terminal={terminal.id} className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="relative isolate flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        {!isDashboard && <TerminalWash terminal={terminal.id} />}
        {/* Mobile header */}
        <div className="flex items-center gap-2 px-4 pb-3 pt-4 md:hidden">
          <Link href="/dashboard" aria-label="SelfShield home">
            <Logo />
          </Link>
          <span className="flex-1" />
          <SimulatedBadge compact={!isDashboard} />
          <BellButton count={3} />
        </div>
        {!isDashboard && <TerminalBand terminal={terminal.id} />}
        <TopBar title={meta.title} subtitle={meta.subtitle} runway={isDashboard ? undefined : runway.months} />
        <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col gap-6 px-4 pb-10 outline-none sm:px-6 md:pb-16 lg:px-10">
          {children}
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
