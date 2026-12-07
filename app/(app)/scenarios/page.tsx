"use client";

import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import StatusPill from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { combineOptions, fmt, rent, responses, runway, scenarioLibrary, scenarios, type Scenario } from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";
const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const PER_WEEK = 0.8; // months of runway lost per full-severity week (calibrated to S05 in Figma)

type Inputs = { weeks: number; startOffset: number; share: number };

const load = (i: Inputs) => (i.weeks * i.share * (1 - 0.08 * i.startOffset)) / 100;

/** Live scenario model: library figure at defaults, adjusted by the sliders and combined shocks. */
function model(s: Scenario, i: Inputs, combined: string[]) {
  const extras = combineOptions.filter((c) => combined.includes(c.id)).reduce((a, c) => a + c.extra, 0);
  const months = Math.max(0, s.runway - PER_WEEK * (load(i) - load(s.defaults)) + extras);
  const r = Math.round(months * 10) / 10;
  const missedIdx = Math.min(MONTHS.length - 1, Math.ceil(r + 0.0001));
  const shortfall = Math.max(0, Math.round(((runway.threshold - r) * 2800) / 10) * 10);
  return { months: r, missed: `1 ${MONTHS[missedIdx]}`, shortfall };
}

function Slider({
  label,
  value,
  min,
  max,
  display,
  minLabel,
  maxLabel,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  display: string;
  minLabel: string;
  maxLabel: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="caption-strong text-ink">{label}</label>
        <output htmlFor={id} className="mono text-ink">{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={display}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-6 w-full cursor-pointer rounded-pill accent-[color:var(--zone-accent)] focus-visible:outline-zone-accent"
      />
      <div className="flex justify-between mono text-ink-muted" aria-hidden>
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

export default function ScenariosPage() {
  const router = useRouter();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState("S05");
  const selected = scenarios.find((s) => s.id === selectedId)!;
  const [inputs, setInputs] = useState<Inputs>({ weeks: 12, startOffset: 0, share: 100 });
  const [combined, setCombined] = useState<string[]>(["S03"]);
  const [response, setResponse] = useState(responses[0].id);
  const [rerunning, setRerunning] = useState(false);

  const result = useMemo(() => model(selected, inputs, combined), [selected, inputs, combined]);
  const below = result.months < runway.threshold;
  const isEarnings = selected.id === "S05";

  const choose = (s: Scenario) => {
    setSelectedId(s.id);
    setInputs(s.id === "S05" ? { weeks: 12, startOffset: 0, share: 100 } : s.defaults);
    setCombined(s.id === "S05" ? ["S03"] : []);
  };

  const sorted = [...scenarios].sort((a, b) => a.runway - b.runway);

  return (
    <>
      <div className="-mt-2 flex flex-wrap items-center gap-3">
        <StatusPill status="Safe" label="Library up to date" />
        <p className="mono flex-1 text-ink-muted">{scenarioLibrary.lastRun}</p>
        <Button
          size="Small"
          variant="Secondary"
          loading={rerunning}
          onClick={() => {
            setRerunning(true);
            window.setTimeout(() => {
              setRerunning(false);
              toast("Library re-run · 10 scenarios · seed 42 · results unchanged");
            }, 1500);
          }}
        >
          Re-run library
        </Button>
        <Button size="Small" onClick={() => document.getElementById("combine")?.focus()}>
          Build a combination
        </Button>
      </div>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[400px_minmax(0,1fr)]">
        <section aria-labelledby="lib-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
          <div className="flex flex-col gap-0.5">
            <h2 id="lib-h" className="heading-3 text-ink">Library · Appendix A</h2>
            <p className="caption text-ink-muted">Sorted by runway under each scenario</p>
          </div>
          <ul className="flex flex-col gap-1">
            {sorted.map((s) => {
              const active = s.id === selectedId;
              const watch = s.runway < 6;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => choose(s)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left",
                      active ? "border-transparent bg-zone-soft ring-2 ring-zone-accent" : "border-transparent hover:bg-bg",
                    )}
                  >
                    <span className={cn("rounded-sm px-2 py-1 mono", active ? "bg-zone-chip-bg text-zone-chip-text" : "bg-bg text-ink-muted")}>{s.id}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="body-sm-strong text-ink">{s.name}</span>
                      <span className="caption text-ink-muted">{s.basis}</span>
                    </span>
                    <span className="flex flex-col items-end">
                      <span className={cn("figure-m", watch ? "text-caution" : "text-ink")}>{s.runway.toFixed(1)} mo</span>
                      <span className={cn("caption", watch ? "text-caution" : "text-secure")}>{watch ? "▲ Watch" : "✓ Covered"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="sc-h" className={cn(card, "flex flex-col gap-5 p-5 sm:p-6")}>
            <div className="flex flex-wrap items-start gap-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="overline text-zone-deep">
                  {selected.id} · Based on {selected.basis.toLowerCase()}
                </p>
                <h2 id="sc-h" className="heading-2 text-ink">
                  {isEarnings ? `Earnings stop for ${inputs.weeks} weeks` : selected.name}
                </h2>
              </div>
              <TierBadge tier={0} />
            </div>
            <div className="grid gap-6 [&>*]:min-w-0 sm:grid-cols-3">
              <Slider
                label={isEarnings ? "Weeks without earnings" : "Weeks of disruption"}
                value={inputs.weeks}
                min={1}
                max={26}
                display={`${inputs.weeks} wks`}
                minLabel="1"
                maxLabel="26"
                onChange={(weeks) => setInputs((i) => ({ ...i, weeks }))}
              />
              <Slider
                label="Starts"
                value={inputs.startOffset}
                min={0}
                max={6}
                display={inputs.startOffset === 0 ? "1 Dec 2026" : `1 ${MONTHS[inputs.startOffset]} 202${inputs.startOffset >= 1 ? 7 : 6}`}
                minLabel="Today"
                maxLabel="+6 mo"
                onChange={(startOffset) => setInputs((i) => ({ ...i, startOffset }))}
              />
              <Slider
                label={isEarnings ? "Share of earnings lost" : "Severity"}
                value={inputs.share}
                min={25}
                max={100}
                display={`${inputs.share}%`}
                minLabel="25%"
                maxLabel="100%"
                onChange={(share) => setInputs((i) => ({ ...i, share }))}
              />
            </div>
            <p className="caption text-ink-muted">
              Default {selected.defaults.weeks} weeks
              {load(inputs) > load(selected.defaults) ? " · you raised the severity" : load(inputs) < load(selected.defaults) ? " · you lowered the severity" : ""} (FR-DIS-04)
            </p>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Combine with" id="combine" tabIndex={-1}>
              <span className="caption-strong text-ink">Combine with</span>
              {combineOptions
                .filter((c) => c.id !== selected.id)
                .map((c) => {
                  const on = combined.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setCombined((xs) => (on ? xs.filter((x) => x !== c.id) : [...xs, c.id]))}
                      className={cn(
                        "inline-flex h-8 items-center gap-1.5 rounded-pill border px-3 caption-strong",
                        on ? "border-ink bg-ink text-bg" : "border-border-strong bg-surface text-ink hover:bg-surface-alt",
                      )}
                    >
                      <Icon name={on ? "check" : "plus"} size={14} />
                      {c.label}
                    </button>
                  );
                })}
            </div>
          </section>

          <section aria-label="Scenario result" aria-live="polite" className={cn(card, "flex flex-col gap-5 p-5 sm:p-6")}>
            <dl className="grid gap-5 sm:grid-cols-3 sm:divide-x sm:divide-rule">
              <div className="flex flex-col gap-1">
                <dt className="overline text-ink-muted">Runway, this scenario</dt>
                <dd className={cn("display-runway text-[44px] leading-[52px]", below ? "text-critical" : "text-ink")}>{result.months.toFixed(1)} mo</dd>
                <dd className="caption text-ink-muted">
                  {below ? "▲ " : "✓ "}
                  {result.months < runway.months ? "Down" : "Up"} from {runway.months} today · {below ? "below" : "above"} your {runway.threshold.toFixed(1)} threshold
                </dd>
              </div>
              <div className="flex flex-col gap-1 sm:pl-5">
                <dt className="overline text-ink-muted">First obligation missed</dt>
                <dd className="display-runway text-[44px] leading-[52px] text-ink">{below ? result.missed : "None"}</dd>
                <dd className="caption text-ink-muted">{below ? `Rent · CAD ${fmt(rent.amount)} · ${rent.address}` : "Every essential stays covered"}</dd>
              </div>
              <div className="flex flex-col gap-1 sm:pl-5">
                <dt className="overline text-ink-muted">Shortfall</dt>
                <dd className="display-runway text-[44px] leading-[52px] text-ink">CAD {fmt(result.shortfall)}</dd>
                <dd className="caption text-ink-muted">Covered: tuition, insurance, phone</dd>
              </div>
            </dl>
            <p className="flex items-start gap-3 rounded-md bg-bg p-4 body-sm text-ink-soft">
              <Icon name="info" size={18} className="mt-0.5 shrink-0 text-ink-muted" />
              {isEarnings
                ? `Without shift income from ${inputs.startOffset === 0 ? "December" : MONTHS[inputs.startOffset]}, your saving for January tuition drains your chequing account.${combined.includes("S03") ? " Higher grocery and transit prices (S03) bring the gap forward by about three weeks." : ""} Nothing you rely on in December or January is at risk.`
                : `${selected.name} (${selected.basis}) leaves ${result.months.toFixed(1)} months of runway at these settings. Nothing you rely on in December or January is at risk.`}
            </p>
          </section>

          <section aria-labelledby="resp-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
            <div className="flex items-start gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 id="resp-h" className="title text-ink">Compare responses</h2>
                <p className="caption text-ink-muted">Ranked by effect on runway under this scenario (FR-DIS-06)</p>
              </div>
              <TierBadge tier={1} />
            </div>
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="sr-only">Choose a response</legend>
              {responses.map((r) => {
                const after = Math.round((result.months + r.gain) * 10) / 10;
                const on = response === r.id;
                return (
                  <label
                    key={r.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-4 rounded-lg border p-4",
                      on ? "border-zone-accent bg-zone-soft" : "border-rule hover:bg-bg",
                    )}
                  >
                    <input
                      type="radio"
                      name="response"
                      value={r.id}
                      checked={on}
                      onChange={() => setResponse(r.id)}
                      className="size-5 shrink-0 accent-[color:var(--zone-accent)]"
                    />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-2 body-sm-strong text-ink">
                        {r.title}
                        {after >= runway.threshold && result.months < runway.threshold && <StatusPill status="Safe" label="Back above threshold" />}
                      </span>
                      <span className="caption text-ink-muted">{r.detail}</span>
                    </span>
                    <span className="flex w-40 shrink-0 flex-col items-end gap-1.5 max-sm:w-24">
                      <span className="flex items-baseline gap-1.5">
                        <span className={cn("figure-m", on ? "text-primary" : "text-secure")}>+{r.gain.toFixed(1)} mo</span>
                        <span className="mono text-ink-muted max-sm:hidden">→ {after.toFixed(1)} mo</span>
                      </span>
                      <span className="h-1 w-full rounded-pill bg-surface-alt" aria-hidden>
                        <span className={cn("block h-full rounded-pill", on ? "bg-primary" : "bg-primary-line")} style={{ width: `${(r.gain / 2) * 100}%` }} />
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
            <div className="flex flex-col gap-3 rounded-md bg-bg p-4 sm:flex-row sm:items-center">
              <Icon name="document" size={18} className="shrink-0 text-ink-soft" />
              <p className="flex-1 caption text-ink-soft">
                Next: SelfShield drafts the {responses.find((r) => r.id === response)!.title.toLowerCase()} for you to edit (Tier 1). Sending it needs
                your approval (Tier 2).
              </p>
              <Button size="Small" onClick={() => router.push("/actions")}>
                Draft the request
              </Button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
