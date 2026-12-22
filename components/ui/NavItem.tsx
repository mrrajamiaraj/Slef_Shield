import Link from "next/link";
import { cn } from "@/lib/cn";
import Icon, { type IconName } from "./Icon";

/**
 * Sidebar destination: one icon, a plain label and an optional count. Active is a quiet surface
 * with strong text. Collapses to icon-only in the 72 px rail (the label stays for screen readers).
 */
export default function NavItem({
  href,
  onClick,
  icon,
  label,
  active = false,
  count,
  className,
}: {
  href?: string;
  onClick?: () => void;
  icon: IconName;
  label: string;
  active?: boolean;
  count?: number;
  className?: string;
}) {
  const classes = cn(
    "relative flex h-10 w-full items-center gap-3 rounded-md border px-3 text-left",
    "xl:justify-start max-xl:justify-center",
    active ? "border-rule bg-surface body-sm-strong text-ink" : "border-transparent body-sm text-ink-soft hover:bg-surface",
    className,
  );
  const inner = (
    <>
      <Icon name={icon} size={20} className={cn("shrink-0", active ? "text-ink" : "text-ink-muted")} />
      <span className="min-w-0 flex-1 truncate max-xl:sr-only">{label}</span>
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            "rounded-pill bg-caution-tint px-[7px] py-px caption-strong tabular-nums text-caution",
            "max-xl:absolute max-xl:-right-1 max-xl:-top-1 max-xl:px-1.5 max-xl:py-0 max-xl:text-[11px] max-xl:leading-4",
          )}
        >
          {count}
          <span className="sr-only"> waiting</span>
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <Link href={href} aria-current={active ? "page" : undefined} className={classes} title={label}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes} title={label}>
      {inner}
    </button>
  );
}
