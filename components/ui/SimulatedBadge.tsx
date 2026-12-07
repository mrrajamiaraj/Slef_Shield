import { cn } from "@/lib/cn";
import Icon from "./Icon";

/** Visible wherever money is shown or moved. */
export default function SimulatedBadge({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-surface-alt caption-strong text-brass-text",
        compact ? "px-2 py-1" : "py-2 pl-2.5 pr-3",
        className,
      )}
      title="Simulated accounts. No real money or banking passwords are ever used."
    >
      <Icon name="shield" size={14} />
      {compact ? (
        <>
          <span aria-hidden>Sim</span>
          <span className="sr-only">Simulated accounts</span>
        </>
      ) : (
        "Simulated accounts"
      )}
    </span>
  );
}
