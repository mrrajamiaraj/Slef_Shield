"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ResponsePicker, { type ResponseOption } from "@/components/sections/ResponsePicker";
import ScenarioConsole from "@/components/sections/ScenarioConsole";
import Button from "@/components/ui/Button";
import Sheet from "@/components/ui/Sheet";
import StatusPill from "@/components/ui/StatusPill";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { addDraft, readLetter, saveLetter } from "@/lib/drafts";
import { paymentPlanRequest, responses, scenarioLibrary, scenarios, type Scenario } from "@/lib/mock-data";
import { outcome, scenarioById, withGain } from "@/lib/scenario-model";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const card = "rounded-xl border border-rule bg-surface";

/** Plain-language names for the four responses, in the order they help most. */
const responseTitles: Record<string, string> = {
  plan: "Ask for a payment plan",
  reserve: "Use your emergency fund",
  flex: "Cut flexible spending",
  timing: "Move a transfer earlier",
};
const options: ResponseOption[] = responses.map((r) => ({ id: r.id, title: responseTitles[r.id] ?? r.title, detail: r.detail, gain: r.gain }));

const DEFAULT = { id: "S05", weeks: 12 };

export default function ScenariosPage() {
  const router = useRouter();
  const toast = useToast();
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(DEFAULT.id);
  const [weeks, setWeeks] = useState(DEFAULT.weeks);
  const [combined, setCombined] = useState<string[]>([]);
  const [response, setResponse] = useState(options[0].id);
  const [rerunning, setRerunning] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [letter, setLetter] = useState(paymentPlanRequest.body.join("\n\n"));

  const selected = scenarioById(selectedId) ?? scenarios[0];
  const result = useMemo(() => outcome(selected, weeks, combined), [selected, weeks, combined]);
  const chosen = options.find((o) => o.id === response)!;
  const ghost = useMemo(() => withGain(result.line, chosen.gain), [result.line, chosen.gain]);

  // Deep links: /scenarios?scenario=S02 and /scenarios?response=plan (from the dashboard).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = scenarioById(q.get("scenario") ?? "");
    if (s) {
      setSelectedId(s.id);
      setWeeks(s.defaults.weeks);
    }
    const r = q.get("response");
    if (r && options.some((o) => o.id === r)) {
      setResponse(r);
      document.getElementById("resp-h")?.scrollIntoView({ block: "center" });
    }
    const saved = readLetter();
    if (saved) setLetter(saved);
  }, []);

  const load = (s: Scenario) => {
    setSelectedId(s.id);
    setWeeks(s.id === DEFAULT.id ? DEFAULT.weeks : s.defaults.weeks);
    setCombined([]);
    // On narrow screens the console sits below the library: bring it into view.
    if (window.matchMedia("(max-width: 1279px)").matches) {
      const el = document.getElementById("console");
      el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      el?.focus({ preventScroll: true });
    }
  };

  const use = (id: string) => {
    const o = options.find((x) => x.id === id)!;
    if (id === "plan") {
      setLetterOpen(true);
      return;
    }
    addDraft({
      id: `REQ-${id.toUpperCase().slice(0, 3)}${Math.floor(1000 + Math.random() * 9000)}`,
      kind: id as "reserve" | "flex" | "timing",
      title: o.title,
      detail: o.detail,
      gain: o.gain,
      runwayAfter: Math.round((result.runway + o.gain) * 10) / 10,
    });
    toast(`${o.title} added to your Action centre`);
    router.push("/actions");
  };

  const sorted = [...scenarios].sort((a, b) => a.runway - b.runway);

  return (
    <>
      <div className="-mt-2 flex flex-wrap items-center gap-3">
        <StatusPill status="Safe" label="Library up to date" />
        <p className="flex-1 caption text-ink-muted">{scenarioLibrary.lastRun}</p>
        <Button
          size="Small"
          variant="Secondary"
          loading={rerunning}
          onClick={() => {
            setRerunning(true);
            window.setTimeout(() => {
              setRerunning(false);
              toast("All 10 scenarios checked again. Nothing changed.");
            }, 1500);
          }}
        >
          Check again
        </Button>
      </div>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[380px_minmax(0,1fr)]">
        <section aria-labelledby="lib-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6 xl:self-start")}>
          <div className="flex flex-col gap-0.5">
            <h2 id="lib-h" className="heading-3 text-ink">All scenarios</h2>
            <p className="caption text-ink-muted">The ones that would hurt most come first. Choose one to try it.</p>
          </div>
          <ul className="flex flex-col gap-2">
            {sorted.map((s) => {
              const active = s.id === selectedId;
              const watch = s.runway < 6;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => load(s)}
                    className={cn(
                      "card-interactive flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left",
                      active ? "border-zone-accent bg-zone-soft hover:border-zone-accent" : "border-rule bg-surface",
                    )}
                  >
                    <span className={cn("rounded-sm px-2 py-1 mono", active ? "bg-zone-chip-bg text-zone-chip-text" : "bg-bg text-ink-muted")}>{s.id}</span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="body-sm-strong text-ink">{s.name}</span>
                      <span className="caption text-ink-muted">{s.basis}</span>
                    </span>
                    <span className="flex flex-col items-end">
                      <span className={cn("figure-m", watch ? "text-caution" : "text-ink")}>{s.runway.toFixed(1)} mo</span>
                      <span className={cn("caption", watch ? "text-caution" : "text-secure")}>{watch ? "Watch" : "Covered"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-6">
          <ScenarioConsole
            scenario={selected}
            weeks={weeks}
            onWeeks={setWeeks}
            combined={combined}
            onToggleCombined={(id) => setCombined((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))}
            result={result}
            ghost={ghost}
            ghostLabel={`With “${chosen.title.toLowerCase()}”`}
          />
          <ResponsePicker options={options} value={response} onChange={setResponse} runway={result.runway} onUse={use} />
        </div>
      </div>

      <Sheet
        open={letterOpen}
        onClose={() => setLetterOpen(false)}
        title="Your payment-plan request"
        description={`To ${paymentPlanRequest.to}. Edit anything you like. Nothing is sent until you approve it.`}
        footer={
          <>
            <Button
              onClick={() => {
                saveLetter(letter);
                setLetterOpen(false);
                toast("Draft saved. Approve it in the Action centre.");
                router.push("/actions#letter");
              }}
            >
              Save draft
            </Button>
            <Button variant="Secondary" onClick={() => setLetterOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="body-sm-strong text-ink">Letter</span>
          <textarea
            data-autofocus
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            rows={14}
            className="min-h-[280px] flex-1 resize-y rounded-md border border-border-strong bg-surface p-3 body-sm text-ink"
          />
        </label>
        <p className="caption text-ink-muted">{paymentPlanRequest.consent}</p>
      </Sheet>
    </>
  );
}
