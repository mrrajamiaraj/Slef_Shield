"use client";

import Link from "next/link";
import { useState } from "react";
import BudgetRoute from "@/components/sections/BudgetRoute";
import WorkHoursPlanner from "@/components/sections/WorkHoursPlanner";
import CardHeader from "@/components/ui/CardHeader";
import Icon from "@/components/ui/Icon";
import RecommendationActions from "@/components/ui/RecommendationActions";
import SectionTabs from "@/components/ui/SectionTabs";
import SegmentedControl from "@/components/ui/SegmentedControl";
import StatTile from "@/components/ui/StatTile";
import StatusPill from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { cn } from "@/lib/cn";
import { budget, fmt, jobSearchFund, reservePlan, transferCompare, tuitionSchedule } from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";
const periods = ["December 2026", "Winter term", "Next 12 months"] as const;
const sectionTabs = [
  { id: "budget", label: "Budget" },
  { id: "reserve", label: "Reserve" },
  { id: "tuition", label: "Tuition" },
  { id: "transfers", label: "Transfers" },
  { id: "hours", label: "Work hours" },
  { id: "after", label: "After graduation" },
];
const section = "flex flex-col gap-4 outline-none";

function Assumptions({ items }: { items: string[] }) {
  return (
    <div className="flex flex-col gap-2 rounded-md bg-bg p-4">
      <p className="overline text-ink-muted">How we worked this out</p>
      <ul className="flex list-disc flex-col gap-1 pl-4 caption text-ink-soft marker:text-ink-faint">
        {items.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
    </div>
  );
}

export default function PlanPage() {
  const [period, setPeriod] = useState<(typeof periods)[number]>("December 2026");

  return (
    <>
      <SectionTabs items={sectionTabs} label="Plan sections" className="-mt-4" />

      <section id="budget" data-section tabIndex={-1} aria-labelledby="route-h" className={section}>
        <div className={cn(card, "flex flex-col gap-2 p-5 sm:p-6")}>
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 id="route-h" className="title text-ink">Where December’s money goes</h2>
              <p className="caption text-ink-muted">In CAD. Point at a bar to see what’s in it.</p>
            </div>
          </div>
          <BudgetRoute />
        </div>
        <div aria-labelledby="budget-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 id="budget-h" className="title text-ink">{period === "December 2026" ? "December budget" : `Budget for ${period === "Winter term" ? "the winter term" : "the next 12 months"}`}</h2>
              <p className="caption text-ink-muted">{budget.caption}</p>
            </div>
            <SegmentedControl
              label="Plan period"
              options={periods.map((p) => ({ value: p, label: p }))}
              value={period}
              onChange={setPeriod}
            />
          </div>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <caption className="sr-only">Monthly budget by category with amount spent so far</caption>
              <thead>
                <tr className="border-b border-rule">
                  <th scope="col" className="py-2 overline text-ink-muted">Category</th>
                  <th scope="col" className="py-2 overline text-ink-muted">Cur.</th>
                  <th scope="col" className="py-2 overline text-ink-muted">Budget</th>
                  <th scope="col" className="py-2 overline text-ink-muted">Spent</th>
                  <th scope="col" className="w-[30%] py-2 overline text-ink-muted">Used</th>
                </tr>
              </thead>
              <tbody>
                {budget.rows.map((r) => {
                  const pct = r.budget ? Math.min(100, Math.round((r.spent / r.budget) * 100)) : 0;
                  const over = r.spent > r.budget;
                  return (
                    <tr key={r.category} className="border-b border-rule last:border-b-0">
                      <th scope="row" className="py-3 font-normal">
                        <span className="block body-sm-strong text-ink">{r.category}</span>
                        <span className={cn("caption", r.type === "Essential" ? "text-ink-muted" : "text-primary")}>{r.type}</span>
                      </th>
                      <td className="py-3">
                        <span className={cn("rounded-sm px-1.5 py-0.5 caption", r.cur === "CAD" ? "bg-primary-tint text-primary-pressed" : "bg-hope-tint text-brass-text")}>
                          {r.cur}
                        </span>
                      </td>
                      <td className="py-3 body-sm text-ink">{fmt(r.budget)}</td>
                      <td className={cn("py-3 body-sm", over ? "font-semibold text-caution" : "text-ink")}>
                        {fmt(r.spent)}
                        {over && <span className="sr-only"> (over budget)</span>}
                      </td>
                      <td className="py-3">
                        <div
                          className="h-1 rounded-pill bg-surface-alt"
                          role="meter"
                          aria-label={`${r.category} used`}
                          aria-valuenow={Math.round((r.spent / r.budget) * 100)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div className={cn("h-full rounded-pill", over ? "bg-caution" : "bg-primary-soft")} style={{ width: `${Math.max(pct, 2)}%` }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div className="grid gap-6 [&>*]:min-w-0 lg:grid-cols-2">
        <section id="reserve" data-section tabIndex={-1} aria-labelledby="reserve-h" className={cn(card, section, "p-5 sm:p-6")}>
          <div className="flex items-center gap-2">
            <TierBadge tier={1} />
          </div>
          <h2 id="reserve-h" className="heading-3 text-ink">Emergency reserve</h2>
          <p className="flex items-baseline gap-2">
            <span className="display-runway text-[44px] leading-[52px] text-ink">{fmt(reservePlan.recommended)}</span>
            <span className="body-sm text-ink-muted">CAD recommended</span>
          </p>
          <p className="body-sm text-ink-soft">{reservePlan.rationale}</p>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between caption">
              <span className="caption-strong text-ink">Saved CAD {fmt(reservePlan.saved)}</span>
              <span className="text-ink-muted">{reservePlan.pct}%</span>
            </div>
            <div className="h-1.5 rounded-pill bg-surface-alt" role="progressbar" aria-label="Reserve saved" aria-valuenow={reservePlan.pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-pill bg-zone-accent" style={{ width: `${reservePlan.pct}%` }} />
            </div>
            <p className="caption text-ink-muted">{reservePlan.note}</p>
          </div>
          <Assumptions items={reservePlan.assumptions} />
          <RecommendationActions
            name="Reserve target"
            change={{ label: "Emergency fund target", value: reservePlan.recommended, min: 1000, max: 8000, step: 50, prefix: "CAD" }}
          />
        </section>

        <section id="tuition" data-section tabIndex={-1} aria-labelledby="tuition-h" className={cn(card, section, "p-5 sm:p-6")}>
          <CardHeader title="Tuition savings" caption="How you’re saving for each instalment." link="Fee invoices" href="/plan" />
          <span id="tuition-h" className="sr-only">Tuition savings</span>
          {tuitionSchedule.map((t) => {
            const pct = Math.round((t.saved / t.total) * 100);
            return (
              <article key={t.title} className="flex flex-col gap-3 rounded-lg border border-rule p-4">
                <div className="flex items-start gap-2">
                  <Icon name="graduation" size={18} className="mt-0.5 text-ink" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="body-sm-strong text-ink">{t.title}</h3>
                    <p className="caption text-ink-muted">{t.meta}</p>
                  </div>
                  <StatusPill status={t.status.status} label={t.status.label} />
                </div>
                <p className="flex items-baseline gap-2">
                  <span className="figure-l text-ink">CAD {fmt(t.saved)}</span>
                  <span className="mono text-ink-muted">of CAD {fmt(t.total)}</span>
                </p>
                <div className="h-1.5 rounded-pill bg-surface-alt" role="progressbar" aria-label={`${t.title} saved`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-pill bg-zone-accent" style={{ width: `${Math.max(pct, 1)}%` }} />
                </div>
                <ol className={cn("grid gap-2", t.steps.length > 2 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2")}>
                  {t.steps.map((s) => (
                    <li key={s.label} className={cn("flex flex-col rounded-md px-2.5 py-2", "current" in s && s.current ? "bg-primary-wash" : "bg-bg")}>
                      <span className={cn("mono", "current" in s && s.current ? "text-primary" : "text-ink-muted")}>{s.label}</span>
                      <span className="caption-strong text-ink">{s.value}</span>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </section>

      </div>

      <section id="transfers" data-section tabIndex={-1} aria-labelledby="compare-h" className={cn(card, section, "p-5 sm:p-6")}>
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id="compare-h" className="title text-ink">One transfer or three?</h2>
            <p className="caption text-ink-muted">{transferCompare.caption}</p>
          </div>
          <TierBadge tier={1} />
        </div>
        <div className="relative overflow-x-auto rounded-lg border border-rule">
          <table className="w-full min-w-[640px] text-left">
            <caption className="sr-only">Comparison of one transfer today, one transfer on 2 January, and three staged transfers</caption>
            <thead>
              <tr className="border-b border-rule">
                <td className="w-[24%]" />
                {transferCompare.options.map((o, i) => (
                  <th key={o} scope="col" className={cn("px-4 py-4 body-sm-strong text-ink", i === 2 && "border-t-2 border-zone-accent bg-zone-soft")}>
                    <span className="flex flex-wrap items-center gap-2">
                      {o}
                      {i === 2 && <StatusPill status="Safe" label="Recommended" />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transferCompare.rows.map((r) => (
                <tr key={r.label} className="border-b border-rule last:border-b-0">
                  <th scope="row" className="px-4 py-3 caption font-normal text-ink-muted">{r.label}</th>
                  {r.values.map((v, i) => (
                    <td key={i} className={cn("px-4 py-3 mono text-ink-soft", i === 2 && "bg-zone-soft")}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Assumptions items={transferCompare.assumptions} />
        <RecommendationActions
          name="Staged transfer plan"
          change={{ label: "Number of transfers", value: 3, min: 1, max: 4, suffix: "transfers" }}
        />
      </section>

      <section id="hours" data-section tabIndex={-1} aria-labelledby="hours-h" className={cn(card, section, "p-5 sm:p-6")}>
        <div className="flex flex-col gap-0.5">
          <h2 id="hours-h" className="title text-ink">Work hours</h2>
          <p className="caption text-ink-muted">Your planned shifts against your visa limit.</p>
        </div>
        <WorkHoursPlanner />
      </section>

      <section id="after" data-section tabIndex={-1} aria-labelledby="grad-h" className={cn(card, section, "p-5 sm:p-6")}>
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id="grad-h" className="title text-ink">After you graduate</h2>
            <p className="caption text-ink-muted">A fund to carry you from the end of your scholarship in August 2028 to your first salary.</p>
          </div>
          <TierBadge tier={1} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {jobSearchFund.map((s) => (
            <StatTile
              key={s.label}
              label={s.label}
              value={s.value}
              caption={s.caption}
              className={cn("border-none bg-bg", "tone" in s && s.tone === "primary" && "[&>p:nth-child(2)]:text-primary")}
            />
          ))}
        </div>
        <Link href="/scenarios" className="inline-flex items-center gap-1 self-start caption-strong text-primary hover:underline">
          See the post-graduation gap scenario
          <Icon name="arrow-right" size={14} />
        </Link>
      </section>
    </>
  );
}
