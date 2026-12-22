"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProjectionChart from "@/components/charts/ProjectionChart";
import RunwayPanel from "@/components/sections/RunwayPanel";
import Button, { buttonClasses } from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Popover from "@/components/ui/Popover";
import PullToRefresh from "@/components/ui/PullToRefresh";
import Sheet from "@/components/ui/Sheet";
import StatusPill from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import {
  accounts, awaitingApproval, billDetails, cad, departures, essentialsPerMonth, fmt, fx, paymentPlanRequest, pendingIncome, pendingTransfer,
  projection, projectionShortfallIndex, projectionYDomain, reservePct, responses, runway, runwayTrend, runwayTrendChange, scenarios, student, tuition,
} from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";

function SectionHead({ id, title, caption, href, link }: { id: string; title: string; caption?: string; href?: string; link?: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2 id={id} className="title text-ink">
          {title}
        </h2>
        {caption && <p className="caption text-ink-muted">{caption}</p>}
      </div>
      {href && link && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 caption-strong text-primary hover:underline">
          {link}
          <Icon name="chevron-right" size={14} />
        </Link>
      )}
    </div>
  );
}

const daysBetween = (fromIso: string, toIso: string) => Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 86_400_000);

/** Status text and tone for a payment row. */
const rowTone = (status: (typeof departures)[number]["status"]) =>
  status === "Paid" ? "text-secure" : status === "Boarding" ? "text-primary-pressed" : status === "Delayed" ? "text-critical" : "text-ink-muted";

