"use client";

import { Fragment, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { TerminalId } from "@/lib/terminals";

export type TickerItem = {
  label: string;
  value: string;
  tone?: "ink" | "amber" | "go" | "stop" | "zone";
  /** With tone "zone": the terminal whose accent colours the value. */
  terminal?: TerminalId;
};

const toneClass = {
  ink: "text-board-ink",
  amber: "text-board-amber",
  go: "text-board-go",
  stop: "text-board-stop",
  zone: "text-zone-accent",
} as const;

function useClock(timeZone: string) {
  const [now, setNow] = useState<string>("--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return now;
}

function Item({ label, value, tone = "ink", terminal }: TickerItem) {
  const text = (
    <span
      data-terminal={terminal}
      className={cn("font-board-mono text-[12px] font-bold uppercase leading-5 tracking-[0.48px]", toneClass[tone])}
    >
      {value}
    </span>
  );
  return (
    <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">
      <span className="board-label text-board-muted">{label}</span>
      {/* The board is dark in both themes, so zone text uses the dark-theme accent (≥ 6:1 on the board). */}
      {tone === "zone" ? <span data-theme="dark">{text}</span> : text}
    </span>
  );
}

const Diamond = () => (
  <span aria-hidden className="board-label shrink-0 text-board-glow">
    ◆
  </span>
);

/**
 * Flight-info strip across the top of every screen: live Dhaka + Toronto clocks,
 * BDT/CAD rate, runway, next due. Marquee pauses on hover/focus; static under reduced motion.
 */
export default function Ticker({ items, className }: { items: TickerItem[]; className?: string }) {
  const dhaka = useClock("Asia/Dhaka");
  const toronto = useClock("America/Toronto");
  const all: TickerItem[] = [
    { label: "Dhaka", value: dhaka },
    { label: "Toronto", value: toronto },
    ...items,
  ];

  const row = (dup: boolean) => (
    <div
      className={cn("flex shrink-0 items-center gap-5 pr-5", dup && "marquee-dup")}
      aria-hidden={dup || undefined}
    >
      {all.map((it, i) => (
        <Fragment key={`${it.label}-${i}`}>
          <Item {...it} />
          <Diamond />
        </Fragment>
      ))}
    </div>
  );

  return (
    <div
      role="region"
      aria-label="Flight-info strip: clocks, rate and runway"
      tabIndex={0}
      className={cn("marquee flex h-9 items-center gap-5 overflow-hidden bg-board-bg pl-4 sm:pl-6", className)}
    >
      <span className="flex shrink-0 items-center gap-1.5">
        <span aria-hidden className="size-[7px] rounded-pill bg-board-go" />
        <span className="board-label text-board-go">Live</span>
      </span>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="marquee-track flex w-max">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  );
}

/**
 * Mobile flight-info strip (Figma 79:413): short and fixed, no marquee.
 * "DAC 10:52  YYZ 23:52  BDT/CAD 88.40 ▼" — clocks stay live.
 */
export function TickerCompact({ rate, trend = "down", className }: { rate: string; trend?: "down" | "up"; className?: string }) {
  const dhaka = useClock("Asia/Dhaka");
  const toronto = useClock("America/Toronto");
  const value = "font-board-mono text-[11px] font-bold uppercase leading-5 tracking-[0.44px]";
  return (
    <div
      role="region"
      aria-label="Clocks and exchange rate"
      className={cn("flex items-center gap-3 overflow-hidden whitespace-nowrap rounded-[8px] bg-board-bg px-3 py-2", className)}
    >
      <span className="flex items-center gap-[5px]">
        <abbr title="Dhaka" className="board-label text-board-muted no-underline">DAC</abbr>
        <span className={cn(value, "text-board-ink")}>{dhaka}</span>
      </span>
      <span className="flex items-center gap-[5px]">
        <abbr title="Toronto" className="board-label text-board-muted no-underline">YYZ</abbr>
        <span className={cn(value, "text-board-ink")}>{toronto}</span>
      </span>
      <span className="flex items-center gap-[5px]">
        <span className="board-label text-board-muted">BDT/CAD</span>
        <span className={cn(value, trend === "down" ? "text-board-stop" : "text-board-go")}>
          {rate} {trend === "down" ? "▼" : "▲"}
          <span className="sr-only">{trend === "down" ? " falling" : " rising"}</span>
        </span>
      </span>
    </div>
  );
}
