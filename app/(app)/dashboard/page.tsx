"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProjectionChart from "@/components/charts/ProjectionChart";
import Button from "@/components/ui/Button";
import CardHeader from "@/components/ui/CardHeader";
import DepartureRow from "@/components/ui/DepartureRow";
import Icon from "@/components/ui/Icon";
import Popover from "@/components/ui/Popover";
import PullToRefresh from "@/components/ui/PullToRefresh";
import RunwayBoard from "@/components/ui/RunwayBoard";
import RunwayWarning from "@/components/ui/RunwayWarning";
import Sheet from "@/components/ui/Sheet";
import StatusPill from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import {
  accounts, awaitingApproval, billDetails, departures, departuresSummary, essentialsPerMonth, fmt, fx, goodNews, goodNewsShort, pendingIncome,
  projection, projectionShortfallIndex, projectionYDomain, reservePct, runway, runwayTrend, runwayWarning, scenarios,
} from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";

export default function DashboardPage() {
  const router = useRouter();
  const toast = useToast();
  const [pendingConfirmed, setPendingConfirmed] = useState(false);
  const [bill, setBill] = useState<number | null>(null);
  const [updated, setUpdated] = useState(runway.updated);
  // Set by onboarding when setup finishes: the runway flaps count up to 4.6 once.
  const [countUp, setCountUp] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("selfshield-countup") === "1") {
        sessionStorage.removeItem("selfshield-countup");
        setCountUp(true);
      }
    } catch {
      /* storage unavailable: show the figure without animation */
    }
  }, []);

  // Dashboard uses the plain-language event names from Figma for the top three scenarios.
  const hardestLabels: Record<string, string> = {
    S02: "Transfer from home delayed 60 days",
    S01: "Taka falls 40% in a month",
    S05: "Earnings stop for 8 weeks",
  };
  const hardest = Object.keys(hardestLabels).map((id) => {
    const s = scenarios.find((x) => x.id === id)!;
    return { ...s, name: hardestLabels[id] };
  });

  const openBill = bill === null ? null : { ...departures[bill], ...billDetails[bill] };

  return (
    <PullToRefresh onRefresh={() => setUpdated("Updated just now")}>
      <RunwayWarning
        className="max-md:order-3"
        severity="Watch"
        {...runwayWarning}
        mobileTitle={runwayWarning.mobileTitle}
        mobileCause={runwayWarning.mobileCause}
        actions={[
          { label: "Send tuition in 3 parts (+0.7 mo)", onClick: () => router.push("/actions") },
          { label: "Ask for a payment plan (+1.1 mo)", variant: "Secondary", onClick: () => router.push("/scenarios?response=plan") },
        ]}
        extra={
          <Popover label="Why?" title="Why your runway dropped" className="max-md:self-start">
            <p className="body-sm text-ink-soft">
              In September 1 CAD cost 84.10 taka. Today it costs 88.40, so the same BDT 120,000 from home buys about CAD 70 less
              each month.
            </p>
            <p className="body-sm text-ink-soft">
              Over the months left in your plan that adds up to about half a month of runway. Your spending hasn’t changed.
            </p>
            <Link href="/scenarios" className="caption-strong text-primary hover:underline">
              See it in Scenarios
            </Link>
          </Popover>
        }
      />

      <div className="grid gap-6 [&>*]:min-w-0 max-md:contents xl:grid-cols-[minmax(0,1fr)_376px]">
        <RunwayBoard
          className="max-md:hidden"
          runway={runway.months}
          threshold={runway.threshold}
          axis={runway.axis}
          statusText="On schedule"
          worstCase={runway.worstCase}
          sentence={runway.sentence}
          updated={updated}
          trend={runwayTrend}
          countUp={countUp}
          footer={[
            { label: "Next big payment", value: "Tuition, 15 Jan", tone: "amber" },
            { label: "Covered until", value: runway.coveredUntil, tone: "go" },
          ]}
        />
        <RunwayBoard
          variant="compact"
          className="md:hidden max-md:order-1"
          runway={runway.months}
          threshold={runway.threshold}
          axis={runway.axis.slice(0, 6)}
          statusText="On schedule"
          sentence={runway.sentence}
          countUp={countUp}
        />

        <div className="flex flex-col gap-4 max-md:contents md:grid md:grid-cols-2 xl:flex">
          <p className="flex items-start gap-2.5 rounded-md bg-zone-soft px-4 py-3 caption-strong text-ink max-md:order-2 md:col-span-2">
            {/* zone-deep, not zone-accent: Home's amber accent is under 3:1 on its own soft fill. */}
            <Icon name="check-circle" size={18} className="mt-px shrink-0 text-zone-deep" />
            <span className="md:hidden">{goodNewsShort}</span>
            <span className="max-md:hidden">{goodNews}</span>
          </p>

          <section aria-labelledby="shortage-h" className="flex flex-col gap-2 rounded-lg bg-critical-tint p-5 max-md:order-5">
            <p id="shortage-h" className="flex items-center gap-2 overline text-critical">
              <Icon name="calendar" size={16} />
              First possible shortfall
            </p>
            <p className="heading-2 text-ink">{runway.earliestShortage.date}</p>
            <p className="body-sm text-ink-soft">{runway.earliestShortage.text}</p>
            <Link href="/scenarios?scenario=S02" className="mt-1 inline-flex items-center gap-1 caption-strong text-primary hover:underline">
              See the three ways to close the gap
              <Icon name="arrow-right" size={14} />
            </Link>
          </section>

          <section aria-label="Balances (simulated)" className={cn(card, "flex flex-col px-4 py-2 max-md:order-6")}>
            {[
              { code: "CAD", tone: "bg-fx-host", name: accounts.chequing.name, meta: accounts.chequing.role, value: fmt(accounts.chequing.balance, 2) },
              { code: "BDT", tone: "bg-fx-home", name: accounts.savings.name, meta: `Home · ≈ CAD ${fmt(accounts.savings.balance / fx.rate)} at ${fx.rate.toFixed(2)}`, value: fmt(accounts.savings.balance) },
              { code: "RSV", tone: "bg-primary-pressed", name: accounts.reserve.name, meta: `Target CAD ${fmt(accounts.reserve.target)} · ${reservePct}%`, value: fmt(accounts.reserve.balance, 2) },
            ].map((a, i) => (
              <div key={a.code} className={cn("flex items-center gap-3 py-3", i < 2 && "border-b border-rule")}>
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-md caption-strong text-on-primary", a.tone)}>
                  {a.code}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="body-sm-strong text-ink">{a.name}</span>
                  <span className="caption text-ink-muted">{a.meta}</span>
                </span>
                <span className="figure-m text-ink">{a.value}</span>
              </div>
            ))}
            <div
              className="mb-2 h-1.5 overflow-hidden rounded-pill bg-surface-alt"
              role="progressbar"
              aria-label="Emergency reserve progress"
              aria-valuenow={reservePct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-pill bg-primary-soft" style={{ width: `${reservePct}%` }} />
            </div>
          </section>
        </div>
      </div>

      <section aria-labelledby="proj-h" className={cn(card, "flex flex-col gap-4 p-5 max-md:order-7 sm:p-6")}>
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id="proj-h" className="title text-ink">Next 12 months</h2>
            <p className="caption text-ink-muted">Shown in CAD. Money you’re still waiting on isn’t counted.</p>
          </div>
          <Link href="/plan" className="inline-flex shrink-0 items-center gap-1 caption-strong text-zone-deep hover:underline">
            Open in Plan
            <Icon name="chevron-right" size={14} />
          </Link>
        </div>
        <ProjectionChart data={projection} essentials={essentialsPerMonth} shortfallIndex={projectionShortfallIndex} yDomain={projectionYDomain} />
        <div className="flex flex-col gap-3 rounded-md bg-info-tint px-4 py-3 sm:flex-row sm:items-center">
          {pendingConfirmed ? (
            <StatusPill status="Safe" label="Confirmed and added" />
          ) : (
            <StatusPill status="Info" label="Waiting on" />
          )}
          <p className="flex-1 caption text-ink-soft">{pendingIncome.text}</p>
          {!pendingConfirmed && (
            <Button
              size="Small"
              variant="Ghost"
              onClick={() => {
                setPendingConfirmed(true);
                toast("GST/HST credit confirmed. Updating your runway.");
              }}
            >
              Confirm
            </Button>
          )}
        </div>
      </section>

      <div className="grid gap-6 [&>*]:min-w-0 max-md:order-4 xl:grid-cols-[minmax(0,1fr)_430px]">
        <section aria-labelledby="dep-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
          <CardHeader
            title="Coming up"
            caption="Rent, tuition and bills for the next two months."
            link="View all"
            href="/plan"
            linkClassName="text-zone-deep"
          />
          <div className="overflow-hidden rounded-lg bg-board-bg">
            <div className="hidden gap-4 border-b border-board-seam px-4 py-2.5 sm:flex" aria-hidden>
              <span className="board-label w-[72px] text-board-muted">Date</span>
              <span className="board-label flex-1 text-board-muted">Destination</span>
              <span className="board-label w-24 text-board-muted">Amount</span>
              <span className="board-label w-10 text-board-muted">From</span>
              <span className="board-label w-[112px] text-board-muted">Status</span>
            </div>
            <ul aria-label="Upcoming payments">
              {departures.map((d, i) => (
                <DepartureRow key={`${d.date}-${d.destination}`} {...d} onClick={() => setBill(i)} />
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-md bg-primary-wash px-4 py-3">
            <span className="flex-1 body-sm-strong text-primary-pressed">Due in the next two months</span>
            <span className="figure-m text-primary-pressed">{departuresSummary.total}</span>
            <StatusPill status="Safe" label={departuresSummary.covered} />
          </div>
        </section>

        <div className="flex flex-col gap-6 max-md:-order-1">
          <section aria-labelledby="await-h" className={cn(card, "flex flex-col gap-4 p-5")}>
            <div className="flex items-start gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 id="await-h" className="title text-ink">Waiting for you</h2>
                <p className="caption text-ink-muted">Nothing moves until you say so</p>
              </div>
              <Link href="/actions" className="inline-flex shrink-0 items-center gap-1 caption-strong text-zone-deep hover:underline">
                Action centre
                <Icon name="chevron-right" size={14} />
              </Link>
            </div>
            <ul className="flex flex-col gap-3">
              {awaitingApproval.map((a) => (
                <li key={a.title}>
                  <Link href="/actions" className="card-interactive flex items-center gap-3 rounded-lg border border-rule bg-bg p-4">
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      <TierBadge tier={2} className="self-start" />
                      <span className="body-sm-strong text-ink">{a.title}</span>
                      <span className="caption text-ink-muted">{a.meta}</span>
                    </span>
                    <Icon name="chevron-right" size={18} className="text-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="hard-h" className={cn(card, "flex flex-col gap-4 p-5")}>
            <div className="flex items-start gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 id="hard-h" className="title text-ink">What could hurt most</h2>
                <p className="caption text-ink-muted">Checked this morning</p>
              </div>
              <Link href="/scenarios" className="inline-flex shrink-0 items-center gap-1 caption-strong text-zone-deep hover:underline">
                All scenarios
                <Icon name="chevron-right" size={14} />
              </Link>
            </div>
            <ul className="flex flex-col gap-4">
              {hardest.map((s) => {
                const watch = s.runway < 6;
                return (
                  <li key={s.id} className="flex flex-col gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="mono text-ink-subtle">{s.id}</span>
                      <span className="flex-1 body-sm text-ink">{s.name}</span>
                      <span className={cn("figure-m", watch ? "text-caution" : "text-secure")}>{s.runway.toFixed(1)} mo</span>
                    </div>
                    <div className="h-1 rounded-pill bg-surface-alt" aria-hidden>
                      <div className={cn("h-full rounded-pill", watch ? "bg-caution" : "bg-secure")} style={{ width: `${(s.runway / 12) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <Sheet
        open={openBill !== null}
        onClose={() => setBill(null)}
        title={openBill?.destination.replace(" · ", ", ") ?? ""}
        description={openBill ? `${openBill.amount}, due ${openBill.date}` : undefined}
        footer={
          <>
            <Link href="/plan" className="inline-flex h-9 items-center rounded-md bg-primary px-3.5 caption-strong text-on-primary hover:bg-primary-pressed">
              See it in Plan
            </Link>
            <Button size="Small" variant="Secondary" onClick={() => setBill(null)}>
              Close
            </Button>
          </>
        }
      >
        {openBill && (
          <>
            <StatusPill
              status={openBill.status === "Paid" ? "Safe" : openBill.status === "Delayed" ? "Risk" : openBill.status === "Boarding" ? "Watch" : "Info"}
              label={openBill.statusText}
            />
            <dl className="flex flex-col divide-y divide-rule rounded-lg border border-rule">
              {[
                ["Paid to", openBill.payee],
                ["From", openBill.gate === "CHQ" ? accounts.chequing.name : openBill.gate],
                ["How it’s paid", openBill.method],
                ["History", openBill.history],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5 px-4 py-3">
                  <dt className="caption text-ink-muted">{k}</dt>
                  <dd className="body-sm text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="body-sm text-ink-soft">{openBill.note}</p>
          </>
        )}
      </Sheet>
    </PullToRefresh>
  );
}
