"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

type Base = { label: string; helper?: string; className?: string; prefix?: string };

type TextProps = Base & {
  type?: "text" | "number" | "email" | "tel";
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  options?: undefined;
};

type SelectProps = Base & {
  options: string[];
  value: string;
  onChange?: (v: string) => void;
};

/** Labels are always visible; helper text explains why we ask. */
export default function InputField(props: TextProps | SelectProps) {
  const id = useId();
  const helperId = useId();
  const { label, helper, className, prefix } = props;
  const fieldClass =
    "flex h-11 w-full items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 body-sm text-ink focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary";

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="caption-strong text-ink-soft">
        {label}
      </label>
      {props.options ? (
        <div className={cn(fieldClass, "relative")}>
          <select
            id={id}
            value={props.value}
            onChange={(e) => props.onChange?.(e.target.value)}
            aria-describedby={helper ? helperId : undefined}
            className="h-full w-full appearance-none bg-transparent pr-6 outline-none"
          >
            {props.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <Icon name="chevron-down" size={16} className="pointer-events-none absolute right-3.5 text-ink-muted" />
        </div>
      ) : (
        <div className={fieldClass}>
          {prefix && <span className="mono text-ink-muted">{prefix}</span>}
          <input
            id={id}
            type={props.type ?? "text"}
            value={props.value}
            placeholder={props.placeholder}
            onChange={(e) => props.onChange?.(e.target.value)}
            aria-describedby={helper ? helperId : undefined}
            className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-subtle"
          />
        </div>
      )}
      {helper && (
        <p id={helperId} className="caption text-ink-muted">
          {helper}
        </p>
      )}
    </div>
  );
}
