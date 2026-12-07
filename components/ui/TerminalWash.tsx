"use client";

import { cn } from "@/lib/cn";
import type { TerminalId } from "@/lib/terminals";
import { useCrossFade } from "@/lib/use-cross-fade";

/**
 * Subtle zone-soft background at the top of the screen. Place inside a `relative isolate` parent;
 * it sits behind the content. Recovery, the calmest screen, gets a stronger wash (90%).
 */
export default function TerminalWash({ terminal, className }: { terminal?: TerminalId; className?: string }) {
  const layers = useCrossFade(terminal);
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 top-0 -z-10 h-[280px]", className)}>
      {layers.map((l) => (
        <div
          key={l.key}
          data-terminal={l.value}
          className={cn("absolute inset-0", l.key > 0 && "terminal-fade-in")}
          style={{
            background: `linear-gradient(to bottom, color-mix(in srgb, var(--zone-soft) ${l.value === "recovery" ? 90 : 70}%, transparent), transparent 280px)`,
          }}
        />
      ))}
    </div>
  );
}
