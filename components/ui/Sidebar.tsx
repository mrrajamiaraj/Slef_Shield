"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { student } from "@/lib/mock-data";
import { primaryNav } from "@/lib/nav";
import Logo from "./Logo";
import NavItem from "./NavItem";

/**
 * 248 px sidebar at ≥1280 px; a 72 px icon rail from 768 px; hidden below 768 px
 * (MobileTabBar takes over). The Assistant opens from the header button or ⌘K.
 */
export default function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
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
          <NavItem key={item.href} href={item.href} icon={item.icon} label={item.label} count={item.count} active={isActive(item.href)} />
        ))}
      </nav>

      <div className="flex-1" />

      <NavItem href="/settings" icon="settings" label="Settings" active={isActive("/settings")} />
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
