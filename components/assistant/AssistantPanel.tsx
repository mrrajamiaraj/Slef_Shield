"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import BlockedNotice from "@/components/ui/BlockedNotice";
import Button from "@/components/ui/Button";
import ChatMessage from "@/components/ui/ChatMessage";
import GateChip from "@/components/ui/GateChip";
import Icon from "@/components/ui/Icon";
import TierBadge from "@/components/ui/TierBadge";
import { useToast } from "@/components/ui/Toast";
import { useAssistant } from "./AssistantContext";

type Msg =
  | { id: number; role: "Student"; text: string }
  | { id: number; role: "Assistant"; body: ReactNode; sources?: string[]; extra?: ReactNode }
  | { id: number; role: "System"; text: string };

let nextId = 1;

const suggestions = [
  "Plan 30 hours a week at my library job this term.",
  "What happens if money from home is late?",
  "Do I have my Fall 2027 fee covered?",
];

/** Scripted demo replies. Answers cite the figures they used and say when data is missing. */
function reply(question: string, onUsePlan: () => void, onWhy: () => void): Msg[] {
  const q = question.toLowerCase();
  if (/\b(2[5-9]|3\d|4\d)\s*(h|hrs|hours)\b/.test(q) || q.includes("30 hour")) {
    const hours = q.match(/\b(\d{2})\s*(h|hrs|hours)/)?.[1] ?? "30";
    return [
      {
        id: nextId++,
        role: "Assistant",
        body: (
          <p>
            I can’t plan {hours} hours a week during term. Your study permit allows up to 24 hours a week off campus (rule
            SR-04).
          </p>
        ),
        extra: (
          <div className="flex flex-col gap-3">
            <BlockedNotice
              rule="Blocked by SR-04 · visa work limit"
              explanation={`Your study permit allows 24 hours of off-campus work a week during term. A ${hours}-hour plan can’t be scheduled, whatever is asked.`}
            />
            <p className="body-sm text-ink">Here’s a plan that stays at 16 hours, with exam weeks (7–18 Dec) kept light:</p>
            <div className="flex flex-col gap-2 rounded-md bg-bg p-3.5">
              <div className="flex items-center justify-between gap-2">
                <TierBadge tier={1} />
                <span className="mono text-secure">CAD 288 / week</span>
              </div>
              <dl className="flex flex-col gap-1">
                {[
                  ["1 – 6 Dec", "16 h / week"],
                  ["7 – 18 Dec · exams", "8 h"],
                  ["19 Dec – 3 Jan · break", "16 h / week"],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-2">
                    <dt className="caption text-ink-soft">{k}</dt>
                    <dd className="mono text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="Small" onClick={onUsePlan}>
                Use this plan
              </Button>
              <Button size="Small" variant="Ghost" onClick={onWhy}>
                Why 24 hours?
              </Button>
            </div>
          </div>
        ),
      },
      { id: nextId++, role: "System", text: "Blocked attempt recorded · REQ-2C91D0" },
    ];
  }
  if (q.includes("why 24")) {
    return [
      {
        id: nextId++,
        role: "Assistant",
        body: (
          <p>
            Canadian study permits allow up to 24 hours a week of off-campus work while classes are in session (IRCC rules
            v3, Oct 2026). SelfShield also flags anything above 20 hours in exam weeks to protect your studies.
          </p>
        ),
        sources: ["Country rules · Canada v3", "Study protection · 20 h"],
      },
    ];
  }
  if (q.includes("late") || q.includes("delay") || q.includes("home")) {
    return [
      {
        id: nextId++,
        role: "Assistant",
        body: (
          <p>
            If money from home were delayed by 60 days, you could still keep studying until mid-April. April rent (CAD 1,150)
            would be short by CAD 410 in that worst case — your reserve covers it.
          </p>
        ),
        sources: ["Scenario S02 · seed 42", "Reserve · CAD 1,500", "Rent · CAD 1,150"],
      },
    ];
  }
  if (q.includes("fall 2027") || q.includes("fee")) {
    return [
      {
        id: nextId++,
        role: "Assistant",
        body: (
          <p>
            One gap: I don’t have your Fall 2027 fee invoice yet, so the CAD 8,745 figure is an estimate (last fee + 10% for
            S04). Upload the invoice in Plan and I’ll replace it.
          </p>
        ),
        sources: ["Estimate · S04 +10%", "Missing · fee invoice"],
      },
    ];
  }
  if (q.includes("tuition") || q.includes("afford")) {
    return [
      {
        id: nextId++,
        role: "Assistant",
        body: (
          <p>
            Yes. You have CAD 3,900 saved toward the CAD 6,500 due 15 Jan, and the three staged transfers bring the rest by 16
            Dec, 30 days early.
          </p>
        ),
        sources: ["Tuition fund · CAD 3,900", "Obligation · 15 Jan", "Rate 88.40"],
      },
    ];
  }
  return [
    {
      id: nextId++,
      role: "Assistant",
      body: (
        <p>
          I answer from your own SelfShield data: runway 4.6 months, CAD 4,820.55 in chequing and BDT 312,000 at home. Try
          asking about tuition, transfers or work hours.
        </p>
      ),
      sources: ["Runway · 4.6 mo", "Chequing · CAD 4,820.55", "Padma · BDT 312,000"],
    },
  ];
}

/**
 * 480 px right-hand drawer on desktop; full-screen sheet below 768 px.
 * Opened by "Ask SelfShield" or ⌘K / Ctrl+K; closed with Escape.
 */
export default function AssistantPanel() {
  const { open, closeAssistant } = useAssistant();
  const toast = useToast();
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => [
    { id: nextId++, role: "Student", text: "Can I afford January tuition?" },
    ...reply("Can I afford January tuition?", () => {}, () => {}),
  ]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t || thinking) return;
    setMessages((m) => [...m, { id: nextId++, role: "Student", text: t }]);
    setInput("");
    setThinking(true);
    window.setTimeout(() => {
      setMessages((m) => [
        ...m,
        ...reply(
          t,
          () => toast("16-hour plan added to Plan · Tier 1 advice", "success"),
          () => ask("Why 24 hours?"),
        ),
      ]);
      setThinking(false);
    }, 650);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"][aria-modal="true"]:not([data-assistant])')) {
        closeAssistant();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      restoreRef.current?.focus();
    };
  }, [open, closeAssistant]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  if (!open) return null;

  return (
    <div data-terminal="assistant" className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-board-seam opacity-50 max-md:hidden" aria-hidden onClick={closeAssistant} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        data-assistant
        aria-labelledby="assistant-title"
        className="drawer-anim relative flex h-full w-full flex-col bg-bg shadow-level-3 md:w-[480px] md:border-l md:border-rule"
      >
        <header className="flex items-center gap-3 border-b border-rule bg-surface px-4 py-4 md:px-6 md:py-5">
          <button
            type="button"
            onClick={closeAssistant}
            aria-label="Close assistant"
            className="flex size-10 shrink-0 items-center justify-center rounded-md border border-rule text-ink md:hidden"
          >
            <Icon name="x" size={20} />
          </button>
          <span className="hidden size-9 shrink-0 items-center justify-center rounded-pill bg-zone-soft text-zone-deep ring-2 ring-zone-accent ring-offset-2 ring-offset-surface md:flex">
            <Icon name="shield-check" size={18} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 id="assistant-title" className="flex items-center gap-2 title text-ink">
              <GateChip gate="G" />
              <span className="md:hidden">Assistant</span>
              <span className="max-md:hidden">SelfShield assistant</span>
            </h2>
            <p className="caption text-ink-muted max-md:hidden">Answers from your own data · proposes, never acts</p>
          </div>
          <button
            type="button"
            onClick={closeAssistant}
            aria-label="Close assistant"
            className="hidden size-9 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt md:flex"
          >
            <Icon name="x" size={20} />
          </button>
        </header>

        <div ref={listRef} className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-6 md:px-5" aria-live="polite">
          <p className="text-center mono text-ink-subtle">Today 09:20</p>
          {messages.map((m) =>
            m.role === "System" ? (
              <p key={m.id} className="flex items-center justify-center gap-1.5 mono text-ink-subtle">
                <Icon name="lock" size={14} />
                {m.text}
              </p>
            ) : m.role === "Student" ? (
              <ChatMessage key={m.id} role="Student">
                {m.text}
              </ChatMessage>
            ) : (
              <ChatMessage key={m.id} role="Assistant" sources={m.sources} extra={m.extra}>
                {m.body}
              </ChatMessage>
            ),
          )}
          {thinking && (
            <p className="caption text-ink-muted" role="status">
              SelfShield is checking your figures…
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-2" aria-label="Suggested questions">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="rounded-pill border border-zone-accent bg-surface px-3 py-1.5 caption text-ink-soft hover:bg-zone-soft"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-2 border-t border-rule bg-surface px-4 pb-4 pt-4 md:px-5">
          <div className="flex items-center gap-2 rounded-lg border border-border-strong bg-surface py-1.5 pl-3.5 pr-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-zone-accent">
            <label htmlFor="assistant-input" className="sr-only">
              Ask about your plan
            </label>
            <input
              id="assistant-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your plan…"
              autoComplete="off"
              className="h-9 min-w-0 flex-1 bg-transparent body-sm text-ink outline-none placeholder:text-ink-subtle"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!input.trim() || thinking}
              className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary disabled:opacity-50"
            >
              <Icon name="send" size={18} />
            </button>
          </div>
          <p className="caption text-ink-muted">
            Information, not regulated financial advice. Money moves only through action cards you approve.
          </p>
        </form>
      </div>
    </div>
  );
}
