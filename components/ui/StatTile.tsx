import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Secondary figure tile. Every figure is traceable — caption names the source. */
export default function StatTile({
  label,
  value,
  caption,
  extra,
  className,
}: {
  label: string;
  value: string;
  caption?: ReactNode;
  extra?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-lg border border-rule bg-surface px-5 py-[18px]", className)}>
      <p className="overline text-ink-muted">{label}</p>
      <p className="figure-l text-ink">{value}</p>
      {caption && <p className="caption text-ink-muted">{caption}</p>}
      {extra}
    </div>
  );
}
