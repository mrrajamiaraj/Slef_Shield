"use client";

import type { ReactNode } from "react";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { cn } from "@/lib/cn";
import type { Terminal } from "@/lib/terminals";
import GateChip from "./GateChip";
import Icon from "./Icon";
import RunwayChip from "./RunwayChip";
import SimulatedBadge from "./SimulatedBadge";
import TerminalBadge from "./TerminalBadge";
import ThemeToggle from "./ThemeToggle";

export function BellButton({ count = 0, className }: { count?: number; className?: string }) {
  return (
    <button
      type="button"
      aria-label={count ? `Notifications, ${count} unread` : "Notifications"}
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center rounded-md border border-rule bg-surface text-ink-soft hover:bg-surface-alt",
        className,
      )}
    >
      <Icon name="bell" size={20} />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute -top-[5px] left-[23px] flex size-[18px] items-center justify-center rounded-pill bg-critical caption-strong text-on-primary"
        >
          {count}
        </span>
      )}
    </button>
  );
}

/**
 * Terminal badge + page title + purpose, Ask SelfShield (⌘K), RunwayChip, SimulatedBadge, theme toggle, bell.
 * Below 768 px the badge shrinks to the gate chip beside the title.
 */
export default function TopBar({
  title,
  subtitle,
  runway,
  notifications = 3,
  extra,
  terminal,
  className,
}: {
  title: string;
  subtitle?: string;
  runway: number;
  notifications?: number;
  extra?: ReactNode;
  terminal?: Terminal;
  className?: string;
}) {
  const { openAssistant } = useAssistant();
  return (
    <header className={cn("flex items-center gap-4 px-4 pb-5 pt-5 sm:px-6 md:pt-7 lg:px-10", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {terminal && <TerminalBadge terminal={terminal} className="mb-1 max-md:hidden" />}
        <h1 className="flex items-center gap-2.5 heading-2 text-ink">
          {terminal && (
            <span data-terminal={terminal.id} className="md:hidden">
              <GateChip gate={terminal.gate} />
            </span>
          )}
          {title}
        </h1>
        {subtitle && <p className="body-sm truncate text-ink-muted max-md:whitespace-normal">{subtitle}</p>}
      </div>
      {extra}
      <button
        type="button"
        onClick={openAssistant}
        className="hidden h-10 w-[200px] shrink-0 items-center gap-2 rounded-md border border-rule bg-surface pl-3 pr-2 text-left hover:bg-surface-alt lg:flex"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <Icon name="search" size={16} className="text-ink-muted" />
        <span className="body-sm flex-1 text-ink-subtle">Ask SelfShield</span>
        <kbd className="rounded-sm bg-surface-alt px-1.5 py-0.5 mono text-ink-muted">⌘K</kbd>
      </button>
      <RunwayChip months={runway} className="hidden md:inline-flex" />
      <SimulatedBadge className="hidden md:inline-flex" />
      <ThemeToggle className="hidden md:flex" />
      <BellButton count={notifications} className="hidden md:flex" />
    </header>
  );
}
