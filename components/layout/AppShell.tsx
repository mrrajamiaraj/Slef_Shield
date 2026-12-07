"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAssistant } from "@/components/assistant/AssistantContext";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import MobileTabBar from "@/components/ui/MobileTabBar";
import Sidebar from "@/components/ui/Sidebar";
import SimulatedBadge from "@/components/ui/SimulatedBadge";
import Ticker, { TickerCompact } from "@/components/ui/Ticker";
import TerminalBand from "@/components/ui/TerminalBand";
import TerminalWash from "@/components/ui/TerminalWash";
import TopBar, { BellButton } from "@/components/ui/TopBar";
import { fx, runway, tickerItems } from "@/lib/mock-data";
import { pageMeta } from "@/lib/nav";
import { getTerminal } from "@/lib/terminals";

export function AskFab() {
  const { openAssistant } = useAssistant();
  return (
    <button
      type="button"
      onClick={openAssistant}
      aria-label="Ask SelfShield"
      className="fixed bottom-20 right-4 z-30 flex size-[52px] items-center justify-center gap-2 rounded-pill bg-ink text-bg shadow-level-3 hover:opacity-90 md:bottom-6 md:right-6 md:h-12 md:w-auto md:px-5"
    >
      <Icon name="assistant" size={20} />
      <span className="body-sm-strong max-md:sr-only">Ask SelfShield</span>
    </button>
  );
}

/**
 * Layout = Sidebar + Ticker + TerminalBand + TopBar + content; MobileTabBar replaces the sidebar below 768 px.
 * data-terminal on the wrapper gives every page its terminal colours (lib/terminals.ts).
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const key = Object.keys(pageMeta).find((k) => pathname === k || pathname.startsWith(`${k}/`));
  const meta = key ? pageMeta[key] : { title: "SelfShield", subtitle: "" };
  const terminal = getTerminal(pathname);

  return (
    <div data-terminal={terminal.id} className="flex min-h-screen bg-bg">
      <Sidebar />
      <div className="relative isolate flex min-w-0 flex-1 flex-col pb-20 md:pb-0">
        <TerminalWash terminal={terminal.id} />
        {/* Mobile header */}
        <div className="flex items-center gap-3 px-4 pb-3 pt-4 md:hidden">
          <Link href="/dashboard" aria-label="SelfShield home">
            <Logo />
          </Link>
          <span className="flex-1" />
          <SimulatedBadge compact />
          <BellButton count={3} />
        </div>
        <TickerCompact rate={fx.rate.toFixed(2)} className="mx-4 md:hidden" />
        <Ticker
          items={[{ label: `Terminal ${terminal.gate}`, value: terminal.label, tone: "zone", terminal: terminal.id }, ...tickerItems]}
          className="max-md:hidden"
        />
        <TerminalBand terminal={terminal.id} className="max-md:mt-3" />
        <TopBar title={meta.title} subtitle={meta.subtitle} runway={runway.months} terminal={terminal} />
        <main id="main" tabIndex={-1} className="flex min-w-0 flex-1 flex-col gap-6 px-4 pb-16 outline-none sm:px-6 lg:px-10">
          {children}
        </main>
      </div>
      <MobileTabBar />
      <AskFab />
    </div>
  );
}
