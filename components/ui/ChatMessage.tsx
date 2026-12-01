import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

/** Assistant answers cite the figures they used; Student messages are right-aligned bubbles. */
export default function ChatMessage({
  role,
  children,
  sources,
  extra,
  className,
}: {
  role: "Assistant" | "Student";
  children: ReactNode;
  sources?: string[];
  extra?: ReactNode;
  className?: string;
}) {
  if (role === "Student") {
    return (
      <div className={cn("flex justify-end", className)}>
        <p className="sr-only">You said:</p>
        <div className="max-w-[85%] rounded-[14px] rounded-tr-[4px] bg-primary px-3.5 py-2.5 body-sm text-on-primary">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <span className="flex size-7 shrink-0 items-center justify-center rounded-pill bg-primary text-on-primary">
        <Icon name="shield-check" size={16} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 rounded-[14px] rounded-tl-[4px] border border-rule bg-surface px-3.5 py-3">
        <p className="sr-only">SelfShield said:</p>
        <div className="body-sm text-ink">{children}</div>
        {extra}
        {sources && sources.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Figures used">
            {sources.map((s) => (
              <li key={s} className="rounded-sm bg-bg px-2 py-[3px] mono text-ink-muted">
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
