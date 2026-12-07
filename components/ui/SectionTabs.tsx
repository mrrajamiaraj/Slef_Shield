"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Tabs, { type TabItem } from "./Tabs";

/**
 * Sticky tabs that scroll to sections on the page. Each section needs `id` and `data-section`.
 * The active tab follows the scroll position (IntersectionObserver).
 */
export default function SectionTabs({ items, label, className }: { items: TabItem[]; label: string; className?: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const reduced = useReducedMotion();
  // While a click-scroll is running, ignore the observer so the underline doesn't jump through tabs.
  const lockUntil = useRef(0);

  useEffect(() => {
    const els = items.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) visible.set(e.target.id, e.boundingClientRect.top);
          else visible.delete(e.target.id);
        });
        if (Date.now() < lockUntil.current || !visible.size) return;
        // The topmost section in the band below the sticky bars wins.
        const first = items.find((t) => visible.has(t.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-120px 0px -55% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const go = (id: string) => {
    setActive(id);
    lockUntil.current = Date.now() + 900;
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    // Move focus for keyboard users without scrolling again.
    el?.focus({ preventScroll: true });
  };

  return (
    <div
      className={cn(
        "sticky top-[var(--preview-bar)] z-20 -mx-4 bg-bg px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10",
        className,
      )}
    >
      <Tabs items={items} value={active} onChange={go} label={label} controlsFor={(id) => id} />
    </div>
  );
}
