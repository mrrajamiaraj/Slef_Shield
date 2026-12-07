"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

type Tone = "success" | "info" | "blocked";
type ToastOptions = {
  /** Shows an Undo button; called once if the user presses it. */
  undo?: () => void;
  /** Auto-dismiss after this many ms (default 5000). */
  duration?: number;
};
type ToastItem = { id: number; message: string; tone: Tone; undo?: () => void };
type Push = (message: string, tone?: Tone, options?: ToastOptions) => void;

const ToastCtx = createContext<Push>(() => {});

const toneStyle: Record<Tone, { cls: string; icon: IconName }> = {
  success: { cls: "text-secure", icon: "check" },
  info: { cls: "text-info", icon: "info" },
  blocked: { cls: "text-prohibited", icon: "lock" },
};

/** Bottom-right toasts (above the tab bar on mobile). Auto-dismiss after 5s; optional Undo. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, number>());

  const dismiss = useCallback((id: number) => {
    setItems((xs) => xs.filter((x) => x.id !== id));
    const t = timers.current.get(id);
    if (t) window.clearTimeout(t);
    timers.current.delete(id);
  }, []);

  const push = useCallback<Push>(
    (message, tone = "success", options) => {
      const id = Date.now() + Math.random();
      setItems((xs) => [...xs, { id, message, tone, undo: options?.undo }]);
      timers.current.set(id, window.setTimeout(() => dismiss(id), options?.duration ?? 5000));
    },
    [dismiss],
  );

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-36 z-[70] flex flex-col items-center gap-2 md:bottom-[88px] md:left-auto md:right-6 md:items-end"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="toast-anim pointer-events-auto flex max-w-[420px] items-center gap-2.5 rounded-lg border border-rule bg-surface py-2 pl-4 pr-2 shadow-level-3"
          >
            <Icon name={toneStyle[t.tone].icon} size={18} className={cn("shrink-0", toneStyle[t.tone].cls)} />
            <span className="flex-1 py-1 body-sm-strong text-ink">{t.message}</span>
            {t.undo && (
              <button
                type="button"
                onClick={() => {
                  t.undo?.();
                  dismiss(t.id);
                }}
                className="rounded-md px-2.5 py-1.5 caption-strong text-primary hover:bg-primary-wash"
              >
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss"
              className="flex size-8 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
