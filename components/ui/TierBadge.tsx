import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

export type Tier = 0 | 1 | 2 | 3;

const config: Record<Tier, { bg: string; fg: string; icon: IconName; label: string }> = {
  0: { bg: "bg-surface-alt", fg: "text-ink-muted", icon: "eye", label: "Tier 0 · Observe" },
  1: { bg: "bg-info-tint", fg: "text-info", icon: "document", label: "Tier 1 · Advise" },
  2: { bg: "bg-caution-tint", fg: "text-caution", icon: "shield-check", label: "Tier 2 · Act with approval" },
  3: { bg: "bg-prohibited-tint", fg: "text-prohibited", icon: "lock", label: "Tier 3 · Prohibited" },
};

/** Permission tier badge: 0 Observe, 1 Advise, 2 Act with approval, 3 Prohibited. */
export default function TierBadge({ tier = 0, className }: { tier?: Tier; className?: string }) {
  const c = config[tier];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-sm py-[5px] pl-2 pr-2.5 overline whitespace-nowrap",
        c.bg,
        c.fg,
        className,
      )}
    >
      <Icon name={c.icon} size={14} />
      {c.label}
    </span>
  );
}
