import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

export type Status = "Safe" | "Watch" | "Risk" | "Info" | "Blocked";

const config: Record<Status, { bg: string; fg: string; icon: IconName; label: string }> = {
  Safe: { bg: "bg-secure-tint", fg: "text-secure", icon: "check", label: "Covered" },
  Watch: { bg: "bg-caution-tint", fg: "text-caution", icon: "clock", label: "Watch" },
  Risk: { bg: "bg-critical-tint", fg: "text-critical", icon: "alert", label: "At risk" },
  Info: { bg: "bg-info-tint", fg: "text-info", icon: "info", label: "Pending" },
  Blocked: { bg: "bg-prohibited-tint", fg: "text-prohibited", icon: "lock", label: "Blocked" },
};

/** Always colour + word + glyph — never colour alone. */
export default function StatusPill({
  status = "Safe",
  label,
  className,
}: {
  status?: Status;
  label?: string;
  className?: string;
}) {
  const c = config[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-pill py-1 pl-2 pr-2.5 caption-strong whitespace-nowrap",
        c.bg,
        c.fg,
        className,
      )}
    >
      <Icon name={c.icon} size={14} strokeWidth={2} />
      {label ?? c.label}
    </span>
  );
}
