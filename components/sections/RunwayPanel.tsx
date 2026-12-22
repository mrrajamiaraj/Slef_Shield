"use client";

import { useId, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import { useCountUp } from "@/components/ui/RunwayBoard";
import { cn } from "@/lib/cn";

export type TrendPoint = { date: string; months: number };

const one = (n: number) => n.toFixed(1);
const monthsWord = (n: number) => (Number.isInteger(n) ? `${n} months` : `${one(n)} months`);

/**
 * Horizontal scale from 0 to `scaleMonths`: the filled part is the runway, the amber tick is the
 * alert threshold. Both are labelled on the scale; the labels sit on opposite sides of their marks
 * so they never collide. Calendar months run underneath.
 */
function RunwayScale({ months, threshold, scaleMonths, axis }: { months: number; threshold: number; scaleMonths: number; axis: string[] }) {
  const pct = (m: number) => Math.min(100, Math.max(0, (m / scaleMonths) * 100));
  const now = pct(months);
  const alert = pct(threshold);
  const nowRight = months >= threshold; // current label to the right of its mark, alert label to the left
  return (
    <div
      role="img"
      aria-label={`Runway scale from 0 to ${scaleMonths} months. You have ${one(months)} months; alerts start below ${monthsWord(threshold)}.`}
      className="flex flex-col gap-2"
    >
      <div className="relative h-5">
        <span
          className={cn("absolute bottom-0 whitespace-nowrap caption-strong tabular-nums text-board-ink", nowRight ? "pl-1" : "-translate-x-full pr-1")}
          style={{ left: `${now}%` }}
        >
          {one(months)} now
        </span>
        <span
          className={cn("absolute bottom-0 whitespace-nowrap caption text-board-amber", nowRight ? "-translate-x-full pr-1.5" : "pl-1.5")}
          style={{ left: `${alert}%` }}
        >
          Alert below {monthsWord(threshold)}
        </span>
      </div>
      <div className="relative h-2.5 rounded-pill bg-board-flap">
        <div className="absolute inset-y-0 left-0 rounded-pill bg-board-ink" style={{ width: `${now}%` }} />
        <span className="absolute -top-2 h-[26px] w-0.5 -translate-x-1/2 rounded-pill bg-board-amber" style={{ left: `${alert}%` }} />
        <span
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-pill border-[3px] border-board-bg bg-board-ink"
          style={{ left: `${now}%` }}
        />
      </div>
      <div className="relative h-4" aria-hidden>
        {axis.map((m, i) => (
          <span
            key={m}
            className={cn(
              "absolute top-0 caption",
              i === 0 ? "text-board-ink" : "-translate-x-1/2 text-board-muted",
              i === axis.length - 1 && i > 0 && "-translate-x-full",
            )}
            style={{ left: `${pct(i)}%` }}
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}

/** "Since September" change with a sparkline and a table alternative. */
function RunwayHistory({ trend, threshold }: { trend: TrendPoint[]; threshold: number }) {
  const [asTable, setAsTable] = useState(false);
  const tableId = useId();
  const values = trend.map((t) => t.months);
  const first = values[0];
  const last = values[values.length - 1];
  const min = Math.min(threshold, ...values) - 0.2;
  const max = Math.max(...values) + 0.1;
  const x = (i: number) => (i / (trend.length - 1)) * 100;
  const y = (v: number) => 24 - ((v - min) / (max - min)) * 24;
  const summary = `Runway each week from ${trend[0].date} to ${trend[trend.length - 1].date}: from ${one(first)} to ${one(last)} months. Lowest ${one(
    Math.min(...values),
  )}. Alert level ${threshold}.`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="caption text-board-muted">Week by week since {trend[0].date}</span>
        <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-6 w-24 shrink-0" role="img" aria-label={summary}>
          <line x1="0" x2="100" y1={y(threshold)} y2={y(threshold)} stroke="var(--board-amber)" strokeDasharray="2 3" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <polyline points={trend.map((t, i) => `${x(i)},${y(t.months)}`).join(" ")} fill="none" stroke="var(--board-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <button
          type="button"
          aria-expanded={asTable}
          aria-controls={tableId}
          onClick={() => setAsTable((v) => !v)}
          className="caption-strong text-board-ink underline decoration-board-muted underline-offset-4 hover:decoration-board-ink"
        >
          {asTable ? "Hide table" : "Show as table"}
        </button>
      </div>
      {asTable && (
        <div id={tableId} className="max-h-48 max-w-xs overflow-y-auto rounded-md border border-board-seam">
          <table className="w-full text-left">
            <caption className="sr-only">{summary}</caption>
            <thead className="sticky top-0 bg-board-bg">
              <tr>
                <th scope="col" className="px-3 py-1.5 caption text-board-muted">Week of</th>
                <th scope="col" className="px-3 py-1.5 text-right caption text-board-muted">Runway</th>
              </tr>
            </thead>
            <tbody>
              {trend.map((t) => (
                <tr key={t.date} className="border-t border-board-seam">
                  <th scope="row" className="px-3 py-1 caption font-normal text-board-ink">{t.date}</th>
                  <td className="px-3 py-1 text-right caption tabular-nums text-board-ink">{one(t.months)} months</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * The dashboard's signature: how long the money lasts, on the dark panel.
 * The figure, why it moved, the one assumption behind it, a labelled scale, and the history.
 */
export default function RunwayPanel({
  months,
  threshold,
  scaleMonths = 6,
  axis,
  change,
  assumption,
  why,
  updated,
  trend,
  countUp = false,
  className,
}: {
  months: number;
  threshold: number;
  scaleMonths?: number;
  /** Labels under the scale, one per month from today. */
  axis: string[];
  /** One line on what moved the figure. */
  change: ReactNode;
  /** The assumption the figure rests on, stated once. */
  assumption: string;
  /** Optional "Why?" control placed after the change line. */
  why?: ReactNode;
  updated?: string;
  trend: TrendPoint[];
  countUp?: boolean;
  className?: string;
}) {
  const shown = useCountUp(months, countUp);
  return (
    <section aria-labelledby="runway-h" className={cn("flex flex-col gap-6 rounded-xl border border-transparent bg-board-bg p-5 text-board-ink sm:p-7 dark:border-rule", className)}>
      <div className="flex items-center gap-3">
        <h2 id="runway-h" className="flex-1 body-sm-strong text-board-muted">
          How long your money lasts
        </h2>
        {updated && <p className="caption text-board-muted">{updated}</p>}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-8">
        <p className="flex shrink-0 items-baseline gap-2.5" aria-live={countUp ? "polite" : undefined}>
          <span className="font-sans text-[72px] font-semibold leading-[64px] tracking-[-2px] tabular-nums max-sm:text-[60px] max-sm:leading-[56px]">
            {one(shown)}
          </span>
          <span className="text-[22px] font-semibold leading-7">months</span>
        </p>
        <div className="flex max-w-[460px] flex-col gap-1.5 sm:pb-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="flex items-start gap-1.5 body-sm text-board-ink">
              <Icon name="trend-down" size={18} className="mt-px shrink-0 text-board-stop" />
              <span>{change}</span>
            </p>
            {why}
          </div>
          <p className="body-sm text-board-muted">{assumption}</p>
        </div>
      </div>

      <RunwayScale months={months} threshold={threshold} scaleMonths={scaleMonths} axis={axis} />

      <div className="border-t border-board-seam pt-4">
        <RunwayHistory trend={trend} threshold={threshold} />
      </div>
    </section>
  );
}
