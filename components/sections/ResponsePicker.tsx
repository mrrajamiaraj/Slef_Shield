"use client";

import Button from "@/components/ui/Button";
import TierBadge from "@/components/ui/TierBadge";
import { cn } from "@/lib/cn";

export type ResponseOption = { id: string; title: string; detail: string; gain: number };

/**
 * Radio group of responses with a bar for how much runway each adds (from a zero line, scaled to
 * the largest). The chosen row says what your runway would be and offers "Use this one".
 */
export default function ResponsePicker({
  options,
  value,
  onChange,
  runway,
  onUse,
  className,
}: {
  options: ResponseOption[];
  value: string;
  onChange: (id: string) => void;
  /** Runway under the scenario, before any response. */
  runway: number;
  onUse: (id: string) => void;
  className?: string;
}) {
  const max = Math.max(...options.map((o) => o.gain));
  return (
    <section aria-labelledby="resp-h" className={cn("flex flex-col gap-4 rounded-xl border border-rule bg-surface p-5 sm:p-6", className)}>
      <div className="flex items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 id="resp-h" className="title text-ink">What you could do</h2>
          <p className="caption text-ink-muted">Ranked by how much runway each one adds.</p>
        </div>
        <TierBadge tier={1} />
      </div>
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="sr-only">Choose a response</legend>
        {options.map((o) => {
          const on = value === o.id;
          const after = Math.round((runway + o.gain) * 10) / 10;
          return (
            <div
              key={o.id}
              className={cn(
                "card-interactive flex flex-col rounded-lg border-2 bg-surface",
                on ? "border-zone-accent bg-zone-soft hover:border-zone-accent" : "border-rule",
              )}
            >
              <label className="flex cursor-pointer items-center gap-4 p-4">
                <input
                  type="radio"
                  name="response"
                  value={o.id}
                  checked={on}
                  onChange={() => onChange(o.id)}
                  className="size-5 shrink-0 accent-[color:var(--zone-accent)]"
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="body-sm-strong text-ink">{o.title}</span>
                  <span className="caption text-ink-muted">{o.detail}</span>
                </span>
                <span className="flex w-44 shrink-0 flex-col gap-1.5 max-sm:w-24">
                  <span className="flex items-baseline justify-end gap-1.5">
                    <span className="figure-m text-secure">+{o.gain.toFixed(1)}</span>
                    <span className="mono text-ink-muted">→ {after.toFixed(1)} mo</span>
                  </span>
                  {/* bar from a zero line, scaled to the biggest gain */}
                  <span className="relative flex h-2 items-center" aria-hidden>
                    <span className="absolute inset-y-[-3px] left-0 w-px bg-border-strong" />
                    <span className={cn("h-2 rounded-r-sm", on ? "bg-zone-accent" : "bg-secure opacity-60")} style={{ width: `${(o.gain / max) * 100}%` }} />
                  </span>
                </span>
              </label>
              {on && (
                <div className="flex flex-col gap-3 border-t border-zone-accent px-4 py-3 sm:flex-row sm:items-center">
                  <p className="flex-1 body-sm text-ink" aria-live="polite">
                    Your runway would be <strong>{after.toFixed(1)}</strong> instead of {runway.toFixed(1)}.
                  </p>
                  <Button size="Small" onClick={() => onUse(o.id)}>
                    Use this one
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </fieldset>
    </section>
  );
}
