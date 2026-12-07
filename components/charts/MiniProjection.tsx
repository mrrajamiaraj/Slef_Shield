"use client";

import { useEffect, useId, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { MONTHS } from "@/lib/scenario-model";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const W = 600;
const H = 180;
const Y_MIN = -7;
const Y_MAX = 12;
const x = (i: number) => (i / 11) * W;
const y = (v: number) => H - ((v - Y_MIN) / (Y_MAX - Y_MIN)) * H;
const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
const k = (v: number) => `${v < 0 ? "−" : ""}CAD ${(Math.abs(v) * 1000).toLocaleString("en-CA")}`;

/** Tween an array of numbers over `ms` (no tween under reduced motion). */
function useTween(target: number[], ms: number, reduced: boolean) {
  const [vals, setVals] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduced) {
      from.current = target;
      setVals(target);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      const next = target.map((v, i) => (a[i] ?? v) + (v - (a[i] ?? v)) * e);
      setVals(next);
      from.current = next;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.join(","), ms, reduced]);
  return vals;
}

/**
 * Small 12-month balance line (CAD thousands, Dec → Nov). The line morphs over 250ms when the
 * scenario changes (a short fade under reduced motion). An optional dashed ghost shows a response.
 * Each month is focusable and shows a tooltip; "View as table" lists the values.
 */
export default function MiniProjection({ line, ghost, ghostLabel, className }: { line: number[]; ghost?: number[]; ghostLabel?: string; className?: string }) {
  const reduced = useReducedMotion();
  const vals = useTween(line, 250, reduced);
  const ghostVals = useTween(ghost ?? line, 250, reduced);
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const tipId = useId();
  const [fadeKey, setFadeKey] = useState(0);
  useEffect(() => {
    if (reduced) setFadeKey((n) => n + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line.join(",")]);

  const lowest = line.reduce((m, v, i) => (v < line[m] ? i : m), 0);
  const summary = `Month-end balance from Dec to Nov. Lowest in ${MONTHS[lowest]} at ${k(line[lowest])}.${
    ghost ? ` With ${ghostLabel ?? "the chosen response"}, lowest is ${k(Math.min(...ghost))}.` : ""
  }`;

  return (
    <figure className={cn("flex flex-col gap-2", className)} aria-label="Next 12 months under this scenario">
      <figcaption className="sr-only">{summary}</figcaption>
      <div className="flex items-center gap-3">
        <ul className="flex flex-1 flex-wrap gap-x-4 gap-y-1" aria-label="Legend">
          <li className="flex items-center gap-2 caption text-ink-soft">
            <span aria-hidden className="h-0.5 w-4 bg-zone-accent" />
            This scenario
          </li>
          {ghost && (
            <li className="flex items-center gap-2 caption text-ink-soft">
              <span aria-hidden className="w-4 border-t-2 border-dashed border-ink-soft" />
              {ghostLabel ?? "With your response"}
            </li>
          )}
        </ul>
        <Button size="Small" variant="Ghost" icon={asTable ? "scenarios" : "document"} aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? "View as chart" : "View as table"}
        </Button>
      </div>

      {asTable ? (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="py-1.5 overline text-ink-muted">Month</th>
              <th scope="col" className="py-1.5 text-right overline text-ink-muted">This scenario</th>
              {ghost && <th scope="col" className="py-1.5 text-right overline text-ink-muted">With response</th>}
            </tr>
          </thead>
          <tbody>
            {line.map((v, i) => (
              <tr key={MONTHS[i]} className="border-b border-rule last:border-b-0">
                <th scope="row" className="py-1.5 body-sm-strong text-ink">{MONTHS[i]}</th>
                <td className={cn("py-1.5 text-right mono", v < 0 ? "text-critical" : "text-ink-soft")}>{k(v)}</td>
                {ghost && <td className="py-1.5 text-right mono text-ink-soft">{k(ghost[i])}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col gap-1">
          <div className="relative h-[180px]">
            <svg key={fadeKey} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cn("absolute inset-0 h-full w-full overflow-visible", reduced && "dialog-anim")} aria-hidden>
              <rect x={0} y={y(0)} width={W} height={H - y(0)} fill="var(--critical-tint)" />
              <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="var(--border-strong)" vectorEffect="non-scaling-stroke" />
              {ghost && (
                <path d={path(ghostVals)} fill="none" stroke="var(--ink-soft)" strokeWidth={1.5} strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
              )}
              <path d={path(vals)} fill="none" stroke="var(--zone-accent)" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              {active !== null && (
                <line x1={x(active)} x2={x(active)} y1={0} y2={H} stroke="var(--border-strong)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
              )}
            </svg>
            <span aria-hidden className="absolute left-1 caption text-ink-muted" style={{ top: `calc(${(y(0) / H) * 100}% + 2px)` }}>
              Below zero
            </span>
            {/* one focusable hit area per month */}
            <div className="absolute inset-0" onMouseLeave={() => setActive(null)}>
              {vals.map((v, i) => (
                <button
                  key={MONTHS[i]}
                  type="button"
                  aria-label={`${MONTHS[i]}: ${k(line[i])}${ghost ? `, with response ${k(ghost[i])}` : ""}`}
                  aria-describedby={active === i ? tipId : undefined}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive((a) => (a === i ? null : a))}
                  className="absolute top-0 h-full outline-offset-[-2px]"
                  style={{ left: `${((i - 0.5) / 11) * 100}%`, width: `${100 / 11}%` }}
                >
                  {active === i && (
                    <span
                      aria-hidden
                      className="absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-pill border-2 border-surface bg-zone-accent"
                      style={{ bottom: `${100 - (y(v) / H) * 100}%` }}
                    />
                  )}
                </button>
              ))}
            </div>
            {active !== null && (
              <div
                id={tipId}
                role="tooltip"
                className={cn(
                  "pointer-events-none absolute top-0 z-10 rounded-md border border-rule bg-surface px-2.5 py-1.5 shadow-level-2",
                  active > 7 ? "right-0" : "",
                )}
                style={active <= 7 ? { left: `${(active / 11) * 100}%` } : undefined}
              >
                <p className="caption-strong text-ink">{MONTHS[active]}</p>
                <p className={cn("mono", line[active] < 0 ? "text-critical" : "text-ink-soft")}>{k(line[active])}</p>
                {ghost && <p className="mono text-ink-muted">With response {k(ghost[active])}</p>}
              </div>
            )}
          </div>
          <div className="flex justify-between" aria-hidden>
            {MONTHS.map((m) => (
              <span key={m} className="flex w-0 justify-center overflow-visible whitespace-nowrap mono text-[11px] leading-4 text-ink-muted">
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
    </figure>
  );
}
