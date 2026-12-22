"use client";

import { Plane } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/cn";
import { SplitFlapText } from "./SplitFlap";

export type BoardStat = { label: string; value: string; tone?: "ink" | "amber" | "go" | "stop" };
export type TrendPoint = { date: string; months: number };

const tone = {
  ink: "text-board-ink",
  amber: "text-board-amber",
  go: "text-board-go",
  stop: "text-board-stop",
} as const;

/** Eased steps from 0.0 to the target, shown once; reduced motion jumps straight to the value. */
let flapsShown = false;

export function useCountUp(target: number, enabled: boolean) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    const fractions = [0, 0.09, 0.22, 0.37, 0.52, 0.65, 0.77, 0.86, 0.93, 0.98, 1];
    let i = 0;
    setValue(0);
    const id = window.setInterval(() => {
      i += 1;
      setValue(Math.round(target * fractions[i] * 10) / 10);
      if (i >= fractions.length - 1) window.clearInterval(id);
    }, 110);
    return () => window.clearInterval(id);
  }, [target, enabled]);
  return value;
}

/** Runway strip: lit lights = months covered, plane = you, glowing bar = threshold. */
function RunwayStrip({
  runway,
  threshold,
  scaleMonths,
  axis,
  compact,
}: {
  runway: number;
  threshold: number;
  scaleMonths: number;
  axis: string[];
  compact: boolean;
}) {
  const pct = (m: number) => Math.min(100, Math.max(0, (m / scaleMonths) * 100));
  const youPct = pct(runway);
  const thresholdPct = pct(threshold);
  const summary = `Runway ${runway.toFixed(1)} months, threshold ${threshold.toFixed(1)} months.`;
  // Figma geometry: full strip 112 px tall with 25 lights per edge; compact strip 64 px with 19.
  const g = compact
    ? { h: 64, tarmacTop: 14, tarmacH: 30, dashTop: 28, dashH: 2, lightTop: 8, lightBottom: 46, light: 4, lights: 19, barTop: 8, barH: 42, barW: 2, planeTop: 19, plane: 20, labelTop: 52, dashes: 14 }
    : { h: 112, tarmacTop: 22, tarmacH: 56, dashTop: 48.5, dashH: 3, lightTop: 16, lightBottom: 80, light: 5, lights: 25, barTop: 14, barH: 72, barW: 3, planeTop: 35, plane: 30, labelTop: 86, dashes: 21 };

  return (
    <div className={cn("relative w-full", !compact && "mt-3")} style={{ height: g.h }} role="img" aria-label={summary}>
      <div className="absolute inset-x-0 rounded-[6px] bg-board-flap" style={{ top: g.tarmacTop, height: g.tarmacH, borderRadius: compact ? 4 : 6 }} />
      {Array.from({ length: g.dashes }, (_, i) => (
        <span
          key={`d${i}`}
          className="absolute bg-board-ink opacity-40"
          style={
            compact
              ? { top: g.dashTop, height: g.dashH, left: `${((8 + i * 20) / 292) * 100}%`, width: `${(10 / 292) * 100}%` }
              : { top: g.dashTop, height: g.dashH, left: `${2.16 + i * 4.63}%`, width: "2.47%" }
          }
        />
      ))}
      {Array.from({ length: g.lights }, (_, i) => {
        const last = i === g.lights - 1;
        const left = compact ? (last ? (288 / 292) * 100 : ((i * 16.22) / 292) * 100) : last ? 99.23 : (i * 100) / (g.lights - 1);
        const lit = left <= youPct - (compact ? 4 : 0);
        return [g.lightTop, g.lightBottom].map((top) => (
          <span
            key={`l${i}-${top}`}
            className={cn("absolute rounded-pill", lit ? "bg-board-amber" : "bg-board-seam")}
            style={{ left: `${left}%`, top, width: g.light, height: g.light, boxShadow: lit ? "0 0 6px var(--board-amber)" : undefined }}
          />
        ));
      })}
      <span className="absolute bg-board-glow" style={{ left: `${thresholdPct}%`, top: g.barTop, height: g.barH, width: g.barW }} />
      {!compact && (
        <>
          <span className="board-label absolute -top-3.5 -translate-x-1/2 text-board-glow" style={{ left: `${thresholdPct}%` }}>
            {threshold.toFixed(1)}
          </span>
          <span className="board-label absolute -top-3.5 -translate-x-1/2 whitespace-nowrap text-board-amber" style={{ left: `${youPct}%` }}>
            You · {runway.toFixed(1)}
          </span>
        </>
      )}
      <span
        className="absolute -translate-x-1/2 text-board-amber"
        style={{ left: `${youPct}%`, top: g.planeTop, filter: "drop-shadow(0 0 5px var(--board-amber))" }}
      >
        <Plane size={g.plane} strokeWidth={1.75} fill="currentColor" className="rotate-45" aria-hidden />
      </span>
      {axis.map((m, i) => (
        <span
          key={m}
          className={cn("board-label absolute whitespace-nowrap", i === 0 ? "text-board-ink" : "text-board-muted")}
          style={{ left: `${Math.min(pct(i), compact ? 100 : 95.37)}%`, top: g.labelTop }}
        >
          {m}
        </span>
      ))}
    </div>
  );
}

