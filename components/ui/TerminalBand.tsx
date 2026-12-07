"use client";

import { cn } from "@/lib/cn";
import type { TerminalId } from "@/lib/terminals";
import { useCrossFade } from "@/lib/use-cross-fade";

/**
 * 4 px full-width bar in zone-accent at the top of the page content. Pass `terminal` to cross-fade
 * between terminals on route change (320 ms, none under reduced motion); without it the band uses
 * the inherited terminal.
 */
export default function TerminalBand({ terminal, className }: { terminal?: TerminalId; className?: string }) {
  const layers = useCrossFade(terminal);
  return (
    <div aria-hidden className={cn("relative h-1 w-full shrink-0 overflow-hidden", className)}>
      {layers.map((l) => (
        <div
          key={l.key}
          data-terminal={l.value}
          className={cn("absolute inset-0 bg-zone-accent", l.key > 0 && "terminal-fade-in")}
        />
      ))}
    </div>
  );
}
