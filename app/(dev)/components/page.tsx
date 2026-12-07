"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import ActionCard from "@/components/ui/ActionCard";
import BlockedNotice from "@/components/ui/BlockedNotice";
import BoardingPass from "@/components/ui/BoardingPass";
import Button from "@/components/ui/Button";
import CardHeader from "@/components/ui/CardHeader";
import ChatMessage from "@/components/ui/ChatMessage";
import DepartureRow from "@/components/ui/DepartureRow";
import GateChip from "@/components/ui/GateChip";
import Icon, { icons, type IconName } from "@/components/ui/Icon";
import InputField from "@/components/ui/InputField";
import Logo from "@/components/ui/Logo";
import MobileTabBar from "@/components/ui/MobileTabBar";
import NavItem from "@/components/ui/NavItem";
import ObligationRow from "@/components/ui/ObligationRow";
import PassportStamp from "@/components/ui/PassportStamp";
import RunwayBoard from "@/components/ui/RunwayBoard";
import RunwayChip from "@/components/ui/RunwayChip";
import RunwayWarning from "@/components/ui/RunwayWarning";
import SettingRow from "@/components/ui/SettingRow";
import Sidebar from "@/components/ui/Sidebar";
import SimulatedBadge from "@/components/ui/SimulatedBadge";
import SplitFlap from "@/components/ui/SplitFlap";
import StatTile from "@/components/ui/StatTile";
import StatusPill from "@/components/ui/StatusPill";
import TerminalBadge from "@/components/ui/TerminalBadge";
import TerminalBand from "@/components/ui/TerminalBand";
import ThemeToggle from "@/components/ui/ThemeToggle";
import TierBadge from "@/components/ui/TierBadge";
import Ticker, { TickerCompact } from "@/components/ui/Ticker";
import Toggle from "@/components/ui/Toggle";
import TopBar from "@/components/ui/TopBar";
import { useToast } from "@/components/ui/Toast";
import {
  accounts, approvalLimitCad, departures, fx, pendingTransfer, runway, runwayTrend, runwayWarning, student, tickerItems,
} from "@/lib/mock-data";
import { terminalPalette, terminals } from "@/lib/terminals";
import { transferPassProps } from "@/lib/transfer-pass";

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-rule pt-8">
      <div className="flex flex-col gap-1">
        <h2 className="overline text-ink-muted">{title}</h2>
        {note && <p className="body-sm text-ink-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

/**
 * The light panel must stay light when the page itself is dark, so its tokens are set inline
 * (values from app/globals.css :root). The dark panel just uses data-theme="dark".
 */
const lightPanel = {
  "--bg": "#fffaf6",
  "--surface": "#ffffff",
  "--ink": "#2a1e1a",
  "--ink-muted": "#6b5b55",
  "--rule": "#f3e2d8",
  colorScheme: "light",
} as CSSProperties;

function TerminalsPanel({ mode }: { mode: "light" | "dark" }) {
  return (
    <div
      data-theme={mode === "dark" ? "dark" : undefined}
      style={mode === "light" ? lightPanel : undefined}
      className="flex flex-col gap-3 rounded-xl border border-rule bg-bg p-4 text-ink"
    >
      <p className="overline text-ink-muted">{mode === "light" ? "Light" : "Dark"}</p>
      <ul className="flex flex-col gap-2">
        {terminals.map((t) => {
          const c = terminalPalette[t.id][mode];
          const vars =
            mode === "light"
              ? ({ "--zone-accent": c.accent, "--zone-deep": c.deep, "--zone-soft": c.soft, "--zone-chip-bg": c.deep, "--zone-chip-text": "#FFFFFF" } as CSSProperties)
              : undefined;
          return (
            <li key={t.id} data-terminal={t.id} style={vars} className="flex flex-col gap-2 rounded-lg border border-rule bg-surface p-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <GateChip gate={t.gate} />
                <GateChip gate={t.gate} variant="outline" />
                <TerminalBadge terminal={t} scoped={false} className="ml-1" />
                <span className="flex-1" />
                <span className="caption-strong text-ink">{t.feeling}</span>
              </div>
              <TerminalBand className="rounded-pill" />
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 mono text-[11px] leading-4 text-ink-muted">
                {(["accent", "deep", "soft"] as const).map((k) => (
                  <span key={k} className="inline-flex items-center gap-1.5">
                    <span aria-hidden className="size-3 rounded-sm border border-rule" style={{ background: c[k] }} />
                    {k} {c[k]}
                  </span>
                ))}
                <span className="basis-full caption text-ink-muted">{t.why}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ComponentsPage() {
  const toast = useToast();
  const [toggles, setToggles] = useState({ a: true, b: false });
  const [field, setField] = useState("Canada");
  const [busy, setBusy] = useState(false);

  return (
    <div className="min-h-screen bg-bg">
      <main id="main" className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 py-10 sm:px-8">
        <header className="flex flex-wrap items-center gap-4">
          <div className="flex flex-1 flex-col gap-1">
            <h1 className="heading-1">Component library</h1>
            <p className="body-sm text-ink-muted">Every component and variant from “02 · Components”, wired to mock data.</p>
          </div>
          <SimulatedBadge />
          <ThemeToggle />
        </header>

        <Section
          title="Terminals · wayfinding colours"
          note="Each section is a terminal with a gate and a feeling. Zone colours are for wayfinding and mood only: status colours and primary buttons never change. Every zone cue also shows the gate letter or section name."
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <TerminalsPanel mode="light" />
            <TerminalsPanel mode="dark" />
          </div>
        </Section>

        <Section title="Icons · 24 grid · 1.75 stroke" note="lucide-react equivalents of the custom Figma set.">
          <ul className="grid grid-cols-4 gap-3 sm:grid-cols-8 lg:grid-cols-12">
            {(Object.keys(icons) as IconName[]).map((n) => (
              <li key={n} className="flex flex-col items-center gap-1.5 rounded-md border border-rule bg-surface p-2 text-ink">
                <Icon name={n} size={24} />
                <span className="caption max-w-full truncate text-ink-muted">{n}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Button" note="Primary · Secondary · Ghost · Danger × Large · Small, plus loading and disabled.">
          {(["Large", "Small"] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-3">
              <Button size={size}>Approve transfer</Button>
              <Button size={size} variant="Secondary">Change plan</Button>
              <Button size={size} variant="Ghost">View details</Button>
              <Button size={size} variant="Danger">Cancel action</Button>
              <Button size={size} loading>Executing</Button>
              <Button size={size} disabled>Disabled</Button>
            </div>
          ))}
        </Section>

        <Section title="Status pill" note="Colour + word + glyph — never colour alone.">
          <div className="flex flex-wrap gap-3">
            <StatusPill status="Safe" />
            <StatusPill status="Watch" />
            <StatusPill status="Risk" />
            <StatusPill status="Info" />
            <StatusPill status="Blocked" />
          </div>
        </Section>

        <Section title="Permission tier badge">
          <div className="flex flex-wrap gap-3">
            <TierBadge tier={0} />
            <TierBadge tier={1} />
            <TierBadge tier={2} />
            <TierBadge tier={3} />
          </div>
        </Section>

        <Section title="Brand mark · Nav item · chips">
          <div className="flex flex-wrap items-center gap-6">
            <Logo />
            <Logo compact />
            <div className="flex w-[216px] flex-col gap-2 rounded-lg bg-surface-alt p-4">
              <NavItem href="#" icon="dashboard" label="Default" className="xl:justify-start" />
              <NavItem href="#" icon="dashboard" label="Active" active />
              <NavItem href="#" icon="actions" label="With count" count={2} />
            </div>
            <RunwayChip months={runway.months} />
            <SimulatedBadge />
            <SimulatedBadge compact />
          </div>
        </Section>

        <Section title="Sidebar · desktop" note="248 px at ≥1280 px, 72 px rail from 768 px, hidden below 768 px.">
          <div className="h-[760px] overflow-hidden rounded-lg border border-rule">
            <Sidebar className="!sticky !top-0 !h-full" />
          </div>
        </Section>

        <Section title="Top bar">
          <div className="overflow-hidden rounded-lg border border-rule bg-bg">
            <TopBar title={`Good morning, ${student.firstName}`} subtitle={`${student.today} · ${student.term}`} runway={runway.months} />
          </div>
        </Section>

        <Section title="Ticker · flight-info strip" note="Live clocks; marquee pauses on hover; static with reduced motion.">
          <Ticker items={tickerItems} className="rounded-md" />
          <TickerCompact rate={fx.rate.toFixed(2)} className="max-w-[328px]" />
        </Section>

        <Section title="Split-flap digit" note="Flips once on mount; fades with reduced motion.">
          <div className="flex items-end gap-4 rounded-lg bg-board-bg p-4">
            <SplitFlap char="4" size="L" />
            <SplitFlap char="4" size="S" />
          </div>
        </Section>

        <Section title="RunwayBoard · hero">
          <RunwayBoard
            runway={runway.months}
            threshold={runway.threshold}
            axis={runway.axis}
            statusText="On schedule · above threshold"
            worstCase={runway.worstCase}
            sentence={runway.sentence}
            updated={runway.updated}
            trend={runwayTrend}
            footer={[
              { label: "Next departure", value: "Tuition · 15 Jan", tone: "amber" },
              { label: "Covered until", value: runway.coveredUntil, tone: "go" },
            ]}
            className="max-w-[712px]"
          />
          <p className="caption text-ink-muted">Compact variant (mobile, below 768 px):</p>
          <RunwayBoard
            variant="compact"
            runway={runway.months}
            threshold={runway.threshold}
            axis={runway.axis.slice(0, 6)}
            statusText={`On schedule · threshold ${runway.threshold.toFixed(1)} mo`}
            sentence={runway.sentence}
            className="max-w-[328px]"
          />
        </Section>

        <Section title="Departures row" note="Paid · Boarding · On time · Delayed">
          <ul className="max-w-[680px] overflow-hidden rounded-lg">
            <DepartureRow {...departures[0]} />
            <DepartureRow {...departures[4]} />
            <DepartureRow {...departures[2]} />
            <DepartureRow {...departures[5]} />
          </ul>
        </Section>

        <Section title="ActionCard · Boarding pass" note={`Approve opens the passkey dialog because the amount is above CAD ${approvalLimitCad}.`}>
          <BoardingPass
            {...transferPassProps}
            busy={busy}
            onApprove={() => {
              setBusy(true);
              window.setTimeout(() => {
                setBusy(false);
                toast(`Converted and recorded · ${pendingTransfer.requestId}`);
              }, 1200);
            }}
            onReject={() => toast("Rejected and recorded", "info")}
            className="max-w-[800px]"
          />
        </Section>

        <Section title="Passport stamp">
          <div className="flex flex-wrap gap-2">
            <PassportStamp type="Recorded" date="01 Dec 2026" reference="REQ-7F3A21" />
            <PassportStamp type="Approved" date="01 Dec 2026" reference="REQ-7F3A21" />
            <PassportStamp type="Blocked" date="28 Nov 2026" reference="REQ-2C91D0" />
            <PassportStamp type="Expired" date="22 Nov 2026" reference="REQ-93D0F5" />
          </div>
        </Section>

        <div className="grid gap-10 lg:grid-cols-2">
          <Section title="Card header">
            <CardHeader title="Upcoming obligations" caption="Next 60 days · essentials first" link="View all" href="#" />
          </Section>
          <Section title="Stat tile">
            <StatTile label="Host balance · CAD" value="4,820.55" caption={`${accounts.chequing.name} (sim)`} className="max-w-[260px]" />
          </Section>
        </div>

        <Section title="Obligation row">
          <div className="max-w-[560px]">
            <ObligationRow month="Jan" day="15" title="Tuition instalment · Winter term" meta="Lakeshore University fee office" amount="CAD 6,500.00" status="Watch" statusLabel="Saving 60%" />
          </div>
        </Section>

        <Section title="Runway warning" note="Watch · Risk">
          {(["Watch", "Risk"] as const).map((s) => (
            <RunwayWarning
              key={s}
              severity={s}
              {...runwayWarning}
              actions={[
                { label: "Send tuition in 3 transfers · +0.7 mo" },
                { label: "Ask for a payment plan · +1.1 mo", variant: "Secondary" },
                { label: "Why am I seeing this?", variant: "Ghost" },
              ]}
            />
          ))}
        </Section>

        <Section title="Action card">
          <ActionCard
            className="max-w-[560px]"
            tier={2}
            expiry={pendingTransfer.expiresIn}
            title="Convert BDT 180,000 to CAD 2,036"
            subtitle="Transfer 1 of 3 · Tuition due 15 Jan"
            from={{ code: "BDT", name: "Padma Savings (sim)", meta: "Home · ••4821", tone: "home" }}
            to={{ code: "CAD", name: "Lakeshore Chequing (sim)", meta: "Host · ••0937", tone: "host" }}
            details={[
              { label: "Exchange rate", value: "1 CAD = 88.40 BDT · held 10 min" },
              { label: "Fee · BridgeRemit (approved channel)", value: "CAD 9.00" },
              { label: "You receive", value: "CAD 2,036.00", strong: true },
              { label: "Arrives", value: "Fri 4 Dec · 42 days before due" },
            ]}
            reason={pendingTransfer.reason}
            runway={{ before: 4.6, after: 5.3, delta: 0.7 }}
            checks={pendingTransfer.checks.map((c) => ({ label: c.long, rule: c.rule }))}
            footer={
              <>
                <Button variant="Secondary">Reject</Button>
                <span className="flex-1" />
                <Button variant="Secondary">Change</Button>
                <Button>Approve with passkey</Button>
              </>
            }
          />
        </Section>

        <Section title="Assistant messages">
          <div className="flex max-w-[400px] flex-col gap-4">
            <ChatMessage role="Assistant" sources={["Tuition fund · CAD 3,900", "Obligation · 15 Jan", "Rate 88.40"]}>
              You can cover January tuition. You have CAD 3,900 saved toward it, and the remaining CAD 3,020 arrives with your
              staged transfers by 14 Dec.
            </ChatMessage>
            <ChatMessage role="Student">Can I afford January tuition?</ChatMessage>
          </div>
        </Section>

        <div className="grid gap-10 lg:grid-cols-2">
          <Section title="Input field">
            <InputField label="Host country" helper="Sets your work-hour limit from the country rules table." value={field} onChange={setField} options={["Canada", "United Kingdom", "Australia"]} />
            <InputField label="Monthly rent" helper="Used to size your reserve." prefix="CAD" value="1,150" />
          </Section>
          <Section title="Toggle">
            <div className="flex gap-4">
              <Toggle checked={toggles.a} onChange={(v) => setToggles((t) => ({ ...t, a: v }))} label="Example on" />
              <Toggle checked={toggles.b} onChange={(v) => setToggles((t) => ({ ...t, b: v }))} label="Example off" />
            </div>
          </Section>
        </div>

        <Section title="Setting row">
          <div className="max-w-[640px]">
            <SettingRow
              label="Share runway warnings with family"
              description="Only when the runway drops below your threshold. They can never approve or move money."
              checked={toggles.a}
              onChange={(v) => setToggles((t) => ({ ...t, a: v }))}
            />
          </div>
        </Section>

        <Section title="Blocked notice">
          <BlockedNotice
            className="max-w-[360px]"
            rule="Blocked by SR-04 · visa work limit"
            explanation="Your study permit allows 24 hours of off-campus work a week during term. A 30-hour plan can’t be scheduled, whatever is asked."
          />
        </Section>

        <Section title="Mobile tab bar" note="Fixed to the bottom below 768 px — resize the window to see it.">
          <p className="body-sm text-ink-muted">Home · Plan · Actions · Recovery · More</p>
        </Section>
      </main>
      <MobileTabBar />
    </div>
  );
}