/** 90-day trend for the board footer: sparkline plus a "Table" toggle. */
function TrendCell({ trend, threshold }: { trend: TrendPoint[]; threshold: number }) {
  const [asTable, setAsTable] = useState(false);
  const tableId = useId();
  const first = trend[0].months;
  const last = trend[trend.length - 1].months;
  const min = Math.min(threshold, ...trend.map((t) => t.months)) - 0.2;
  const max = Math.max(...trend.map((t) => t.months)) + 0.1;
  const x = (i: number) => (i / (trend.length - 1)) * 100;
  const y = (v: number) => 24 - ((v - min) / (max - min)) * 24;
  const pts = trend.map((t, i) => `${x(i)},${y(t.months)}`).join(" ");
  const summary = `Runway over the last 90 days, ${trend[0].date} to ${trend[trend.length - 1].date}: from ${first.toFixed(1)} to ${last.toFixed(
    1,
  )} months, weekly. Lowest ${Math.min(...trend.map((t) => t.months)).toFixed(1)}. Threshold ${threshold.toFixed(1)}.`;

  return (
    <div className="flex flex-1 flex-col gap-1">
      <dt className="flex items-center gap-2">
        <span className="board-label text-board-muted">Since September</span>
        <button
          type="button"
          aria-expanded={asTable}
          aria-controls={tableId}
          onClick={() => setAsTable((v) => !v)}
          className="board-label rounded-[3px] border border-board-seam px-1.5 text-board-muted hover:text-board-ink"
        >
          {asTable ? "Chart" : "Table"}
        </button>
      </dt>
      <dd className="flex items-center gap-3">
        <span className={cn("board-row", last < first ? "text-board-stop" : "text-board-go")}>
          {first.toFixed(1)} → {last.toFixed(1)} months
        </span>
        <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-6 w-20 shrink-0" role="img" aria-label={summary}>
          <polyline points={pts} fill="none" stroke="var(--board-stop)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2="100" y1={y(threshold)} y2={y(threshold)} stroke="var(--board-glow)" strokeDasharray="2 2" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </dd>
      {asTable && (
        <dd id={tableId} className="mt-2 max-h-40 overflow-y-auto">
          <table className="w-full text-left">
            <caption className="sr-only">{summary}</caption>
            <thead>
              <tr>
                <th scope="col" className="board-label pb-1 text-board-muted">Week of</th>
                <th scope="col" className="board-label pb-1 text-right text-board-muted">Runway</th>
              </tr>
            </thead>
            <tbody>
              {trend.map((t) => (
                <tr key={t.date}>
                  <th scope="row" className="board-label py-0.5 text-board-ink">{t.date}</th>
                  <td className="board-label py-0.5 text-right text-board-ink">{t.months.toFixed(1)} mo</td>
                </tr>
              ))}
            </tbody>
          </table>
        </dd>
      )}
    </div>
  );
}

