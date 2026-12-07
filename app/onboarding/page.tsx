"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import InputField from "@/components/ui/InputField";
import ObligationRow from "@/components/ui/ObligationRow";
import SimulatedBadge from "@/components/ui/SimulatedBadge";
import StatusPill from "@/components/ui/StatusPill";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";
import { accounts, fmt } from "@/lib/mock-data";

const steps = [
  { title: "Welcome", done: "Canada · study permit · 24 h/week loaded", hint: "Profile & visa · country, permit, work limit" },
  { title: "Accounts", done: "2 sandbox accounts connected", hint: "Sandbox accounts only" },
  { title: "Income", done: "4 sources · 3 confirmed", hint: "Earnings, family, scholarship" },
  { title: "Obligations", done: "Tuition, rent, essentials", hint: "Tuition, rent, essentials" },
  { title: "Scholarship conditions", done: "B+ (3.3) · renews May", hint: "Minimum grade, renewal dates" },
  { title: "Academic dates", done: "Terms and exams added", hint: "Terms, exams, working availability" },
];

type Income = { id: string; icon: IconName; name: string; meta: string; amount: string; cadence: string; confirmed: boolean; expandable?: boolean };

const initialIncome: Income[] = [
  { id: "family", icon: "family", name: "Family support", meta: "From Farida Rahman · Padma Savings (sim)", amount: "BDT 120,000", cadence: "Monthly · 5th", confirmed: true },
  { id: "award", icon: "graduation", name: "Graduate Merit Award", meta: "Lakeshore University · conditions in step 5", amount: "CAD 3,000", cadence: "Each term · 10 Jan, 10 May", confirmed: true },
  { id: "job", icon: "briefcase", name: "Library job · Lakeshore Library", meta: "Off-campus · signed contract", amount: "CAD 18.00 / h", cadence: "", confirmed: true, expandable: true },
  { id: "ta", icon: "briefcase", name: "TA contract · Fall term", meta: "Department of Computer Science · unsigned", amount: "CAD 3,200", cadence: "Lump sum · if signed", confirmed: false },
];

function Segmented({ confirmed, onChange, name }: { confirmed: boolean; onChange: (v: boolean) => void; name: string }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={`${name}: confirmed or pending`} className="inline-flex shrink-0 rounded-md bg-surface-alt p-1">
      {[true, false].map((v) => {
        const on = confirmed === v;
        return (
          <button
            key={`${id}-${v}`}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(v)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-[4px] px-3 caption",
              on ? cn("bg-surface caption-strong shadow-level-1", v ? "text-secure" : "text-info") : "text-ink-muted hover:text-ink",
            )}
          >
            {on && <Icon name={v ? "check" : "clock"} size={14} />}
            {v ? "Confirmed" : "Pending"}
          </button>
        );
      })}
    </div>
  );
}

function StepHeading({ n, label, title, intro }: { n: number; label: string; title: string; intro: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="overline text-primary">
        Step {n} of {steps.length} · {label}
      </p>
      <h1 id="step-heading" tabIndex={-1} className="font-serif text-[30px] font-semibold leading-[38px] tracking-[-0.4px] text-ink outline-none sm:text-[40px] sm:leading-[48px]">
        {title}
      </h1>
      <p className="body text-ink-soft">{intro}</p>
    </div>
  );
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-3">{children}</div>;
}

