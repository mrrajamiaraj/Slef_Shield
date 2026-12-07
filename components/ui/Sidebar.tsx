"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAssistant } from "@/components/assistant/AssistantContext";
import { cn } from "@/lib/cn";
import { student } from "@/lib/mock-data";
import { primaryNav } from "@/lib/nav";
import { terminal } from "@/lib/terminals";
import Icon from "./Icon";
import Logo from "./Logo";
import NavItem from "./NavItem";

/**
 * 248 px sidebar at ≥1280 px; a 72 px icon rail from 768 px; hidden below 768 px
 * (MobileTabBar takes over). The "Simulated accounts" notice is persistent.
 */
export default function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { openAssistant } = useAssistant();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside
      aria-label="Main navigation"
      className={cn(
        "sticky top-[var(--preview-bar)] hidden h-[calc(100vh_-_var(--preview-bar))] shrink-0 flex-col gap-1 overflow-y-auto border-r border-rule bg-surface-alt px-3 py-6 md:flex md:w-[72px] xl:w-[248px] xl:px-4",
        className,
      )}
    >
      <Link href="/dashboard" className="mb-0 flex pb-6 max-xl:justify-center xl:pl-2" aria-label="SelfShield home">
        <Logo compact className="xl:hidden" />
        <Logo className="max-xl:hidden" />
      </Link>

      <nav className="flex flex-col gap-1" aria-label="Primary">
        {primaryNav.map((item) => (
          <NavItem key={item.href} {...item} terminal={terminal(item.terminal)} active={isActive(item.href)} />
        ))}
        <NavItem icon="assistant" label="Assistant" terminal={terminal("assistant")} onClick={openAssistant} />
      </nav>

      <div className="flex-1" />

      <div className="flex flex-col gap-1.5 rounded-md border border-primary-tint bg-primary-wash px-3.5 py-3 max-xl:items-center max-xl:px-2">
        <p className="flex items-center gap-2 caption-strong text-primary-pressed">
          <Icon name="shield" size={16} label="Simulated accounts" className="xl:hidden" />
          <Icon name="shield" size={16} className="max-xl:hidden" />
          <span className="max-xl:sr-only">Simulated accounts</span>
        </p>
        <p className="caption text-ink-muted max-xl:sr-only">No real money or banking passwords are ever used.</p>
      </div>

      <Link
        href="/recovery"
        className="mt-2 flex items-center gap-2.5 rounded-md border border-brass px-3 py-2.5 text-brass-text hover:bg-hope-tint max-xl:justify-center"
        title="Start recovery"
      >
        <Icon name="heart" size={18} />
        <span className="body-sm-strong max-xl:sr-only">Start recovery</span>
        <span className="flex-1 max-xl:hidden" />
        <Icon name="chevron-right" size={16} className="max-xl:hidden" />
      </Link>

      <div className="h-3" />
      <NavItem href="/settings" icon="settings" label="Settings" terminal={terminal("settings")} active={isActive("/settings")} />
      <div className="h-4" />

      <div className="flex items-center gap-2.5 border-t border-rule pt-4 max-xl:justify-center xl:pl-2">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-fx-home caption-strong text-on-primary"
          aria-hidden
        >
          {student.initials}
        </span>
        <div className="flex min-w-0 flex-col max-xl:sr-only">
          <span className="body-sm-strong truncate text-ink">{student.name}</span>
          <span className="caption truncate text-ink-muted">{student.programme}</span>
        </div>
      </div>
    </aside>
  );
}