export default function DashboardPage() {
  const toast = useToast();
  const [pendingConfirmed, setPendingConfirmed] = useState(false);
  const [bill, setBill] = useState<number | null>(null);
  const [updated, setUpdated] = useState(runway.updated);
  // Set by onboarding when setup finishes: the runway figure counts up to 4.6 once.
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

  // Plain-language names for the three scenarios that would hurt most.
  const hardestLabels: Record<string, string> = {
    S02: "Transfer from home delayed 60 days",
    S01: "Taka falls 40% in a month",
    S05: "Earnings stop for 8 weeks",
  };
  const hardest = Object.keys(hardestLabels).map((id) => ({ ...scenarios.find((x) => x.id === id)!, name: hardestLabels[id] }));

  // Payments: confirmed bills in the period, and the scenario-only row kept apart.
  const bills = departures.map((d, i) => ({ ...d, i })).filter((d) => !d.worstCase);
  const scenarioBills = departures.map((d, i) => ({ ...d, i })).filter((d) => d.worstCase);
  const dueTotal = bills.reduce((s, d) => s + d.amountCad, 0);
  const paidTotal = bills.filter((d) => d.status === "Paid").reduce((s, d) => s + d.amountCad, 0);
  const period = `${bills[0].date} to ${bills[bills.length - 1].date}`;

  const tuitionPct = Math.round((tuition.saved / tuition.amount) * 100);
  const tuitionDays = daysBetween(student.todayIso, tuition.dueIso);
  const shortage = runway.earliestShortage;
  const planResponse = responses.find((r) => r.id === "plan")!;
  const openBill = bill === null ? null : { ...departures[bill], ...billDetails[bill] };

  return (
    <PullToRefresh onRefresh={() => setUpdated("Updated just now")}>
      {/* 1 · Runway first, then next payment and approvals; options last on small screens.
           From 1024 px: runway and options on the left, payment and approvals on the right. */}
      <div className="grid gap-6 [&>*]:min-w-0 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <RunwayPanel
          className="md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-1"
          months={runway.months}
          threshold={runway.threshold}
          axis={runway.axis}
          updated={updated}
          trend={runwayTrend}
          countUp={countUp}
          change={`Down ${fmt(Math.abs(runwayTrendChange), 1)} months since September, mostly because the taka weakened.`}
          assumption={`Counts money from home as arriving 60 days late. Even then, you could keep studying until ${runway.coveredUntil.charAt(0).toLowerCase()}${runway.coveredUntil.slice(1)}.`}
          why={
            <Popover
              label="Why?"
              title="Why your runway dropped"
              buttonClassName="caption-strong text-board-ink underline decoration-board-muted underline-offset-4 hover:decoration-board-ink"
              panelClassName="max-sm:left-auto max-sm:right-0"
            >
              <p className="body-sm text-ink-soft">
                In September 1 CAD cost 84.10 taka. Today it costs {fx.rate.toFixed(2)}, so the same BDT 120,000 from home buys about CAD 70
                less each month.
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

        <section aria-labelledby="next-h" className={cn(card, "flex flex-col gap-4 p-5 lg:col-start-2 lg:row-start-1")}>
          <SectionHead id="next-h" title="Next major payment" />
          <div className="flex flex-col gap-1">
            <p className="body-sm-strong text-ink">Winter tuition</p>
            <p className="text-[32px] font-semibold leading-9 tabular-nums text-ink">{cad(tuition.amount)}</p>
            <p className="body-sm text-ink-muted">
              Due {tuition.dueLong}, in {tuitionDays} days
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <div
              className="h-2 overflow-hidden rounded-pill bg-surface-alt"
              role="progressbar"
              aria-label="Tuition saved"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={tuitionPct}
              aria-valuetext={`${cad(tuition.saved)} of ${cad(tuition.amount)} saved, ${tuitionPct}%`}
            >
              <div className="h-full rounded-pill bg-primary" style={{ width: `${tuitionPct}%` }} />
            </div>
            <div className="flex flex-wrap justify-between gap-x-3 caption tabular-nums">
              <span className="caption-strong text-ink">
                {cad(tuition.saved)} saved · {tuitionPct}%
              </span>
              <span className="text-ink-muted">{cad(tuition.amount - tuition.saved)} to go</span>
            </div>
          </div>
          <p className="caption text-ink-soft">
            Three transfers from home cover the rest by {tuition.coveredBy}. The first is waiting for your approval.
          </p>
          <Link href="/plan" className="mt-auto inline-flex items-center gap-1 self-start caption-strong text-primary hover:underline">
            See the saving plan
            <Icon name="chevron-right" size={14} />
          </Link>
        </section>

        <section aria-labelledby="await-h" className={cn(card, "flex flex-col gap-4 p-5 lg:col-start-2 lg:row-start-2")}>
          <SectionHead id="await-h" title={`Waiting for your approval (${awaitingApproval.length})`} caption="Nothing moves until you say so." href="/actions" link="Action centre" />
          <ul className="flex flex-col divide-y divide-rule rounded-lg border border-rule">
            {awaitingApproval.map((a) => (
              <li key={a.title}>
                <Link href="/actions" className="flex items-center gap-3 px-4 py-3 hover:bg-surface-alt">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="body-sm-strong text-ink">{a.title}</span>
                    <span className="caption text-ink-muted">{a.detail}</span>
                    <span className="flex items-center gap-1 caption-strong text-caution">
                      <Icon name="clock" size={13} />
                      Expires in {a.expiresIn}
                    </span>
                  </span>
                  <Icon name="chevron-right" size={18} className="shrink-0 text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="options-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6 md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-2")}>
          <SectionHead id="options-h" title="Explore options" caption="Ways to add runway. Nothing happens until you approve it." />
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "Send tuition in 3 parts",
                gain: pendingTransfer.runwayGain,
                detail: `Three smaller transfers from home instead of one, finishing by ${tuition.coveredBy}. Fees are CAD 18 higher; less of your money is exposed if the taka falls.`,
                approval: `You approve each transfer. ${pendingTransfer.leg} is waiting now.`,
                cta: `Review ${pendingTransfer.leg.toLowerCase()}`,
                href: "/actions",
              },
              {
                title: "Ask for a payment plan",
                gain: paymentPlanRequest.runwayGain,
                detail: `${planResponse.detail}. The fee office decides; the request costs nothing.`,
                approval: "You approve the letter before it goes to the fee office.",
                cta: "Compare it in Scenarios",
                href: "/scenarios?response=plan",
              },
            ].map((o) => (
              <li key={o.title} className="flex flex-col gap-3 rounded-lg border border-rule p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className="body-sm-strong text-ink">{o.title}</h3>
                  <p className="caption-strong tabular-nums text-secure">
                    About +{fmt(o.gain, 1)} months
                    <span className="sr-only"> of runway, estimated</span>
                  </p>
                </div>
                <p className="caption text-ink-soft">{o.detail}</p>
                <p className="flex items-start gap-1.5 caption text-ink-muted">
                  <Icon name="lock" size={14} className="mt-px shrink-0" />
                  {o.approval}
                </p>
                <Link href={o.href} className={buttonClasses("Secondary", "Small", "mt-auto self-start")}>
                  {o.cta}
                  <Icon name="arrow-right" size={14} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 2 · Projection, with the worst-case shortfall stated plainly */}
      <section aria-labelledby="proj-h" className={cn(card, "flex flex-col gap-5 p-5 sm:p-6")}>
        <SectionHead id="proj-h" title="Next 12 months" caption="Cash at the end of each month, in CAD. Money you’re still waiting on isn’t counted." href="/plan" link="Open in Plan" />
        <div className="flex flex-col gap-1 border-l-[3px] border-critical pl-4">
          <p className="title text-ink">
            {shortage.bill} could be {cad(shortage.short)} short.
          </p>
          <p className="body-sm text-ink-soft">{shortage.condition}.</p>
          <Link href="/scenarios?scenario=S02" className="mt-1 inline-flex items-center gap-1 self-start caption-strong text-primary hover:underline">
            Compare ways to close the gap
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>
        <ProjectionChart data={projection} essentials={essentialsPerMonth} shortfallIndex={projectionShortfallIndex} yDomain={projectionYDomain} />
        <div className="flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-center">
          <span className="flex">
            {pendingConfirmed ? <StatusPill status="Safe" label="Confirmed and added" /> : <StatusPill status="Info" label="Not counted yet" />}
          </span>
          <p className="flex-1 caption text-ink-soft">{pendingIncome.text.replace(/^Not counted yet: (\w)/, (_, c: string) => c.toUpperCase())}</p>
          {!pendingConfirmed && (
            <Button
              size="Small"
              variant="Ghost"
              onClick={() => {
                setPendingConfirmed(true);
                toast("GST/HST credit confirmed. Updating your runway.");
              }}
            >
              Confirm the GST/HST credit
            </Button>
          )}
        </div>
      </section>

      {/* 3 · Payments (wide), account details (narrow) */}
      <div className="grid gap-6 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="dep-h" className={cn(card, "flex flex-col gap-4 self-start p-5 sm:p-6")}>
          <SectionHead id="dep-h" title="Coming up" caption={`Bills from ${period}.`} href="/plan" link="View all" />
          <ul aria-label={`Bills, ${period}`} className="flex flex-col">
            {bills.map((d) => {
              const paid = d.status === "Paid";
              const major = d.status === "Boarding";
              return (
                <li key={d.i} className="border-b border-rule last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setBill(d.i)}
                    aria-label={`${d.destination.replace(" · ", ", ")}, ${d.amount}, ${d.date}, ${d.statusText}. Show details`}
                    className={cn(
                      "grid w-full grid-cols-[52px_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 rounded-md px-2 py-3 text-left hover:bg-surface-alt sm:grid-cols-[64px_minmax(0,1fr)_auto_104px]",
                      major && "bg-primary-wash hover:bg-primary-tint",
                    )}
                  >
                    <span className={cn("caption-strong tabular-nums", paid ? "text-ink-muted" : "text-ink")}>{d.date}</span>
                    <span className={cn("min-w-0", major ? "body-sm-strong text-ink" : paid ? "body-sm text-ink-muted" : "body-sm text-ink")}>
                      {d.destination.replace(" · ", ", ")}
                    </span>
                    <span className={cn("whitespace-nowrap text-right tabular-nums", major ? "body-sm-strong text-ink" : paid ? "body-sm text-ink-muted" : "body-sm text-ink")}>
                      {d.amount}
                    </span>
                    <span className={cn("col-start-2 flex items-center gap-1 caption-strong sm:col-start-auto sm:justify-end", rowTone(d.status))}>
                      {paid && <Icon name="check" size={13} />}
                      {d.statusText}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <dl className="grid grid-cols-3 gap-3 border-t border-rule pt-4">
            {[
              ["Due in this period", cad(dueTotal)],
              ["Already paid", cad(paidTotal)],
              ["Still to pay", cad(dueTotal - paidTotal)],
            ].map(([k, v], i) => (
              <div key={k} className="flex flex-col gap-0.5">
                <dt className="caption text-ink-muted">{k}</dt>
                <dd className={cn("figure-m whitespace-nowrap", i === 2 ? "text-ink" : "text-ink-soft")}>{v}</dd>
              </div>
            ))}
          </dl>

          {scenarioBills.length > 0 && (
            <div className="flex flex-col gap-2 rounded-lg border border-dashed border-border-strong p-4">
              <h3 className="flex items-center gap-1.5 caption-strong text-ink">
                <Icon name="scenarios" size={14} />
                Scenario, not a bill yet
              </h3>
              <p className="caption text-ink-muted">Only at risk if money from home arrives 60 days late. Not included in the totals above.</p>
              <ul>
                {scenarioBills.map((d) => (
                  <li key={d.i}>
                    <button
                      type="button"
                      onClick={() => setBill(d.i)}
                      aria-label={`Scenario: ${d.destination.replace(" · ", ", ")}, ${d.amount}, ${d.date}, ${d.statusText}. Show details`}
                      className="grid w-full grid-cols-[52px_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5 rounded-md px-2 py-2 text-left hover:bg-surface-alt sm:grid-cols-[64px_minmax(0,1fr)_auto_104px]"
                    >
                      <span className="caption-strong tabular-nums text-ink">{d.date}</span>
                      <span className="body-sm text-ink">{d.destination.replace(" · ", ", ")}</span>
                      <span className="whitespace-nowrap text-right body-sm tabular-nums text-ink">{d.amount}</span>
                      <span className="col-start-2 caption-strong text-critical sm:col-start-auto sm:text-right">{d.statusText}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:items-start lg:flex lg:items-stretch">
          <section aria-labelledby="acct-h" className={cn(card, "flex flex-col gap-3 p-5")}>
            <SectionHead id="acct-h" title="Accounts" caption="Simulated balances. No real money." />
            <p className="flex items-center gap-2 rounded-md border border-rule px-3 py-2 caption text-ink-soft">
              <Icon name="exchange" size={14} className="shrink-0 text-ink-muted" />
              <span>
                Dhaka → Toronto: <span className="caption-strong tabular-nums text-ink">1 CAD = {fx.rate.toFixed(2)} BDT</span>, taka {fx.change}
              </span>
            </p>
            <dl className="flex flex-col divide-y divide-rule">
              <div className="flex items-baseline gap-3 py-3">
                <dt className="flex min-w-0 flex-1 flex-col">
                  <span className="body-sm-strong text-ink">{accounts.chequing.name}</span>
                  <span className="caption text-ink-muted">Toronto, day to day</span>
                </dt>
                <dd className="figure-m whitespace-nowrap text-ink">CAD {fmt(accounts.chequing.balance, 2)}</dd>
              </div>
              <div className="flex items-baseline gap-3 py-3">
                <dt className="flex min-w-0 flex-1 flex-col">
                  <span className="body-sm-strong text-ink">{accounts.savings.name}</span>
                  <span className="caption text-ink-muted">Dhaka, home savings</span>
                </dt>
                <dd className="flex flex-col items-end">
                  <span className="figure-m whitespace-nowrap text-ink">BDT {fmt(accounts.savings.balance)}</span>
                  <span className="caption whitespace-nowrap tabular-nums text-ink-muted">≈ CAD {fmt(accounts.savings.balance / fx.rate)}</span>
                </dd>
              </div>
              <div className="flex flex-col gap-2 py-3">
                <div className="flex items-baseline gap-3">
                  <dt className="flex min-w-0 flex-1 flex-col">
                    <span className="body-sm-strong text-ink">{accounts.reserve.name}</span>
                    <span className="caption tabular-nums text-ink-muted">
                      {reservePct}% of the CAD {fmt(accounts.reserve.target)} target
                    </span>
                  </dt>
                  <dd className="figure-m whitespace-nowrap text-ink">CAD {fmt(accounts.reserve.balance, 2)}</dd>
                </div>
                <div
                  className="h-1.5 overflow-hidden rounded-pill bg-surface-alt"
                  role="progressbar"
                  aria-label="Emergency reserve progress"
                  aria-valuenow={reservePct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full rounded-pill bg-primary-soft" style={{ width: `${reservePct}%` }} />
                </div>
              </div>
            </dl>
          </section>

          <section aria-labelledby="hard-h" className={cn(card, "flex flex-col gap-4 p-5")}>
            <SectionHead id="hard-h" title="What could hurt most" caption="Months of runway in each case. Checked this morning." href="/scenarios" link="All scenarios" />
            <ul className="flex flex-col gap-1">
              {hardest.map((s) => {
                const watch = s.runway < 6;
                return (
                  <li key={s.id}>
                    <Link href={`/scenarios?scenario=${s.id}`} className="flex flex-col gap-2 rounded-md px-2 py-2 hover:bg-surface-alt">
                      <span className="flex items-baseline gap-2">
                        <span className="flex-1 body-sm text-ink">{s.name}</span>
                        <span className={cn("figure-m", watch ? "text-caution" : "text-secure")}>{s.runway.toFixed(1)} mo</span>
                      </span>
                      <span className="h-1 rounded-pill bg-surface-alt" aria-hidden>
                        <span className={cn("block h-full rounded-pill", watch ? "bg-caution" : "bg-secure")} style={{ width: `${(s.runway / 12) * 100}%` }} />
                      </span>
                    </Link>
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
        description={openBill ? `${openBill.amount}, due ${openBill.date}${openBill.worstCase ? " (worst case only)" : ""}` : undefined}
        footer={
          <>
            <Link href="/plan" className={buttonClasses("Primary", "Small")}>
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
