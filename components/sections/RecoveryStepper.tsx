"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Sheet from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { usePersistentState } from "@/lib/use-persistent-state";

type Step = { title: string; time: string; body: string; cta: string; secondary?: { label: string; sheet: "email" | "letter" } };

export const recoverySteps: Step[] = [
  {
    title: "Let the scholarship office know before 12 December.",
    time: "About 5 minutes",
    body: "Telling them early keeps your award open while you recover. We’ve drafted a short email you can edit.",
    cta: "I’ve emailed them",
    secondary: { label: "See the draft", sheet: "email" },
  },
  {
    title: "Ask the clinic for a medical note covering 16–27 November.",
    time: "About 10 minutes",
    body: "One phone call is enough. You’ll need it for the appeal.",
    cta: "I’ve asked for it",
  },
  {
    title: "Book your deferred Data Systems midterm.",
    time: "About 10 minutes",
    body: "Accessibility Services can set a new date online.",
    cta: "It’s booked",
  },
  {
    title: "Read your appeal letter and send it when you’re ready.",
    time: "About 15 minutes",
    body: "Nothing is sent until you approve it. Your medical note is only attached if you say so.",
    cta: "Review the letter",
  },
  {
    title: "Check what’s still covered while you wait.",
    time: "2 minutes",
    body: "Rent, food, phone and transit are covered through February, even if the award pauses.",
    cta: "Got it",
  },
];

const scholarshipEmail = [
  "To: graduate.awards@lakeshore.example",
  "Subject: Graduate Merit Award, illness from 16 November",
  "Dear Graduate Awards team,",
  "I’ve been unwell since 16 November and missed my Data Systems midterm. I’m getting a medical note from my clinic and will send a short appeal with my plan for the rest of the term before 11 December.",
  "I wanted to let you know early. Thank you for your patience.",
  "Nadia Rahman, MSc Computer Science",
];

/**
 * One recovery step at a time: progress dots, "Step N of 5", an estimated time and one primary
 * action that moves forward (200ms slide, a fade under reduced motion). "Back" returns.
 * Progress is kept in localStorage.
 */
export default function RecoveryStepper({
  appeal,
  attachNote,
  onAttachNote,
  className,
}: {
  appeal: string;
  attachNote: boolean;
  onAttachNote: (v: boolean) => void;
  className?: string;
}) {
  const [saved, setSaved] = usePersistentState("selfshield-recovery-step", { step: 0 });
  const [dir, setDir] = useState<"next" | "back">("next");
  const [sheet, setSheet] = useState<"email" | "letter" | null>(null);
  const [email, setEmail] = useState(scholarshipEmail.slice(2).join("\n\n"));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const total = recoverySteps.length;
  const step = Math.min(saved.step, total);
  const done = step >= total;
  const current = recoverySteps[Math.min(step, total - 1)];

  // After a step change (not on first load), move focus to the new heading.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  const go = (to: number, d: "next" | "back") => {
    moved.current = true;
    setDir(d);
    setSaved({ step: Math.max(0, Math.min(total, to)) });
  };
  const primary = () => {
    if (step === 3) setSheet("letter");
    else go(step + 1, "next");
  };

  return (
    <section aria-labelledby="step-h" className={cn("flex flex-col gap-5 overflow-hidden rounded-xl border border-zone-accent bg-surface p-5 sm:p-7", className)}>
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 overline text-zone-deep" aria-live="polite">
          {done ? "Next 72 hours: all done" : `Next 72 hours: step ${step + 1} of ${total}`}
        </p>
        <ol className="flex items-center gap-1.5" aria-label="Progress">
          {recoverySteps.map((s, i) => (
            <li
              key={s.title}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "h-2 rounded-pill transition-[width] duration-200 motion-reduce:transition-none",
                i === step ? "w-6 bg-zone-accent" : i < step ? "w-2 bg-zone-accent" : "w-2 bg-zone-accent opacity-30",
              )}
            >
              <span className="sr-only">
                Step {i + 1}: {i < step ? "done" : i === step ? "current" : "to do"}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div key={step} className={cn("flex flex-col gap-4", dir === "next" ? "step-next" : "step-back")}>
        {done ? (
          <>
            <h2 id="step-h" ref={headingRef} tabIndex={-1} className="heading-1 text-ink outline-none">
              That’s everything for the next 72 hours.
            </h2>
            <p className="body text-ink-soft">Take a break. We’ll remind you if anything new comes up.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="Secondary" onClick={() => go(0, "back")}>
                Start again
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 id="step-h" ref={headingRef} tabIndex={-1} className="heading-1 text-ink outline-none max-sm:heading-2">
              {current.title}
            </h2>
            <p className="flex items-center gap-1.5 caption-strong text-ink-muted">
              <Icon name="clock" size={16} />
              {current.time}
            </p>
            <p className="body text-ink-soft">{current.body}</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button onClick={primary}>{current.cta}</Button>
              {current.secondary && (
                <Button variant="Secondary" onClick={() => setSheet(current.secondary!.sheet)}>
                  {current.secondary.label}
                </Button>
              )}
              <span className="flex-1" />
              {step > 0 && (
                <button type="button" onClick={() => go(step - 1, "back")} className="self-start rounded-md px-2 py-2 caption-strong text-primary hover:underline sm:self-auto">
                  Back
                </button>
              )}
            </div>
          </>
        )}
      </div>

      <Sheet
        open={sheet === "email"}
        onClose={() => setSheet(null)}
        title="Email to the scholarship office"
        description={`${scholarshipEmail[0]}. Copy it into your own email, change anything you like.`}
        footer={
          <>
            <Button
              onClick={() => {
                navigator.clipboard?.writeText(`${scholarshipEmail[1]}\n\n${email}`).catch(() => {});
                setSheet(null);
              }}
            >
              Copy email
            </Button>
            <Button variant="Secondary" onClick={() => setSheet(null)}>
              Close
            </Button>
          </>
        }
      >
        <p className="caption-strong text-ink">{scholarshipEmail[1]}</p>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="sr-only">Email text</span>
          <textarea
            data-autofocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            rows={12}
            className="min-h-[240px] flex-1 resize-y rounded-md border border-border-strong bg-surface p-3 body-sm text-ink"
          />
        </label>
      </Sheet>

      <Sheet
        open={sheet === "letter"}
        onClose={() => setSheet(null)}
        title="Your appeal letter"
        description="Nothing is sent until you approve it."
        footer={
          <>
            <Button
              onClick={() => {
                setSheet(null);
                go(step + 1, "next");
              }}
            >
              I’ve read it
            </Button>
            <Button variant="Secondary" onClick={() => setSheet(null)}>
              Not yet
            </Button>
          </>
        }
      >
        <blockquote className="font-serif text-[16px] italic leading-6 text-ink-soft">{appeal}</blockquote>
        <label className="flex items-center gap-3 rounded-md bg-bg p-3">
          <input
            type="checkbox"
            checked={attachNote}
            onChange={(e) => onAttachNote(e.target.checked)}
            className="size-5 shrink-0 accent-[color:var(--zone-accent)]"
          />
          <span className="caption text-ink-soft">Attach my medical note to this appeal only. It stays off until you turn it on.</span>
        </label>
      </Sheet>
    </section>
  );
}