export default function OnboardingPage() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0); // always opens on step 1 · Welcome
  const [income, setIncome] = useState(initialIncome);
  const [hours, setHours] = useState("16");
  const [schedule, setSchedule] = useState("Every 2 weeks · Friday");
  const [currency, setCurrency] = useState("CAD");
  const [profile, setProfile] = useState({ host: "Canada", permit: "Study permit", home: "Bangladesh", programme: "MSc Computer Science" });
  const [scholar, setScholar] = useState({ grade: "B+ (3.3)", renewal: "10 May 2027" });
  const [dates, setDates] = useState({ termEnd: "18 Dec 2026", exams: "7–18 Dec 2026", winter: "6 Jan 2027" });

  const h = Number(hours) || 0;
  const hoursHelper =
    h > 24
      ? "Above your 24 h limit (Canada, study permit). SelfShield can’t plan this (SR-04)."
      : h > 20
        ? "Within your 24 h limit, but above 20 h — we’ll flag exam weeks."
        : "Your limit: 24 h (Canada, study permit). We flag anything over 20.";

  // Move focus to the new step's heading when the step changes — never on first load.
  // Comparing with the previous step stays correct when effects run twice (React Strict Mode).
  const prevStep = useRef(step);
  useEffect(() => {
    if (prevStep.current !== step) document.getElementById("step-heading")?.focus();
    prevStep.current = step;
  }, [step]);

  const save = () => {
    try {
      localStorage.setItem(
        "selfshield-onboarding",
        JSON.stringify({ step, income, hours, schedule, currency, profile, scholar, dates, savedAt: new Date().toISOString() }),
      );
    } catch {
      /* storage unavailable — progress is kept for this session only */
    }
  };

  const saveAndLeave = () => {
    save();
    toast(`Saved at step ${step + 1} of ${steps.length} · finish setup any time`, "info");
    router.push("/dashboard");
  };

  const next = () => {
    if (step === steps.length - 1) {
      save();
      try {
        // Dashboard reads this once and counts the runway flaps up to 4.6.
        sessionStorage.setItem("selfshield-countup", "1");
      } catch {
        /* no animation without storage */
      }
      toast("Setup complete · your runway is ready");
      router.push("/dashboard");
      return;
    }
    setStep((s) => s + 1);
  };

  const content = (() => {
    switch (step) {
      case 0:
        return (
          <Panel>
            <StepHeading
              n={1}
              label="Welcome"
              title="Welcome to SelfShield, Nadia."
              intro="Six short steps build your financial picture: where you study, your sandbox accounts, income, obligations, scholarship conditions and term dates. About 6 minutes — you can save and finish later at any point."
            />
            <ul className="grid gap-3 sm:grid-cols-3" aria-label="What SelfShield promises">
              {[
                { icon: "shield-check" as IconName, text: "Nothing moves without your approval" },
                { icon: "lock" as IconName, text: "Sandbox accounts only · no banking passwords" },
                { icon: "eye" as IconName, text: "You choose what family can see" },
              ].map((p) => (
                <li key={p.text} className="flex items-start gap-2.5 rounded-lg bg-primary-wash p-3.5 caption-strong text-ink">
                  <Icon name={p.icon} size={18} className="shrink-0 text-primary" />
                  {p.text}
                </li>
              ))}
            </ul>
            <h2 className="mt-4 title text-ink">Where are you studying?</h2>
            <p className="caption text-ink-muted">Your host country and permit set the work-hour limits and rules SelfShield checks against.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField label="Host country" helper="Sets your work-hour limit from the country rules table." value={profile.host} options={["Canada", "United Kingdom", "Australia"]} onChange={(v) => setProfile((p) => ({ ...p, host: v }))} />
              <InputField label="Permit" helper="Study permit · off-campus work allowed." value={profile.permit} options={["Study permit", "Co-op work permit"]} onChange={(v) => setProfile((p) => ({ ...p, permit: v }))} />
              <InputField label="Home country" helper="Used for exchange rates and family transfers." value={profile.home} options={["Bangladesh", "Nigeria", "India", "Pakistan"]} onChange={(v) => setProfile((p) => ({ ...p, home: v }))} />
              <InputField label="Programme" helper="Helps us estimate time to first salary." value={profile.programme} onChange={(v) => setProfile((p) => ({ ...p, programme: v }))} />
            </div>
          </Panel>
        );
      case 1:
        return (
          <Panel>
            <StepHeading n={2} label="Accounts" title="Connect your sandbox accounts." intro="Release 1.0 uses simulated accounts only. We never ask for banking passwords." />
            {[accounts.chequing, accounts.savings].map((a) => (
              <div key={a.name} className="flex flex-wrap items-center gap-4 rounded-lg border border-rule bg-surface p-4">
                <span className={cn("flex size-10 items-center justify-center rounded-md caption-strong text-on-primary", a.currency === "CAD" ? "bg-fx-host" : "bg-fx-home")}>{a.currency}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="body-sm-strong text-ink">{a.name} (sim)</span>
                  <span className="caption text-ink-muted">{a.city} · ••{a.last4}</span>
                </span>
                <span className="figure-m text-ink">{a.currency} {fmt(a.balance, a.currency === "CAD" ? 2 : 0)}</span>
                <StatusPill status="Safe" label="Connected" />
              </div>
            ))}
          </Panel>
        );
      case 2:
        return (
          <Panel>
            <StepHeading
              n={3}
              label="Income"
              title="Where does your money come from?"
              intro="Mark each one confirmed or pending. Only confirmed money counts toward your runway; pending money is shown beside it."
            />
            <ul className="mt-4 flex flex-col gap-3">
              {income.map((it) => (
                <li key={it.id} className={cn("flex flex-col gap-4 rounded-xl border bg-surface p-5", it.expandable ? "border-primary-soft" : "border-rule")}>
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-bg text-ink-soft">
                      <Icon name={it.icon} size={20} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="body-sm-strong text-ink">{it.name}</span>
                      <span className="caption text-ink-muted">{it.meta}</span>
                    </span>
                    <span className="flex flex-col items-end">
                      <span className="figure-m text-ink">{it.amount}</span>
                      <span className="caption text-ink-muted">{it.expandable ? `${h} h / week · CAD ${fmt(h * 18)}` : it.cadence}</span>
                    </span>
                    <Segmented
                      name={it.name}
                      confirmed={it.confirmed}
                      onChange={(v) => setIncome((xs) => xs.map((x) => (x.id === it.id ? { ...x, confirmed: v } : x)))}
                    />
                  </div>
                  {it.expandable && (
                    <div className="grid gap-4 sm:grid-cols-3">
                      <InputField label="Hours per week in term" type="number" value={hours} onChange={setHours} helper={hoursHelper} />
                      <InputField label="Pay schedule" value={schedule} options={["Every 2 weeks · Friday", "Weekly · Friday", "Monthly · last day"]} onChange={setSchedule} helper="Used for the daily cash projection." />
                      <InputField label="Currency" value={currency} options={["CAD", "BDT"]} onChange={setCurrency} helper="Host currency" />
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                setIncome((xs) => [
                  ...xs,
                  { id: `new-${xs.length}`, icon: "plus", name: "Other income", meta: "Add details later", amount: "CAD 0", cadence: "—", confirmed: false },
                ])
              }
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong body-sm-strong text-primary hover:bg-primary-wash"
            >
              <Icon name="plus" size={18} />
              Add another income
            </button>
          </Panel>
        );
      case 3:
        return (
          <Panel>
            <StepHeading n={4} label="Obligations" title="What do you have to pay?" intro="Essentials come first in every plan. Mark anything you could pause in a hard month as flexible." />
            <div className="rounded-xl border border-rule bg-surface px-5 py-1">
              <ObligationRow month="Jan" day="15" title="Tuition instalment · Winter term" meta="Lakeshore University fee office" amount="CAD 6,500.00" status="Watch" statusLabel="Essential" />
              <ObligationRow month="Jan" day="1" title="Rent · Harbord St. flat" meta="Monthly · landlord e-transfer" amount="CAD 1,150.00" status="Safe" statusLabel="Essential" />
              <ObligationRow month="Dec" day="15" title="Health insurance (UHIP)" meta="Monthly" amount="CAD 74.00" status="Safe" statusLabel="Essential" />
              <ObligationRow month="Dec" day="1" title="Phone + transit pass" meta="Monthly" amount="CAD 201.00" status="Safe" statusLabel="Essential" />
            </div>
          </Panel>
        );
      case 4:
        return (
          <Panel>
            <StepHeading n={5} label="Scholarship conditions" title="What keeps your award?" intro="We track the grade and dates so a hard term never surprises you." />
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField label="Minimum term average" value={scholar.grade} options={["B (3.0)", "B+ (3.3)", "A− (3.7)"]} onChange={(v) => setScholar((s) => ({ ...s, grade: v }))} helper="From your award letter." />
              <InputField label="Next renewal" value={scholar.renewal} onChange={(v) => setScholar((s) => ({ ...s, renewal: v }))} helper="We remind you 4 weeks before." />
            </div>
          </Panel>
        );
      default:
        return (
          <Panel>
            <StepHeading n={6} label="Academic dates" title="When are your terms and exams?" intro="Exam weeks keep work hours light and notifications calm." />
            <div className="grid gap-4 sm:grid-cols-3">
              <InputField label="Fall term ends" value={dates.termEnd} onChange={(v) => setDates((d) => ({ ...d, termEnd: v }))} helper="From your academic calendar." />
              <InputField label="Exam weeks" value={dates.exams} onChange={(v) => setDates((d) => ({ ...d, exams: v }))} helper="Hours above 20 are flagged." />
              <InputField label="Winter term starts" value={dates.winter} onChange={(v) => setDates((d) => ({ ...d, winter: v }))} helper="Full-time work allowed before this." />
            </div>
          </Panel>
        );
    }
  })();

  return (
    <div className="flex min-h-screen flex-col bg-bg lg:flex-row">
      <aside className="flex shrink-0 flex-col gap-6 bg-primary-pressed px-6 py-8 text-on-primary lg:sticky lg:top-[var(--preview-bar)] lg:h-[calc(100vh_-_var(--preview-bar))] lg:w-[420px] lg:gap-8 lg:px-12 lg:py-14">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-surface text-primary">
            <Icon name="shield-check" size={20} />
          </span>
          <span className="font-serif text-[22px] font-semibold tracking-[-0.5px]">SelfShield</span>
          <span className="flex-1" />
          <SimulatedBadge compact />
          <ThemeToggle className="border-transparent" />
        </div>
        <div className="flex flex-col gap-3 max-lg:hidden">
          <h2 className="font-serif text-[38px] font-semibold leading-[42px] tracking-[-0.4px]">Let’s build your financial picture.</h2>
          <p className="body-sm text-primary-tint">About {6 - step} minutes left. You can skip anything and come back.</p>
        </div>
        <ol className="flex flex-col gap-2 max-lg:hidden" aria-label="Setup steps">
          {steps.map((s, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={s.title} aria-current={current ? "step" : undefined}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  className={cn("flex w-full items-start gap-3 rounded-md px-3.5 py-3 text-left", current ? "bg-primary" : "hover:bg-primary")}
                >
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-pill caption-strong",
                      done ? "bg-primary-soft text-on-primary" : current ? "bg-surface text-primary-pressed" : "border border-primary-line text-primary-line",
                    )}
                  >
                    {done ? <Icon name="check" size={16} label="done" /> : i + 1}
                  </span>
                  <span className={cn("flex flex-col", !done && !current && "text-primary-line")}>
                    <span className="body-sm-strong">{s.title}</span>
                    <span className={cn("caption", done || current ? "text-primary-tint" : "text-primary-line")}>{done ? s.done : s.hint}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="lg:hidden caption-strong text-primary-tint">
          Step {step + 1} of {steps.length} · {steps[step].title}
        </p>
        <div className="flex-1 max-lg:hidden" />
        <p className="flex items-start gap-3 rounded-md bg-primary px-4 py-3.5 caption text-primary-tint max-lg:hidden">
          <Icon name="lock" size={18} className="shrink-0" />
          We never ask for banking passwords. Release 1.0 uses sandbox accounts only — no real money moves.
        </p>
      </aside>

      <main id="main" className="flex min-w-0 flex-1 flex-col px-4 py-8 sm:px-10 lg:px-24 lg:py-[72px]">
        <div className="flex w-full max-w-[828px] flex-1 flex-col gap-6">{content}</div>
        <div className="mt-10 flex w-full max-w-[828px] flex-wrap items-center gap-3 sm:gap-4">
          <Button variant="Ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            Back
          </Button>
          <span className="flex-1" />
          <Button variant="Secondary" onClick={saveAndLeave}>
            Save and finish later
          </Button>
          <Button onClick={next} className="max-sm:w-full">
            {step === steps.length - 1 ? "Finish setup" : `Continue to ${steps[step + 1].title.toLowerCase()}`}
          </Button>
        </div>
      </main>
    </div>
  );
}
