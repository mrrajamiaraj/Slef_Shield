"use client";

import type { ReactNode } from "react";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { cn } from "@/lib/cn";
import Icon from "./Icon";
import RunwayChip from "./RunwayChip";
import SimulatedBadge from "./SimulatedBadge";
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
 * Page title + one-line purpose, then a small utility area: Ask SelfShield (⌘K, the one assistant
 * entry from 768 px), optional RunwayChip, SimulatedBadge, theme toggle, bell.
 * The title is a serif heading on every screen; leave `runway` out where the page already shows it.
 */
export default function TopBar({
  title,
  subtitle,
  runway,
  notifications = 3,
  extra,
  className,
}: {
  title: string;
  subtitle?: string;
  runway?: number;
  notifications?: number;
  extra?: ReactNode;
  className?: string;
}) {
  const { openAssistant } = useAssistant();
  return (
    <header className={cn("flex items-center gap-3 px-4 pb-4 pt-1 sm:px-6 md:pb-5 md:pt-6 lg:gap-4 lg:px-10", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h1 className="heading-2 text-ink max-md:text-[24px] max-md:leading-8">{title}</h1>
        {subtitle && <p className="body-sm truncate text-ink-muted max-md:whitespace-normal">{subtitle}</p>}
      </div>
      {extra}
      <button
        type="button"
        onClick={openAssistant}
        className="hidden h-10 shrink-0 items-center gap-2 rounded-md border border-rule bg-surface pl-3 pr-2 text-left hover:bg-surface-alt md:flex lg:w-[210px]"
        aria-keyshortcuts="Meta+K Control+K"
        aria-label="Ask SelfShield"
        title="Ask SelfShield (Ctrl+K or ⌘K)"
      >
        <Icon name="assistant" size={18} className="text-ink-muted" />
        <span className="body-sm flex-1 text-ink-soft max-lg:sr-only">Ask SelfShield</span>
        <kbd className="rounded-sm bg-surface-alt px-1.5 py-0.5 caption-strong text-ink-muted">⌘K</kbd>
      </button>
      {runway !== undefined && <RunwayChip months={runway} className="hidden lg:inline-flex" />}
      <SimulatedBadge className="hidden md:inline-flex" />
      <ThemeToggle className="hidden md:flex" />
      <BellButton count={notifications} className="hidden md:flex" />
    </header>
  );
}
