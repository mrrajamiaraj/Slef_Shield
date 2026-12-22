"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { cn } from "@/lib/cn";
import { awaitingApproval } from "@/lib/mock-data";
import type { TerminalId } from "@/lib/terminals";
import Dialog from "./Dialog";
import Icon, { type IconName } from "./Icon";
import ThemeToggle from "./ThemeToggle";

const tabs: Array<{ href: string; label: string; icon: IconName; terminal: TerminalId; dot?: boolean }> = [
  { href: "/dashboard", label: "Home", icon: "dashboard", terminal: "home" },
  { href: "/plan", label: "Plan", icon: "plan", terminal: "plan" },
  { href: "/actions", label: "Actions", icon: "actions", terminal: "actions", dot: true },
  { href: "/recovery", label: "Recovery", icon: "recovery", terminal: "recovery" },
];

const moreLinks: Array<{ href: string; label: string; icon: IconName; terminal: TerminalId }> = [
  { href: "/scenarios", label: "Scenarios", icon: "scenarios", terminal: "scenarios" },
  { href: "/credit", label: "Credit", icon: "credit", terminal: "credit" },
  { href: "/settings", label: "Settings", icon: "settings", terminal: "settings" },
  { href: "/family", label: "Family view", icon: "family", terminal: "family" },
];

/**
 * Bottom tab bar below 768 px: Home, Plan, Actions, Recovery, Ask, More. The active tab has ink text
 * and a 3 px primary bar on top. "Ask" is the assistant's one entry point on phones, so nothing
 * floats over the page content.
 */
export default function MobileTabBar({ className }: { className?: string }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { open: assistantOpen, openAssistant } = useAssistant();
  const moreActive = moreLinks.some((l) => pathname.startsWith(l.href));

  const itemCls = (active: boolean) =>
    cn(
      "relative flex h-full flex-1 flex-col items-center justify-center gap-1 caption",
      active
        ? "caption-strong text-ink before:absolute before:inset-x-3 before:top-0 before:h-[3px] before:rounded-b-sm before:bg-primary"
        : "text-ink-muted",
    );

  return (
    <>
      <nav
        aria-label="Primary"
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex h-16 border-t border-rule bg-surface pb-[env(safe-area-inset-bottom)] md:hidden",
          className,
        )}
      >
        {tabs.map((t) => {
          const active = pathname.startsWith(t.href);
          return (
            <Link key={t.href} href={t.href} data-terminal={t.terminal} aria-current={active ? "page" : undefined} className={itemCls(active)}>
              <span className="relative">
                <Icon name={t.icon} size={22} />
                {t.dot && (
                  <span className="absolute -right-1 -top-1 size-2 rounded-pill bg-caution" aria-hidden />
                )}
              </span>
              {t.label}
              {t.dot && <span className="sr-only">, {awaitingApproval.length} waiting</span>}
            </Link>
          );
        })}
        <button type="button" onClick={openAssistant} className={itemCls(assistantOpen)} aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K">
          <Icon name="assistant" size={22} />
          Ask
          <span className="sr-only"> SelfShield</span>
        </button>
        <button type="button" onClick={() => setMoreOpen(true)} className={itemCls(moreActive)} aria-haspopup="dialog">
          <Icon name="settings" size={22} />
          More
        </button>
      </nav>

      <Dialog open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <ul className="flex flex-col">
          {moreLinks.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                data-terminal={l.terminal}
                onClick={() => setMoreOpen(false)}
                className="flex h-12 items-center gap-3 rounded-md px-2 body-sm text-ink hover:bg-surface-alt"
              >
                <Icon name={l.icon} size={20} className="text-ink-muted" />
                <span className="flex-1">{l.label}</span>
                <Icon name="chevron-right" size={16} className="text-ink-muted" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-rule pt-4">
          <span className="body-sm text-ink-soft">Theme</span>
          <ThemeToggle />
        </div>
      </Dialog>
    </>
  );
}
