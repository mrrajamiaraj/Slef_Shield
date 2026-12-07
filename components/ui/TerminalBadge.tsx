import { cn } from "@/lib/cn";
import { terminalName, type Terminal } from "@/lib/terminals";
import GateChip from "./GateChip";

/**
 * Gate chip + "Terminal B · Plan" in the board-label style, zone-deep text. Sets its own data-terminal
 * unless `scoped` is false (then it uses the colours of the surrounding terminal).
 */
export default function TerminalBadge({
  terminal,
  variant = "filled",
  scoped = true,
  className,
}: {
  terminal: Terminal;
  variant?: "filled" | "outline";
  scoped?: boolean;
  className?: string;
}) {
  return (
    <span data-terminal={scoped ? terminal.id : undefined} className={cn("inline-flex items-center gap-2", className)}>
      <GateChip gate={terminal.gate} variant={variant} />
      <span className="board-label text-zone-deep">{terminalName(terminal)}</span>
    </span>
  );
}
