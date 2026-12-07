"use client";

import { useId, useState } from "react";
import Tabs, { tabPanelProps } from "@/components/ui/Tabs";
import { cn } from "@/lib/cn";
import { useSwipe } from "@/lib/use-swipe";

const SCORE = 712;
const START = 690; // June
const NEXT_BAND = 740; // "Very good"
const scoreMonths = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const scoreLine = [690, 694, 699, 703, 708, 712];
const paidMonths = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LIMIT = 500;
const USED = 60;

const tabs = [
  { id: "score", label: "Score" },
  { id: "payments", label: "Payments" },
  { id: "use", label: "Card use" },
];

function ScoreLine() {
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const W = 300;
  const H = 72;
  const min = 685;
  const max = 715;
  const x = (i: number) => (i / (scoreLine.length - 1)) * W;
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="board-label text-board-muted">Last 6 months</span>
        <button type="button" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)} className="board-label rounded-sm px-1.5 py-1 text-board-muted hover:text-board-ink">
          {asTable ? "Chart" : "Table"}
        </button>
      </div>
      {asTable ? (
        <table className="w-full text-left">
          <caption className="sr-only">Score by month</caption>
          <tbody>
            {scoreLine.map((v, i) => (
              <tr key={scoreMonths[i]} className="border-b border-board-seam last:border-b-0">
                <th scope="row" className="board-row py-1 text-board-muted">{scoreMonths[i]}</th>
                <td className="board-row py-1 text-right text-board-ink">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <div className="relative h-[72px]">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <polyline
                points={scoreLine.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
                fill="none"
                stroke="var(--board-go)"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {scoreLine.map((v, i) => (
              <button
                key={scoreMonths[i]}
                type="button"
                aria-label={`${scoreMonths[i]}: ${v}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="absolute size-4 -translate-x-1/2 translate-y-1/2 rounded-pill outline-offset-1"
                style={{ left: `${(x(i) / W) * 100}%`, bottom: `${100 - (y(v) / H) * 100}%` }}
              >
                <span aria-hidden className={cn("absolute inset-1 rounded-pill bg-board-go", active === i && "inset-0 ring-2 ring-board-ink")} />
                {active === i && (
                  <span role="tooltip" className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-sm bg-board-flap px-2 py-1 board-row text-board-ink">
                    {scoreMonths[i]} {v}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="flex justify-between" aria-hidden>
            {scoreMonths.map((m) => (
              <span key={m} className="board-label flex w-0 justify-center whitespace-nowrap text-board-muted">
                {m}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Credit status in the dark board style: Score, Payments and Card use tabs.
 * Arrow keys move between tabs; on touch screens the panel swipes.
 */
export default function CreditStatus({ className }: { className?: string }) {
  const base = useId();
  const [tab, setTab] = useState("score");
  const i = tabs.findIndex((t) => t.id === tab);
  const swipe = useSwipe(
    () => setTab(tabs[Math.min(tabs.length - 1, i + 1)].id),
    () => setTab(tabs[Math.max(0, i - 1)].id),
  );
  const progress = ((SCORE - START) / (NEXT_BAND - START)) * 100;
  const usePct = (USED / LIMIT) * 100;

  return (
    <section aria-labelledby={`${base}-h`} className={cn("flex flex-col overflow-hidden rounded-xl bg-board-bg text-board-ink", className)}>
      <div className="flex items-center gap-3 px-5 pt-5 sm:px-6">
        <h2 id={`${base}-h`} className="board-label flex-1 text-board-muted">
          Your credit, simulated
        </h2>
      </div>
      <Tabs items={tabs} value={tab} onChange={setTab} label="Credit status" idBase={base} tone="board" className="mx-5 sm:mx-6" />

      <div {...swipe} className="min-h-[260px] touch-pan-y px-5 pb-6 pt-5 sm:px-6">
        {tab === "score" && (
          <div {...tabPanelProps(base, "score")} className="dialog-anim flex flex-col gap-5 outline-none">
            <div className="flex flex-wrap items-end gap-4">
              <span className="board-heading text-[64px] leading-[64px] text-board-amber">{SCORE}</span>
              <span className="mb-2 rounded-[4px] border border-board-go px-2 py-0.5 board-row text-board-go">Good</span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex justify-between gap-2">
                <span className="board-label text-board-muted">June {START}</span>
                <span className="board-label text-board-ink">Very good {NEXT_BAND}</span>
              </div>
              <div
                className="relative h-2.5 rounded-pill bg-board-flap"
                role="progressbar"
                aria-label="Progress to Very good"
                aria-valuemin={START}
                aria-valuemax={NEXT_BAND}
                aria-valuenow={SCORE}
                aria-valuetext={`${SCORE}, ${NEXT_BAND - SCORE} points to Very good`}
              >
                <div className="h-full rounded-pill bg-board-go" style={{ width: `${progress}%` }} />
              </div>
              <p className="board-row text-board-amber">{NEXT_BAND - SCORE} points to go</p>
            </div>
            <ScoreLine />
          </div>
        )}

        {tab === "payments" && (
          <div {...tabPanelProps(base, "payments")} className="dialog-anim flex flex-col gap-4 outline-none">
            <p className="board-heading text-[24px] leading-7 text-board-ink">Six on-time payments in a row.</p>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6" aria-label="Payments, July to December">
              {paidMonths.map((m, i) => (
                <li
                  key={m}
                  className={cn(
                    "flex aspect-square flex-col items-center justify-center gap-0.5 rounded-pill border-2 border-board-go text-board-go opacity-90",
                    i % 2 ? "rotate-[5deg]" : "-rotate-[4deg]",
                  )}
                >
                  <span className="board-row">{m}</span>
                  <span className="board-label text-center leading-3">Paid on time</span>
                </li>
              ))}
            </ul>
            <p className="caption text-board-muted">Student card and phone plan, paid in full each month.</p>
          </div>
        )}

        {tab === "use" && (
          <div {...tabPanelProps(base, "use")} className="dialog-anim flex flex-col gap-5 outline-none">
            <p className="flex flex-wrap items-baseline gap-3">
              <span className="board-heading text-[48px] leading-[52px] text-board-amber">{Math.round(usePct)}%</span>
              <span className="board-row text-board-ink">
                CAD {USED} of CAD {LIMIT}
              </span>
            </p>
            <div className="flex flex-col gap-2 pt-5">
              <div
                className="relative h-3 rounded-pill bg-board-flap"
                role="meter"
                aria-label="Card use"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={usePct}
                aria-valuetext={`${Math.round(usePct)}% used, CAD ${USED} of CAD ${LIMIT}. Keep under 30%.`}
              >
                <div className="h-full rounded-pill bg-board-go" style={{ width: `${usePct}%` }} />
                <span aria-hidden className="absolute -top-5 bottom-[-6px] left-[30%] w-0.5 bg-board-amber">
                  <span className="absolute -top-0.5 left-1.5 whitespace-nowrap board-label text-board-amber">Keep under 30%</span>
                </span>
              </div>
              <div className="flex justify-between board-label text-board-muted" aria-hidden>
                <span>0</span>
                <span>CAD {LIMIT}</span>
              </div>
            </div>
            <p className="caption text-board-muted">Using less of your limit shows lenders you’re not stretched. You’re well under.</p>
          </div>
        )}
      </div>
    </section>
  );
}
