"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import StatusPill from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import Toggle from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { recovery } from "@/lib/mock-data";

const card = "rounded-xl border border-rule bg-surface";

export default function RecoveryPage() {
  const toast = useToast();
  const [active, setActive] = useState(true);
  const [step, setStep] = useState(recovery.currentStep);
  const [showAll, setShowAll] = useState(false);
  const [attachNote, setAttachNote] = useState(false);
  const total = recovery.steps.length;
  const done = step >= total;
  const current = recovery.steps[Math.min(step, total - 1)];

  if (!active) {
    return (
      <section className={cn(card, "flex flex-col items-start gap-4 p-6")}>
        <h2 className="heading-3 text-ink">Recovery mode is off</h2>
        <p className="body-sm text-ink-soft">Warnings are back on. Your progress ({Math.min(step, total)} of {total} steps) is saved.</p>
        <Button onClick={() => setActive(true)} icon="heart">
          Start recovery again
        </Button>
      </section>
    );
  }

  return (
    <>
      <section
        aria-label="Recovery mode"
        className="-mt-2 flex flex-col gap-4 rounded-xl bg-zone-deep px-5 py-4 text-on-primary sm:flex-row sm:items-center"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-zone-accent max-sm:hidden">
          <Icon name="heart" size={20} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="title">Recovery mode is on</p>
          <p className="body-sm opacity-90">Warnings are paused except anything due in the next 72 hours. Your scholarship is flagged at risk, not lost.</p>
        </div>
        <Button
          size="Small"
          variant="Secondary"
          className="border-transparent"
          onClick={() => {
            setActive(false);
            toast("Recovery mode ended · warnings back on", "info");
          }}
        >
          End recovery mode
        </Button>
      </section>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-labelledby="step-h" className="flex flex-col gap-5 rounded-xl border border-zone-accent bg-surface p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <p className="flex-1 overline text-zone-deep">
                Next 72 hours · Step {Math.min(step + 1, total)} of {total}
              </p>
              <ol className="flex items-center gap-1.5" aria-label={`Step ${Math.min(step + 1, total)} of ${total}`}>
                {recovery.steps.map((s, i) => (
                  <li
                    key={s.title}
                    aria-current={i === step ? "step" : undefined}
                    className={cn(
                      "h-1.5 rounded-pill",
                      i === step ? "w-5 bg-zone-accent" : i < step ? "w-1.5 bg-zone-accent" : "w-1.5 bg-zone-accent opacity-30",
                    )}
                  >
                    <span className="sr-only">
                      {s.title} {i < step ? "(done)" : i === step ? "(current)" : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            {done ? (
              <>
                <h2 id="step-h" className="heading-1 text-ink">All five steps are done.</h2>
                <p className="body text-ink-soft">The appeal is with the committee. SelfShield will tell you when anything needs you again.</p>
                <Button variant="Secondary" className="self-start" onClick={() => setStep(0)}>
                  Review the steps
                </Button>
              </>
            ) : (
              <>
                <h2 id="step-h" className="heading-1 text-ink" tabIndex={-1}>
                  {current.title}
                </h2>
                <p className="body text-ink-soft">{current.body}</p>
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {current.meta.map((m, i) => (
                    <li key={m} className="flex items-center gap-1.5 caption text-ink-soft">
                      <Icon name={i === 0 ? "clock" : i === 1 ? "calendar" : "phone"} size={16} className="text-ink-muted" />
                      {m}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button
                    onClick={() => {
                      setStep((s) => s + 1);
                      toast(`Step ${step + 1} done · recorded`);
                      window.setTimeout(() => document.getElementById("step-h")?.focus(), 0);
                    }}
                  >
                    {current.cta}
                  </Button>
                  <Button variant="Secondary" onClick={() => toast("We’ll remind you tomorrow at 09:00", "info")}>
                    Remind me tomorrow
                  </Button>
                  <span className="flex-1" />
                  <Button variant="Ghost" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Hide steps" : `See all ${total} steps`}
                  </Button>
                </div>
              </>
            )}
            {showAll && (
              <ol className="flex flex-col gap-2 border-t border-rule pt-4">
                {recovery.steps.map((s, i) => (
                  <li key={s.title} className="flex items-start gap-3">
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-pill caption-strong",
                        i < step ? "bg-secure-tint text-secure" : i === step ? "bg-primary text-on-primary" : "bg-surface-alt text-ink-muted",
                      )}
                    >
                      {i < step ? <Icon name="check" size={14} label="done" /> : i + 1}
                    </span>
                    <span className={cn("body-sm", i < step ? "text-ink-muted line-through" : "text-ink")}>{s.title}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <div className="grid gap-4 sm:grid-cols-3">
            {recovery.triage.map((t) => (
              <section
                key={t.title}
                aria-label={t.title}
                className={cn(
                  "flex flex-col gap-2.5 rounded-lg p-4",
                  t.tone === "caution" ? "bg-hope-tint" : t.tone === "primary" ? "bg-primary-wash" : "bg-surface-alt",
                )}
              >
                <h3 className={cn("overline", t.tone === "caution" ? "text-caution" : t.tone === "primary" ? "text-primary" : "text-ink-soft")}>{t.title}</h3>
                <ul className="flex flex-col gap-2">
                  {t.items.map((it) => (
                    <li key={it} className="caption text-ink-soft">{it}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <section aria-labelledby="award-h" className={cn(card, "flex flex-col gap-4 p-5 sm:p-6")}>
            <div className="flex items-start gap-4">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 id="award-h" className="title text-ink">What you need to keep the {recovery.award.name}</h2>
                <p className="caption text-ink-muted">{recovery.award.condition}</p>
              </div>
              <button type="button" className="inline-flex shrink-0 items-center gap-1 caption-strong text-primary hover:underline">
                Edit weights
                <Icon name="chevron-right" size={14} />
              </button>
            </div>
            <div className="flex flex-col gap-2 rounded-lg bg-primary-wash p-5 sm:flex-row sm:items-start sm:gap-6">
              <div className="flex flex-col gap-1">
                <p className="overline text-primary">Needed on what’s left</p>
                <p className="display-runway text-primary-pressed">{recovery.award.needed}</p>
              </div>
              <p className="caption text-ink-soft sm:pt-1">{recovery.award.neededNote}</p>
            </div>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <caption className="sr-only">Assessments, weights, status and target grade</caption>
                <thead>
                  <tr className="border-b border-rule">
                    {["Assessment", "Weight", "Status", "Target"].map((h) => (
                      <th key={h} scope="col" className="py-2 overline text-ink-muted">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recovery.award.rows.map((r) => (
                    <tr key={r.assessment} className="border-b border-rule">
                      <th scope="row" className="py-3 caption-strong text-ink">{r.assessment}</th>
                      <td className="py-3 mono text-ink-soft">{r.weight}</td>
                      <td className="py-3 mono text-ink-soft">{r.status}</td>
                      <td className="py-3 mono text-ink-soft">{r.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="ess-h" className={cn(card, "flex flex-col gap-2 p-5 sm:p-6")}>
            <h2 id="ess-h" className="title text-ink">Essentials while the appeal is pending</h2>
            <p className="caption text-ink-muted">If the award pauses in January, this is how December–February stay covered (FR-REC-07)</p>
            <ul className="flex flex-col">
              {recovery.essentials.map((e) => (
                <li key={e.label} className="flex flex-wrap items-center gap-3 border-b border-rule py-3.5 last:border-b-0">
                  <span className="flex-1 body-sm text-ink">{e.label}</span>
                  <span className="mono text-ink-soft">{e.amount}</span>
                  <StatusPill status={e.status} label={e.statusLabel} />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section aria-labelledby="covered-h" className="flex flex-col gap-3 rounded-xl bg-secure-tint p-5">
            <h2 id="covered-h" className="flex items-center gap-2 overline text-secure">
              <Icon name="shield-check" size={16} />
              Still covered and in your control
            </h2>
            <ul className="flex flex-col gap-2">
              {recovery.stillCovered.map((c) => (
                <li key={c} className="flex items-center gap-2 body-sm text-ink">
                  <Icon name="check" size={16} className="shrink-0 text-secure" />
                  {c}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="ev-h" className={cn(card, "flex flex-col gap-2 p-5")}>
            <h2 id="ev-h" className="title text-ink">Evidence checklist</h2>
            <p className="caption text-ink-muted">3 of 5 needed items in hand · tracked for your appeal (FR-REC-05)</p>
            <ul className="flex flex-col">
              {recovery.evidence.map((e) => (
                <li key={e.item} className="flex items-center gap-3 border-b border-rule py-3 last:border-b-0">
                  <span className="flex-1 caption text-ink">{e.item}</span>
                  <StatusPill status={e.status} label={e.label} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="appeal-h" className={cn(card, "flex flex-col gap-3 p-5")}>
            <div className="flex items-center gap-2">
              <TierBadge tier={1} />
              <span className="flex-1" />
              <StatusPill status="Info" label="Draft · not sent" />
            </div>
            <h2 id="appeal-h" className="title text-ink">Scholarship appeal & academic plan</h2>
            <blockquote className="font-serif text-[16px] italic leading-6 text-ink-soft">{recovery.appeal}</blockquote>
            <div className="flex items-center gap-2 rounded-md bg-bg py-1 pl-1 pr-3">
              <Toggle checked={attachNote} onChange={setAttachNote} label="Attach medical note to this appeal only" />
              <p className="caption text-ink-soft">
                Attach medical note to this appeal only. Off until you choose (NFR-PRV-04).
                <span className="sr-only">{attachNote ? " Currently on." : " Currently off."}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="Small" variant="Secondary">Edit draft</Button>
              <Button size="Small" variant="Ghost">Review before sending</Button>
            </div>
          </section>

          <section aria-labelledby="talk-h" className={cn(card, "flex flex-col gap-3 p-5")}>
            <h2 id="talk-h" className="title text-ink">If you want someone to talk to</h2>
            {recovery.contacts.map((c) => (
              <a key={c.name} href={`tel:${c.phone.replace(/-/g, "")}`} className="flex items-center gap-3 rounded-lg border border-rule p-3.5 hover:bg-bg">
                <Icon name="phone" size={18} className="shrink-0 text-primary" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="caption-strong text-ink">{c.name}</span>
                  <span className="caption text-ink-muted">{c.detail}</span>
                </span>
                <span className="mono text-primary">{c.phone}</span>
              </a>
            ))}
            <p className="caption text-ink-muted">
              SelfShield helps with money and paperwork. It does not diagnose or provide therapy. If you are in immediate danger, call 911.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
