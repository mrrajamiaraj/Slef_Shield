"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";
import { ModalPortal, useModal } from "./Sheet";

/**
 * Modal dialog: traps focus, closes on Escape and backdrop click, restores focus on close.
 * Below 640px it sits at the bottom of the screen as a sheet.
 */
export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  dismissible?: boolean;
}) {
  const ref = useModal(open, onClose, dismissible);
  const titleId = useId();
  const descId = useId();

  if (!open) return null;
  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
        <div
          className="absolute inset-0 bg-board-seam opacity-50"
          aria-hidden
          onClick={dismissible ? onClose : undefined}
        />
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          className={cn(
            "relative flex w-full max-w-[440px] flex-col gap-4 rounded-t-xl bg-surface p-6 shadow-level-3 dialog-anim sm:rounded-xl",
            className,
          )}
        >
          <div className="flex items-start gap-3">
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
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex size-9 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt"
              >
                <Icon name="x" size={18} />
              </button>
            )}
          </div>
          {children}
        </div>
      </div>
    </ModalPortal>
  );
}
