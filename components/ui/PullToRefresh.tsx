"use client";

import { Loader2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

const THRESHOLD = 72;

/**
 * Touch pull-to-refresh (mobile only; mouse and keyboard users never trigger it).
 * Pull down from the top of the page past 72px and let go to refresh.
 */
export default function PullToRefresh({
  onRefresh,
  children,
  className,
}: {
  onRefresh: () => Promise<void> | void;
  children: ReactNode;
  className?: string;
}) {
  const start = useRef<number | null>(null);
  const [pull, setPullState] = useState(0);
  const pullRef = useRef(0);
  const setPull = (v: number) => {
    pullRef.current = v;
    setPullState(v);
  };
  const [state, setState] = useState<"idle" | "refreshing" | "done">("idle");

  const onTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY > 0 || state === "refreshing") return;
    start.current = e.touches[0].clientY;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (start.current === null) return;
    const dy = e.touches[0].clientY - start.current;
    setPull(dy > 0 ? Math.min(dy * 0.5, 110) : 0);
  };
  const onTouchEnd = async () => {
    if (start.current === null) return;
    start.current = null;
    if (pullRef.current >= THRESHOLD) {
      setState("refreshing");
      setPull(56);
      await Promise.all([onRefresh(), new Promise((r) => window.setTimeout(r, 700))]);
      setState("done");
    }
    setPull(0);
  };

  const showing = pull > 0 || state !== "idle";
  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} className={cn("contents", className)}>
      <div
        aria-live="polite"
        className={cn(
          "order-[-10] flex items-center justify-center gap-2 overflow-hidden caption-strong text-ink-muted transition-[height] duration-200 md:hidden",
          !showing && "h-0",
        )}
        style={showing ? { height: state === "done" ? 32 : Math.max(pull, 0) } : undefined}
      >
        {state === "refreshing" ? (
          <>
            <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />
            Updating
          </>
        ) : state === "done" ? (
          <>
            <Icon name="check" size={16} className="text-secure" />
            Updated just now
          </>
        ) : pull > 0 ? (
          <>
            <Icon name="arrow-down-right" size={16} className={cn("transition-transform", pull >= THRESHOLD ? "rotate-45" : "")} />
            {pull >= THRESHOLD ? "Let go to refresh" : "Pull to refresh"}
          </>
        ) : null}
      </div>
      {children}
    </div>
  );
}
