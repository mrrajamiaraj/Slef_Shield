"use client";

import { Monitor, RotateCw, Smartphone } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { THEME_STORAGE_KEY } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/cn";
import { usePersistentState } from "@/lib/use-persistent-state";

type Mode = "desktop" | "mobile";

const devices = [
  { id: "iphone-15", label: "iPhone 15", w: 393, h: 852 },
  { id: "iphone-se", label: "iPhone SE", w: 375, h: 667 },
  { id: "pixel-8", label: "Pixel 8", w: 412, h: 915 },
  { id: "galaxy-s24", label: "Galaxy S24", w: 360, h: 780 },
] as const;

type DeviceId = (typeof devices)[number]["id"];

const BEZEL = 12; // px of phone frame around the screen
const BAR = 40; // keep in sync with --preview-bar in globals.css
const STAGE_PAD = 32;
const LABEL = 32;

/** Current URL without the `view` param, so the phone shows the same page. */
function currentPath() {
  const url = new URL(window.location.href);
  url.searchParams.delete("view");
  return url.pathname + url.search;
}

const SESSION_KEY = "selfshield-preview-on";

/**
 * Design-review bar from 768 px. "Mobile" shows the current page in a phone-sized iframe, so the
 * real mobile breakpoints apply (not a squeezed desktop layout).
 * The bar is for reviewers, not part of the product: it only appears when the address has
 * `?preview`, `?view=mobile` or `?view=desktop`, and then stays on for that browser tab's session.
 * Disable it entirely with NEXT_PUBLIC_DESIGN_PREVIEW=off.
 */
export default function DesignPreview() {
  const router = useRouter();
  const pathname = usePathname();
  const [prefs, setPrefs] = usePersistentState<{ mode: Mode; device: DeviceId }>("selfshield-preview", {
    mode: "desktop",
    device: "iphone-15",
  });
  const [embedded, setEmbedded] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [src, setSrc] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const device = devices.find((d) => d.id === prefs.device) ?? devices[0];
  const mobile = enabled && prefs.mode === "mobile" && !embedded;

  // Inside the phone iframe this component renders nothing; `?view=` in the URL wins over storage.
  useEffect(() => {
    setEmbedded(window.self !== window.top);
    const q = new URLSearchParams(window.location.search);
    const view = q.get("view");
    let on = false;
    try {
      if (q.has("preview") || view === "mobile" || view === "desktop") sessionStorage.setItem(SESSION_KEY, "1");
      on = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      on = q.has("preview") || view === "mobile" || view === "desktop";
    }
    setEnabled(on);
    if (view === "mobile" || view === "desktop") setPrefs((p) => ({ ...p, mode: view }));
  }, [setPrefs]);

  // Keep the theme in step across the page and the phone (each writes the same storage key).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) {
        document.documentElement.setAttribute("data-theme", e.newValue);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Load the phone with the page being viewed; lock the page behind it from scrolling.
  useEffect(() => {
    if (!mobile) return;
    setSrc((s) => s ?? currentPath());
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [mobile, pathname]);

  // Fit the phone to the window.
  useEffect(() => {
    if (!mobile) return;
    const fit = () => {
      const fw = device.w + BEZEL * 2;
      const fh = device.h + BEZEL * 2;
      const availH = window.innerHeight - BAR - STAGE_PAD * 2 - LABEL;
      const availW = window.innerWidth - STAGE_PAD * 2;
      setScale(Math.min(1, availH / fh, availW / fw));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [mobile, device]);

  const setMode = (mode: Mode) => {
    if (mode === prefs.mode) return;
    if (mode === "desktop") {
      // Bring the desktop view to whichever page the reviewer navigated to on the phone.
      // Also drops a `?view=mobile` from the address so a reload stays on desktop.
      let target = currentPath();
      try {
        const loc = frameRef.current?.contentWindow?.location;
        if (loc && loc.origin === window.location.origin) target = loc.pathname + loc.search;
      } catch {
        /* cross-origin: stay on the current page */
      }
      if (target !== window.location.pathname + window.location.search) {
        // router.push adds the base path itself (GitHub Pages serves the app under /<repo>).
        const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
        router.push(base && target.startsWith(base) ? target.slice(base.length) || "/" : target);
      }
      setSrc(null);
    }
    setPrefs((p) => ({ ...p, mode }));
  };

  if (embedded || !enabled) return null;

  const fw = device.w + BEZEL * 2;
  const fh = device.h + BEZEL * 2;

  return (
    <>
      <div
        data-preview-bar
        className="sticky top-0 z-[45] hidden h-10 items-center gap-3 border-b border-board-seam bg-board-bg px-4 text-board-ink md:flex"
      >
        <span className="caption-strong text-board-muted">Design preview</span>
        <span className="flex-1" />

        {mobile && (
          <>
            <label className="flex items-center gap-2 caption text-board-muted">
              <span className="max-lg:sr-only">Device</span>
              <select
                value={device.id}
                onChange={(e) => setPrefs((p) => ({ ...p, device: e.target.value as DeviceId }))}
                className="h-7 rounded-sm border border-board-seam bg-board-flap px-2 caption-strong text-board-ink"
              >
                {devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label} · {d.w}×{d.h}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => frameRef.current?.contentWindow?.location.reload()}
              aria-label="Reload mobile preview"
              title="Reload"
              className="flex size-7 items-center justify-center rounded-sm text-board-muted hover:bg-board-flap hover:text-board-ink"
            >
              <RotateCw size={15} strokeWidth={1.75} aria-hidden />
            </button>
          </>
        )}

        <div role="group" aria-label="Preview size" className="flex rounded-sm bg-board-flap p-0.5">
          {(
            [
              { mode: "desktop", label: "Desktop", Icon: Monitor },
              { mode: "mobile", label: "Mobile", Icon: Smartphone },
            ] as const
          ).map(({ mode, label, Icon }) => {
            const on = (mode === "mobile") === mobile;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={on}
                onClick={() => setMode(mode)}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-sm px-3 caption-strong",
                  on ? "bg-board-ink text-board-bg" : "text-board-muted hover:text-board-ink",
                )}
              >
                <Icon size={15} strokeWidth={1.75} aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {mobile && src && (
        <div className="fixed inset-x-0 bottom-0 top-[var(--preview-bar)] z-[80] hidden flex-col items-center justify-center bg-surface-alt md:flex">
          <div style={{ width: fw * scale, height: fh * scale }} className="relative">
            <div
              style={{ width: fw, height: fh, padding: BEZEL, transform: `scale(${scale})` }}
              className="absolute left-0 top-0 origin-top-left rounded-[48px] bg-board-bg shadow-level-3"
            >
              <iframe
                ref={frameRef}
                src={src}
                title={`Mobile preview · ${device.label}`}
                width={device.w}
                height={device.h}
                className="block rounded-[36px] bg-bg"
              />
            </div>
          </div>
          <p className="mt-3 caption text-ink-muted">
            {device.label} · {device.w} × {device.h}
            {scale < 1 && ` · shown at ${Math.round(scale * 100)}%`}
          </p>
        </div>
      )}
    </>
  );
}