/**
 * The continuity runway as a real runway. `full` is the desktop hero; `compact` is the
 * mobile board from Figma (label, flaps, one status line, mini strip, sentence).
 * `countUp` animates the split-flap figure from 0.0 to the runway once.
 */
export default function RunwayBoard({
  variant = "full",
  runway,
  threshold,
  scaleMonths = 6,
  axis,
  statusText,
  statusTone = "go",
  worstCase,
  sentence,
  updated,
  footer = [],
  trend,
  countUp = false,
  className,
}: {
  variant?: "full" | "compact";
  runway: number;
  threshold: number;
  scaleMonths?: number;
  /** Labels along the strip, first is "Today". */
  axis: string[];
  statusText: string;
  statusTone?: "go" | "amber" | "stop";
  worstCase?: string;
  sentence: string;
  updated?: string;
  footer?: BoardStat[];
  trend?: TrendPoint[];
  countUp?: boolean;
  className?: string;
}) {
  const shown = useCountUp(runway, countUp);
  // Flaps flip on the first load of the app only; after client-side navigation they stay still.
  const [flip] = useState(() => !flapsShown);
  useEffect(() => {
    flapsShown = true;
  }, []);
  const compact = variant === "compact";

  return (
    <section
      aria-label="Your runway"
      className={cn(
        "flex flex-col overflow-hidden bg-board-bg",
        compact ? "gap-4 rounded-xl p-[18px]" : "gap-[22px] rounded-xl px-5 py-6 sm:px-8 sm:py-7",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span aria-hidden className={cn("rounded-pill bg-board-go", compact ? "size-1.5" : "size-[7px]")} />
        <h2 className="board-label text-board-muted">Your runway</h2>
        {!compact && updated && (
          <>
            <span className="flex-1" />
            <p className="board-label text-board-muted">{updated}</p>
          </>
        )}
      </div>

      <div className={cn("flex flex-col", compact ? "gap-4" : "gap-6 sm:flex-row sm:items-center sm:gap-7")}>
        <div className="flex items-end gap-1.5" aria-live={countUp ? "polite" : undefined}>
          <SplitFlapText value={shown.toFixed(1)} animate={flip || countUp} />
          <div className={cn("flex flex-col gap-0.5 pb-1.5", compact ? "pl-1.5" : "pl-2")}>
            <span className="board-heading text-board-ink">Months</span>
            <span className="board-label text-board-muted">of runway</span>
          </div>
        </div>
        {compact ? (
          <p className={cn("board-row", tone[statusTone])}>{statusText}</p>
        ) : (
          <dl className="flex min-w-0 flex-1 flex-col gap-2.5">
            <div className="flex flex-col gap-0.5">
              <dt className="board-label text-board-muted">Status</dt>
              <dd className={cn("board-row", tone[statusTone])}>{statusText}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="board-label text-board-muted">Alert below</dt>
              <dd className="board-row text-board-amber">{Number.isInteger(threshold) ? threshold : threshold.toFixed(1)} months</dd>
            </div>
            {worstCase && (
              <div className="flex flex-col gap-0.5">
                <dt className="board-label text-board-muted">If things go wrong</dt>
                <dd className="board-row text-board-ink">{worstCase}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <RunwayStrip runway={runway} threshold={threshold} scaleMonths={scaleMonths} axis={axis} compact={compact} />

      <p className={cn(compact ? "body-sm" : "body", "text-board-ink")}>{sentence}</p>

      {!compact && (footer.length > 0 || trend) && (
        <dl className="flex flex-col gap-3 border-t border-board-seam pt-4 sm:flex-row sm:gap-0">
          {trend && <TrendCell trend={trend} threshold={threshold} />}
          {footer.map((s, i) => (
            <div
              key={s.label}
              className={cn("flex flex-1 flex-col gap-1", (i > 0 || trend) && "sm:border-l sm:border-board-seam sm:pl-4")}
            >
              <dt className="board-label text-board-muted">{s.label}</dt>
              <dd className={cn("board-row", tone[s.tone ?? "ink"])}>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
