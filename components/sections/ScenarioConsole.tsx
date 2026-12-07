"use client";

import { useId, useState } from "react";
import MiniProjection from "@/components/charts/MiniProjection";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Sheet from "@/components/ui/Sheet";
import StatusPill from "@/components/ui/StatusPill";
import { cn } from "@/lib/cn";
import { combineOptions, fmt, type Scenario } from "@/lib/mock-data";
import { scenarioTitle, type Outcome } from "@/lib/scenario-model";

const MIN = 1;
const MAX = 26;
const pillStatus = { secure: "Safe", caution: "Watch", critical: "Risk" } as const;
const toneText = { secure: "text-ink", caution: "text-caution", critical: "text-critical" } as const;

function WeeksControl({ weeks, usual, onChange }: { weeks: number; usual: number; onChange: (w: number) => void }) {
  const id = useId();
  const set = (w: number) => onChange(Math.min(MAX, Math.max(MIN, w)));
  const label = `${weeks} ${weeks === 1 ? "week" : "weeks"} · usually ${usual}`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="caption-strong text-ink">
          How long it lasts
        </label>
        <output htmlFor={id} className="mono text-ink">
          {label}
        </output>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => set(weeks - 1)}
          disabled={weeks <= MIN}
          aria-label="One week fewer"
          className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border-strong bg-surface text-ink transition-[background-color,transform] duration-[120ms] hover:bg-surface-alt active:scale-[0.98] disabled:opacity-50"
        >
          <Icon name="minus" size={16} />
        </button>
        <input
          id={id}
          type="range"
          min={MIN}
          max={MAX}
          value={weeks}
          aria-valuetext={label}
          onChange={(e) => set(Number(e.target.value))}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-[color:var(--zone-accent)]"
        />
        <button
          type="button"
          onClick={() => set(weeks + 1)}
          disabled={weeks >= MAX}
          aria-label="One week more"
          className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border-strong bg-surface text-ink transition-[background-color,transform] duration-[120ms] hover:bg-surface-alt active:scale-[0.98] disabled:opacity-50"
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
      <div className="flex justify-between px-14 mono text-ink-muted" aria-hidden>
        <span>1 week</span>
        <span>26 weeks</span>
      </div>
    </div>
  );
}

function CombineChips({ scenarioId, combined, onToggle }: { scenarioId: string; combined: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Combine with">
      <span className="caption-strong text-ink">Combine with</span>
      {combineOptions
        .filter((c) => c.id !== scenarioId)
        .map((c) => {
          const on = combined.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(c.id)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-pill border px-3 caption-strong transition-[background-color,transform] duration-[120ms] active:scale-[0.98]",
                on ? "border-ink bg-ink text-bg" : "border-border-strong bg-surface text-ink hover:bg-surface-alt",
              )}
            >
              <Icon name={on ? "check" : "plus"} size={14} />
              {c.label}
            </button>
          );
        })}
    </div>
  );
}

/**
 * The scenario console: how long it lasts (slider with − and +), combined shocks, the result row
 * and a 12-month line that morphs as you change it. On mobile the controls open in a bottom sheet.
 */
export default function ScenarioConsole({
  scenario,
  weeks,
  onWeeks,
  combined,
  onToggleCombined,
  result,
  ghost,
  ghostLabel,
  className,
}: {
  scenario: Scenario;
  weeks: number;
  onWeeks: (w: number) => void;
  combined: string[];
  onToggleCombined: (id: string) => void;
  result: Outcome;
  ghost?: number[];
  ghostLabel?: string;
  className?: string;
}) {
  const [sheet, setSheet] = useState(false);
  const extra = combined.filter((c) => c !== scenario.id).length;
  const controls = (
    <>
      <WeeksControl weeks={weeks} usual={scenario.defaults.weeks} onChange={onWeeks} />
      <CombineChips scenarioId={scenario.id} combined={combined} onToggle={onToggleCombined} />
    </>
  );

  return (
    <section id="console" tabIndex={-1} aria-labelledby="sc-h" className={cn("flex flex-col gap-5 rounded-xl border border-rule bg-surface p-5 outline-none sm:p-6", className)}>
      <div className="flex flex-col gap-1">
        <p className="overline text-zone-deep">Based on {scenario.basis.toLowerCase()}</p>
        <h2 id="sc-h" className="heading-2 text-ink">
          {scenarioTitle(scenario, weeks)}
        </h2>
      </div>

      <div className="hidden flex-col gap-5 md:flex">{controls}</div>
      <div className="flex items-center gap-3 rounded-md bg-bg px-4 py-3 md:hidden">
        <p className="flex-1 caption text-ink-soft">
          {weeks} weeks · usually {scenario.defaults.weeks}
          {extra ? ` · ${extra} combined` : ""}
        </p>
        <Button size="Small" variant="Secondary" onClick={() => setSheet(true)}>
          Adjust
        </Button>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Adjust this scenario" footer={<Button onClick={() => setSheet(false)}>Done</Button>}>
        {controls}
        <p className="caption text-ink-muted" aria-live="polite">
          Runway {result.runway.toFixed(1)} months. {result.missed}.
        </p>
      </Sheet>

      <dl aria-live="polite" className="grid gap-4 rounded-lg bg-bg p-4 sm:grid-cols-3 sm:divide-x sm:divide-rule">
        <div className="flex flex-col gap-1.5">
          <dt className="overline text-ink-muted">Runway</dt>
          <dd className={cn("figure-l", toneText[result.tone])}>{result.runway.toFixed(1)} months</dd>
          <dd>
            <StatusPill status={pillStatus[result.tone]} label={result.pill} />
          </dd>
        </div>
        <div className="flex flex-col gap-1.5 sm:pl-4">
          <dt className="overline text-ink-muted">First missed</dt>
          <dd className="figure-l text-ink">{result.missed}</dd>
        </div>
        <div className="flex flex-col gap-1.5 sm:pl-4">
          <dt className="overline text-ink-muted">Short by</dt>
          <dd className="figure-l text-ink">CAD {fmt(result.short)}</dd>
        </div>
      </dl>

      <MiniProjection line={result.line} ghost={ghost} ghostLabel={ghostLabel} />
    </section>
  );
}
