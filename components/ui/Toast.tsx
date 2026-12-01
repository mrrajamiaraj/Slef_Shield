"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

type Tone = "success" | "info" | "blocked";
type ToastItem = { id: number; message: string; tone: Tone };

const ToastCtx = createContext<(message: string, tone?: Tone) => void>(() => {});

const toneStyle: Record<Tone, { cls: string; icon: IconName }> = {
  success: { cls: "text-secure", icon: "check" },
  info: { cls: "text-info", icon: "info" },
  blocked: { cls: "text-prohibited", icon: "lock" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, tone: Tone = "success") => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs, { id, message, tone }]);
    window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 5000);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-[70] flex flex-col items-center gap-2 md:bottom-24 md:left-auto md:right-6 md:items-end"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="toast-anim pointer-events-auto flex max-w-[420px] items-center gap-2.5 rounded-lg border border-rule bg-surface px-4 py-3 shadow-level-3"
          >
            <Icon name={toneStyle[t.tone].icon} size={18} className={cn("shrink-0", toneStyle[t.tone].cls)} />
            <span className="body-sm-strong text-ink">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
