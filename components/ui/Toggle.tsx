"use client";

import { cn } from "@/lib/cn";

/** 40 × 24 switch inside a 44 × 44 hit target. */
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
  /** Accessible name; the visible row label should be linked via aria-labelledby where possible. */
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "group relative inline-flex size-11 shrink-0 items-center justify-center rounded-pill disabled:opacity-50",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "relative block h-6 w-10 rounded-pill transition-colors",
          checked ? "bg-primary" : "bg-border-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] size-[18px] rounded-pill bg-surface shadow-level-1 transition-[left]",
            checked ? "left-[19px]" : "left-[3px]",
          )}
        />
      </span>
    </button>
  );
}
