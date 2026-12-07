"use client";

import { cn } from "@/lib/cn";

/**
 * 40 × 24 switch inside a 44 × 44 hit target. Click or Space toggles; the knob slides in 200ms.
 * Exposed as a toggle button (aria-pressed) whose text says On or Off for screen readers.
 */
export default function Toggle({
  checked,
  onChange,
  label,
  disabled,
  id,
  className,
}: {
  checked: boolean;
  onChange?: (next: boolean) => void;
  /** Accessible name, e.g. the row label. */
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      aria-pressed={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "group relative inline-flex size-11 shrink-0 items-center justify-center rounded-pill disabled:opacity-50",
        className,
      )}
    >
      <span className="sr-only">
        {label ? `${label}: ` : ""}
        {checked ? "On" : "Off"}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative block h-6 w-10 rounded-pill transition-colors duration-200",
          checked ? "bg-primary" : "bg-border-strong",
        )}
      >
        <span
          className={cn(
            "absolute left-[3px] top-[3px] size-[18px] rounded-pill bg-surface shadow-level-1",
            "transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
            checked ? "translate-x-4" : "translate-x-0",
          )}
        />
      </span>
    </button>
  );
}
