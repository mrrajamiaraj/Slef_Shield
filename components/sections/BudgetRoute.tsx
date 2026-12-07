"use client";

import { useId, useState } from "react";
import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { budgetRoute, fmt } from "@/lib/mock-data";

const toneClass = {
  secure: "bg-secure",
  "ink-soft": "bg-ink-soft",
  "ink-faint": "bg-ink-faint",
  zone: "bg-zone-accent",
  "zone-soft": "bg-zone-accent opacity-[0.55]",
} as const;

/**
 * Waterfall: money in, each outgoing as a floating bar, and what's left. Bars are buttons;
 * hover or keyboard focus shows the items inside each bar. Has a "View as table" toggle.
 */
export default function BudgetRoute({ className }: { className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const tipId = useId();
  const max = budgetRoute[0].amount;

  // Running level after each step: in → 3,355, then down by each outgoing, left = what remains.
  let level = 0;
  const bars = budgetRoute.map((b) => {
    let from = 0;
    let to = 0;
    if (b.kind === "in") {
      from = 0;
      to = b.amount;
      level = b.amount;
    } else if (b.kind === "out") {
      from = level - b.amount;
      to = level;
      level -= b.amount;
    } else {
      from = 0;
      to = b.amount;
    }
    return { ...b, from, to, after: b.kind === "out" ? from : to };
  });
  const sign = (b: (typeof bars)[number]) => (b.kind === "out" ? `−${fmt(b.amount)}` : fmt(b.amount));

  return (
    <figure className={cn("flex flex-col gap-4", className)} aria-label="Where December's money goes">
      <figcaption className="sr-only">
        {bars.map((b) => `${b.name}: ${b.kind === "out" ? "minus " : ""}CAD ${fmt(b.amount)}`).join(". ")}.
      </figcaption>
      <div className="flex justify-end">
        <Button size="Small" variant="Ghost" icon={asTable ? "scenarios" : "document"} aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? "View as chart" : "View as table"}
        </Button>
      </div>

      {asTable ? (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="py-2 overline text-ink-muted">Step</th>
              <th scope="col" className="py-2 text-right overline text-ink-muted">CAD</th>
              <th scope="col" className="py-2 pl-4 overline text-ink-muted">What’s in it</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((b) => (
              <tr key={b.name} className="border-b border-rule align-top last:border-b-0">
                <th scope="row" className="py-2.5 body-sm-strong text-ink">{b.name}</th>
                <td className="py-2.5 text-right mono text-ink-soft">{sign(b)}</td>
                <td className="py-2.5 pl-4 caption text-ink-soft">{b.items.join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="relative flex h-[220px] border-b border-rule pt-6">
            {bars.map((b, i) => {
              const bottom = (b.from / max) * 100;
              const height = Math.max(((b.to - b.from) / max) * 100, 1.2);
              const next = bars[i + 1];
              return (
                <div key={b.name} className="relative h-full flex-1">
                  {/* thin connector from this bar's end level to the next bar */}
                  {next && (
                    <span
                      aria-hidden
                      className="absolute left-[78%] w-[44%] border-t border-dashed border-border-strong"
                      style={{ bottom: `${(b.after / max) * 100}%` }}
                    />
                  )}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 text-center caption-strong",
                      b.kind === "out" ? "text-ink-soft" : "text-secure",
                    )}
                    style={{ bottom: `calc(${bottom + height}% + 4px)` }}
                  >
                    {sign(b)}
                  </span>
                  <button
                    type="button"
                    aria-label={`${b.name}, ${b.kind === "out" ? "minus " : ""}CAD ${fmt(b.amount)}`}
                    aria-describedby={active === i ? tipId : undefined}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive((a) => (a === i ? null : a))}
                    onFocus={() => setActive(i)}
                    onBlur={() => setActive((a) => (a === i ? null : a))}
                    className={cn(
                      "absolute left-[22%] w-[56%] rounded-[3px] transition-[filter] duration-[120ms] hover:brightness-110",
                      toneClass[b.tone],
                      active === i && "ring-2 ring-ink ring-offset-2 ring-offset-surface",
                    )}
                    style={{ bottom: `${bottom}%`, height: `${height}%` }}
                  />
                  {active === i && (
                    <div
                      id={tipId}
                      role="tooltip"
                      className={cn(
                        "pop-anim absolute bottom-full z-10 mb-1 w-[220px] rounded-md border border-rule bg-surface p-3 shadow-level-2",
                        i < 2 ? "left-0" : i > bars.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2",
                      )}
                    >
                      <p className="caption-strong text-ink">
                        {b.name} · CAD {fmt(b.amount)}
                      </p>
                      <ul className="mt-1 flex flex-col gap-0.5">
                        {b.items.map((it) => (
                          <li key={it} className="caption text-ink-soft">
                            {it}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex" aria-hidden>
            {bars.map((b) => (
              <span key={b.name} className="flex-1 px-0.5 text-center caption text-ink-muted">
                {b.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </figure>
  );
}
