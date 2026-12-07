"use client";

import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import SimulatedBadge from "@/components/ui/SimulatedBadge";
import StatusPill from "@/components/ui/StatusPill";
import TerminalBand from "@/components/ui/TerminalBand";
import TerminalWash from "@/components/ui/TerminalWash";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import { runway, student } from "@/lib/mock-data";
import { usePersistentState } from "@/lib/use-persistent-state";

const card = "rounded-xl border border-rule bg-surface";

const contributions = [
  { date: "5 Dec", text: "BDT 120,000", status: "Safe" as const, label: "Planned" },
  { date: "5 Jan", text: "BDT 120,000 + 16,000 suggested", status: "Watch" as const, label: "Would help" },
  { date: "5 Feb", text: "BDT 120,000", status: "Safe" as const, label: "Planned" },
];

/**
 * Family view — read-only, separate layout, no approve buttons. Shows only what the
 * student chose to share in Settings → Family sharing (read from the same saved settings).
 */
export default function FamilyPage() {
  const [share] = usePersistentState("selfshield-settings", {
    familyActive: true,
    shareRunway: true,
    shareContributions: true,
    alertTaka: true,
  });

  return (
    <div data-terminal="family" className="min-h-screen bg-bg">
      <header className="flex flex-wrap items-center gap-3 border-b border-rule bg-surface px-4 py-4 sm:px-11">
        <Link href="/family" aria-label="SelfShield">
          <Logo />
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-alt px-3 py-1.5 caption-strong text-ink-soft">
          <Icon name="eye" size={14} />
          Family view · read only
        </span>
        <span className="flex-1" />
        <SimulatedBadge compact />
        <span className="body-sm text-ink-soft max-sm:hidden">Farida Rahman · Dhaka</span>
        <ThemeToggle />
        <Link href="/dashboard" className="caption-strong text-primary hover:underline">
          Sign out
        </Link>
      </header>

      <div className="relative isolate">
        <TerminalBand />
        <TerminalWash />
        <main id="main" className="mx-auto flex max-w-[866px] flex-col gap-6 px-4 py-10 sm:py-12">
          <div className="flex flex-col gap-2">
            <p className="overline text-primary">Shared by {student.firstName}</p>
            <h1 className="heading-1 text-ink">How {student.firstName}’s studies are holding up</h1>
            <p className="body text-ink-soft">
              You see only what {student.firstName} chooses to share. You can’t approve, change or move money from here.
            </p>
          </div>

          {!share.familyActive ? (
            <section className={cn(card, "flex items-center gap-3 p-6")}>
              <Icon name="lock" size={20} className="text-ink-muted" />
              <p className="body-sm text-ink-soft">{student.firstName} has paused family sharing. Nothing is visible right now.</p>
            </section>
          ) : (
            <>
              {share.alertTaka && (
                <section aria-label="Alert" className="flex items-start gap-4 rounded-xl bg-caution-tint p-6">
                  <Icon name="exchange" size={22} className="mt-0.5 shrink-0 text-caution" />
                  <div className="flex flex-col gap-1">
                    <h2 className="title text-ink">Taka fell 4% this week</h2>
                    <p className="body-sm text-ink-soft">
                      {student.firstName}’s January tuition may need about BDT 16,000 more. Only {student.firstName} can approve payments.
                    </p>
                  </div>
                </section>
              )}

              <div className="grid gap-6 [&>*]:min-w-0 md:grid-cols-2">
                {share.shareRunway && (
                  <section aria-labelledby="fam-runway" className={cn(card, "flex flex-col gap-3 p-6")}>
                    <h2 id="fam-runway" className="overline text-ink-soft">Continuity runway</h2>
                    <p className="flex items-baseline gap-2">
                      <span className="display-runway text-ink">{runway.months}</span>
                      <span className="heading-3 text-ink-soft">months</span>
                    </p>
                    <StatusPill status="Watch" label="Down 0.5 months since September" className="self-start" />
                    <p className="caption text-ink-muted">Months {student.firstName} could keep studying if the hardest likely disruption began today.</p>
                  </section>
                )}
                {share.shareContributions && (
                  <section aria-labelledby="fam-contrib" className={cn(card, "flex flex-col gap-2 p-6")}>
                    <h2 id="fam-contrib" className="overline text-ink-soft">Upcoming contributions</h2>
                    <ul className="flex flex-col">
                      {contributions.map((c) => (
                        <li key={c.date} className="flex items-center gap-4 border-b border-rule py-3">
                          <span className="w-14 mono text-zone-deep">{c.date}</span>
                          <span className="flex-1 body-sm text-ink">{c.text}</span>
                          <StatusPill status={c.status} label={c.label} />
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            </>
          )}

          <p className="flex items-center gap-2 rounded-md bg-surface-alt px-4 py-3 caption text-ink-soft">
            <Icon name="lock" size={14} className="shrink-0" />
            Balances, transactions and any recovery documents are private to {student.firstName} (FR-FAM-01, FR-FAM-03).
          </p>
        </main>
      </div>
    </div>
  );
}
