import Link from "next/link";
import { cn } from "@/lib/cn";
import Icon from "./Icon";

export default function RunwayChip({
  months,
  trend = "down",
  className,
}: {
  months: number;
  trend?: "down" | "up";
  className?: string;
}) {
  return (
    <Link
      href="/dashboard"
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-rule bg-surface px-3 py-2 hover:bg-surface-alt",
        className,
      )}
    >
      <span className="caption text-ink-muted">Runway</span>
      <span className="caption-strong text-ink">{months.toFixed(1)} mo</span>
      <Icon
        name={trend === "down" ? "trend-down" : "trend-up"}
        size={14}
        className={trend === "down" ? "text-caution" : "text-secure"}
        label={trend === "down" ? "falling" : "rising"}
      />
    </Link>
  );
}
