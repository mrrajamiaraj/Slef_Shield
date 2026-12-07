"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Shared modal behaviour: focus the first control, trap Tab, Escape closes, focus returns on close. */
export function useModal(
  open: boolean,
  onClose: () => void,
  dismissible = true,
) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const focusables = () =>
      Array.from(node?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    (
      node?.querySelector<HTMLElement>("[data-autofocus]") ?? focusables()[0]
    )?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) {
        e.stopPropagation();
        onClose();
      }
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      previous?.focus();
    };
  }, [open, onClose, dismissible]);
  return ref;
}

/**
 * Renders an open modal at the end of <body>, so no ancestor's stacking context (page animations,
 * overflow) can put the tab bar or the Ask button on top of it. It keeps the terminal colours of
 * the place it was opened from.
 */
export function ModalPortal({ children }: { children: ReactNode }) {
  const [terminal] = useState(() => {
    if (typeof document === "undefined") return undefined;
    const from =
      document.activeElement?.closest("[data-terminal]") ??
      document.querySelector("main")?.closest("[data-terminal]");
    return from?.getAttribute("data-terminal") ?? undefined;
  });
  if (typeof document === "undefined") return <>{children}</>;
  return createPortal(
    <div data-terminal={terminal} className="contents">
      {children}
    </div>,
    document.body,
  );
}

/**
 * Side sheet from the right on desktop (420px), bottom sheet on mobile.
 * Slides in over 320ms; fades under reduced motion.
 */
export default function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const ref = useModal(open, onClose);
  const titleId = useId();
  const descId = useId();
  if (!open) return null;
  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[60] flex items-end justify-end md:items-stretch">
        <div
          className="absolute inset-0 bg-board-seam opacity-50"
          aria-hidden
          onClick={onClose}
        />
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          className={cn(
            "sheet-anim relative flex max-h-[88vh] w-full flex-col rounded-t-xl bg-surface shadow-level-3",
            "md:h-full md:max-h-none md:w-[420px] md:rounded-none md:border-l md:border-rule",
            className,
          )}
        >
          <span
            aria-hidden
            className="mx-auto mt-2 h-1 w-10 rounded-pill bg-rule md:hidden"
          />
          <div className="flex items-start gap-3 border-b border-rule px-5 py-4 md:px-6 md:py-5">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 id={titleId} className="heading-3 text-ink">
                {title}
              </h2>
              {description && (
                <p id={descId} className="body-sm text-ink-muted">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex size-9 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt"
            >
              <Icon name="x" size={18} />
            </button>
          </div>
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5 md:px-6">
            {children}
          </div>
          {footer && (
            <div className="flex flex-wrap gap-2 border-t border-rule px-5 py-4 md:px-6">
              {footer}
            </div>
          )}
        </div>
      </div>
    </ModalPortal>
  );
}
