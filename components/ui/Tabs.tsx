"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export type TabItem = { id: string; label: string; count?: number };

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Tab strip: role="tablist", arrow keys / Home / End move between tabs, and a 2px zone-accent
 * underline slides to the active tab. Scrolls sideways (swipe on touch) when it doesn't fit.
 * Panels use `tabPanelProps(baseId, id)` for their ids; section-scroll tabs can skip panels.
 */
export default function Tabs({
  items,
  value,
  onChange,
  label,
  idBase,
  tone = "light",
  controlsFor,
  className,
}: {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name for the tab list. */
  label: string;
  /** Prefix for tab and panel ids. */
  idBase?: string;
  /** "board" for the dark board cards. */
  tone?: "light" | "board";
  /** Id of the element each tab controls, when it isn't a tab panel (e.g. a page section). */
  controlsFor?: (id: string) => string;
  className?: string;
}) {
  const autoId = useId();
  const base = idBase ?? autoId;
  const listRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-tab="${value}"]`);
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, [value]);

  useIso(() => {
    measure();
    const el = listRef.current?.querySelector<HTMLElement>(`[data-tab="${value}"]`);
    // Keep the active tab in view when the strip scrolls sideways.
    const list = listRef.current;
    if (el && list && list.scrollWidth > list.clientWidth) {
      const target = el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2;
      list.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
    }
  }, [measure, value]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const onKey = (e: KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === value);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % items.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(items[next].id);
    listRef.current?.querySelector<HTMLElement>(`[data-tab="${items[next].id}"]`)?.focus();
  };

  const board = tone === "board";
  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className={cn(
        "no-scrollbar relative flex overflow-x-auto",
        board ? "border-b border-board-seam" : "border-b border-rule",
        className,
      )}
    >
      {items.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            data-tab={t.id}
            id={`${base}-tab-${t.id}`}
            aria-selected={on}
            aria-controls={controlsFor ? controlsFor(t.id) : `${base}-panel-${t.id}`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            className={cn(
              "relative flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 outline-offset-[-2px] transition-colors duration-[120ms]",
              board
                ? cn("board-label", on ? "text-board-ink" : "text-board-muted hover:text-board-ink")
                : cn(on ? "body-sm-strong text-ink" : "body-sm text-ink-muted hover:text-ink"),
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-pill bg-caution-tint px-1.5 mono text-[11px] leading-4 text-caution">{t.count}</span>
            )}
          </button>
        );
      })}
      {bar && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 h-0.5 rounded-pill bg-zone-accent transition-[transform,width] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
          style={{ width: bar.width, transform: `translateX(${bar.left}px)`, left: 0 }}
        />
      )}
    </div>
  );
}

/** Props for a tab panel that belongs to <Tabs idBase={base} />. */
export function tabPanelProps(base: string, id: string) {
  return { role: "tabpanel" as const, id: `${base}-panel-${id}`, "aria-labelledby": `${base}-tab-${id}`, tabIndex: 0 };
}
