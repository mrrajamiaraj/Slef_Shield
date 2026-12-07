"use client";

import { useState } from "react";
import RecoveryStepper from "@/components/sections/RecoveryStepper";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import StatusPill, { type Status } from "@/components/ui/StatusPill";
import TierBadge from "@/components/ui/TierBadge";
import Toggle from "@/components/ui/Toggle";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { recovery } from "@/lib/mock-data";
import { usePersistentState } from "@/lib/use-persistent-state";

const card = "rounded-xl border border-rule bg-surface";

/** Evidence moves Needed → Requested → Uploaded → Sent, then back to Needed. */
const evidenceStates = ["Needed", "Requested", "Uploaded", "Sent"] as const;
type EvidenceState = (typeof evidenceStates)[number];
const evidenceStatus: Record<EvidenceState, Status> = { Needed: "Risk", Requested: "Watch", Uploaded: "Info", Sent: "Safe" };
const initialEvidence: Record<string, EvidenceState> = Object.fromEntries(
  recovery.evidence.map((e) => [e.item, e.label === "Received" ? "Uploaded" : e.label === "Requested" ? "Requested" : "Needed"]),
);

export default function RecoveryPage() {
  const toast = useToast();
  const [active, setActive] = useState(true);
  const [attachNote, setAttachNote] = useState(false);
  const [evidence, setEvidence] = usePersistentState<Record<string, EvidenceState>>("selfshield-evidence", initialEvidence);
  const inHand = Object.values(evidence).filter((v) => v === "Uploaded" || v === "Sent").length;
  const cycle = (item: string) =>
    setEvidence((e) => {
      const i = evidenceStates.indexOf(e[item] ?? "Needed");
      return { ...e, [item]: evidenceStates[(i + 1) % evidenceStates.length] };
    });

  if (!active) {
    return (
      <section className={cn(card, "flex flex-col items-start gap-4 p-6")}>
        <h2 className="heading-3 text-ink">Recovery mode is off</h2>
        <p className="body-sm text-ink-soft">Alerts are back on. Your progress through the steps is saved.</p>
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
          <p className="title">You’re in recovery mode</p>
          <p className="body-sm opacity-90">We’ve paused non-urgent alerts. Your scholarship is at risk, not lost.</p>
        </div>
        <Button
          size="Small"
          variant="Secondary"
          className="border-transparent"
          onClick={() => {
            setActive(false);
            toast("Recovery mode is off. Alerts are back on.", "info");
          }}
        >
          End recovery mode
        </Button>
      </section>

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="flex min-w-0 flex-col gap-6">
          <RecoveryStepper appeal={recovery.appeal} attachNote={attachNote} onAttachNote={setAttachNote} />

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
            <p className="caption text-ink-muted">If the award pauses in January, this is how December to February stays covered.</p>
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
              Still covered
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
            <p className="caption text-ink-muted" aria-live="polite">
              You have {inHand} of the {recovery.evidence.length} things your appeal needs. Tap one to move it along.
            </p>
            <ul className="flex flex-col gap-2 pt-1">
              {recovery.evidence.map((e) => {
                const state = evidence[e.item] ?? "Needed";
                return (
                  <li key={e.item}>
                    <button
                      type="button"
                      onClick={() => cycle(e.item)}
                      aria-label={`${e.item}: ${state}. Mark as ${evidenceStates[(evidenceStates.indexOf(state) + 1) % evidenceStates.length].toLowerCase()}`}
                      className="card-interactive flex w-full items-center gap-3 rounded-md border border-rule bg-surface px-3 py-2.5 text-left"
                    >
                      <span className="flex-1 caption text-ink">{e.item}</span>
                      <StatusPill status={evidenceStatus[state]} label={state} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="appeal-h" className={cn(card, "flex flex-col gap-3 p-5")}>
            <div className="flex items-center gap-2">
              <TierBadge tier={1} />
              <span className="flex-1" />
              <StatusPill status="Info" label="Draft, not sent" />
            </div>
            <h2 id="appeal-h" className="title text-ink">Scholarship appeal & academic plan</h2>
            <blockquote className="font-serif text-[16px] italic leading-6 text-ink-soft">{recovery.appeal}</blockquote>
            <div className="flex items-center gap-2 rounded-md bg-bg py-1 pl-1 pr-3">
              <Toggle checked={attachNote} onChange={setAttachNote} label="Attach medical note to this appeal only" />
              <p className="caption text-ink-soft">
                Attach my medical note to this appeal only. It stays off until you turn it on.
                <span className="sr-only">{attachNote ? " Currently on." : " Currently off."}</span>
              </p>
            </div>
            <p className="caption text-ink-muted">Step 4 above walks you through reading and sending it.</p>
          </section>

          <section aria-labelledby="talk-h" className={cn(card, "flex flex-col gap-3 p-5")}>
            <h2 id="talk-h" className="title text-ink">Want to talk to someone?</h2>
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
