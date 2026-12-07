"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { plannerWeeks } from "@/lib/mock-data";

const LIMIT = 24; // visa limit in term (SR-04)
const EXAM_FLAG = 20; // flagged, not blocked, in exam weeks
const BREAK_MAX = 40;
const Y_MAX = 40;
const EXAM_WEEK = plannerWeeks.findIndex((w) => w.week === "14 Dec");
const BREAK_WEEK = plannerWeeks.findIndex((w) => w.week === "21 Dec");
const MOVE = 4;

type Blocked = { index: number; attempted: number; before: number[] };
type Fixed = { before: number[] };

const pct = (h: number) => `${(h / Y_MAX) * 100}%`;

/**
 * Work hours by week against the 24 h visa limit (solid, critical) and the 20 h exam-week
 * line (dashed, brass). Each bar is a slider: drag it (snaps to whole hours) or use arrow keys.
 * Going above 24 h in a term week is blocked by SR-04: the bar stops at 24 with a ghost
 * showing what was tried.
 */
export default function WorkHoursPlanner({ className }: { className?: string }) {
  const initial = plannerWeeks.map((w) => w.hours);
  const [hours, setHours] = useState<number[]>(initial);
  const [blocked, setBlocked] = useState<Blocked | null>(null);
  const [fixed, setFixed] = useState<Fixed | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const plot = useRef<HTMLDivElement>(null);
  const drag = useRef<{ index: number; before: number[] } | null>(null);
  const tipId = useId();
  const noteId = useId();

  const isTerm = (i: number) => plannerWeeks[i].kind !== "break";
  const maxFor = (i: number) => (isTerm(i) ? LIMIT : BREAK_MAX);

  const buzz = () => {
    if (window.matchMedia("(pointer: coarse)").matches) navigator.vibrate?.([10, 40, 10]);
  };

  /** Set a week's hours; above 24 in term clamps to 24 and shows the block. */
  const setWeek = (i: number, value: number, before: number[]) => {
    const v = Math.max(0, Math.round(value));
    if (isTerm(i) && v > LIMIT) {
      if (!blocked || blocked.index !== i) buzz();
      setBlocked({ index: i, attempted: Math.min(v, Y_MAX), before });
      setHours((hs) => hs.map((h, j) => (j === i ? LIMIT : h)));
      return;
    }
    setBlocked(null);
    setFixed(null);
    setHours((hs) => hs.map((h, j) => (j === i ? Math.min(v, maxFor(i)) : h)));
  };

  const tryTwentySix = () => setWeek(EXAM_WEEK, 26, hours);

  const back = () => {
    if (blocked) setHours(blocked.before);
    setBlocked(null);
  };

  const moveFour = () => {
    const base = blocked ? blocked.before : hours;
    setFixed({ before: base });
    setBlocked(null);
    setHours(base.map((h, j) => (j === EXAM_WEEK ? h - MOVE : j === BREAK_WEEK ? h + MOVE : h)));
  };

  const undo = () => {
    if (fixed) setHours(fixed.before);
    setFixed(null);
  };

  // ── pointer drag ──
  const hoursAt = (clientY: number) => {
    const r = plot.current?.getBoundingClientRect();
    if (!r) return 0;
    return ((r.bottom - clientY) / r.height) * Y_MAX;
  };
  const onDown = (i: number) => (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    (e.currentTarget as HTMLElement).focus();
    drag.current = { index: i, before: blocked ? blocked.before : hours };
    setWeek(i, hoursAt(e.clientY), drag.current.before);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    setWeek(drag.current.index, hoursAt(e.clientY), drag.current.before);
  };
  const onUp = () => {
    drag.current = null;
  };

  // ── keyboard ──
  const onKey = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 4, PageDown: -4 }[e.key];
    if (step === undefined && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const before = blocked ? blocked.before : hours;
    const current = blocked?.index === i ? blocked.attempted : hours[i];
    const next = e.key === "Home" ? 0 : e.key === "End" ? maxFor(i) : current + (step ?? 0);
    setWeek(i, next, before);
  };

  const examOver = hours[EXAM_WEEK] > EXAM_FLAG && !blocked;
  const state: "blocked" | "planned" | "fixed" | "clear" = blocked ? "blocked" : examOver ? "planned" : fixed ? "fixed" : "clear";

  const barTone = (i: number) => {
    const w = plannerWeeks[i];
    if (blocked?.index === i) return "bg-caution";
    if (w.kind === "break") return "bg-ink-faint";
    if (w.kind === "exam" && hours[i] > EXAM_FLAG) return "bg-caution";
    return "bg-zone-accent";
  };

  const tipText = (i: number) => {
    if (blocked?.index === i) return "Blocked by SR-04. Your study permit allows up to 24 hours a week during term.";
    const w = plannerWeeks[i];
    const kind = w.kind === "break" ? "Break week, full-time work allowed." : w.kind === "exam" ? "Exam week." : "Term week.";
    return `${w.week}: ${hours[i]} hours. ${kind}`;
  };

  const note = {
    planned: {
      tone: "bg-caution-tint",
      icon: "clock" as const,
      iconTone: "text-caution",
      text: `${hours[EXAM_WEEK]} hours in the week of your Data Systems exam. Move 4 hours to the break and keep the same pay.`,
    },
    blocked: {
      tone: "bg-prohibited-tint",
      icon: "lock" as const,
      iconTone: "text-prohibited",
      text:
        blocked?.index === EXAM_WEEK
          ? "That week can’t go above 24 hours. Moving 4 hours to the break keeps you safe and paid."
          : `The week of ${plannerWeeks[blocked?.index ?? 0].week} can’t go above 24 hours during term. Extra hours can go in a break week instead.`,
    },
    fixed: {
      tone: "bg-secure-tint",
      icon: "check-circle" as const,
      iconTone: "text-secure",
      text: `Done. ${hours[EXAM_WEEK]} hours in exam week, and the other 4 move to 21 December. Same pay.`,
    },
    clear: {
      tone: "bg-surface-alt",
      icon: "check-circle" as const,
      iconTone: "text-secure",
      text: "Every week is within your limits.",
    },
  }[state];

  const total = hours.reduce((a, b) => a + b, 0);

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <ul className="flex flex-1 flex-wrap gap-x-4 gap-y-1.5" aria-label="Legend">
          <li className="flex items-center gap-2 caption text-ink-soft">
            <span aria-hidden className="h-0.5 w-4 bg-critical" />
            Visa limit 24 h
          </li>
          <li className="flex items-center gap-2 caption text-ink-soft">
            <span aria-hidden className="w-4 border-t-2 border-dashed border-brass" />
            20 h in exam weeks
          </li>
          <li className="flex items-center gap-2 caption text-ink-soft">
            <span aria-hidden className="size-2.5 rounded-[2px] bg-ink-faint" />
            Break, full-time allowed
          </li>
        </ul>
        <Button size="Small" variant="Ghost" icon={asTable ? "scenarios" : "document"} aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? "View as chart" : "View as table"}
        </Button>
      </div>

      {asTable ? (
        <table className="w-full text-left">
          <caption className="sr-only">Planned work hours by week</caption>
          <thead>
            <tr className="border-b border-rule">
              <th scope="col" className="py-2 overline text-ink-muted">Week of</th>
              <th scope="col" className="py-2 text-right overline text-ink-muted">Hours</th>
              <th scope="col" className="py-2 pl-4 overline text-ink-muted">Check</th>
            </tr>
          </thead>
          <tbody>
            {plannerWeeks.map((w, i) => (
              <tr key={w.week} className="border-b border-rule last:border-b-0">
                <th scope="row" className="py-2 body-sm-strong text-ink">{w.week}</th>
                <td className="py-2 text-right mono text-ink-soft">{hours[i]} h</td>
                <td className="py-2 pl-4 caption text-ink-soft">
                  {blocked?.index === i
                    ? "Blocked above 24 h"
                    : w.kind === "break"
                      ? "Break"
                      : w.kind === "exam" && hours[i] > EXAM_FLAG
                        ? "Exam week, over 20 h"
                        : w.kind === "exam"
                          ? "Exam week"
                          : "Within limits"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex gap-2">
          {/* y axis */}
          <div className="relative h-[240px] w-7 shrink-0" aria-hidden>
            {[0, 10, 20, 30, 40].map((t) => (
              <span key={t} className="absolute right-0 translate-y-1/2 mono text-[11px] leading-4 text-ink-muted" style={{ bottom: pct(t) }}>
                {t}
              </span>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div ref={plot} className="relative h-[240px] border-b border-rule">
              {/* grid */}
              {[10, 20, 30, 40].map((t) => (
                <span key={t} aria-hidden className="absolute inset-x-0 border-t border-rule" style={{ bottom: pct(t) }} />
              ))}
              {/* columns */}
              <div className="absolute inset-0 flex">
                {plannerWeeks.map((w, i) => {
                  const h = hours[i];
                  const isBlocked = blocked?.index === i;
                  return (
                    <div key={w.week} className={cn("relative h-full flex-1", w.kind === "exam" && "bg-surface-alt")}>
                      {w.kind === "exam" && (
                        <span aria-hidden className="absolute inset-x-0 top-1 text-center caption text-ink-muted max-sm:text-[10px]">
                          Exams
                        </span>
                      )}
                      {isBlocked && (
                        <span
                          aria-hidden
                          className="absolute left-1/2 w-[52%] -translate-x-1/2 rounded-t-[3px] border-2 border-b-0 border-dashed border-critical"
                          style={{ bottom: pct(LIMIT), height: `${((blocked.attempted - LIMIT) / Y_MAX) * 100}%` }}
                        />
                      )}
                      <span
                        aria-hidden
                        className={cn("absolute inset-x-0 text-center caption-strong", isBlocked ? "text-critical" : "text-ink-soft")}
                        style={{ bottom: `calc(${pct(isBlocked ? blocked.attempted : h)} + 2px)` }}
                      >
                        {isBlocked ? blocked.attempted : h}
                      </span>
                      <div
                        role="slider"
                        tabIndex={0}
                        aria-label={`Week of ${w.week}${w.kind === "exam" ? ", exam week" : w.kind === "break" ? ", break" : ""}`}
                        aria-valuemin={0}
                        aria-valuemax={maxFor(i)}
                        aria-valuenow={h}
                        aria-valuetext={`${h} hours${isBlocked ? `. Blocked at 24, you tried ${blocked.attempted}` : ""}`}
                        aria-describedby={focus === i ? tipId : undefined}
                        onPointerDown={onDown(i)}
                        onPointerMove={onMove}
                        onPointerUp={onUp}
                        onPointerCancel={onUp}
                        onKeyDown={onKey(i)}
                        onFocus={() => setFocus(i)}
                        onBlur={() => setFocus((f) => (f === i ? null : f))}
                        onMouseEnter={() => setFocus(i)}
                        onMouseLeave={() => setFocus((f) => (f === i && document.activeElement?.getAttribute("role") !== "slider" ? null : f))}
                        className={cn(
                          "absolute left-1/2 w-[52%] -translate-x-1/2 cursor-ns-resize touch-none rounded-t-[3px] transition-[height] duration-150 ease-out motion-reduce:transition-none",
                          barTone(i),
                          isBlocked && "outline outline-2 outline-offset-1 outline-critical",
                        )}
                        style={{ bottom: 0, height: pct(h) }}
                      />
                      {focus === i && (
                        <div
                          id={tipId}
                          role="tooltip"
                          className={cn(
                            "pop-anim pointer-events-none absolute z-10 w-[200px] rounded-md border border-rule bg-surface p-2.5 caption text-ink shadow-level-2",
                            i < 2 ? "left-0" : i > plannerWeeks.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2",
                          )}
                          style={{ bottom: `calc(${pct(Math.max(h, isBlocked ? blocked.attempted : 0))} + 24px)` }}
                        >
                          {tipText(i)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {/* limit lines drawn over the bars */}
              <span aria-hidden className="pointer-events-none absolute inset-x-0 border-t-2 border-critical" style={{ bottom: pct(LIMIT) }}>
                <span className="absolute -top-5 right-0 bg-surface px-1 caption-strong text-critical">Visa limit 24 h</span>
              </span>
              <span aria-hidden className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-brass" style={{ bottom: pct(EXAM_FLAG) }}>
                <span className="absolute -top-5 left-0 bg-surface px-1 caption-strong text-brass-text">20 h</span>
              </span>
            </div>
            <div className="flex" aria-hidden>
              {plannerWeeks.map((w) => (
                <span key={w.week} className="flex-1 text-center mono text-[11px] leading-4 text-ink-muted">
                  {w.week}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div id={noteId} aria-live="polite" className={cn("flex flex-col gap-3 rounded-md px-4 py-3 sm:flex-row sm:items-center", note.tone)}>
        <p className="flex flex-1 items-start gap-2 body-sm text-ink-soft">
          <Icon name={note.icon} size={18} className={cn("mt-px shrink-0", note.iconTone)} />
          {note.text}
        </p>
        <div className="flex flex-wrap gap-2">
          {state === "planned" && (
            <>
              <Button size="Small" variant="Secondary" onClick={tryTwentySix}>
                Try 26 hours
              </Button>
              <Button size="Small" onClick={moveFour}>
                Move 4 h to 21 Dec
              </Button>
            </>
          )}
          {state === "blocked" && (
            <>
              <Button size="Small" variant="Secondary" onClick={back}>
                Back
              </Button>
              {blocked?.index === EXAM_WEEK && (
                <Button size="Small" onClick={moveFour}>
                  Move 4 h to 21 Dec
                </Button>
              )}
            </>
          )}
          {state === "fixed" && (
            <Button size="Small" variant="Secondary" onClick={undo}>
              Undo
            </Button>
          )}
        </div>
      </div>
      <p className="caption text-ink-muted">
        {total} hours over 8 weeks. Drag a bar or use the arrow keys to change a week.
      </p>
    </div>
  );
}
