"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { buttonClasses, type ButtonVariant } from "./Button";
import Icon from "./Icon";

/**
 * A button that opens a small non-modal panel below it. Escape, outside click or ✕ closes it,
 * and focus returns to the button.
 */
export default function Popover({
  label,
  title,
  children,
  variant = "Ghost",
  className,
  buttonClassName,
  panelClassName,
}: {
  label: string;
  title: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  /** Replaces the button's variant styling, e.g. a text link on a dark panel. */
  buttonClassName?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown);
    wrap.current?.querySelector<HTMLElement>("[data-pop-panel]")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={wrap} className={cn("relative", className)}>
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={buttonClassName ?? buttonClasses(variant, "Small")}
      >
        {label}
      </button>
      {open && (
        <div
          id={panelId}
          data-pop-panel
          role="dialog"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={cn(
            "pop-anim absolute left-0 top-full z-40 mt-2 flex w-[320px] max-w-[calc(100vw-32px)] flex-col gap-2 rounded-lg border border-rule bg-surface p-4 shadow-level-3 outline-none",
            panelClassName,
          )}
        >
          <div className="flex items-start gap-2">
            <p id={titleId} className="flex-1 body-sm-strong text-ink">
              {title}
            </p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                btn.current?.focus();
              }}
              aria-label="Close"
              className="-mr-1 -mt-1 flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
          {children}
        </div>
      )}
    </div>
  );
}
