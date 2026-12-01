"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import Toggle from "./Toggle";

/** Label, explanation, control. Toggle state is also written into the label for screen readers. */
export default function SettingRow({
  label,
  description,
  checked,
  onChange,
  control,
  className,
}: {
  label: string;
  description?: string;
  checked?: boolean;
  onChange?: (next: boolean) => void;
  control?: ReactNode;
  className?: string;
}) {
  const labelId = useId();
  const descId = useId();
  return (
    <div className={cn("flex items-center gap-4 border-b border-rule py-3.5 last:border-b-0 sm:gap-6", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p id={labelId} className="body-sm-strong text-ink">
          {label}
          {checked !== undefined && <span className="sr-only">{checked ? " (on)" : " (off)"}</span>}
        </p>
        {description && (
          <p id={descId} className="caption text-ink-muted">
            {description}
          </p>
        )}
      </div>
      {control ??
        (checked !== undefined && (
          <Toggle
            checked={checked}
            onChange={onChange}
            label={label}
            className="-mr-1"
          />
        ))}
    </div>
  );
}
