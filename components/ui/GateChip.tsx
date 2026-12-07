import { cn } from "@/lib/cn";

/**
 * 22 × 22 gate chip in the surrounding terminal's colours (set by an ancestor's data-terminal).
 * Filled: zone-chip-bg / zone-chip-text (4.5:1 in both themes). Outline: zone-accent border, zone-deep letter.
 */
export default function GateChip({
  gate,
  variant = "filled",
  label,
  className,
}: {
  gate: string;
  variant?: "filled" | "outline";
  /** Accessible name; leave out when the section name is already next to the chip. */
  label?: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      className={cn(
        "inline-flex size-[22px] shrink-0 items-center justify-center rounded-md font-board text-[14px] font-extrabold leading-none",
        variant === "filled" ? "bg-zone-chip-bg text-zone-chip-text" : "border-[1.5px] border-zone-accent text-zone-deep",
        className,
      )}
    >
      {gate}
    </span>
  );
}
